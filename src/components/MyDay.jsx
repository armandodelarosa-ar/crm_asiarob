import { useLayoutEffect, useMemo, useState } from 'react'
import { useCRM } from './salesContext'
import { Icon } from './Icons'
import { shortDate } from '../lib/sales'
import { myDay } from '../lib/myday'
import { btnPrimary, btnSecondary } from '../lib/ui'

const closures = (n) => n + (n === 1 ? ' cierre' : ' cierres')
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many)
const PAGE = 6

export function ViewToggle() {
  const { contactsView, setContactsView } = useCRM()
  return (
    <div role="group" aria-label="Vista de contactos" className="inline-flex rounded-[10px] border border-field bg-white p-0.5">
      {[
        ['day', 'Mi día'],
        ['all', 'Todos los contactos'],
      ].map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={contactsView === id}
          onClick={() => contactsView !== id && setContactsView(id)}
          className={`h-9 rounded-lg px-3 text-sm font-medium transition-colors ${
            contactsView === id ? 'bg-navy text-white' : 'text-ink hover:bg-steel'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Meter({ label, g }) {
  const { money } = useCRM()
  if (!g.valid)
    return (
      <div>
        <div className="flex justify-between text-sm">
          <span>{label}</span>
          <strong>Sin meta definida</strong>
        </div>
      </div>
    )
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">{label}</span>
        <span>
          <strong>{money(g.sales)}</strong> de {money(g.goal)} · {g.pctText}
        </span>
      </div>
      <progress className="my-1 block h-2 w-full" aria-label={label} aria-valuetext={`${g.pctText}. ${g.reached ? 'Meta alcanzada' : 'Faltan ' + money(g.shortfall)}`} max={100} value={g.bar} />
      <p className="text-sm text-ink2">
        {g.reached ? (
          <>
            <strong className="text-ink">Meta alcanzada</strong>
            {g.excess > 0 && <> · excedente {money(g.excess)}</>}
          </>
        ) : (
          <>Faltan {money(g.shortfall)}</>
        )}
      </p>
    </div>
  )
}

function Row({ t, contact, deal, now, overdue, onOpen }) {
  const { show } = useCRM()
  const when = t.fechaHora.slice(11, 16) + ' h'
  const date = shortDate(t.fechaHora.slice(0, 10))
  return (
    <li className={`rounded-xl border bg-white p-3 ${overdue ? 'border-danger/50' : 'border-line'}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold">
          {overdue && <span className="mr-2 rounded bg-danger/10 px-1.5 py-0.5 text-xs font-semibold text-danger">Vencida</span>}
          {date}, {when}
        </p>
        {deal && <span className="text-xs text-ink2">{deal.title}</span>}
      </div>
      <button type="button" className="mt-1 block max-w-full truncate text-left text-base font-semibold text-dyn underline-offset-2 hover:underline" data-origin={`task:${t.id}`} onClick={() => onOpen(t)}>
        {contact?.nombre}
      </button>
      <p className="text-sm">{t.accion}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={btnSecondary} onClick={() => show('task', { lead: t.lead, task: t })}>
          Gestionar
        </button>
        {contact?.celular ? (
          <button type="button" className={btnSecondary} onClick={() => show('chat', { lead: t.lead, task: t })} aria-label={'WhatsApp con ' + contact.nombre}>
            <Icon name="message" className="h-4 w-4" />
            WhatsApp
          </button>
        ) : (
          <span className="text-xs text-ink2">WhatsApp no disponible porque falta el celular.</span>
        )}
      </div>
    </li>
  )
}

function TaskList({ title, tasks, contacts, dealsById, now, overdue, id, limit, onMore, onOpen }) {
  if (!tasks.length) return null
  return (
    <section aria-labelledby={id}>
      <h3 id={id} tabIndex={-1} className="mb-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-dyn">
        {title} · {tasks.length}
      </h3>
      <ul className="space-y-2">
        {tasks.slice(0, limit).map((t) => (
          <Row key={t.id} t={t} contact={contacts.get(t.lead)} deal={dealsById.get(t.deal)} now={now} overdue={overdue} onOpen={onOpen} />
        ))}
      </ul>
      {tasks.length > limit && (
        <button type="button" className={`${btnSecondary} mt-2`} onClick={onMore}>
          Ver más ({tasks.length - limit})
        </button>
      )}
    </section>
  )
}

export default function MyDay({ memory, memKey }) {
  const { leads, deals, users, profile, now, contacts, show, openContact, openDash, openBoard, go, money } = useCRM()
  const day = useMemo(() => myDay({ leads, deals, users, name: profile, now }), [leads, deals, users, profile, now])
  const dealsById = useMemo(() => new Map(deals.map((d) => [d.id, d])), [deals])
  if (memory.current.key !== memKey) memory.current = { key: memKey, scroll: 0, over: PAGE, today: PAGE, closing: PAGE, origin: null }
  const mem = memory.current
  const [, redraw] = useState(0)
  const more = (field) => {
    mem[field] += PAGE
    redraw((n) => n + 1)
  }
  const limit = mem.closing
  const [detail, setDetail] = useState(false)
  const openFrom = (origin, lead) => {
    mem.origin = { ...origin, lead }
    openContact(lead)
  }
  const { agenda, closing, week, month, ranking, user } = day

  // Al volver, se restauran las filas ampliadas y el foco queda en el control que abrió la ficha.
  useLayoutEffect(() => {
    const el = document.getElementById('myday-body')
    if (el) el.scrollTop = mem.scroll
    const o = mem.origin
    if (!o) return
    mem.origin = null
    const target =
      document.querySelector(`[data-origin="${o.kind}:${o.id}"]`) ||
      (o.group && document.getElementById(o.group)) ||
      document.getElementById(o.kind === 'deal' ? 'close-title' : 'follow-title')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const dateRaw = now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const dateText = dateRaw.charAt(0).toUpperCase() + dateRaw.slice(1)

  return (
    <div id="myday-body" onScroll={(e) => (mem.scroll = e.currentTarget.scrollTop)} className="min-w-0 flex-1 overflow-y-auto">
      <section aria-labelledby="myday-title" className="mx-auto flex max-w-[1280px] flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h1 id="myday-title" className="text-2xl font-semibold">
              Mi día · {profile}
            </h1>
            <p className="text-sm text-ink2">
              {user?.team ? 'Zona ' + user.team : 'Sin zona'} · <span>{dateText}</span>
            </p>
            <button
              type="button"
              className="mt-1 text-sm font-semibold text-dyn underline-offset-2 hover:underline lg:hidden"
              onClick={() => {
                const h = document.getElementById('follow-title')
                h?.focus({ preventScroll: true })
                h?.scrollIntoView({ block: 'start' })
              }}
            >
              Ir a pendientes de hoy ↓
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ViewToggle />
            <button type="button" className={btnSecondary} onClick={() => show('inbox')}>
              <Icon name="message" className="h-4 w-4" />
              WhatsApp
            </button>
            <button type="button" className={btnPrimary} onClick={() => go('leads', 'new')}>
              <Icon name="plus" className="h-4 w-4" /> Nuevo contacto
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Resumen de la semana">
          <div className="rounded-xl border border-line bg-white p-3">
            <dt className="text-xs text-ink2">Vendido esta semana</dt>
            <dd className="text-xl font-semibold">{money(week.sales)}</dd>
            <dd className="text-xs text-ink2">{closures(week.count)}</dd>
          </div>
          <div className="rounded-xl border border-line bg-white p-3">
            <dt className="text-xs text-ink2">Faltante semanal</dt>
            <dd className="text-xl font-semibold">
              {!week.goal.valid ? 'Sin meta definida' : week.goal.reached ? 'Meta alcanzada' : money(week.goal.shortfall)}
            </dd>
            <dd className="text-xs text-ink2">{week.goal.valid ? `${week.goal.pctText} de ${money(week.goal.goal)}` : 'Gerencia define la meta'}</dd>
          </div>
          <div className="rounded-xl border border-line bg-white p-3">
            <dt className="text-xs text-ink2">Posición en {user?.team || 'su zona'}</dt>
            <dd className="text-xl font-semibold">
              {ranking.alone || ranking.position == null ? '—' : `${ranking.position} de ${ranking.total}`}
            </dd>
            <dd className="text-xs text-ink2">{ranking.alone ? 'Sin compañeros en esta zona' : 'Ventas ganadas de la semana'}</dd>
          </div>
          <div className="rounded-xl border border-line bg-white p-3">
            <dt className="text-xs text-ink2">Vendido este mes</dt>
            <dd className="text-xl font-semibold">{money(month.sales)}</dd>
            <dd className="text-xs text-ink2">{month.goal.valid ? (month.goal.reached ? 'Meta alcanzada' : 'Faltan ' + money(month.goal.shortfall)) : 'Sin meta definida'}</dd>
          </div>
        </dl>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <section aria-labelledby="follow-title" className="min-w-0 space-y-3">
            <div>
              <h2 id="follow-title" tabIndex={-1} className="text-lg font-semibold focus-visible:ring-2 focus-visible:ring-dyn">
                ¿A quién contactar hoy?
              </h2>
              <p className="text-sm text-ink2">
                {plural(agenda.activities, 'actividad', 'actividades')} · {plural(agenda.people, 'persona', 'personas')}
                {agenda.overdue.length > 0 && ` · ${plural(agenda.overdue.length, 'vencida', 'vencidas')}`}
              </p>
            </div>
            <TaskList id="t-over" title="Vencidas" tasks={agenda.overdue} contacts={contacts} dealsById={dealsById} now={now} overdue limit={mem.over} onMore={() => more('over')} onOpen={(t) => openFrom({ kind: 'task', id: t.id, group: 't-over' }, t.lead)} />
            <TaskList id="t-today" title="Para hoy" tasks={agenda.today} contacts={contacts} dealsById={dealsById} now={now} limit={mem.today} onMore={() => more('today')} onOpen={(t) => openFrom({ kind: 'task', id: t.id, group: 't-today' }, t.lead)} />
            {agenda.activities === 0 && (
              <div className="rounded-xl border border-dashed border-field bg-white p-4 text-sm">
                <p className="font-medium">Sin pendientes para hoy.</p>
                {agenda.next ? (
                  <p className="text-ink2">
                    Siguiente compromiso: {shortDate(agenda.next.fechaHora.slice(0, 10))}, {agenda.next.fechaHora.slice(11, 16)} h ·{' '}
                    {contacts.get(agenda.next.lead)?.nombre}
                  </p>
                ) : (
                  <p className="text-ink2">No tienes actividades futuras.</p>
                )}
                <button type="button" className={`${btnSecondary} mt-2`} onClick={() => show('task')}>
                  Agendar actividad
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="close-title" className="min-w-0 space-y-3">
            <div>
              <h2 id="close-title" tabIndex={-1} className="text-lg font-semibold focus-visible:ring-2 focus-visible:ring-dyn">
                ¿Qué oportunidades estoy cerca de cerrar?
              </h2>
              <p className="text-sm text-ink2">
                Tratos abiertos con cierre previsto vencido, hoy o en los próximos 7 días. Ventana propuesta para la demo.
              </p>
            </div>
            <ul className="space-y-2">
              {closing.slice(0, limit).map((d) => (
                <li key={d.id} className="rounded-xl border border-line bg-white p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <button type="button" className="min-w-0 truncate text-left text-base font-semibold text-dyn underline-offset-2 hover:underline" data-origin={`deal:${d.id}`} onClick={() => openFrom({ kind: 'deal', id: d.id }, d.lead)}>
                      {contacts.get(d.lead)?.nombre}
                    </button>
                    <strong>{money(d.amount)}</strong>
                  </div>
                  <p className="text-sm">
                    {d.title} · {d.stage}
                  </p>
                  <p className="text-xs text-ink2">
                    Cierre previsto: {shortDate(d.due)}
                    {d.overdue && ' · Vencido'}
                  </p>
                  <p className="text-sm">
                    {d.nextTask
                      ? `Próxima actividad: ${shortDate(d.nextTask.fechaHora.slice(0, 10))}, ${d.nextTask.fechaHora.slice(11, 16)} h · ${d.nextTask.accion}`
                      : 'Sin próxima acción'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className={btnSecondary} onClick={() => show('deal', { lead: d.lead, deal: d })} aria-label={`Gestionar trato de ${contacts.get(d.lead)?.nombre}`}>
                      Gestionar trato
                    </button>
                    {!d.nextTask && (
                      <button type="button" className={btnSecondary} onClick={() => show('task', { lead: d.lead, deal: d })} aria-label={`Agendar actividad para ${contacts.get(d.lead)?.nombre}`}>
                        Agendar
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {!closing.length && <p className="rounded-xl border border-dashed border-field bg-white p-4 text-sm">Sin tratos por cerrar en los próximos 7 días.</p>}
            {closing.length > limit && (
              <button type="button" className={btnSecondary} onClick={() => more('closing')}>
                Ver más ({closing.length - limit})
              </button>
            )}
            <button type="button" className="text-sm font-semibold text-dyn underline-offset-2 hover:underline" onClick={openBoard}>
              Ver tablero completo →
            </button>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="goal-title" className="space-y-3 rounded-xl border border-line bg-white p-4">
            <h2 id="goal-title" className="text-lg font-semibold">
              ¿Cuánto me falta para mi meta?
            </h2>
            <Meter label="Semana" g={week.goal} />
            <Meter label="Mes" g={month.goal} />
            <button type="button" aria-expanded={detail} className="text-sm font-semibold text-dyn underline-offset-2 hover:underline" onClick={() => setDetail(!detail)}>
              {detail ? 'Ocultar' : 'Ver'} ventas de la semana ({week.count})
            </button>
            {detail && (
              <div>
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Cierres ganados de lunes a hoy</caption>
                  <thead>
                    <tr className="text-xs text-ink2">
                      <th className="py-1 pr-2 font-medium">Contacto</th>
                      <th className="py-1 pr-2 font-medium">Máquina</th>
                      <th className="py-1 pr-2 font-medium">Fecha</th>
                      <th className="py-1 text-right font-medium">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {week.won.map((d) => (
                      <tr key={d.id} className="border-t border-line">
                        <td className="py-1 pr-2">{contacts.get(d.lead)?.nombre}</td>
                        <td className="py-1 pr-2">{d.title}</td>
                        <td className="py-1 pr-2">{shortDate(d.closed)}</td>
                        <td className="py-1 text-right">{money(d.amount)}</td>
                      </tr>
                    ))}
                    {!week.won.length && (
                      <tr>
                        <td colSpan={4} className="py-2 text-ink2">
                          Sin ventas ganadas esta semana.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <p className="mt-1 text-sm font-semibold">Total {money(week.sales)}</p>
              </div>
            )}
            <button type="button" className="block text-sm font-semibold text-dyn underline-offset-2 hover:underline" onClick={openDash}>
              Abrir Dashboard de la semana →
            </button>
          </section>

          <section aria-labelledby="rank-title" className="space-y-2 rounded-xl border border-line bg-white p-4">
            <h2 id="rank-title" className="text-lg font-semibold">
              ¿Cómo voy frente a mi zona?
            </h2>
            {ranking.alone ? (
              <p className="text-sm text-ink2">Sin compañeros en esta zona.</p>
            ) : (
              <>
                <p className="text-sm text-ink2">
                  Ventas ganadas de la semana · {user?.team}. Solo cifras agregadas.
                </p>
                <ol className="space-y-2">
                  {ranking.board.map((r) => {
                    const self = r.name === profile
                    const place = 1 + ranking.board.filter((x) => x.sales > r.sales).length
                    return (
                      <li key={r.id} className={`rounded-lg border p-2 ${self ? 'border-ops bg-steel/60' : 'border-line'}`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium">
                            {place}. {r.name}
                            {self && <strong> · Tú</strong>}
                          </span>
                          <span>{money(r.sales)}</span>
                        </div>
                        <p className="text-xs text-ink2">{r.goal.valid ? `${r.goal.pctText} de su meta semanal` : 'Sin meta definida'}</p>
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
          </section>
        </div>
      </section>
    </div>
  )
}
