import { isSalesRep } from '../lib/roles.js'
import { useState } from 'react'
import { useCRM, roles } from './salesContext'
import { Icon } from './Icons'
import { shift, startOfWeek, summary, shortDate, stages, isOpen, total, audience } from '../lib/sales'
import { CurrencyToggle } from './Currency'
import { matchesQuery, queryDigits } from '../lib/person'
import { classifyTasks } from '../lib/tasks'
import { progress } from '../lib/myday'
import { norm } from '../lib/text'
import { btnPrimary, btnSecondary } from '../lib/ui'
const nav = [
  ['leads', 'Contactos', 'users'],
  ['deals', 'Oportunidades', 'target'],
  ['tasks', 'Actividades', 'calendar'],
  ['clients', 'Empresas', 'building'],
  ['mail', 'Correos masivos', 'mail'],
  ['dash', 'Dashboard', 'chart'],
]
const closures = (n) => n + (n === 1 ? ' cierre' : ' cierres')

export function Header({ scenario }) {
  const { tab, go, profile, users, setProfile, guard, remote } = useCRM()
  return (
    <header className="crm-header on-dark">
      <div className="brandmark">
        <img className="brand-logo" src="/LOGO_ASIAROBOTICA.png" alt="Asia Robótica" />
        <small>CRM</small>
      </div>
      <nav aria-label="Navegación principal">
        {nav.map(([id, label, icon]) => (
          <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </nav>
      <div className="profile">
        <CurrencyToggle />
        {scenario}
        {(!remote||remote.me.role==="Sistemas") && <button
          aria-label="Configuración de sistemas"
          title="Configuración"
          aria-current={tab === 'admin' ? 'page' : undefined}
          onClick={() =>
            guard(() => {
              setProfile('Sistemas')
              go('admin', null, 'Sistemas')
            })
          }
        >
          <Icon name="settings" />
        </button>}
        {remote?<span>{remote.me.name}</span>:<label title="Simular un perfil">
          <span className="portrait">{profile.slice(0, 2).toUpperCase()}</span>
          <span className="who">{profile}</span>
          <Icon name="chevron" />
          <select
            aria-label="Simular perfil"
            value={profile}
            onChange={(e) => {
              const val = e.target.value
              guard(() => {
                setProfile(val)
                go(
                  users.some((u) => u.name === val)
                    ? 'leads'
                    : val === 'Sistemas'
                      ? 'admin'
                      : val === 'Mercadotecnia'
                        ? 'mail'
                        : 'dash',
                  null,
                  val,
                )
              })
            }}
          >
            {roles.slice(1).map((r) => (
              <option key={r}>{r}</option>
            ))}
            {users
              .filter((u) => u.active && isSalesRep(u))
              .map((u) => (
                <option key={u.id} value={u.name}>
                  {u.role} · {u.name}
                </option>
              ))}
          </select>
        </label>}
      </div>
    </header>
  )
}
export const Btn = ({ children, onClick, primary = false, ...props }) => (
  <button type="button" className={primary ? btnPrimary : btnSecondary} onClick={onClick} {...props}>
    {children}
  </button>
)
function Title({ title, subtitle, children }) {
  return (
    <div className="section-title">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="actions">{children}</div>
    </div>
  )
}
function Select({ name, value, items, onChange }) {
  return (
    <select aria-label={name} className="control" value={value} onChange={(e) => onChange(e.target.value)}>
      {items.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  )
}
function ContactLink({ id }) {
  const { contacts, go } = useCRM()
  return (
    <button className="text-action" onClick={() => go('leads', id)}>
      {contacts.get(id)?.nombre}
    </button>
  )
}
export function ContactSales({ lead }) {
  const { deals, show, money } = useCRM()
  const mine = deals.filter((d) => d.lead === lead.id)
  const open = (kind, deal) => show(kind, { lead: lead.id, deal })
  return (
    <div className="contact-sales">
      <button className="text-action" onClick={() => open('contact')}>
        Editar correo, empresa y preferencias
      </button>
      <div className="spread">
        <strong>Oportunidades ({mine.length})</strong>
        <button className="text-action" onClick={() => open('deal')}>
          + Nueva oportunidad
        </button>
      </div>
      {mine.map((d) => (
        <button key={d.id} className="mini-deal" onClick={() => open(isOpen(d) ? 'deal' : 'receipt', d)}>
          <span>
            {d.title}
            <small>
              {d.stage} · {d.owner}
            </small>
          </span>
          <strong>{money(d.amount)}</strong>
        </button>
      ))}
      {lead.celular && (
        <button className="wa" onClick={() => open('chat')}>
          <Icon name="message" />
          WhatsApp · Simular conversación
        </button>
      )}
      {lead.extra && (
        <small>
          {lead.extra.label} · {lead.extra.value}
        </small>
      )}
    </div>
  )
}
export function Pulse({ leads }) {
  const { deals, go, today, scope, now, group, money } = useCRM()
  const open = deals.filter((d) => isOpen(d) && scope(d.owner))
  const mine = deals.filter((d) => scope(d.owner))
  const won = summary(mine, 'Semana', today)
  const tasks = leads.flatMap((l) => l.tareas.filter((t) => scope(t.owner ?? l.responsable)))
  const info = classifyTasks(tasks, now)
  const count = info.today.length
  const late = info.overdue.length
  return (
    <div className="pulse">
      {[
        ['calendar', 'Para hoy', count, 'por vencer · ' + late + (late === 1 ? ' vencida' : ' vencidas'), 'tasks'],
        [
          'target',
          'En negociación',
          open.filter((d) => d.stage === 'Negociación').length,
          'oportunidades',
          'deals',
        ],
        ['chart', 'Ganado esta semana', money(won.sales), closures(won.won.length), 'dash'],
      ].map(([ic, label, val, sub, page]) => (
        <button key={ic} onClick={() => go(page, null, false, group)} aria-label={`${label}: ${val}, ${sub.replace(' · ', ', ')}`}>
          <span className="metric-icon">
            <Icon name={ic} />
          </span>
          <span>
            <small>{label}</small>
            <strong>{val}</strong>
            <em>{sub}</em>
          </span>
        </button>
      ))}
    </div>
  )
}
export function Commercial() {
  const { tab } = useCRM()
  const Screen = { deals: Deals, tasks: Calendar, clients: Companies, dash: Dashboard, mail: Mail, admin: Admin }[
    tab
  ]
  return (
    <section className="workspace">
      <Screen />
    </section>
  )
}
function Scope() {
  const { group, setGroup, users } = useCRM()
  return (
    <Select
      name="Cartera"
      value={group}
      onChange={setGroup}
      items={[
        'Toda la fuerza comercial',
        ...new Set(users.filter((u) => isSalesRep(u)).map((u) => 'Zona · ' + u.team)),
        ...users.filter((u) => isSalesRep(u)).map((u) => u.name),
        'Sin asignar',
      ]}
    />
  )
}
function Deals() {
  const { deals, scope, show, contacts, today, money, usdRate } = useCRM()
  const [search, set] = useState('')
  const [period, setPeriod] = useState('Todas las fechas')
  const rows = deals.filter(
    (d) =>
      scope(d.owner) &&
      norm(d.title + ' ' + contacts.get(d.lead)?.nombre).includes(norm(search)) &&
      (period === 'Todas las fechas' || inRange(d, period, today)),
  )
  function inRange(d, period, today) {
    const date = isOpen(d) ? d.due : d.closed
    return period === 'Semana actual'
      ? date >= startOfWeek(today) && date <= shift(startOfWeek(today), 6)
      : date.slice(0, 7) === today.slice(0, 7)
  }
  return (
    <>
      <Title title="Oportunidades" subtitle={`Propuestas en ${usdRate ? 'USD' : 'MXN'} por fecha prevista o cierre real.`}>
        <Scope />
        <Btn primary onClick={() => show('deal')}>
          + Nueva oportunidad
        </Btn>
      </Title>
      <div className="actions">
        <input
          className="control"
          aria-label="Buscar oportunidad"
          placeholder="Contacto o máquina"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        <Select
          name="Fecha de cierre"
          items={['Todas las fechas', 'Semana actual', 'Mes actual']}
          value={period}
          onChange={setPeriod}
        />
      </div>
      <div className="pipeline">
        {stages.map((stage, i) => {
          const list = rows.filter((d) => d.stage === stage)
          return (
            <section key={stage}>
              <div className={'column-title phase' + i}>
                <strong>
                  {stage} · {list.length}
                </strong>
                <span>{money(total(list))}</span>
              </div>
              {list.map((d) => (
                <article className="deal" key={d.id}>
                  <ContactLink id={d.lead} />
                  <h3>{d.title}</h3>
                  <strong>{money(d.amount)}</strong>
                  <small>
                    {d.owner} · {shortDate(d.closed || d.due)}
                  </small>
                  <button
                    className="text-action"
                    onClick={() => show(isOpen(d) ? 'deal' : 'receipt', { lead: d.lead, deal: d })}
                  >
                    {isOpen(d) ? 'Gestionar trato' : 'Ver cierre'} →
                  </button>
                  {isOpen(d) && (
                    <button
                      className="agenda-link"
                      aria-label={'Agendar ' + d.title}
                      title="Agendar"
                      onClick={() => show('task', { lead: d.lead, deal: d })}
                    >
                      <Icon name="calendar" />
                    </button>
                  )}
                </article>
              ))}
              {!list.length && <small>Sin oportunidades</small>}
            </section>
          )
        })}
      </div>
    </>
  )
}
function Calendar() {
  const { leads, scope, show, today, deals } = useCRM()
  const [date, setDate] = useState(today),
    [mode, setMode] = useState('Semana')
  const start = startOfWeek(date)
  const all = leads
    .flatMap((l) => l.tareas.map((t) => ({ ...t, lead: l.id, owner: t.owner ?? l.responsable })))
    .filter((t) => scope(t.owner))
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))
  const now = new Date()
  const days = mode === 'Semana' ? Array.from({ length: 7 }, (_, i) => shift(start, i)) : [mode]
  const [limit, more] = useState(20)
  return (
    <>
      <Title title="Actividades" subtitle="Agenda de contactos y oportunidades">
        <Scope />
        <Btn primary onClick={() => show('task', { date })}>
          + Agendar
        </Btn>
      </Title>
      <div className="spread">
        <div className="actions">
          <Btn
            onClick={() => {
              setMode('Semana')
              setDate(today)
            }}
          >
            Hoy
          </Btn>
          <Btn
            aria-label="Semana anterior"
            onClick={() => {
              setMode('Semana')
              setDate(shift(date, -7))
            }}
          >
            ‹
          </Btn>
          <strong>
            {shortDate(start)} – {shortDate(shift(start, 6))} {shift(start, 6).slice(0, 4)}
          </strong>
          <Btn
            aria-label="Semana siguiente"
            onClick={() => {
              setMode('Semana')
              setDate(shift(date, 7))
            }}
          >
            ›
          </Btn>
        </div>
        <Select
          name="Vista de agenda"
          items={['Semana', 'Vencidas', 'Todas']}
          value={mode}
          onChange={setMode}
        />
      </div>
      <div className={days.length === 7 ? 'week-grid' : 'agenda-list'}>
        {days.map((key) => {
          const rows = all.filter(
            (t) =>
              key === 'Todas' ||
              (key === 'Vencidas' ? new Date(t.fechaHora) < now : t.fechaHora.startsWith(key)),
          )
          return (
            <section key={key} className={key === today ? 'today' : ''}>
              <h3>
                {days.length === 7 ? (
                  <button onClick={() => show('task', { date: key })}>
                    {new Date(key + 'T12:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' })}{' '}
                    ＋
                  </button>
                ) : (
                  key
                )}{' '}
                <small>{rows.length}</small>
              </h3>
              {rows.slice(0, limit).map((t) => (
                <article className={'task ' + (new Date(t.fechaHora) < now ? 'late' : '')} key={t.id}>
                  <small>
                    {days.length === 1 && shortDate(t.fechaHora.slice(0, 10))} {t.fechaHora.slice(11)}{' '}
                    {new Date(t.fechaHora) < now ? '· Vencida' : ''}
                  </small>
                  <ContactLink id={t.lead} />
                  <p>{t.accion}</p>
                  <small>
                    {[deals.find((d) => d.id === t.deal)?.title, t.owner || 'Sin asignar']
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                  <button className="text-action" onClick={() => show('task', { lead: t.lead, task: t })}>
                    Gestionar →
                  </button>
                </article>
              ))}
              {rows.length > limit && <Btn onClick={() => more(limit + 20)}>Ver más</Btn>}
              {!rows.length && <small>Sin pendientes</small>}
            </section>
          )
        })}
      </div>
    </>
  )
}
function Companies() {
  const { leads, deals, scope, show, remote, group, assignDemoCompany, money } = useCRM()
  const [query, search] = useState('')
  const [selected, select] = useState(null)
  const [editing, edit] = useState(null)
  const [notice, notify] = useState('')
  const visible = leads.filter(l => scope(l.responsable))
  const catalog = remote?.companies ?? [...new Set(leads.map(l => l.empresa).filter(Boolean))].map(name => ({id:name,name}))
  const groups = new Map(catalog.map(c => [c.id, {...c, members:[]}]))
  const unassigned = {id:'',name:'Sin empresa',members:[]}
  for (const l of visible) (groups.get(remote ? l.companyId : l.empresa) ?? unassigned).members.push(l)
  const rows = [...groups.values(),unassigned].filter(c =>
    (c.members.length || (c.id && group === 'Toda la fuerza comercial') || c.id === selected && c.id) &&
    (norm(c.name).includes(norm(query)) || c.members.some(l => matchesQuery(l,norm(query),queryDigits(query)))))
  const current = rows.find(c => c.id === selected) ?? rows[0]
  const canWrite = remote?.me.role !== 'Mercadotecnia'
  const canRename = remote && ['Sistemas','Gerencia'].includes(remote.me.role)
  const wins = new Map()
  for (const d of deals.filter(d => d.stage === 'Ganada')) {
    if (!wins.has(d.lead)) wins.set(d.lead,[])
    wins.get(d.lead).push(d)
  }
  async function saveCompany(e) {
    e.preventDefault()
    const name = new FormData(e.currentTarget).get('name').trim()
    if (!name) return notify('Escribe el nombre de la empresa.')
    const result = await remote.save(editing.id ? 'companies/'+editing.id : 'companies',{name},editing.id ? 'PATCH' : 'POST')
    if (result) {
      search('')
      select(result.id)
      edit(null)
      notify(editing.id ? 'Nombre actualizado.' : 'Empresa creada. Ya puedes asignar contactos.')
    }
  }
  async function assign(l, company) {
    if (!l || (l.empresa && !window.confirm(company
      ? '¿Mover a '+l.nombre+' de '+l.empresa+' a '+company.name+'?'
      : '¿Desvincular a '+l.nombre+' de '+l.empresa+'? El contacto se conservará.'))) return
    if (remote) {
      if (!await remote.save('leads/'+l.id,{companyId:company?.id ?? null},'PATCH')) return
    } else assignDemoCompany(l.id,company?.name ?? '')
    search('')
    select(company?.id ?? '')
    notify(company ? l.nombre+' se asignó a '+company.name+'.' : 'Contacto desvinculado.')
  }
  return (
    <>
      <Title title="Empresas" subtitle="Consulta los contactos y las compras de cada empresa.">
        <Scope />
        <input type="search" aria-label="Buscar empresa o contacto" placeholder="Empresa, contacto o celular" className="control"
          value={query} onChange={e => search(e.target.value)} />
        {remote && canWrite && <Btn primary onClick={() => {edit({name:''}); notify('')}}>Nueva empresa</Btn>}
      </Title>
      {editing && <form key={editing.id ?? 'new'} className="surface mb-4" onSubmit={saveCompany}>
        <label className="form-field">Nombre de la empresa
          <input autoFocus required name="name" defaultValue={editing.name} />
        </label>
        <div className="actions">
          <Btn primary type="submit" disabled={remote.busy}>{editing.id ? 'Guardar nombre' : 'Crear empresa'}</Btn>
          <Btn onClick={() => edit(null)}>Cancelar</Btn>
        </div>
      </form>}
      {notice && <p role="status" className="mb-3 text-sm text-ink2">{notice}</p>}
      {current ? <div className="grid items-start gap-4 lg:grid-cols-[minmax(230px,1fr)_2fr]">
        <div className="surface max-h-[45vh] overflow-y-auto lg:max-h-[70vh]">
          {rows.map(c => <button key={c.id} type="button" aria-pressed={current.id===c.id}
            className="flex items-center justify-between gap-3 rounded-lg p-3 text-left hover:bg-steel aria-pressed:bg-navy aria-pressed:text-white"
            onClick={() => {select(c.id); notify('')}}>
            <span className="font-semibold [overflow-wrap:anywhere]">{c.name}</span>
            <span className="text-sm tabular-nums">{c.members.length}</span>
          </button>)}
        </div>
        <section className="surface min-w-0 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2>{current.name}</h2><small>{current.members.length} {current.members.length===1?'contacto':'contactos'}</small></div>
            {canRename && current.id && <Btn onClick={() => edit(current)}>Editar nombre</Btn>}
          </div>
          {canWrite && current.id && <form className="flex flex-wrap gap-2" key={current.id} onSubmit={e => {
            e.preventDefault()
            assign(visible.find(l => l.id===e.currentTarget.elements.contact.value),current)
          }}>
            <select className="control min-w-0 max-w-full flex-1" required name="contact" aria-label="Contacto para asignar" defaultValue="">
              <option value="">Selecciona un contacto</option>
              {visible.filter(l => !current.members.includes(l)).map(l =>
                <option key={l.id} value={l.id}>{l.nombre} · {l.celular} · {l.empresa || 'Sin empresa'}</option>)}
            </select>
            <Btn primary type="submit" disabled={remote?.busy}>Asignar contacto</Btn>
          </form>}
          {!current.members.length && <p>Aún no hay contactos en esta selección.</p>}
          {current.members.map(l => {
            const purchases = wins.get(l.id) ?? []
            return <article key={l.id} className="grid gap-2 border-t border-line py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ContactLink id={l.id} />
                <small>{l.estatus} · {l.responsable || 'Sin asignar'}</small>
              </div>
              <p className="text-sm">{[l.celular,l.email].filter(Boolean).join(' · ')}</p>
              {!!purchases.length && <details>
                <summary className="cursor-pointer text-sm font-semibold">{money(total(purchases))} · {purchases.length===1?'1 compra':purchases.length+' compras'}</summary>
                {purchases.map(d => <p key={d.id}>{d.title} · {shortDate(d.closed)}</p>)}
              </details>}
              {canWrite && <div className="actions">
                <Btn onClick={() => show('deal',{lead:l.id})}>{purchases.length?'Recompra':'Oportunidad'}</Btn>
                <Btn onClick={() => show('task',{lead:l.id})}>Agendar</Btn>
                <Btn onClick={() => show('contact',{lead:l.id})}>Editar contacto</Btn>
                {current.id && <button type="button" className="text-action" onClick={() => assign(l,null)}>Desvincular</button>}
              </div>}
            </article>
          })}
        </section>
      </div> : <p>No hay empresas ni contactos para esta selección.</p>}
    </>
  )
}
function Dashboard() {
  const { deals, users, scope, today, show, profile, go, dashStart, money, usdRate } = useCRM()
  const [period, set] = useState(dashStart)
  const reps = users.filter((u) => isSalesRep(u) && scope(u.name))
  const rows = deals.filter((d) => scope(d.owner))
  const { sales, won } = summary(rows, period, today)
  const goalKey = period === 'Semana' ? 'week' : 'goal'
  const target = period === 'Hoy' ? 0 : reps.filter((r) => r.active).reduce((s, r) => s + r[goalKey], 0)
  const tg = progress(sales, target)
  const open = rows.filter(isOpen)
  const board = reps
    .map((r) => ({
      ...r,
      ...summary(
        rows.filter((d) => d.owner === r.name),
        period,
        today,
      ),
    }))
    .sort((a, b) => b.sales - a.sales)
  return (
    <>
      <Title
        title="Dashboard comercial"
        subtitle={
          'Corte al ' +
          new Date().toLocaleDateString('es-MX', { dateStyle: 'long' }) +
          ' · Ventas ganadas en ' + (usdRate ? 'USD' : 'MXN')
        }
      >
        <Scope />
        {['Gerencia','Sistemas'].includes(profile) && <Btn onClick={() => show('goals')}>Editar metas</Btn>}
      </Title>
      <div className="kpis">
        {['Hoy', 'Semana', 'Mes'].map((label) => {
          const s = summary(rows, label, today)
          return (
            <button
              className={label === period ? 'selected' : ''}
              key={label}
              onClick={() => set(label)}
              aria-pressed={period === label}
            >
              <small>
                {label === 'Hoy' ? 'Ventas de hoy' : label === 'Semana' ? 'Semana actual' : 'Mes actual'} ·{' '}
                {closures(s.won.length)}
              </small>
              <strong>{money(s.sales)}</strong>
            </button>
          )
        })}
        <button onClick={() => go('deals')}>
          <small>Cartera abierta · {open.length} tratos ↗</small>
          <strong>{money(total(open))}</strong>
        </button>
      </div>
      <div className="duo">
        <section className="surface">
          <div className="spread">
            <h2>Avance por asesor</h2>
            <small>
              {period} · {shortDate(today)}
            </small>
          </div>
          {tg.valid && (
            <>
              <div className="goal">
                <strong>{tg.pctText}</strong> de {money(target)} ·{' '}
                {tg.reached ? 'Meta alcanzada' : 'Faltan ' + money(tg.shortfall)}
              </div>
              <progress aria-label="Avance de la cartera" aria-valuetext={`${tg.pctText}. ${tg.reached ? 'Meta alcanzada' : 'Faltan ' + money(tg.shortfall)}`} max={100} value={tg.bar} />
            </>
          )}
          {board.map((r, i) => (
            <div key={r.id} className="rep">
              <div className="spread">
                <b>
                  {i + 1}. {r.name} <small>{r.team}</small>
                </b>
                <span>{money(r.sales)}</span>
              </div>
              {period !== 'Hoy' && r.active ? (
                (() => {
                  const g = progress(r.sales, r[goalKey])
                  return g.valid ? (
                    <>
                      <progress aria-label={r.name} aria-valuetext={`${g.pctText}. ${g.reached ? 'Meta alcanzada' : 'Faltan ' + money(g.shortfall)}`} max={100} value={g.bar} />
                      <small>
                        {g.pctText} de {money(g.goal)} · {g.reached ? 'meta alcanzada' : 'faltan ' + money(g.shortfall)} ·{' '}
                        {closures(r.won.length)}
                      </small>
                    </>
                  ) : (
                    <small>Sin meta definida · {closures(r.won.length)}</small>
                  )
                })()
              ) : (
                <small>{closures(r.won.length)}</small>
              )}
            </div>
          ))}
          <small>
            Semana desde el lunes. Metas de asesores activos. Los cierres se atribuyen a quien ganó el trato.
          </small>
        </section>
        <section className="surface">
          <h2>Cierres · {period.toLowerCase()}</h2>
          {won
            .sort((a, b) => b.closed.localeCompare(a.closed))
            .map((d) => (
              <div key={d.id} className="rep spread">
                <div>
                  <ContactLink id={d.lead} />
                  <small>
                    {d.title} · {shortDate(d.closed)} · {d.owner}
                  </small>
                </div>
                <strong>{money(d.amount)}</strong>
              </div>
            ))}
          {!won.length && <p>Aún no hay cierres en este periodo.</p>}
          <h2>Por cerrar</h2>
          {open
            .sort((a, b) => a.due.localeCompare(b.due))
            .slice(0, 5)
            .map((d) => (
              <div key={d.id} className="rep spread">
                <div>
                  <ContactLink id={d.lead} />
                  <small>
                    {shortDate(d.due)} · {d.stage}
                  </small>
                </div>
                <button className="text-action" onClick={() => show('deal', { deal: d, lead: d.lead })}>
                  {money(d.amount)} →
                </button>
              </div>
            ))}
        </section>
      </div>
    </>
  )
}
function Mail() {
  const { leads, deals, config, campaigns, show } = useCRM()
  const [segment, set] = useState('Leads')
  const rows = audience(leads, deals, segment)
  return (
    <>
      <Title title="Correos masivos" subtitle="Mercadotecnia · Simulador sin envío externo" />
      <div className="duo">
        <section className="surface">
          <h2>Preparar campaña</h2>
          <p>Remitente de prueba · {config.sender}</p>
          <Select
            name="Audiencia"
            items={['Leads', 'Clientes', 'Corte CNC', 'Grabado CNC', 'Todos']}
            value={segment}
            onChange={set}
          />
          <div className="goal">
            <strong>{rows.length}</strong> destinatarios únicos
          </div>
          <p>Se excluyen bajas, correos repetidos y contactos sin correo. Interés según la captura inicial.</p>
          {rows.slice(0, 4).map((l) => (
            <div key={l.id} className="spread">
              <ContactLink id={l.id} />
              <small>{l.email}</small>
            </div>
          ))}
          <Btn
            primary
            disabled={!rows.length}
            onClick={() => show('campaign', { segment, count: rows.length })}
          >
            Redactar campaña
          </Btn>
        </section>
        <section className="surface">
          <h2>Campañas simuladas</h2>
          {!campaigns.length && <p>Todavía no hay campañas registradas.</p>}
          {campaigns.map((c) => (
            <article className="rep" key={c.id}>
              <strong>{c.subject}</strong>
              <small>
                {c.segment} · {c.count} destinatarios · {shortDate(c.date)}
              </small>
              <p>{c.body}</p>
            </article>
          ))}
        </section>
      </div>
    </>
  )
}
function Admin() {
  const { users, show, config } = useCRM()
  return (
    <>
      <Title
        title="Configuración"
        subtitle="Sistemas · Usuarios y configuración"
      >
        <Btn primary onClick={() => show('user')}>
          + Alta de usuario
        </Btn>
      </Title>
      <div className="duo">
        <section className="surface">
          <h2>Usuarios y equipos</h2>
          {users.map((u) => (
            <div className="rep spread" key={u.id}>
              <div>
                <b>{u.name}</b>
                <small>
                  {u.role} · {u.team} · {u.active ? 'Activo' : 'Baja'}{' '}
                  {u.reset ? '· Restablecimiento simulado' : ''}
                </small>
                <small>{u.email || 'Sin correo para calendario'}</small>
                {u.role === 'Asesor' && <small>Coordinador · {users.find(c => c.id === u.coordinatorId)?.name ?? 'Sin asignar'}</small>}
                {u.role === 'Coordinación' && (
                  <small>Asesores a cargo · {users.filter(a => a.coordinatorId === u.id)
                    .map(a => a.active ? a.name : a.name + ' (baja)').join(', ') || 'Ninguno'}</small>
                )}
              </div>
              <Btn onClick={() => show('user', { user: u })}>Administrar</Btn>
            </div>
          ))}
        </section>
        <section className="surface">
          <h2>Comunicación y captura</h2>
          <p>Remitente de campañas</p>
          <strong>{config.sender}</strong>
          <p>WhatsApp · Una sola línea compartida</p>
          <strong>{config.line}</strong>
          <small>Sin conexión a la API. La simulación se guarda en el historial del contacto.</small>
          <p>Campo adicional del contacto</p>
          <strong>{config.extra || 'Ninguno'}</strong>
          <Btn onClick={() => show('settings')}>Editar configuración</Btn>
        </section>
      </div>
    </>
  )
}
