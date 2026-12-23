import { isSalesRep } from '../lib/roles.js'
import {Sales} from './salesContext'
import {useContext} from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PanelHeader } from './Panel'
import { ORIGINS, STATUSES } from '../lib/data'
import { btnPrimary, btnSecondary, inputCls, labelCls, linkBtn } from '../lib/ui'
import { normalizePhone } from '../lib/phone'
import { classifyTasks } from '../lib/tasks'
import { formatDateTime } from '../lib/text'
import { CHANNELS, INITIATIVES, INTERESTS, displayName, validatePerson } from '../lib/person'

const INITIAL = { celular: '', nombres: '', apellidos: '', empresa: '', email: '', canal: '', iniciativa: '', interes: 'Por definir', interesOtro: '', origen: '', responsable: '', estatus: 'Nuevo' }
const ORDER = ['celular', 'nombres', 'apellidos', 'email']

export function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function useFormErrors() {
  const [errors, setErrors] = useState({})
  const clear = (key) =>
    setErrors((e) => {
      if (!e[key]) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  return [errors, setErrors, clear]
}

export function invalidProps(id, error) {
  return {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

function followText(m) {
  const { next, overdue } = classifyTasks(m.tareas ?? [], new Date())
  const parts = []
  if (overdue.length) parts.push(`${overdue.length} ${overdue.length === 1 ? 'seguimiento vencido' : 'seguimientos vencidos'}`)
  parts.push(next ? `Próxima acción: ${formatDateTime(next.fechaHora)}` : 'Sin próxima acción')
  return parts.join(' · ')
}

export default function LeadForm({ initialPhone = '', lookup, onSave, onOpenLead, onCancel, onClose, onDirtyChange }) {
  const {users,config,profile,deals,remote}=useContext(Sales)
  const directory=users.filter(u=>u.active&&isSalesRep(u)).map(u=>u.name)
  const selfAssigned = remote
    ? isSalesRep(remote.me)
    : directory.includes(profile) || profile === 'Coordinación'
  const baseline = { ...INITIAL, celular: initialPhone, responsable: selfAssigned ? (remote?.me.name ?? profile) : '', custom: '' }
  const [values, setValues] = useState(baseline)
  const [more,setMore]=useState(false)
  const [errors, setErrors, clear] = useFormErrors()
  const [exception, setException] = useState(null) // null | { open, motivo }
  const [conflictMsg, setConflictMsg] = useState('')
  const sending = useRef(false)
  const refs = { celular: useRef(null), nombres: useRef(null), apellidos: useRef(null), email: useRef(null), motivo: useRef(null) }

  const phone = useMemo(() => normalizePhone(values.celular), [values.celular])
  const matches = useMemo(() => (phone.state === 'valid' ? lookup(phone.key) : []), [phone, lookup])
  // La autorización solo vale para este número, esta identidad y estos candidatos.
  const sig = `${phone.key}|${values.nombres.trim()}|${values.apellidos.trim()}|${matches.map((m) => m.id).join(',')}`
  const granted = Boolean(exception?.granted && exception.sig === sig && matches.length > 0)
  const staleMotivo = Boolean(exception?.granted && exception.sig !== sig)
  const pendingException = Boolean(exception?.motivo?.trim())
  const dirty = Object.keys(baseline).some((k) => values[k] !== baseline[k]) || pendingException

  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])
  useEffect(() => () => onDirtyChange(false), [onDirtyChange])
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => refs.celular.current?.focus()))
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = (k) => (e) => {
    const value = e.target.value
    if(['celular','nombres','apellidos'].includes(k))setException(x=>x?{...x,granted:false,open:true}:x)
    setValues((v) => ({ ...v, [k]: value }))
    if (errors[k]) clear(k)
    setConflictMsg('')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (sending.current) return
    const next = validatePerson(values)
    setErrors(next)
    if(next.email)setMore(true)
    const first = ORDER.find((k) => next[k])
    if (first) {
      requestAnimationFrame(()=>refs[first].current?.focus())
      return
    }
    if (matches.length && !granted) {
      setConflictMsg('Este celular ya está registrado. Abre el expediente existente, corrige el número en este formulario o confirma que es otra persona.')
      return
    }
    sending.current = true
    const result = await onSave({ ...values, extra:values.custom?{label:config.extra,value:values.custom}:null, excepcion: granted ? { motivo: exception.motivo.trim(), key: phone.key, identidad: `${values.nombres.trim()} ${values.apellidos.trim()}`, con: matches.map((m) => m.id), fecha: new Date().toISOString().slice(0, 10) } : null })
    if (!result?.ok) sending.current=false
    if (result?.conflict) {
      sending.current = false
      setException((x) => (x ? { ...x, granted: false } : x))
      setConflictMsg('Los candidatos o los datos cambiaron. Revisa las coincidencias y confirma de nuevo.')
    }
  }

  const confirmException = () => {
    const motivo = exception?.motivo ?? ''
    if (!motivo.trim()) {
      setException((x) => ({ ...x, error: 'Explica por qué se trata de otra persona.' }))
      refs.motivo.current?.focus()
      return
    }
    setException((x) => ({ ...x, granted: true, sig, error: '' }))
    setConflictMsg('')
  }

  const showMatches = phone.state === 'valid' && matches.length > 0

  return (
    <form onSubmit={submit} noValidate data-draft-form className="flex min-h-0 flex-1 flex-col">
      <PanelHeader id="panel-title" title="Nuevo contacto" subtitle="Registro de prueba" onClose={onClose} closeLabel="Cerrar formulario" />
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <Field id="lead-celular" label="Celular" required error={errors.celular}>
          <div className="flex items-stretch gap-2">
            <span hidden={values.celular.trim().startsWith('+')} className="grid min-h-[42px] place-items-center rounded-lg border border-line bg-steel px-3 text-sm font-medium text-ink2" aria-hidden="true">+52</span>
            <input ref={refs.celular} id="lead-celular" type="tel" inputMode="tel" value={values.celular} onChange={set('celular')} autoComplete="off" aria-describedby={`lead-celular-help${errors.celular ? ' lead-celular-error' : ''}`} aria-invalid={errors.celular ? 'true' : undefined} className={inputCls} />
          </div>
          <p id="lead-celular-help" className="mt-1 text-xs text-ink2">
            {phone.state === 'valid' ? `Se guardará como ${phone.display}.` : 'Diez dígitos; puedes pegarlo con espacios o guiones. Otro país: empieza con +.'}
          </p>
        </Field>

        <div role="status" aria-live="polite">
          {showMatches && (
            <div className="rounded-xl border border-[#E5CF9F] bg-[#FBF3DF] p-3 text-sm text-[#5E4010]">
              <p className="font-semibold">Este celular ya está registrado{matches.length > 1 ? ` en ${matches.length} expedientes` : ''}.</p>
              <ul className="mt-1 space-y-2">
                {matches.map((m) => (
                  <li key={m.id} className="break-words">
                    <span className="font-medium">{displayName(m)}</span> · {m.celular}
                    {m.empresa ? ` · ${m.empresa}` : ''} · Titular: {m.responsable || 'Sin asignar'} · {m.estatus}
                    <span className="block">{followText(m)} · {deals.filter(d=>d.lead===m.id&&!d.closed).length} oportunidades abiertas</span>
                    <div className="flex flex-wrap gap-x-4">
                      <button type="button" aria-label={`Abrir expediente de ${displayName(m)}`} onClick={() => onOpenLead(m.id)} className={`min-h-[36px] ${linkBtn}`}>Abrir expediente</button>
                      <button type="button" aria-label={`Registrar interacción con ${displayName(m)}`} onClick={() => onOpenLead(m.id, 'int')} className={`min-h-[36px] ${linkBtn}`}>Registrar interacción</button>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-xs">Solo se muestran coincidencias de esta cartera.</p>
              <div className="flex flex-wrap gap-x-4">
                <button type="button" onClick={() => refs.celular.current?.focus()} className={`min-h-[36px] ${linkBtn}`}>Corregir celular</button>
                {!granted && !exception?.open && !exception?.motivo && (
                  <button type="button" onClick={() => setException({ open: true, motivo: '' })} className={`min-h-[36px] ${linkBtn}`}>Es otra persona</button>
                )}
              </div>
              {(exception?.open || exception?.motivo) && !granted && (
                <div className="mt-2 space-y-2 border-t border-[#E5CF9F] pt-2">
                  <p>Compara con el expediente existente. Si es otra persona que comparte el número, explica el motivo.</p>
                  {staleMotivo && <p className="font-medium">Cambió el número, la identidad o las coincidencias. Revisa el motivo y confirma de nuevo.</p>}
                  <label htmlFor="lead-motivo" className={labelCls}>Motivo <span className="text-danger">*</span></label>
                  <input ref={refs.motivo} id="lead-motivo" value={exception.motivo} onChange={(e) => setException((x) => ({ ...x, motivo: e.target.value, error: '' }))} autoComplete="off" className={inputCls} aria-invalid={exception.error ? 'true' : undefined} aria-describedby={exception.error ? 'lead-motivo-error' : undefined} />
                  {exception.error && <p id="lead-motivo-error" className="text-sm font-medium text-danger">{exception.error}</p>}
                  <button type="button" onClick={confirmException} className={btnSecondary}>Confirmar que es otra persona</button>
                </div>
              )}
              {granted && <p className="mt-2 font-medium">Se creará un registro separado. Queda anotado el motivo: {exception.motivo.trim()}</p>}
            </div>
          )}
          {conflictMsg && <p className="mt-2 text-sm font-medium text-danger">{conflictMsg}</p>}
        </div>

        <div className="grid gap-4 @sm:grid-cols-2">
          <Field id="lead-nombres" label="Nombre(s)" required error={errors.nombres}>
            <input ref={refs.nombres} id="lead-nombres" value={values.nombres} onChange={set('nombres')} autoComplete="off" className={inputCls} {...invalidProps('lead-nombres', errors.nombres)} />
          </Field>
          <Field id="lead-apellidos" label="Apellidos" required error={errors.apellidos}>
            <input ref={refs.apellidos} id="lead-apellidos" value={values.apellidos} onChange={set('apellidos')} autoComplete="off" className={inputCls} {...invalidProps('lead-apellidos', errors.apellidos)} />
          </Field>
        </div>
        <Field id="lead-interes" label="Interés inicial">
          <select id="lead-interes" value={values.interes} onChange={set('interes')} className={inputCls}>
            {INTERESTS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        {values.interes === 'Otro' && (
          <Field id="lead-interes-otro" label="Especifica el interés">
            <input id="lead-interes-otro" value={values.interesOtro} onChange={set('interesOtro')} autoComplete="off" className={inputCls} />
          </Field>
        )}
        <div className="two">
        <Field id="lead-canal" label="Canal de contacto">
          <select id="lead-canal" value={values.canal} onChange={set('canal')} className={inputCls}>
            <option value="">Sin especificar</option>
            {CHANNELS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
        {config.showSource&&<>        <Field id="lead-origen" label="Origen">
          <select id="lead-origen" value={values.origen} onChange={set('origen')} className={inputCls}>
            <option value="">Sin especificar</option>
            {(remote?.catalogs.origins??ORIGINS).map((o) => <option key={o}>{o}</option>)}
          </select>
        </Field>
</>}</div>
        <button type="button" aria-expanded={more} onClick={()=>setMore(!more)} className={linkBtn}>{more?'Ocultar detalles':'Más datos y asignación'} {more?'−':'+'}</button>
        <div hidden={!more} className="space-y-4">
        <Field id="lead-empresa" label="Empresa (opcional)">
          <input id="lead-empresa" list="lead-companies" value={values.empresa} onChange={set('empresa')} autoComplete="off" className={inputCls} />
          <datalist id="lead-companies">{remote?.companies.map(c => <option key={c.id} value={c.name} />)}</datalist>
        </Field>
        <Field id="lead-email" label="Correo (opcional)" error={errors.email}>
          <input ref={refs.email} id="lead-email" type="text" inputMode="email" value={values.email} onChange={set('email')} autoComplete="off" className={inputCls} {...invalidProps('lead-email', errors.email)} />
        </Field>
        <Field id="lead-iniciativa" label="Quién inició el contacto">
          <select id="lead-iniciativa" value={values.iniciativa} onChange={set('iniciativa')} className={inputCls}>
            {INITIATIVES.map((o) => <option key={o} value={o === 'Sin especificar' ? '' : o}>{o}</option>)}
          </select>
        </Field>
        <Field id="lead-responsable" label="Responsable">
          {selfAssigned ? (
            <input id="lead-responsable" value={values.responsable} readOnly className={inputCls} />
          ) : (
          <select id="lead-responsable" value={values.responsable} onChange={set('responsable')} className={inputCls}>
            <option value="">Sin asignar</option>
            {directory.map((o) => <option key={o}>{o}</option>)}
          </select>
          )}
        </Field>
        <Field id="lead-estatus" label="Estatus">
          <select id="lead-estatus" value={values.estatus} onChange={set('estatus')} className={inputCls}>
            {(remote?.catalogs.statuses??STATUSES).map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        {config.extra&&<Field id="extra" label={config.extra}><input id="extra" className={inputCls} value={values.custom} onChange={set('custom')}/></Field>}
        </div>
        <p className="text-xs text-ink2">Los campos marcados con * son obligatorios. Mínimo para guardar: celular válido, nombre y un apellido.</p>
      </div>
      <footer className="flex shrink-0 justify-end gap-3 border-t border-line bg-white px-5 py-4">
        <button type="button" onClick={onCancel} className={btnSecondary}>Cancelar</button>
        <button type="submit" className={btnPrimary}>Guardar contacto</button>
      </footer>
    </form>
  )
}
