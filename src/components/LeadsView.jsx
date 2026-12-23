import { isSalesRep } from '../lib/roles.js'
import { Pulse } from './Commercial'
import { ViewToggle } from './MyDay'
import {Sales} from './salesContext'
import {useContext} from 'react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Badge from './Badge'
import { Icon } from './Icons'
import LeadDetail from './LeadDetail'
import LeadForm from './LeadForm'
import Panel from './Panel'
import { STATUSES } from '../lib/data'
import { focusEditingContext, isVisible } from '../lib/focus'
import { classifyTasks, FOLLOW_VIEWS, followSortKey, matchesFollowView } from '../lib/tasks'
import { formatDateTime, norm } from '../lib/text'
import { matchesQuery, queryDigits, shareUnits } from '../lib/person'
import { normalizePhone } from '../lib/phone'
import { btnPrimary, btnSecondary, inputCls, labelCls, linkBtn } from '../lib/ui'

export const NONE = '__none__'
export const EMPTY_FILTERS = { q: '', status: '', owner: '', origin: '', follow: '' }
export const PAGE_SIZES = [25, 50, 100]

const collator = new Intl.Collator('es')
const nf = new Intl.NumberFormat('es-MX')
const SORTS = [
  { value: '', label: 'Orden predeterminado' },
  { value: 'nombre:asc', label: 'Contacto (A–Z)' },
  { value: 'nombre:desc', label: 'Contacto (Z–A)' },
  { value: 'empresa:asc', label: 'Empresa (A–Z)' },
  { value: 'empresa:desc', label: 'Empresa (Z–A)' },
  { value: 'fecha:asc', label: 'Próxima fecha (más cercana)' },
  { value: 'fecha:desc', label: 'Próxima fecha (más lejana)' },
]
const sortValue = (s) => (s ? `${s.key}:${s.dir}` : '')
const idCmp = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const handler = () => setMatches(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [query])
  return matches
}

function useNow(leads) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const onVisible = () => document.visibilityState === 'visible' && tick()
    const id = setInterval(tick, 60000)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  useEffect(() => setNow(new Date()), [leads])
  return now
}

