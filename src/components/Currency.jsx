import { useEffect, useState } from 'react'
import { useCRM } from './salesContext'
import { money } from '../lib/sales'
import { fetchQuote, isQuote } from '../lib/exchange'

const PREFERENCE = 'crm.currency'
const CACHE = 'crm.usdmxn'
const REFRESH = 3600000

function cachedQuote() {
  try {
    const quote = JSON.parse(localStorage.getItem(CACHE))
    return isQuote(quote) ? quote : null
  } catch {
    return null
  }
}

/** La moneda solo cambia la presentación: los importes siempre se capturan y guardan en MXN. */
export function useCurrency() {
  const [currency, setCurrency] = useState(() => (localStorage.getItem(PREFERENCE) === 'USD' ? 'USD' : 'MXN'))
  const [quote, setQuote] = useState(cachedQuote)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => localStorage.setItem(PREFERENCE, currency), [currency])

  useEffect(() => {
    if (currency !== 'USD') return
    let active = true
    async function load() {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 12000)
      try {
        const next = await fetchQuote(controller.signal)
        localStorage.setItem(CACHE, JSON.stringify(next))
        if (active) {
          setQuote(next)
          setFailed(false)
        }
      } catch {
        if (active) setFailed(true)
      } finally {
        clearTimeout(timeout)
      }
    }
    load()
    const timer = setInterval(load, REFRESH)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [currency, attempt])

  const usdRate = currency === 'USD' ? quote?.rate : undefined
  return {
    currency,
    setCurrency,
    quote,
    usdRate,
    rateFailed: failed,
    retryRate: () => {
      setFailed(false)
      setAttempt((n) => n + 1)
    },
    money: (n) => money(n, usdRate),
  }
}

export function CurrencyToggle() {
  const { currency, setCurrency } = useCRM()
  return (
    <div role="group" aria-label="Moneda" className="inline-flex rounded-lg border border-white/30 p-0.5 text-xs">
      {['MXN', 'USD'].map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={currency === code}
          onClick={() => setCurrency(code)}
          className={`rounded-md px-2 py-1 font-semibold ${currency === code ? 'bg-white text-ink' : 'text-white'}`}
        >
          {code}
        </button>
      ))}
    </div>
  )
}

export function RateNotice() {
  const { currency, quote, rateFailed, retryRate } = useCRM()
  if (currency !== 'USD') return null
  const retry = (
    <button type="button" className="font-semibold underline" onClick={retryRate}>
      Reintentar
    </button>
  )
  if (!quote)
    return (
      <p role={rateFailed ? 'alert' : 'status'} className="flex-none border-b border-line bg-white px-4 py-1 text-xs">
        {rateFailed ? <>Tipo de cambio no disponible; los montos se muestran en MXN. {retry}</> : 'Consultando tipo de cambio… Montos en MXN.'}
      </p>
    )
  const date = new Date(quote.date + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <p role="status" className="flex-none border-b border-line bg-white px-4 py-1 text-xs">
      Montos en USD · 1 USD = ${quote.rate.toFixed(4)} MXN (FIX Banxico, {date}). Se guardan en MXN.
      {rateFailed && <> No se pudo actualizar; se usa el último tipo de cambio guardado. {retry}</>}
    </p>
  )
}
