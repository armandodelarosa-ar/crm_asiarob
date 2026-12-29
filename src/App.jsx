import { isSalesRep } from './lib/roles.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { parseLocal } from './lib/tasks'
import ConfirmDialog from './components/ConfirmDialog'
import { Sales } from './components/salesContext'
import { Editor } from './components/SalesEditor'
import { Commercial, Header } from './components/Commercial'
import MyDay from './components/MyDay'
import { useCurrency, RateNotice } from './components/Currency'
import { demoData, defaultUsers, initialConfig, dayKey, isOpen, inScope, withTaskOwners, validateAndResolveSavedOwner } from './lib/sales'
import { command } from './lib/commands'

import LeadsView, { EMPTY_FILTERS, NONE } from './components/LeadsView'

import ScenarioPanel from './components/ScenarioPanel'
import { seedLeads } from './lib/data'
import { generateScenario, roundToMinute, SCENARIOS } from './lib/generator'
import { normalizePhone } from './lib/phone'
import { addToIndex, buildIndex, buildLead, exceptionValid, findByPhone } from './lib/person'

const INIT_LIST = { sort: null, page: 1, size: 25 }

export default function App({remote}) {
  const [first]=useState(()=>remote?{leads:[],deals:[]}:demoData())
  const currency = useCurrency()
  const [tab, setTab] = useState('leads')
  const [demo_leads, setLeads] = useState(() => withTaskOwners(first.leads))
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [demo_deals, setDeals] = useState(first.deals)
  const [demo_users, setUsers] = useState(defaultUsers)
  const [profile, setProfile] = useState(isSalesRep(remote?.me)?remote.me.name:remote?.me.role??'Coordinación')
  const listGroup = filters.owner === NONE ? 'Sin asignar' : filters.owner || 'Toda la fuerza comercial'
  const [commGroup, setCommGroup] = useState('Toda la fuerza comercial')
  const setListGroup = (value) => {
    setFilters((prev) => ({
      ...prev,
      owner: value === 'Sin asignar' ? NONE : value === 'Toda la fuerza comercial' ? '' : value,
    }))
    setListState((prev) => ({ ...prev, page: 1 }))
  }
  // Contactos y las vistas comerciales conservan cada uno su propio criterio de responsable.
  const group = tab === 'leads' ? listGroup : commGroup
  const setGroup = (value) => (tab === 'leads' ? setListGroup(value) : setCommGroup(value))
  const [demo_config, setConfig] = useState(initialConfig)
  const [demo_campaigns, setCampaigns] = useState([])
  const {leads,deals,users,config,campaigns}=remote??{
    leads:demo_leads,deals:demo_deals,users:demo_users,config:demo_config,campaigns:demo_campaigns
  }
  const [entry, setEntry] = useState(null)
  const [jump, setJump] = useState(null)
  const [today, setToday] = useState(dayKey())
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => {
      const n = new Date()
      setNow((p) => (Math.floor(p.getTime() / 60000) === Math.floor(n.getTime() / 60000) ? p : n))
      setToday(dayKey(n))
    }
    const onVisible = () => document.visibilityState === 'visible' && tick()
    const timer = setInterval(tick, 15000)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', tick)
    }
  }, [])
  const [contactsView, setView] = useState('all')
  const [jumpSeq, setJumpSeq] = useState(0)
  const [dashStart, setDashStart] = useState('Mes')
  const dayMemory = useRef({ key: '' })
  const advisor = users.find((u) => isSalesRep(u) && u.active && u.name === profile) || null
  const contacts = useMemo(() => new Map(leads.map((l) => [l.id, l])), [leads])
  const scope = (name) => inScope(name, group, users)
  const mainRef = useRef(null)
  const [dirty, setDirty] = useState(false)
  const [pending, setPending] = useState(null)
  const [scenario, setScenario] = useState({ id: 'sales' })
  const [scenarioKey, setScenarioKey] = useState(0)
  const [modified, setModified] = useState(false)
  const [listState, setListState] = useState(INIT_LIST)
  const scrollRef = useRef({ list: 0, outer: 0, focusId: null })
  const counter = useRef(100)

  const guard = useCallback(
    (fn, isDirty = dirty) => {
      if (isDirty) setPending({ fn })
      else fn()
    },
    [dirty],
  )

  const nextId = (prefix) => `${prefix}-${++counter.current}`

  const phoneIndex = useMemo(() => buildIndex(leads), [leads])
  const indexRef = useRef(phoneIndex)
  indexRef.current = phoneIndex
  const leadsRef = useRef(leads)
  leadsRef.current = leads
  const lookup = useCallback((key) => {
    const ids = findByPhone(indexRef.current, key)
    if (!ids.length) return []
    const set = new Set(ids)
    return leadsRef.current.filter((l) => set.has(l.id))
  }, [])

  // Verificación central: un celular ya existente solo se acepta con excepción documentada.
  const createLead = async (data) => {
    if(remote){
      const result=await remote.save('leads',data)
      return result?{ok:true,lead:result.state.leads.find(l=>l.id===result.id)}:{ok:false}
    }
    const phone = normalizePhone(data.celular)
    const found = findByPhone(indexRef.current, phone.key)
    if (found.length && !exceptionValid(data, phone.key, found)) return { conflict: found }
    const lead = buildLead(data, nextId('lead'))
    addToIndex(indexRef.current, lead)
    setLeads((ls) => [lead, ...ls])
    setModified(true)
    return { ok: true, lead }
  }
  const updateLead = (id, fn, operation) => {
    if(remote) return remote.save('leads/'+id+'/management',operation ?? fn(contacts.get(id)).gestion[0])
    setModified(true)
    setLeads((ls) => ls.map((l) => (l.id === id ? fn(l) : l)))
  }
  const addInteraction = (id, data) => {
    if(remote) return remote.save('interactions',{...data,lead:id})
    setModified(true)
    const item = { id: nextId('int'), ...data }
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, interacciones: [item, ...l.interacciones] } : l)))
  }
  const validateTask = (id, dealId, owner, task) => {
    const contact = contacts.get(id)
    if (!contact || (task && !contact.tareas.some((item) => item.id === task.id)))
      return { ok: false, error: 'Verifica el contacto de esta actividad.' }
    if (dealId && !deals.some((d) => d.id === dealId && d.lead === id))
      return { ok: false, error: 'Selecciona una oportunidad del contacto actual.' }
    return validateAndResolveSavedOwner({
      isExisting: Boolean(task),
      existingOwner: task?.owner ?? '',
      submittedOwner: owner ?? '',
      activeAdvisors: users.filter((u) => u.active && isSalesRep(u)).map((u) => u.name),
    })
  }

  const addFollowup = async (id, data) => {
    const check = validateTask(id, data.deal, data.owner)
    if (!check.ok) return check
    if (remote) {
      const saved = await remote.save('tasks', { ...data, lead: id, owner: check.owner })
      return saved ? { ok: true } : { ok: false, error: 'No se pudo guardar el seguimiento.' }
    }
    setModified(true)
    const item = { id: nextId('task'), ...data, owner: check.owner }
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, tareas: [...l.tareas, item] } : l)))
    return { ok: true, activity: item }
  }

  const applyScenario = (id, reuseBase = false) => {
    const run = () => {
      setJump(null)
      setCampaigns([])
      setUsers(defaultUsers)
      setConfig(initialConfig)
      setProfile('Coordinación')
      setCommGroup('Toda la fuerza comercial')
      setDeals([])
      setTab('leads')
      if (id === 'sales') {
        const next = demoData()
        setLeads(withTaskOwners(next.leads))
        setDeals(next.deals)
        setScenario({ id })
      } else if (id === 'original') {
        setLeads(withTaskOwners(seedLeads))
        setScenario({ id })
      } else {
        const size = SCENARIOS.find((s) => s.id === id).size
        const base = reuseBase && scenario.meta ? parseLocal(scenario.meta.base) : roundToMinute()
        const t0 = performance.now()
        const result = generateScenario({ size, base })
        setLeads(withTaskOwners(result.leads))
        setScenario({ id, ...result, genMs: performance.now() - t0 })
      }
      setFilters(EMPTY_FILTERS)
      setListState(INIT_LIST)
      scrollRef.current = { list: 0, outer: 0, focusId: null }
      setDirty(false)
      setModified(false)
      setScenarioKey((k) => k + 1)
    }
    if (dirty || modified) setPending({ fn: run, scenario: true })
    else run()
  }

  const go = (key, id = null, force = false, dest = null) => {
    if (key === tab && !id && !force && !dest) return
    guard(() => {
      setTab(key)
      setJump(id)
      if (id) setJumpSeq((v) => v + 1)
      const advisorName = users.find((u) => isSalesRep(u) && u.name === force)?.name
      if (key === 'leads' && id) setView('all')
      if (key === 'leads' && advisorName && force && !id) setView('day')
      if (key === 'dash') setDashStart(dest ? 'Semana' : 'Mes')
      setDirty(false)
      if (dest) setCommGroup(dest)
      if (force) {
        const name = advisorName
        setCommGroup(name || 'Toda la fuerza comercial')
        setFilters({ ...EMPTY_FILTERS, owner: name || '' })
        setListState(INIT_LIST)
        setScenarioKey((v) => v + 1)
      }
      if (!id) requestAnimationFrame(() => mainRef.current?.focus())
    }, dirty && !force)
  }
  const show = (kind, opts = {}) => setEntry({ kind, ...opts })
  const changeView = (v) => {
      setJump(null)
      setView(v)
      setDirty(false)
    }
  const setContactsView = (v) => guard(() => changeView(v))
  const openContact = (id) => go('leads', id)
  const openDash = () => go('dash', null, false, profile)
  const openBoard = () => go('deals', null, false, profile)
  const commit = async (v) => {
    if(remote){
      if(await remote.save(...command(entry,v,users))) setEntry(null)
      return
    }
    const { kind, task, deal, user } = entry
    const date = dayKey()
    const activeAdvisors = users.filter((u) => u.active && isSalesRep(u)).map((u) => u.name)
    if (kind === 'deal') {
      const checkDealOwner = validateAndResolveSavedOwner({
        isExisting: Boolean(deal),
        existingOwner: deal?.owner ?? '',
        submittedOwner: v.owner ?? '',
        activeAdvisors,
      })
      if (!checkDealOwner.ok) return checkDealOwner
      const item = {
        id: deal?.id || nextId('deal'),
        lead: v.lead,
        title: v.title.trim(),
        owner: checkDealOwner.owner,
        amount: Number(v.amount),
        stage: v.stage,
        due: v.due || deal?.due || date,
        closed: isOpen(v) ? '' : date,
        reason: v.reason || '',
      }
      setDeals((rows) => (deal ? rows.map((d) => (d.id === deal.id ? item : d)) : [item, ...rows]))
      if (v.stage === 'Ganada') {
        updateLead(v.lead, (l) => ({ ...l, responsable: l.responsable || v.owner }))
      }
    }
    if (kind === 'task') {
      const checkTaskOwner = validateTask(v.lead, v.link, v.owner, task)
      if (!checkTaskOwner.ok) return checkTaskOwner
      const item = {
        id: task?.id || nextId('task'),
        accion: v.action.trim(),
        owner: checkTaskOwner.owner,
        deal: v.link,
        fechaHora: v.day + 'T' + v.time,
      }
      const done = v.outcome === 'Completada'
      const log = done
        ? {
            id: nextId('int'),
            fecha: date,
            nota: v.action + ' · ' + v.reason,
            tipo: 'Actividad completada',
            deal: v.link,
          }
        : null
      updateLead(v.lead, (l) => ({
        ...l,
        tareas: done
          ? l.tareas.filter((x) => x.id !== task.id)
          : task
            ? l.tareas.map((x) => (x.id === task.id ? item : x))
            : [...l.tareas, item],
        interacciones: done ? [log, ...l.interacciones] : l.interacciones,
      }))
    }
    if (kind === 'chat')
      addInteraction(v.lead, {
        tipo: 'Mensaje',
        canal: 'WhatsApp',
        fecha: date,
        deal: v.link,
        autor: profile,
        direction: v.direction,
        nota: '[Simulación · ' + v.direction + '] ' + v.body.trim(),
      })
    if (kind === 'contact')
      updateLead(v.lead, (l) => ({
        ...l,
        email: v.email.trim(),
        empresa: v.empresa.trim(),
        optOut: !!v.optOut,
      }))
    if (kind === 'settings')
      setConfig({ sender: v.sender, line: v.line, extra: v.extra.trim(), showSource: !!v.source })
    if (kind === 'campaign') {
      const record = {
        id: nextId('mail'),
        subject: v.subject,
        body: v.body,
        date,
        segment: entry.segment,
        count: entry.count,
      }
      setCampaigns((prev) => [record, ...prev])
    }
    if (kind === 'user') {
      const row = {
        week: 245000,
        goal: 850000,
        ...user,
        id: user?.id || nextId('u'),
        name: v.name.trim(),
        email: v.email.trim(),
        team: v.team.trim(),
        role: user?.role || v.role,
        coordinatorId: v.coordinatorId || null,
        active: v.state === 'Activo',
        reset: !!v.reset || user?.reset,
      }
      setUsers(arr => user ? arr.map(u => {
        if (u.id === user.id) return row
        if (!row.active && u.coordinatorId === row.id) return { ...u, coordinatorId: null }
        return u
      }) : [...arr, row])
      setGroup('Toda la fuerza comercial')
      if (!row.active && row.name === profile) setProfile('Sistemas')
    }
    if (kind === 'goals')
      setUsers((ls) =>
        ls.map((u) => (v[u.id + 'm'] ? { ...u, week: Number(v[u.id + 'w']), goal: Number(v[u.id + 'm']) } : u)),
      )
    setModified(true)
    setEntry(null)
  }
  return (
    <Sales.Provider
      value={{
        ...currency,
        remote,
        tab,
        go,
        users,
        profile,
        setProfile,
        guard,
        leads,
        contacts,
        assignDemoCompany: (id, empresa) => updateLead(id, l => ({...l, empresa})),
        deals,
        config,
        campaigns,
        scope,
        group,
        setGroup,
        show,
        today,
        now,
        advisor,
        contactsView,
        setContactsView,
        openContact,
        openDash,
        openBoard,
        dashStart,
      }}
    >
      <div className="flex h-dvh flex-col overflow-hidden bg-canvas text-ink">
        <Header scenario={remote ? <button disabled={remote.busy} onClick={()=>guard(remote.logout)}>{remote.busy?"Guardando…":"Salir"}</button> : <ScenarioPanel scenario={scenario} modified={modified} onApply={applyScenario} />} />
        <RateNotice />
        <main ref={mainRef} tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
          {tab === 'leads' && advisor && contactsView === 'day' ? (
            <MyDay key={'day' + scenarioKey} memory={dayMemory} memKey={profile + '|' + scenarioKey} />
          ) : tab === 'leads' ? (
            <LeadsView
              key={scenarioKey + '-' + jumpSeq}
              initialId={jump}
              onReturnDay={advisor && dayMemory.current.origin?.lead === jump && jump ? () => changeView('day') : null}
              leads={leads}
              listState={listState}
              setListState={setListState}
              filters={filters}
              setFilters={setFilters}
              scrollRef={scrollRef}
              guard={guard}
              onDirtyChange={setDirty}
              onCreate={createLead}
              lookup={lookup}
              onUpdateLead={updateLead}
              onAddInteraction={addInteraction}
              onAddFollowup={addFollowup}
            />
          ) : (
            <Commercial key={tab + scenarioKey} />
          )}
        </main>
        {entry && <Editor key={entry.kind} entry={entry} exit={() => setEntry(null)} commit={commit} />}
        {pending && (
          <ConfirmDialog
            {...(pending.scenario
              ? {
                  title: '¿Cambiar el escenario de prueba?',
                  description: dirty
                    ? 'Hay texto sin guardar y cambios hechos en memoria. Al continuar se sustituyen por el nuevo escenario.'
                    : 'Hay cambios hechos en memoria. Al continuar se sustituyen por el nuevo escenario.',
                  discardLabel: 'Sustituir escenario',
                  keepLabel: 'Cancelar',
                }
              : {})}
            onKeep={() => setPending(null)}
            onDiscard={() => {
              const { fn } = pending
              setPending(null)
              fn()
            }}
          />
        )}
      </div>
    </Sales.Provider>
  )
}