function SharedDetails({ lead }) {
  const shares = lead.colaboradores.map(name => ({ name, units: shareUnits(lead.porcentajes?.[name]) }))
  const total = shares.reduce((sum, item) => sum + (item.units ?? 0), 0)
  const complete = shares.every(item => item.units !== null) && total <= 10000
  return (
    <>
      <h2 id="shared-title" className="text-lg font-semibold">Compartidos</h2>
      <p className="mt-1 text-sm text-ink2">{lead.nombre}</p>
      <dl className="my-5 divide-y divide-line text-sm">
        <div className="flex items-center justify-between gap-4 rounded-lg bg-steel p-3">
          <dt><span className="block text-xs text-ink2">Responsable</span>{lead.responsable || 'Sin asignar'}</dt>
          <dd className="shrink-0 font-semibold">{complete ? (10000 - total) / 100 + ' %' : 'Por definir'}</dd>
        </div>
        {shares.map(({ name, units }) => (
          <div key={name} className="flex justify-between gap-4 p-3">
            <dt>{name}</dt>
            <dd className="shrink-0 font-semibold tabular-nums">{units === null ? 'Sin definir' : units / 100 + ' %'}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

const unique = (leads, key) => [...new Set(leads.map((l) => l[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'))

function matchesField(value, selected) {
  if (!selected) return true
  return selected === NONE ? !value : value === selected
}

function FilterSelect({ id, label, value, onChange, options, noneLabel, hasNone }) {
  return (
    <div className={`min-w-0 ${id === 'f-follow' ? '@3xl:w-48' : '@3xl:w-36'}`}>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
        <option value="">Todos</option>
        {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
        {hasNone && <option value={NONE}>{noneLabel}</option>}
      </select>
    </div>
  )
}

function FollowupSummary({ info, compact }) {
  const { next, overdue, total } = info
  if (!total) return <span className="text-ink2">{compact ? 'Seguimiento: Sin programar' : 'Sin programar'}</span>
  return (
    <div className="min-w-0">
      {next ? (
        <>
          <div className="font-medium">{compact ? 'Seguimiento: ' : ''}{formatDateTime(next.fechaHora)}</div>
          <div className="line-clamp-2 [overflow-wrap:anywhere] text-xs text-ink2" title={next.accion}>{next.accion}</div>
        </>
      ) : (
        <div className="font-medium">{compact ? 'Seguimiento: ' : ''}Sin próxima acción</div>
      )}
      {overdue.length > 0 && (
        <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#FBF3DF] px-1.5 py-0.5 text-xs font-semibold text-[#6E4A12]">
          <Icon name="clock" className="h-3 w-3" />
          {overdue.length} {overdue.length === 1 ? 'vencido' : 'vencidos'}
        </span>
      )}
    </div>
  )
}

function SortTh({ label, k, sort, onSort, className = '' }) {
  const active = sort?.key === k
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={`px-4 py-1 font-semibold ${className}`}>
      <button type="button" onClick={() => onSort(k)} className="-mx-2 inline-flex min-h-[40px] items-center gap-1 rounded-md px-2 hover:bg-black/5">
        {label}
        <span aria-hidden="true" className="w-3 text-xs">{active ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</span>
      </button>
    </th>
  )
}

export default function LeadsView({ initialId, onReturnDay, leads, filters, setFilters, listState, setListState, scrollRef, guard, onDirtyChange, onCreate, lookup, onUpdateLead, onAddInteraction, onAddFollowup }) {
  const [panel, setPanel] =   useState(initialId==='new'?{mode:'new',phone:''}:initialId?{mode:'detail',id:initialId}:null)
    const {deals,users,scope,group,show,advisor,remote}=useContext(Sales)
  const customers=useMemo(()=>new Set(deals.filter(d=>d.stage==='Ganada').map(d=>d.lead)),[deals])
  const [notice, setNotice] = useState(null)
  const sharedDialog = useRef(null)
  const [sharedLead, setSharedLead] = useState(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const openerRef = useRef(null)
  const newBtnRef = useRef(null)
  const filtersBtnRef = useRef(null)
  const listRef = useRef(null)
  const outerRef = useRef(null)
  const mobile = useMediaQuery('(max-width: 1023px)')
  const now = useNow(leads)

  useLayoutEffect(() => {
    if (listRef.current) listRef.current.scrollTop = scrollRef.current.list
    if (outerRef.current) outerRef.current.scrollTop = scrollRef.current.outer
    const id = scrollRef.current.focusId
    if (id) listRef.current?.querySelector(`[data-lead-open="${CSS.escape(id)}"]`)?.focus({ preventScroll: true })
  }, [scrollRef])

  const statusOptions = useMemo(() => (remote?.catalogs.statuses??STATUSES).filter((s) => leads.some((l) => l.estatus === s)), [leads])
  const ownerOptions = useMemo(() => [...new Set([...users.filter(u=>isSalesRep(u)).map(u=>'Zona · '+u.team),...unique(leads,'responsable'),...users.filter(u=>isSalesRep(u)).map(u=>u.name)])], [leads,users])
  const originOptions = useMemo(() => unique(leads, 'origen'), [leads])
  const hasNoOrigin = leads.some((l) => !l.origen)

  const infoCache = useMemo(() => new WeakMap(), [now])
  const infoOf = (l) => {
    let i = infoCache.get(l)
    if (!i) {
      i = classifyTasks(l.tareas, now)
      infoCache.set(l, i)
    }
    return i
  }

  const failing = (l, f = filters) => {
    const needle = norm(f.q)
    const bad = []
    if (needle && !matchesQuery(l, needle, queryDigits(f.q))) bad.push('q')
    if (f.status && l.estatus !== f.status) bad.push('status')
    if (!scope(l.responsable)) bad.push('owner')
    if (!matchesField(l.origen, f.origin)) bad.push('origin')
    if (f.follow && !matchesFollowView(infoOf(l), f.follow)) bad.push('follow')
    return bad
  }

  // Una sola secuencia: filtrar el escenario completo, ordenar y al final extraer la página.
  const sort = listState.sort
  const sorted = useMemo(() => {
    const needle = norm(filters.q)
    const digits = queryDigits(filters.q)
    const rows = leads.filter((l) => {
      if (needle && !matchesQuery(l, needle, digits)) return false
      if (filters.status && l.estatus !== filters.status) return false
      if (!scope(l.responsable)) return false
      if (!matchesField(l.origen, filters.origin)) return false
      return !filters.follow || matchesFollowView(infoOf(l), filters.follow)
    })
    if (sort) {
      const m = sort.dir === 'asc' ? 1 : -1
      if (sort.key === 'fecha') {
        const keyed = rows.map((l) => ({ l, k: infoOf(l).next?.fechaHora ?? null }))
        keyed.sort((a, b) => {
          if (a.k === b.k) return idCmp(a.l, b.l)
          if (a.k === null) return 1
          if (b.k === null) return -1
          return (a.k < b.k ? -1 : 1) * m
        })
        return keyed.map((x) => x.l)
      }
      const field = sort.key === 'nombre' ? 'nombre' : 'empresa'
      return rows.sort((a, b) => collator.compare(a[field], b[field]) * m || idCmp(a, b))
    }
    if (!filters.follow) return rows
    return rows
      .map((l, i) => ({ l, i, k: followSortKey(infoOf(l), filters.follow) }))
      .sort((a, b) => (a.k ?? '').localeCompare(b.k ?? '') || a.i - b.i)
      .map((x) => x.l)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, filters, sort, infoCache, users, group])

  const total = leads.length
  const matches = sorted.length
  const size = listState.size
  const pages = Math.max(1, Math.ceil(matches / size))
  const page = Math.min(listState.page, pages)
  const from = matches ? (page - 1) * size + 1 : 0
  const to = Math.min(page * size, matches)
  const pageRows = useMemo(() => sorted.slice(from - 1 < 0 ? 0 : from - 1, to), [sorted, from, to])
  const followLabel = FOLLOW_VIEWS.find((v) => v.value === filters.follow)?.label
  const chipDefs = {
    q: { label: `Búsqueda: «${filters.q.trim()}»`, short: 'Búsqueda' },
    status: { label: `Estatus: ${filters.status}`, short: 'Estatus' },
    owner: { label: `Responsable: ${filters.owner === NONE ? 'Sin asignar' : filters.owner}`, short: 'Responsable' },
    origin: { label: `Origen: ${filters.origin === NONE ? 'Sin especificar' : filters.origin}`, short: 'Origen' },
    follow: { label: `Seguimiento: ${followLabel}`, short: 'Seguimiento' },
  }
  const chips = ['q', 'status', 'owner', 'origin', 'follow']
    .filter((k) => (k === 'q' ? filters.q.trim() : filters[k]))
    .map((k) => ({ key: k, ...chipDefs[k] }))
  const activeFilterCount = [filters.status, filters.owner, filters.origin, filters.follow].filter(Boolean).length
  const hasCriteria = chips.length > 0

  const resetTop = () => {
    if (listRef.current) listRef.current.scrollTop = 0
    scrollRef.current.list = 0
  }
  const changeFilters = (updater) => {
    setFilters(updater)
    setListState((s) => ({ ...s, page: 1 }))
    resetTop()
  }
  const setField = (key) => (value) => changeFilters((f) => ({ ...f, [key]: value }))
  const clearFilters = () => changeFilters(EMPTY_FILTERS)
  const pendingFocus = useRef(null)
  const goPage = (p, focusId = null) => {
    pendingFocus.current = focusId
    setListState((s) => ({ ...s, page: Math.min(Math.max(1, p), pages) }))
    resetTop()
  }
  const setSort = (next) => {
    setListState((s) => ({ ...s, sort: next, page: 1 }))
    resetTop()
  }
  const cycleSort = (key) => {
    if (sort?.key !== key) setSort({ key, dir: 'asc' })
    else setSort(sort.dir === 'asc' ? { key, dir: 'desc' } : null)
  }
  const changeSize = (newSize) => {
    const firstId = pageRows[0]?.id
    const idx = firstId ? sorted.findIndex((l) => l.id === firstId) : 0
    setListState((s) => ({ ...s, size: newSize, page: Math.floor(Math.max(idx, 0) / newSize) + 1 }))
  }
  const [jump, setJump] = useState('')
  const submitJump = (e) => {
    e.preventDefault()
    const n = Number.parseInt(jump, 10)
    if (Number.isFinite(n)) goPage(n)
    setJump('')
  }

  useEffect(() => {
    const id = pendingFocus.current
    if (!id) return
    pendingFocus.current = null
    const el = listRef.current?.querySelector(`[data-lead-open="${CSS.escape(id)}"]`)
    el?.focus()
  })

  const restoreFocus = () => {
    const el = openerRef.current
    requestAnimationFrame(() => (isVisible(el) ? el : newBtnRef.current)?.focus())
  }

  const openLead = (id, el, intent = null) => {
    if (panel?.mode === 'detail' && panel.id === id && !intent) return focusEditingContext()
    guard(() => {
      openerRef.current = el
      scrollRef.current.focusId = id
      setNotice(null)
      setPanel({ mode: 'detail', id, intent })
    })
  }
  const openNew = (el) => {
    if (panel?.mode === 'new') return focusEditingContext()
    // Un número completo buscado sin resultados se precarga en el alta.
    const q = normalizePhone(filters.q)
    const phone = q.state === 'valid' && matches === 0 && queryDigits(filters.q) ? q.display : ''
    guard(() => {
      openerRef.current = el
      setNotice(null)
      setPanel({ mode: 'new', phone })
    })
  }
  const closePanel = () => guard(() => {
    if (onReturnDay && panel?.id === initialId) return onReturnDay()
    setPanel(null)
    setNotice(null)
    restoreFocus()
  })

  const showResults = () => {
    setFiltersOpen(false)
    requestAnimationFrame(() => filtersBtnRef.current?.focus())
  }

  const selected = panel?.mode === 'detail' ? leads.find((l) => l.id === panel.id) : null
  const excluded = selected ? failing(selected).map((k) => ({ key: k, ...chipDefs[k] })) : []
  const selIndex = selected && excluded.length === 0 ? sorted.findIndex((l) => l.id === selected.id) : -1
  const selPage = selIndex >= 0 ? Math.floor(selIndex / size) + 1 : 0
  const goToLead = () => {
    const go = () => {
      if (mobile) {
        setPanel(null)
        setNotice(null)
      }
      goPage(selPage, selected.id)
    }
    if (mobile) guard(go)
    else go()
  }
  const offPage = selPage && selPage !== page ? { page: selPage, onGo: goToLead } : null
  const removeCriterion = (key) => {
    setField(key)('')
    requestAnimationFrame(() => document.getElementById('panel-title')?.focus())
  }

  const handleCreate = async (data) => {
    const res = await onCreate(data)
    if (!res.ok) return res
    const lead = res.lead
    setNotice({ id: lead.id, text: `Contacto «${lead.nombre}» guardado.` })
    setPanel({ mode: 'detail', id: lead.id })
    return res
  }

  return (
    <div className="flex min-h-0 flex-1">
      <div
        ref={outerRef}
        onScroll={(e) => { scrollRef.current.outer = e.currentTarget.scrollTop }}
        className="@container min-w-0 flex-1 overflow-y-auto"
      >
        <section aria-labelledby="leads-title" className="flex h-full flex-col gap-3 p-4 @3xl:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex min-w-0 items-baseline gap-3">
              <h1 id="leads-title" className="text-2xl font-semibold">Contactos</h1>
              <span role="status" aria-live="polite" className="text-sm text-ink2">
                {hasCriteria ? `${nf.format(matches)} de ${nf.format(total)}` : nf.format(total)} contactos
              </span>
              <span aria-live="polite" className="sr-only">{matches ? `Mostrando ${from} a ${to} de ${matches}. Página ${page} de ${pages}.` : 'Sin resultados.'}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {advisor&&<ViewToggle/>}
              {!panel&&<button type="button" onClick={()=>show('inbox')} className={btnSecondary}><Icon name="message" className="h-4 w-4"/>WhatsApp</button>}
              <button ref={newBtnRef} type="button" onClick={(e) => openNew(e.currentTarget)} className={btnPrimary}>
              <Icon name="plus" className="h-4 w-4" /> Nuevo contacto
            </button></div>
          </div>

          {!panel&&<Pulse leads={leads}/>}
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1 basis-56">
              <div className="mb-1 flex items-baseline gap-2">
                <label htmlFor="lead-search" className="text-sm font-medium">Buscar contactos</label>
                <span id="lead-search-help" className="text-xs text-ink2">Nombre, empresa o celular</span>
              </div>
              <div className="relative">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink2" />
                <input id="lead-search" type="search" value={filters.q} onChange={(e) => setField('q')(e.target.value)} aria-describedby="lead-search-help" autoComplete="off" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <button ref={filtersBtnRef} type="button" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} aria-controls="lead-filters" className={`${btnSecondary} @3xl:hidden`}>
              <Icon name="filter" className="h-4 w-4" /> Filtros{activeFilterCount ? ` (${activeFilterCount})` : ''}
            </button>
            <div id="lead-filters" className={`${filtersOpen ? 'grid' : 'hidden'} w-full grid-cols-2 gap-3 @3xl:flex @3xl:w-auto`}>
              <FilterSelect id="f-follow" label="Seguimiento" value={filters.follow} onChange={setField('follow')} options={FOLLOW_VIEWS} />
              <FilterSelect id="f-status" label="Estatus" value={filters.status} onChange={setField('status')} options={statusOptions} />
              <FilterSelect id="f-owner" label="Responsable / zona" value={filters.owner} onChange={setField('owner')} options={ownerOptions} hasNone noneLabel="Sin asignar" />
              <FilterSelect id="f-origin" label="Origen" value={filters.origin} onChange={setField('origin')} options={originOptions} hasNone={hasNoOrigin} noneLabel="Sin especificar" />
              <button type="button" onClick={showResults} className={`${btnPrimary} col-span-2 @3xl:hidden`}>Ver resultados ({nf.format(matches)})</button>
            </div>
          </div>

          {hasCriteria && (
            <div className="flex flex-wrap items-center gap-2" aria-label="Criterios activos" role="group">
              {chips.map((c) => (
                <span key={c.key} className="inline-flex items-center gap-1 rounded-full bg-[#E4ECF5] py-0.5 pl-3 pr-1 text-xs font-medium text-[#1F3F5F]">
                  {c.label}
                  <button type="button" onClick={() => setField(c.key)('')} aria-label={`Quitar ${c.label}`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-black/10"><Icon name="x" className="h-3.5 w-3.5" /></button>
                </span>
              ))}
              <button type="button" onClick={clearFilters} className={`ml-1 text-sm ${linkBtn}`}>Limpiar filtros</button>
            </div>
          )}

          {leads.length === 0 ? (
            <div className="grid min-h-48 flex-1 place-items-center rounded-xl border border-dashed border-field bg-white p-8 text-center">
              <div>
                <p className="font-medium">Aún no hay contactos registrados</p>
                <button type="button" onClick={(e) => openNew(e.currentTarget)} className={`${btnPrimary} mt-3`}>Nuevo contacto</button>
              </div>
            </div>
          ) : matches === 0 ? (
            <div className="grid min-h-48 flex-1 place-items-center rounded-xl border border-dashed border-field bg-white p-8 text-center">
              <div>
                <p className="font-medium">No encontramos contactos con esos criterios</p>
                <button type="button" onClick={clearFilters} className={`${btnSecondary} mt-3`}>Limpiar búsqueda y filtros</button>
              </div>
            </div>
          ) : (
            <div ref={listRef} onScroll={(e) => { scrollRef.current.list = e.currentTarget.scrollTop }} className="min-h-48 flex-1 overflow-auto rounded-xl border border-line bg-white">
              <table className="contact-table w-full text-sm">
                <caption className="sr-only">Lista de contactos</caption>
                <thead className="sticky top-0 z-10 bg-[#EEF1F5] text-left text-ink2">
                  <tr>
                    <SortTh label="Contacto" k="nombre" sort={sort} onSort={cycleSort} />
                    <th scope="col" className="hidden px-4 py-2.5 font-semibold @4xl:table-cell">Responsable</th>
                    <th scope="col" className="hidden px-4 py-2.5 font-semibold @4xl:table-cell">Origen</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Estatus</th>
                    <SortTh label="Próximo seguimiento" k="fecha" sort={sort} onSort={cycleSort} className="hidden @2xl:table-cell" />
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((l) => {
                    const info = infoOf(l)
                    const isOpen = selected?.id === l.id
                    return (
                      <tr key={l.id} className={`border-t border-line transition-colors duration-150 ${isOpen ? 'bg-[#EEF3F9]' : 'hover:bg-canvas'}`}>
                        <td className={`min-w-0 [overflow-wrap:anywhere] px-4 py-2.5 align-top ${isOpen ? 'shadow-[inset_3px_0_0_#34577A]' : ''}`}>
                          <button type="button" data-lead-open={l.id}                           aria-label={`${l.nombre}${l.empresa ? `, ${l.empresa}` : ''}${l.celular ? `, celular ${l.celular}` : ''}, responsable ${l.responsable || 'sin asignar'}`} aria-current={isOpen ? 'true' : undefined} onClick={(e) => openLead(l.id, e.currentTarget)} className="lead-name scroll-mt-14 text-left font-semibold text-dyn underline-offset-2 hover:underline">
                            <span className="initials" aria-hidden="true">{l.nombre.split(' ').slice(0,2).map(n=>n[0]).join('')}</span>{l.nombre}
                          </button>
                                                    <div className="text-ink2">{l.celular || <span className="text-xs">Sin celular</span>}</div>
                                                    <div className="text-xs text-ink2">{l.interes==='Otro'?l.interesOtro:l.interes}</div>
                          <div className="text-xs text-ink2 @4xl:hidden">{[l.responsable || 'Sin asignar', l.origen || 'Sin especificar'].join(' · ')}</div>
                          {!!l.colaboradores?.length && (
                            <button type="button" aria-haspopup="dialog" className={`${linkBtn} mt-1 inline-flex items-center gap-2 py-1 text-xs`}
                              onClick={() => {
                                setSharedLead(l)
                                sharedDialog.current.showModal()
                              }}>
                              Ver compartidos
                              <span aria-hidden="true" className="rounded-full bg-steel px-2">{l.colaboradores.length}</span>
                            </button>
                          )}
                          <div className="mt-0.5 text-xs text-ink2 @2xl:hidden"><FollowupSummary info={info} compact /></div>
                        </td>
                        <td className="hidden px-4 py-2.5 align-top @4xl:table-cell">{l.responsable || <span className="text-ink2">Sin asignar</span>}</td>
                        <td className="hidden px-4 py-2.5 align-top @4xl:table-cell">{l.origen || <span className="text-ink2">Sin especificar</span>}</td>
                        <td className="px-4 py-2.5 align-top"><Badge>{l.estatus}</Badge>{customers.has(l.id)&&<div className="customer-label">Cliente</div>}</td>
                        <td className="hidden px-4 py-2.5 align-top @2xl:table-cell"><FollowupSummary info={info} /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {matches > 0 && (
            <nav aria-label="Paginación de contactos" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <p className="min-w-0 flex-1 basis-48 text-ink2">
                {hasCriteria
                  ? `${nf.format(from)}–${nf.format(to)} de ${nf.format(matches)} ${matches === 1 ? 'coincidencia' : 'coincidencias'} · ${nf.format(total)} contactos`
                  : `${nf.format(from)}–${nf.format(to)} de ${nf.format(total)} contactos`}
              </p>
              <label className="flex items-center gap-2">
                <span className="text-ink2">Ordenar</span>
                <select value={sortValue(sort)} onChange={(e) => { const [key, dir] = e.target.value.split(':'); setSort(key ? { key, dir } : null) }} className={`${inputCls} w-auto`}>
                  {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </label>
              {total > PAGE_SIZES[0] && (
                <label className="flex items-center gap-2">
                  <span className="text-ink2">Por página</span>
                  <select value={size} onChange={(e) => changeSize(Number(e.target.value))} className={`${inputCls} w-auto`}>
                    {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
              )}
              {pages > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => goPage(page - 1)} disabled={page <= 1} className={`${btnSecondary} disabled:cursor-not-allowed disabled:opacity-50`}>Anterior</button>
                  <form onSubmit={submitJump} className="flex items-center gap-2">
                    <label htmlFor="page-jump" className="text-ink2">Página {nf.format(page)} de {nf.format(pages)} · Ir a</label>
                    <input id="page-jump" type="number" min={1} max={pages} inputMode="numeric" value={jump} onChange={(e) => setJump(e.target.value)} className={`${inputCls} w-20`} />
                    <button type="submit" className={btnSecondary}>Ir</button>
                  </form>
                  <button type="button" onClick={() => goPage(page + 1)} disabled={page >= pages} className={`${btnSecondary} disabled:cursor-not-allowed disabled:opacity-50`}>Siguiente</button>
                </div>
              )}
            </nav>
          )}
        </section>
      </div>

      <dialog ref={sharedDialog} aria-labelledby="shared-title" onClose={() => setSharedLead(null)}
        className="m-auto max-h-[85dvh] w-[min(26rem,92vw)] overflow-y-auto rounded-2xl bg-white p-6 text-ink shadow-xl backdrop:bg-black/40 [overflow-wrap:anywhere]">
        {sharedLead && <SharedDetails lead={sharedLead} />}
        <form method="dialog" className="flex justify-end">
          <button className={btnSecondary}>Cerrar</button>
        </form>
      </dialog>

      {panel && (
        <Panel key={panel.mode === 'new' ? 'new' : panel.id} labelledBy="panel-title" mobile={mobile} onRequestClose={closePanel}>
          {panel.mode === 'new' ? (
            <LeadForm initialPhone={panel.phone || ''} lookup={lookup} onOpenLead={(id, intent) => openLead(id, null, intent)} onSave={handleCreate} onCancel={closePanel} onClose={closePanel} onDirtyChange={onDirtyChange} />
          ) : (
            selected && (
              <LeadDetail
                key={selected.id}
                lead={selected}
                intent={panel.intent}
                onUpdateLead={onUpdateLead}
                now={now}
                notice={notice?.id === selected.id ? notice.text : ''}
                excluded={excluded}
                offPage={offPage}
                onRemoveCriterion={removeCriterion}
                onClose={closePanel}
                onDirtyChange={onDirtyChange}
                onAddInteraction={onAddInteraction}
                onAddFollowup={onAddFollowup}
                guard={guard}
              />
            )
          )}
        </Panel>
      )}
    </div>
  )
}
