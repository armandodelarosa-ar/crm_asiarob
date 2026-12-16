import { useMemo } from 'react'
import Badge from './Badge'
import { btnPrimary, inputCls, labelCls } from '../lib/ui'

export default function GenericView({ view, viewKey, q, onQueryChange }) {
  const rows = useMemo(() => {
    const needle = q.toLowerCase()
    return view.rows.filter((r) => r.join(' ').toLowerCase().includes(needle))
  }, [view, q])

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{view.title}</h1>
        <button type="button" className={btnPrimary}>+ {view.action}</button>
      </div>
      <div className="max-w-sm">
        <label htmlFor={`q-${viewKey}`} className={labelCls}>Buscar</label>
        <input id={`q-${viewKey}`} value={q} onChange={(e) => onQueryChange(e.target.value)} placeholder="Buscar..." className={inputCls} />
      </div>
      <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">{view.title}</caption>
          <thead className="sticky top-0 bg-[#EEF1F5] text-left text-ink2">
            <tr>{view.columns.map((c) => <th key={c} scope="col" className="px-4 py-3 font-semibold">{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.join('|')} className="border-t border-line">
                {r.map((cell, j) => (
                  <td key={j} className="px-4 py-3">{j === r.length - 1 ? <Badge>{cell}</Badge> : cell}</td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-ink2">Sin resultados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
