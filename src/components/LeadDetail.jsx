import { isSalesRep } from '../lib/roles.js'
import {isOpen} from '../lib/sales'
import {ContactSales} from './Commercial'
import { useCRM } from './salesContext'
import {
  createInitialAssignmentState,
  applyContextChange,
  applyExplicitSelection,
  resolveAssignmentView,
  validateAssignmentForSave,
  NO_ACTIVE_ADVISORS_MSG,
  INACTIVE_DEAL_OWNER_MSG,
} from '../lib/assignment'
import { useEffect, useMemo, useRef, useState } from 'react'
import Badge from './Badge'
import { Icon } from './Icons'
import { Field, invalidProps, useFormErrors } from './LeadForm'
import { PanelHeader } from './Panel'
import { INTERACTION_TYPES } from '../lib/data'
import { CHANNELS, INTERESTS, addCollaborator, shareUnits, interestLabel, reassign, removeCollaborator } from '../lib/person'
import { MONTHS, describeDateTime, validateDateTime } from '../lib/datetime'
import { focusEditingContext } from '../lib/focus'
import { classifyTasks, parseLocal } from '../lib/tasks'
import { formatDate, formatDateTime, todayISO } from '../lib/text'
import { btnPrimary, btnSecondary, inputCls, labelCls, linkBtn } from '../lib/ui'

const typeIcon = { 'Actividad completada':'calendar', Llamada: 'phone', Correo: 'mail', Reunión: 'users', Mensaje: 'message' }
const actionBtn = 'h-auto min-h-[42px] flex-1 py-2 text-center leading-tight'
const HISTORY_STEP = 20

const checks = {
  fecha: (v) => (!v ? 'Elige la fecha de la interacción.' : v > todayISO() ? 'Esa fecha aún no llega. Para una actividad futura, usa Programar seguimiento.' : ''),
  nota: (v) => (v.trim() ? '' : 'Escribe una nota de la interacción.'),
  accion: (v) => (v.trim() ? '' : 'Describe la acción a realizar.'),
}

function useDraft(initial, onDirtyChange, extraDirty = false) {
  const [values, setValues] = useState(initial)
  const dirty = extraDirty || Object.keys(initial).some((k) => values[k] !== initial[k])
  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])
  return [values, setValues]
}

function InlineForm({ title, children, onSubmit, onCancel, submitLabel }) {
  return (
    <form onSubmit={onSubmit} noValidate data-draft-form className="rounded-xl border border-dyn bg-white">
      <div className="space-y-3 p-4">
        <h3 className="text-sm font-semibold">{title}</h3>
        {children}
      </div>
      <div className="sticky bottom-0 flex justify-end gap-3 rounded-b-xl border-t border-line bg-canvas p-3">
        <button type="button" onClick={onCancel} className={btnSecondary}>Cancelar</button>
        <button type="submit" className={btnPrimary}>{submitLabel}</button>
      </div>
    </form>
  )
}

