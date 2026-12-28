// FIX de Banxico publicado por Frankfurter: sin token y con CORS abierto.
export const RATE_URL = 'https://api.frankfurter.dev/v2/rate/USD/MXN?providers=BANXICO'

export const isQuote = (q) =>
  Number.isFinite(q?.rate) && q.rate > 0 && /^\d{4}-\d{2}-\d{2}$/.test(q.date)

export async function fetchQuote(signal) {
  const response = await fetch(RATE_URL, { signal, credentials: 'omit' })
  if (!response.ok) throw Error('Tipo de cambio no disponible')
  const { rate, date } = await response.json()
  if (!isQuote({ rate, date })) throw Error('Tipo de cambio no válido')
  return { rate, date }
}
