import { useEffect, useRef, useState } from 'react'
import { SCENARIOS, SEED } from '../lib/generator'
import { parseLocal } from '../lib/tasks'
import { formatDateTime } from '../lib/text'
import { btnPrimary, btnSecondary, linkBtn } from '../lib/ui'

const nf = new Intl.NumberFormat('es-MX')

function Distribution({ title, data }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1])
  return (
    <p>
      <span className="font-medium">{title}: </span>
      {entries.map(([k, v]) => `${k} ${nf.format(v)}`).join(' · ')}
    </p>
  )
}

export default function ScenarioPanel({ scenario, modified, onApply }) {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState(scenario.id)
  const btnRef = useRef(null)

  useEffect(() => setChoice(scenario.id), [scenario.id])
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !document.querySelector('[aria-modal="true"]')) {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const outside = (event) => {
      if (!btnRef.current?.parentElement?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  const current = SCENARIOS.find((s) => s.id === scenario.id)
  const apply = (id, reuse) => {
    onApply(id, reuse)
    setOpen(false)
  }
  const b = scenario.meta ? parseLocal(scenario.meta.base) : null

  return (
    <div className="scenario">
      <button ref={btnRef} type="button" title="Escenario de prueba" aria-expanded={open} aria-controls="scenario-panel" onClick={() => setOpen(o=>!o)}>Demo</button>
      {open && (
        <div id="scenario-panel" role="region" aria-label="Escenario de prueba" className="fixed right-2 top-14 z-50 mt-1 max-h-[75dvh] w-[min(30rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-line bg-white p-4 text-sm text-ink shadow-xl md:right-6">
          <p className="mb-3">Datos de prueba. Los cambios se pierden al recargar.</p><fieldset>
            <legend className="font-semibold">Cartera ficticia</legend>
            <div className="mt-2 space-y-1">
              {SCENARIOS.map((s) => (
                <label key={s.id} className="flex min-h-[42px] cursor-pointer items-start gap-3 rounded-[10px] px-2 py-1.5 hover:bg-canvas">
                  <input type="radio" name="scenario" value={s.id} checked={choice === s.id} onChange={() => setChoice(s.id)} className="mt-1 h-4 w-4 accent-[#24364B]" />
                  <span>
                    <span className="font-medium">{s.label} · {nf.format(s.size)} contactos</span>
                    <span className="block text-xs text-ink2">{s.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => apply(choice, false)} className={btnPrimary}>{choice === 'original' ? 'Volver a Original' : 'Generar escenario'}</button>
            {scenario.id !== 'original' && <button type="button" onClick={() => apply(scenario.id, true)} className={btnSecondary}>Restablecer escenario</button>}
          </div>
          {modified && <p className="mt-2 text-xs text-ink2">Hay cambios en memoria; se pedirá confirmación antes de sustituirlos.</p>}
          {b && (
            <div className="mt-3 space-y-2 border-t border-line pt-3 text-xs text-ink2">
              <p>Semilla {SEED} · Referencia {formatDateTime(scenario.meta.base)} · Generado en {scenario.genMs.toFixed(1)} ms</p>
              <p className="break-words font-mono">
                generateScenario({'{'} size: {scenario.meta.size}, seed: {scenario.meta.seed}, base: new Date({b.getFullYear()}, {b.getMonth()}, {b.getDate()}, {b.getHours()}, {b.getMinutes()}) {'}'})
              </p>
              <details>
                <summary className="min-h-[32px] cursor-pointer font-medium text-ink">Casos de control y distribución</summary>
                <ul className="mt-1 space-y-0.5">
                  {['A', 'B', 'C', 'D'].map((k) => (
                    <li key={k}>{k} · {scenario.controls[k].nombre} · <span className="font-mono">{scenario.controls[k].id}</span></li>
                  ))}
                  <li>Historial extenso · {scenario.controls.pesado.nombre} · <span className="font-mono">{scenario.controls.pesado.id}</span></li>
                  <li>Localizable lejano · {scenario.controls.lejano.nombre}</li>
                  <li>Homónimos · {scenario.controls.homonimos.map((h) => h.id).join(', ')}</li>
                  {scenario.controls.lote > 0 && <li>«Lote AR26» · {scenario.controls.lote} empresas sin tareas</li>}
                </ul>
                <div className="mt-2 space-y-0.5">
                  <Distribution title="Estatus" data={scenario.summary.estatus} />
                  <Distribution title="Responsable" data={scenario.summary.responsable} />
                  <Distribution title="Origen" data={scenario.summary.origen} />
                  <p>Con tareas {nf.format(scenario.summary.conTareas)} · con interacciones {nf.format(scenario.summary.conInteracciones)}. Proporciones ficticias, no estadísticas de la empresa.</p>
                </div>
              </details>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