function DealChoice({lead,value,onChange}) {
  const choices=useCRM().deals.filter(d=>d.lead===lead.id&&isOpen(d))
  if(!choices.length)return null
  return <label className={labelCls}>Vincular a oportunidad
    <select className={inputCls} value={value} onChange={onChange}>
      <option value="">Solo contacto</option>
      {choices.map(d=><option key={d.id} value={d.id}>{d.title} · {d.stage}</option>)}
    </select>
  </label>
}
function DealNote({id}) {
  const deal=useCRM().deals.find(d=>d.id===id)
  return deal?<p className="text-xs text-ink2">{deal.title} · {deal.stage}</p>:null
}
function InteractionForm({ lead,onSave, onCancel, onDirtyChange }) {
  const types=useCRM().remote?.catalogs.interactionTypes??INTERACTION_TYPES
  const [initial] = useState(() => ({ deal:'', tipo: types[0], nota: '', fecha: todayISO(), canal: '', interes: '', interesOtro: '' }))
  const [v, setV] = useDraft(initial, onDirtyChange)
  const [errors, setErrors, clear] = useFormErrors()
  const refs = { fecha: useRef(null), nota: useRef(null) }

  useEffect(() => {
    refs.nota.current?.focus()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => {
    const value = e.target.value
    setV((s) => ({ ...s, [k]: value }))
    if (checks[k] && errors[k] && !checks[k](value)) clear(k)
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    for (const k of ['fecha', 'nota']) {
      const msg = checks[k](v[k])
      if (msg) next[k] = msg
    }
    setErrors(next)
    const first = ['fecha', 'nota'].find((k) => next[k])
    if (first) return refs[first].current?.focus()
    onSave({ deal:v.deal, tipo: v.tipo, nota: v.nota.trim(), fecha: v.fecha, canal: v.canal, interes: v.interes, interesOtro: v.interes === 'Otro' ? v.interesOtro.trim() : '' })
  }

  return (
    <InlineForm title="Registrar interacción" onSubmit={submit} onCancel={onCancel} submitLabel="Guardar interacción">
      <DealChoice lead={lead} value={v.deal} onChange={set('deal')}/>
      <div className="grid grid-cols-2 gap-3">
        <Field id="int-tipo" label="Tipo">
          <select id="int-tipo" value={v.tipo} onChange={set('tipo')} className={inputCls}>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field id="int-fecha" label="Fecha" required error={errors.fecha}>
          <input ref={refs.fecha} id="int-fecha" type="date" value={v.fecha} onChange={set('fecha')} className={inputCls} {...invalidProps('int-fecha', errors.fecha)} />
        </Field>
      </div>
      {v.fecha && !errors.fecha && <p className="text-sm text-ink2">Se guardará: {formatDate(v.fecha)}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Field id="int-canal" label="Canal de contacto">
          <select id="int-canal" value={v.canal} onChange={set('canal')} className={inputCls}>
            <option value="">Sin especificar</option>
            {CHANNELS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field id="int-interes" label="Interés de esta conversación">
          <select id="int-interes" value={v.interes} onChange={set('interes')} className={inputCls}>
            <option value="">Sin especificar</option>
            {INTERESTS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      {v.interes === 'Otro' && (
        <Field id="int-interes-otro" label="Especifica el interés">
          <input id="int-interes-otro" value={v.interesOtro} onChange={set('interesOtro')} autoComplete="off" className={inputCls} />
        </Field>
      )}
      <Field id="int-nota" label="Nota" required error={errors.nota}>
        <textarea ref={refs.nota} id="int-nota" rows={2} value={v.nota} onChange={set('nota')} className={`${inputCls} h-auto py-2`} {...invalidProps('int-nota', errors.nota)} />
      </Field>
    </InlineForm>
  )
}

function FollowupForm({ lead,onSave, onCancel, onDirtyChange }) {
  const [initial] = useState(() => ({ deal:'', accion: '', dia: '', mes: '', anio: '', hora: '', minuto: '' }))
  const [ownerTouched, touchOwner] = useState(false)
  const [v, setV] = useDraft(initial, onDirtyChange, ownerTouched)
  const [errors, setErrors, clear] = useFormErrors()
  const { users, deals, profile } = useCRM()
  const activeAdvisors = users.filter((u) => u.active && isSalesRep(u)).map((u) => u.name)
  const effectiveDeal = deals.find((d) => d.id === v.deal) || null
  const dealOwner = effectiveDeal?.owner || ''
  const contactOwner = lead.responsable || ''
  const [assignment, setAssignment] = useState(() =>
    createInitialAssignmentState({
      kind: 'task',
      isExisting: false,
      dealOwner,
      contactOwner,
      profile,
      activeAdvisors,
    }),
  )
  useEffect(() => {
    setAssignment((prev) =>
      applyContextChange(prev, {
        kind: 'task',
        dealOwner,
        contactOwner,
        profile,
        activeAdvisors,
      }),
    )
  }, [dealOwner, contactOwner, profile, activeAdvisors.join('|')])
  const assignmentView = resolveAssignmentView(assignment, {
    kind: 'task',
    dealOwner,
    activeAdvisors,
  })
  const contactOwnerInactive = Boolean(!dealOwner && contactOwner && !activeAdvisors.includes(contactOwner) && !assignmentView.value)
  const [warnPast, setWarnPast] = useState(false)
  const refs = { accion: useRef(null), owner: useRef(null), dia: useRef(null), mes: useRef(null), anio: useRef(null), hora: useRef(null), minuto: useRef(null) }
  const FIELD_ORDER = ['accion', 'owner', 'dia', 'mes', 'anio', 'hora', 'minuto']
  const parsed = validateDateTime(v)
  const calValue = validateDateTime({ ...v, hora: '0', minuto: '0' }).value.slice(0, 10)

  useEffect(() => {
    refs.accion.current?.focus()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => {
    const value = e.target.value
    setV((s) => ({ ...s, [k]: value }))
    if (k !== 'accion') setWarnPast(false)
    if (errors[k]) clear(k)
  }

  const pickCalendar = (e) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e.target.value)
    if (!m) return
    setV((s) => ({ ...s, anio: m[1], mes: String(Number(m[2]) - 1), dia: String(Number(m[3])) }))
    setErrors((er) => ({ ...er, dia: undefined, mes: undefined, anio: undefined }))
    setWarnPast(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = { ...parsed.errors }
    if (!v.accion.trim()) next.accion = checks.accion(v.accion)
    const checkOwner = validateAssignmentForSave(assignment, { activeAdvisors })
    if (!checkOwner.ok && !assignmentView.noActiveAdvisors) next.owner = checkOwner.error
    setErrors(next)
    const first = FIELD_ORDER.find((k) => next[k])
    if (first) return refs[first].current?.focus()
    if (!checkOwner.ok) return refs.owner.current?.focus()
    if (parseLocal(parsed.value) < new Date() && !warnPast) {
      setWarnPast(true)
      return refs.dia.current?.focus()
    }
    const result = await onSave({ deal: v.deal, accion: v.accion.trim(), fechaHora: parsed.value, owner: checkOwner.owner })
    if (result?.ok === false) setErrors({ owner: result.error })
  }

  return (
    <InlineForm title="Programar seguimiento" onSubmit={submit} onCancel={onCancel} submitLabel={warnPast ? 'Guardar como vencido' : 'Guardar seguimiento'}>
      <DealChoice lead={lead} value={v.deal} onChange={set('deal')}/>
      <Field id="fu-owner" label="Asesor" required error={errors.owner}>
        <select
          ref={refs.owner}
          id="fu-owner"
          value={assignmentView.value}
          onChange={(e) => {
            const owner = e.target.value
            touchOwner(true)
            setAssignment((prev) => applyExplicitSelection(prev, owner))
            if (errors.owner) clear('owner')
          }}
          className={inputCls}
          {...invalidProps('fu-owner', errors.owner)}
        >
          {assignmentView.options.map((a) => {
            const opt = typeof a === 'string' ? { value: a, label: a } : a
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          })}
        </select>
        {assignmentView.noActiveAdvisors && (
          <p className="mt-1 text-xs font-medium text-danger" role="alert">
            {NO_ACTIVE_ADVISORS_MSG}
          </p>
        )}
        {assignmentView.dealOwnerInactive && <p role="status" className="mt-1 text-xs text-ink2">{INACTIVE_DEAL_OWNER_MSG}</p>}
        {!assignmentView.noActiveAdvisors && contactOwnerInactive && (
          <p className="mt-1 text-xs text-ink2" role="status">
            El responsable de este contacto está inactivo. Selecciona quién realizará el seguimiento.
          </p>
        )}
      </Field>
      <Field id="fu-accion" label="Acción" required error={errors.accion}>
        <input ref={refs.accion} id="fu-accion" value={v.accion} onChange={set('accion')} autoComplete="off" placeholder="Ej. Llamar para confirmar requerimientos" className={inputCls} {...invalidProps('fu-accion', errors.accion)} />
      </Field>
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold text-ink">Fecha y hora <span className="text-danger">*</span></legend>
        <div className="grid grid-cols-[4.5rem_minmax(0,1fr)_6rem] gap-3">
          <Field id="fu-dia" label="Día" error={errors.dia}>
            <input ref={refs.dia} id="fu-dia" inputMode="numeric" autoComplete="off" value={v.dia} onChange={set('dia')} className={inputCls} {...invalidProps('fu-dia', errors.dia)} />
          </Field>
          <Field id="fu-mes" label="Mes" error={errors.mes}>
            <select ref={refs.mes} id="fu-mes" value={v.mes} onChange={set('mes')} className={inputCls} {...invalidProps('fu-mes', errors.mes)}>
              <option value="">Elige</option>
              {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </Field>
          <Field id="fu-anio" label="Año" error={errors.anio}>
            <input ref={refs.anio} id="fu-anio" inputMode="numeric" autoComplete="off" value={v.anio} onChange={set('anio')} className={inputCls} {...invalidProps('fu-anio', errors.anio)} />
          </Field>
        </div>
        <div className="grid grid-cols-[5.5rem_5.5rem_minmax(0,1fr)] items-start gap-3">
          <Field id="fu-hora" label="Hora (0–23)" error={errors.hora}>
            <input ref={refs.hora} id="fu-hora" inputMode="numeric" autoComplete="off" value={v.hora} onChange={set('hora')} className={inputCls} {...invalidProps('fu-hora', errors.hora)} />
          </Field>
          <Field id="fu-minuto" label="Minutos" error={errors.minuto}>
            <input ref={refs.minuto} id="fu-minuto" inputMode="numeric" autoComplete="off" value={v.minuto} onChange={set('minuto')} className={inputCls} {...invalidProps('fu-minuto', errors.minuto)} />
          </Field>
          <Field id="fu-cal" label="Calendario (opcional)">
            <input id="fu-cal" type="date" lang="es-MX" value={calValue} onChange={pickCalendar} className={inputCls} />
          </Field>
        </div>
      </fieldset>
      {parsed.value && <p className="text-sm text-ink2" data-testid="fu-preview">Se guardará el {describeDateTime(parsed.value)}</p>}
      {warnPast && (
        <p role="alert" className="rounded-[10px] border border-[#E5CF9F] bg-[#FBF3DF] p-3 text-sm text-[#5E4010]">
          Esa fecha y hora ya pasaron. Si continúas, el seguimiento se registrará como vencido.
        </p>
      )}
      <p className="text-xs text-ink2">Es solo un registro de prueba: no se envían recordatorios ni se crean citas.</p>
    </InlineForm>
  )
}

function Simulated() {
  return <span className="rounded bg-steel px-1.5 py-0.5 text-xs font-medium text-ink2">Ejemplo simulado</span>
}

function Disclosure({ id, label, open, onToggle, children }) {
  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className={`flex min-h-[42px] w-full items-center justify-between gap-2 text-left text-sm ${linkBtn}`}>
        {label}
        <Icon name="chevron" className={`h-4 w-4 shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div id={id}>{children}</div>}
    </div>
  )
}

function TaskLine({ task, overdue }) {
  return (
    <li className={`rounded-[10px] border p-3 text-sm ${overdue ? 'border-[#E5CF9F] bg-[#FBF3DF]' : 'border-line bg-white'}`}>
      <p className="break-words font-medium">{task.accion}</p><DealNote id={task.deal}/>
      <p className={overdue ? 'text-[#6E4A12]' : 'text-ink2'}>
        {overdue ? 'Vencido' : 'Pendiente'} · {formatDateTime(task.fechaHora)}
      </p>
      {task.simulado && <div className="mt-1"><Simulated /></div>}
    </li>
  )
}

function Interaction({ item, clamp }) {
  const [expanded, setExpanded] = useState(false)
  const long = item.nota.length > 110
  return (
    <div className="flex gap-3 text-sm">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-steel text-ink2"><Icon name={typeIcon[item.tipo]} className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{item.tipo} <span className="font-normal text-ink2">· Realizada · {formatDate(item.fecha)}</span></p>
        <DealNote id={item.deal}/>
        {item.autor&&<p className="text-xs text-ink2">{item.autor}</p>}
        {(item.canal || item.interes) && <p className="text-xs text-ink2">{[item.canal && `Canal: ${item.canal}`, item.interes && `Interés: ${interestLabel(item.interes, item.interesOtro)}`].filter(Boolean).join(' · ')}</p>}
        <p className={`whitespace-pre-line break-words text-ink ${clamp && long && !expanded ? 'line-clamp-2' : ''}`}>{item.nota}</p>
        {clamp && long && (
          <button type="button" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded} className={`min-h-[32px] text-xs ${linkBtn}`}>
            {expanded ? 'Ver menos' : 'Ver nota completa'}
          </button>
        )}
        {item.simulado && <div className="mt-1"><Simulated /></div>}
      </div>
    </div>
  )
}

const EMPTY_MG = { share: [], percentages: {}, target: '', motivo: '', confirm: false }

function Manage({ lead, onUpdateLead, mg, setMg }) {
  const { share, target, motivo, confirm } = mg
  const setTarget = (v) => setMg((m) => ({ ...m, target: v }))
  const setMotivo = (v) => setMg((m) => ({ ...m, motivo: v }))
  const setConfirm = (v) => setMg((m) => ({ ...m, confirm: v }))
  const [status, setStatus] = useState('')
  const collab = lead.colaboradores ?? []
  const { remote, users } = useCRM()
  const persistent = !!remote
  const editable = !remote || ['Sistemas','Coordinación','Gerencia'].includes(remote.me.role)
    || (remote.me.role==='Asesor' && remote.me.name===lead.responsable)
  const directory = users.filter(u=>u.active && isSalesRep(u)).map(u=>u.name)
  const reassignOptions = directory.filter(name => name !== lead.responsable)
  const shareOptions = reassignOptions.filter(name => !collab.includes(name))
  const selected = shareOptions.filter(name => share.includes(name))
  const people = [...collab,...selected]
  const saved = name => collab.includes(name) ? lead.porcentajes?.[name] ?? '' : ''
  const value = name => Object.hasOwn(mg.percentages,name) ? mg.percentages[name] : saved(name)
  const changed = [...selected,...collab.filter(name => Object.hasOwn(mg.percentages,name))]
  const invalid = changed.some(name => shareUnits(value(name)) === null)
  const total = people.reduce((sum,name)=>sum+(shareUnits(value(name))??0),0)
  const pending = people.some(name => shareUnits(value(name))===null)
  const log = lead.gestion ?? []
  const reset = () => setMg(m => ({ ...m, share: [], percentages: {} }))
  const toggleShare = name => setMg(m => {
    const percentages = { ...m.percentages }
    delete percentages[name]
    return { ...m, percentages, share: m.share.includes(name) ? m.share.filter(x => x !== name) : [...m.share, name] }
  })
  const percentageInput = name => (
    <label className="flex items-center gap-1">
      <input type="number" min="0" max="100" step="0.01" inputMode="decimal"
        aria-label={'Porcentaje de '+name} placeholder="—" value={value(name)}
        disabled={!editable || !directory.includes(name) || remote?.busy}
        className="w-24 rounded-lg border border-line px-2 py-2 text-right tabular-nums"
        onChange={e=>{
          const next=e.target.value
          setStatus('')
          setMg(m=>{
            const percentages={...m.percentages,[name]:next}
            if(next===String(saved(name))) delete percentages[name]
            return {...m,percentages}
          })
        }} />
      %
    </label>
  )
  const doShare = async () => {
    if (!editable || !changed.length || invalid || total>10000 || remote?.busy) return
    const porcentajes = Object.fromEntries(changed.map(name=>[name,shareUnits(value(name))/100]))
    const result = await onUpdateLead(lead.id, l => changed.reduce((current,name)=>addCollaborator(current,name,porcentajes[name]),l),
      { tipo: 'Compartido', con: changed, porcentajes })
    if (!result && persistent) return
    setStatus('Porcentajes guardados.')
    reset()
  }
  const doReassign = async () => {
    if (!target || !motivo.trim()) return
    if (!confirm) {
      setConfirm(true)
      return
    }
    if(!await onUpdateLead(lead.id, (l) => reassign(l, target, motivo)) && persistent) return
    setStatus(`Responsable cambiado a ${target}. Las tareas pendientes no se transfieren.`)
    setTarget('')
    setMotivo('')
    setConfirm(false)
  }
  return (
    <div data-draft-form className="space-y-3 text-sm">
      <div>
        <p className="font-medium">Colaboradores</p>
        {collab.length ? (
          <ul className="mt-1 divide-y divide-line">
            {collab.map(c=>(
              <li key={c} className="flex flex-wrap items-center gap-2 py-2">
                <span className="flex-1 break-words">{c}</span>
                {percentageInput(c)}
                {editable && <button type="button" disabled={remote?.busy || !!changed.length}
                  onClick={async () => {
                    if(!await onUpdateLead(lead.id, l => removeCollaborator(l, c)) && persistent) return
                    setStatus(c+' ya no colabora en este expediente.')
                  }} aria-label={'Retirar a '+c} className="min-h-[32px] px-2 text-xs font-semibold text-dyn hover:underline disabled:opacity-50">Retirar</button>}
              </li>
            ))}
          </ul>
        ) : <p className="text-ink2">Nadie más colabora.</p>}
        {editable && shareOptions.length > 0 && (
          <fieldset className="mt-3 space-y-2" disabled={remote?.busy}>
            <legend className={labelCls}>Compartir con</legend>
            <div className="max-h-48 overflow-y-auto rounded-lg border border-line px-3">
              {shareOptions.map(name => (
                <div key={name} className="flex items-center gap-2 py-1">
                  <label className="flex min-h-10 flex-1 cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={share.includes(name)} onChange={() => toggleShare(name)} />
                    {name}
                  </label>
                  {share.includes(name) && percentageInput(name)}
                </div>
              ))}
            </div>
          </fieldset>
        )}
        {people.length>0 && <div aria-live="polite" className="mt-3 rounded-lg bg-steel p-3">
          <p>Compartido: {total/100} %</p>
          {total>10000 ? <p role="alert" className="text-danger">El reparto supera el 100 %.</p>
            : invalid ? <p>Indica de 0 a 100 % por persona, con hasta dos decimales.</p>
            : pending ? <p>Hay porcentajes sin definir.</p>
            : <p>{lead.responsable || 'Sin asignar'}: {(10000-total)/100} %</p>}
        </div>}
        {editable && changed.length>0 && <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={doShare} disabled={invalid || total>10000 || remote?.busy} className={btnSecondary+' disabled:opacity-50'}>
            {selected.length ? 'Compartir ('+selected.length+')' : 'Guardar porcentajes'}
          </button>
          <button type="button" disabled={remote?.busy} onClick={reset} className={linkBtn}>Cancelar</button>
        </div>}
      </div>
      {editable && <fieldset disabled={!!changed.length || remote?.busy} className="space-y-2 border-t border-line pt-3">
        <p className="font-medium">Reasignar responsable</p>
        <label htmlFor="reassign-to" className={labelCls}>Nuevo responsable</label>
        <select id="reassign-to" value={target} onChange={(e) => { setTarget(e.target.value); setConfirm(false) }} className={inputCls}>
          <option value="">Elegir persona</option>
          {reassignOptions.map((o) => <option key={o}>{o}</option>)}
        </select>
        <label htmlFor="reassign-why" className={labelCls}>Motivo</label>
        <input id="reassign-why" value={motivo} onChange={(e) => { setMotivo(e.target.value); setConfirm(false) }} autoComplete="off" className={inputCls} />
        {confirm && <p className="font-medium text-[#5E4010]">¿Cambiar el responsable de {lead.responsable || 'Sin asignar'} a {target}? Las tareas pendientes se quedan en el expediente.</p>}
        <div className="flex gap-2">
          <button type="button" onClick={doReassign} disabled={!target || !motivo.trim()} className={`${confirm ? btnPrimary : btnSecondary} disabled:opacity-50`}>{confirm ? 'Confirmar reasignación' : 'Reasignar'}</button>
          {confirm && <button type="button" onClick={() => setConfirm(false)} className={btnSecondary}>Cancelar</button>}
        </div>
      </fieldset>}
      <p role="status" className={status ? 'font-medium text-[#1B573A]' : 'sr-only'}>{status}</p>
      {log.length > 0 && (
        <div className="border-t border-line pt-3">
          <p className="font-medium">Bitácora de gestión</p>
          <ul className="mt-1 space-y-1 text-ink2">
            {log.map((g) => (
              <li key={g.id} className="break-words">
                {formatDateTime(g.fechaHora)} · {g.tipo} · {g.con}
                {['Compartido','Porcentaje actualizado'].includes(g.tipo) && g.motivo ? ' · '+g.motivo : ''}
                {g.tipo === 'Reasignado' ? ` (antes ${g.anterior}) · Motivo: ${g.motivo}` : ''}
                <span className="block text-xs">Movimiento {g.id} · Registrado por {g.actor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function LeadDetail({ lead, intent, onUpdateLead, now, notice, excluded, offPage, onRemoveCriterion, onClose, onDirtyChange, onAddInteraction, onAddFollowup, guard }) {
  const persistent=!!useCRM().remote
  const [form, setForm] = useState(intent === 'int' ? 'int' : null)
  const [formDirty, setDirty] = useState(false)
  const [mg, setMg] = useState(EMPTY_MG)
  const mgDirty = Boolean(mg.share.length || Object.keys(mg.percentages).length || mg.target || mg.motivo)
  const dirty = formDirty || mgDirty
  const [shown, setShown] = useState(HISTORY_STEP)
  const [message, setMessage] = useState({ text: '', next: false })
  const [open, setOpen] = useState({ overdue: false, others: false, history: false, manage: false })
  const btnI = useRef(null)
  const btnF = useRef(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])
  useEffect(() => {
    if (notice) setMessage({ text: notice, next: false })
  }, [notice])
  useEffect(() => {
    if (form && scrollRef.current) scrollRef.current.scrollTop = 0
  }, [form])

  const focusBack = (ref) => requestAnimationFrame(() => ref.current?.focus())
  const toggle = (k) => () => setOpen((o) => ({ ...o, [k]: !o[k] }))

  const openForm = (kind) => {
    if (form === kind) return focusEditingContext()
    const go = () => {
      setMessage((m) => ({ ...m, text: '', next: false }))
      setForm(kind)
    }
    if (form && formDirty) guard(go, true)
    else go()
  }
  const closeForm = (ref) => {
    setForm(null)
    focusBack(ref)
  }

  const { next, upcoming, overdue, total } = classifyTasks(lead.tareas, now)
  const others = upcoming.filter((t) => t !== next)
  const interacciones = useMemo(() => [...lead.interacciones].sort((a, b) => b.fecha.localeCompare(a.fecha)), [lead.interacciones])
  const [last, ...earlier] = interacciones
  const visibleEarlier = earlier.slice(0, shown)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelHeader id="panel-title" title={lead.nombre} subtitle={lead.celular || lead.empresa || 'Sin celular'} onClose={onClose} closeLabel="Cerrar expediente">
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#C9D3E0]">
          <Badge>{lead.estatus}</Badge>
          <span className="min-w-0 break-words">
            {lead.responsable || 'Sin asignar'} · {lead.origen || 'Sin especificar'}
          </span>
        </div>
      </PanelHeader>

      <div className="flex shrink-0 gap-2 border-b border-line bg-canvas px-5 py-3">
        <button ref={btnI} type="button" onClick={() => openForm('int')} aria-expanded={form === 'int'} className={`${btnPrimary} ${actionBtn}`}>
          Registrar interacción
        </button>
        <button ref={btnF} type="button" onClick={() => openForm('fu')} aria-expanded={form === 'fu'} className={`${btnSecondary} ${actionBtn}`}>
          Programar seguimiento
        </button>
      </div>

      <div className={message.text ? 'flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#A9D3BC] bg-[#E8F5EE] px-5 py-2 text-sm font-medium text-[#1B573A]' : ''}>
        <p role="status" className={message.text ? 'flex items-center gap-2' : 'sr-only'}>
          {message.text && <Icon name="check" className="h-4 w-4 shrink-0" />}
          {message.text}
        </p>
        {message.next && !form && (
          <button type="button" onClick={() => openForm('fu')} className={`min-h-[32px] ${linkBtn}`}>Programar siguiente contacto</button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {offPage && (
          <div className="rounded-xl border border-line bg-[#EEF3F9] p-3 text-sm" role="note">
            <p>Esta persona está en la página {offPage.page} de los resultados actuales; la lista muestra otra página.</p>
            <button type="button" onClick={offPage.onGo} className={`min-h-[36px] ${linkBtn}`}>Ir a su página</button>
          </div>
        )}

        {excluded.length > 0 && (
          <div className="rounded-xl border border-[#E5CF9F] bg-[#FBF3DF] p-3 text-sm text-[#5E4010]" role="note">
            <p>Este contacto ya no aparece en los resultados porque no cumple: {excluded.map((c) => c.label).join(', ')}. Tu ficha y tus borradores se conservan.</p>
            <div className="mt-2 flex flex-wrap gap-x-4">
              {excluded.map((c) => (
                <button key={c.key} type="button" onClick={() => onRemoveCriterion(c.key)} className={`min-h-[36px] ${linkBtn}`}>
                  Quitar «{c.short}»
                </button>
              ))}
              <button type="button" onClick={onClose} className={`min-h-[36px] ${linkBtn}`}>Volver a los resultados</button>
            </div>
          </div>
        )}

        {form === 'int' && (
          <InteractionForm lead={lead}
            onDirtyChange={setDirty}
            onCancel={() => guard(() => closeForm(btnI), formDirty)}
            onSave={async (data) => {
              if(await onAddInteraction(lead.id, data) === undefined && persistent) return
              setMessage({ text: 'Interacción registrada.', next: true })
              closeForm(btnI)
            }}
          />
        )}
        {form === 'fu' && (
          <FollowupForm lead={lead}
            onDirtyChange={setDirty}
            onCancel={() => guard(() => closeForm(btnF), formDirty)}
            onSave={async (data) => {
              const result = await onAddFollowup(lead.id, data)
              if (!result.ok) return result
              setMessage({ text: parseLocal(data.fechaHora) < new Date() ? 'Seguimiento registrado como vencido.' : 'Seguimiento programado.', next: false })
              closeForm(btnF)
            }}
          />
        )}

        <section aria-labelledby="sec-data">
          <h3 id="sec-data" className="text-xs font-semibold uppercase tracking-wide text-ink2">Datos del contacto</h3>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-ink2">Celular</dt><dd className="break-words font-medium">{lead.celular || 'Sin celular registrado'}</dd>
            {lead.empresa&&<><dt className="text-ink2">Empresa</dt><dd className="break-words">{lead.empresa}</dd></>}
            <dt className="text-ink2">Correo</dt><dd className="break-words">{lead.email || 'Sin correo'}</dd>
            <dt className="text-ink2">Origen</dt><dd>{lead.origen || 'Sin especificar'}</dd>
            {lead.canal && (<><dt className="text-ink2">Canal</dt><dd>{lead.canal}</dd></>)}
            {lead.iniciativa && (<><dt className="text-ink2">Inició</dt><dd>{lead.iniciativa}</dd></>)}
            {lead.interes && (<><dt className="text-ink2">Interés</dt><dd>{interestLabel(lead.interes, lead.interesOtro)}</dd></>)}
            {lead.colaboradores?.length > 0 && (<><dt className="text-ink2">Colabora</dt><dd>{lead.colaboradores.join(', ')}</dd></>)}
          </dl>
          {lead.excepcion && <p className="mt-1 text-xs text-ink2">Comparte celular con otro expediente. Motivo: {lead.excepcion.motivo}</p>}
          <div className="mt-1">
            <ContactSales lead={lead}/>
          <Disclosure id="manage" label="Compartir o reasignar" open={open.manage} onToggle={toggle('manage')}>
              <Manage lead={lead} onUpdateLead={onUpdateLead} mg={mg} setMg={setMg} />
            </Disclosure>
          </div>
        </section>

        <section aria-labelledby="sec-next">
          <h3 id="sec-next" className="text-xs font-semibold uppercase tracking-wide text-ink2">Próxima acción</h3>
          {next ? (
            <div className="mt-2 rounded-xl border border-dyn bg-[#EEF3F9] p-3 text-sm shadow-[inset_3px_0_0_#34577A]">
              <p className="break-words font-semibold">{next.accion}</p><DealNote id={next.deal}/>
              <p className="mt-0.5 text-ink2">{formatDateTime(next.fechaHora)}</p>
              {next.simulado && <div className="mt-1"><Simulated /></div>}
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink2">{total === 0 ? 'Sin programar' : 'Sin próxima acción'}</p>
          )}

          {overdue.length > 0 && (
            <div className="mt-3 rounded-xl border border-[#E5CF9F] bg-[#FBF3DF] px-3 py-1 text-sm text-[#5E4010]">
              <p className="pt-2 font-semibold">
                {overdue.length} {overdue.length === 1 ? 'seguimiento vencido' : 'seguimientos vencidos'}
              </p>
              <p className="break-words">Más antiguo: {overdue[0].accion} · {formatDateTime(overdue[0].fechaHora)}</p>
              <Disclosure id="list-overdue" label={open.overdue ? 'Ocultar vencidos' : `Ver vencidos (${overdue.length})`} open={open.overdue} onToggle={toggle('overdue')}>
                <ul className="mb-2 space-y-2">
                  {overdue.map((t) => <TaskLine key={t.id} task={t} overdue />)}
                </ul>
              </Disclosure>
            </div>
          )}

          {others.length > 0 && (
            <div className="mt-2">
              <Disclosure id="list-others" label={`Otros seguimientos (${others.length})`} open={open.others} onToggle={toggle('others')}>
                <ul className="space-y-2">
                  {others.map((t) => <TaskLine key={t.id} task={t} />)}
                </ul>
              </Disclosure>
            </div>
          )}
        </section>

        <section aria-labelledby="sec-last">
          <h3 id="sec-last" className="text-xs font-semibold uppercase tracking-wide text-ink2">Última conversación</h3>
          {last ? (
            <div className="mt-2"><Interaction key={last.id} item={last} clamp /></div>
          ) : (
            <p className="mt-2 text-sm text-ink2">Aún no hay interacciones registradas.</p>
          )}
          {earlier.length > 0 && (
            <div className="mt-2">
              <Disclosure id="list-history" label={`Historial anterior (${earlier.length})`} open={open.history} onToggle={toggle('history')}>
                <ul className="space-y-3 pb-1">
                  {visibleEarlier.map((i) => <li key={i.id}><Interaction item={i} /></li>)}
                </ul>
                <p className="text-xs text-ink2" aria-live="polite">Mostrando {visibleEarlier.length} de {earlier.length} anteriores</p>
                {earlier.length > visibleEarlier.length && (
                  <button type="button" onClick={() => setShown((n) => n + HISTORY_STEP)} className={`min-h-[42px] ${linkBtn}`}>
                    Ver {Math.min(HISTORY_STEP, earlier.length - visibleEarlier.length)} más antiguas
                  </button>
                )}
              </Disclosure>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
