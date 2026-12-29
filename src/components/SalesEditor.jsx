import { isSalesRep } from '../lib/roles.js'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Icon } from './Icons'
import { useCRM, roles } from './salesContext'
import { shift, stages, isOpen } from '../lib/sales'
import {
  createInitialAssignmentState,
  applyContextChange,
  applyExplicitSelection,
  resolveAssignmentView,
  validateAssignmentForSave,
  NO_ACTIVE_ADVISORS_MSG,
  INACTIVE_DEAL_OWNER_MSG,
} from '../lib/assignment'
import { matchesQuery, queryDigits } from '../lib/person'
import { norm } from '../lib/text'
import { btnPrimary, btnSecondary } from '../lib/ui'
import { Btn } from './Commercial'

function Field({ title, items, children, ...props }) {
  return (
    <label className="form-field">
      {title}
      {children ||
        (items ? (
          <select {...props}>
            {items.map((a) => {
              const opt = typeof a === 'string' ? { value: a, label: a } : a
              return (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              )
            })}
          </select>
        ) : (
          <input {...props} />
        ))}
    </label>
  )
}
function MachineField({ initial = '' }) {
  const [value, setValue] = useState(initial)
  const [items, setItems] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    let mounted = true
    async function load() {
      try {
        const response = await fetch('https://desarrollotecnologicoar.com/api19/cotizaciones/catalogo-equipos', {
          signal: controller.signal,
          credentials: 'omit',
        })
        if (!response.ok) throw Error()
        const data = await response.json()
        if (!data.ok || !Array.isArray(data.items)) throw Error()
        const active = data.items
          .filter(item => item.activo && item.nombre?.trim() && item.marca)
          .sort((a, b) => a.orden - b.orden)
        if (mounted) setItems(active)
      } catch {
        if (mounted) setItems([])
      } finally {
        clearTimeout(timeout)
      }
    }
    load()
    return () => {
      mounted = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  const brands = [...new Set((items ?? []).map(item => item.marca))].sort()
  return (
    <div>
      <Field title="Máquina o solución CNC">
        <select name="title" required value={value} onChange={e => setValue(e.target.value)}>
          <option value="">{items === null ? 'Cargando equipos…' : 'Selecciona un equipo'}</option>
          {initial && !items?.some(item => item.nombre === initial) && (
            <option value={initial}>{initial} (actual)</option>
          )}
          {brands.map(brand => (
            <optgroup key={brand} label={brand.toUpperCase()}>
              {items.filter(item => item.marca === brand).map(item => (
                <option key={item.id} value={item.nombre}>{item.nombre}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>
      {items?.length === 0 && (
        <p role="alert">Catálogo de equipos no disponible.{' '}
          <button type="button" className="underline" onClick={() => {
            setItems(null)
            setAttempt(n => n + 1)
          }}>Reintentar</button>
        </p>
      )}
    </div>
  )
}
function Inbox({ query }) {
  const { leads, show, config } = useCRM()
  const matches = leads.filter((l) => l.celular && matchesQuery(l, norm(query), queryDigits(query)))
  const rows = matches.map((l) => ({ l, last: l.interacciones.find((i) => i.canal === 'WhatsApp') }))
  rows.sort((a, b) => (b.last?.fecha || '').localeCompare(a.last?.fecha || ''))
  return (
    <>
      <p>{config.line} · Una línea compartida. Simulación sin envío.</p>
      <small>
        {rows.length > 20
          ? 'Primeros 20 de ' + rows.length + ' contactos. Acota la búsqueda.'
          : rows.length + ' contactos con celular'}
      </small>
      {rows.slice(0, 20).map(({ l, last }) => (
        <button type="button" className="thread" key={l.id} onClick={() => show('chat', { lead: l.id })}>
          <strong>{l.nombre}</strong>
          <small>
            {l.celular} · {l.responsable || 'Sin asignar'}
          </small>
          <span>{last?.nota || 'Iniciar conversación de prueba'}</span>
        </button>
      ))}
    </>
  )
}
const titles = {
  inbox: 'WhatsApp · Línea compartida',
  deal: 'Oportunidad',
  task: 'Actividad',
  chat: 'WhatsApp · Simulación',
  campaign: 'Campaña de prueba',
  user: 'Usuario',
  goals: 'Metas por asesor',
  settings: 'Configuración comercial',
  receipt: 'Detalle del cierre',
  contact: 'Datos del contacto',
}
export function Editor({ entry, exit, commit }) {
  const { contacts, config, deals, users, today, leads, profile, remote, money, usdRate } = useCRM()
  const { kind, deal, task, lead, user } = entry
  const [amount, setAmount] = useState(deal?.amount ?? '')
  const [userRole, setUserRole] = useState(user?.role ?? roles[0])
  const [id, pick] = useState(lead || '')
  const [search, filter] = useState('')
  const [dirty, edit] = useState(false),
    [ask, confirm] = useState(false),
    [error, fail] = useState('')
  const [subject, sub] = useState(''),
    [body, write] = useState('')
  const [stage, setStage] = useState(deal?.stage || stages[0])
  const [outcome, setOutcome] = useState('Pendiente')
  const [link, setLink] = useState(task?.deal || deal?.id || '')
  const ref = useRef(null)
  const saved = useRef(null)
  const askRef = useRef(null)
  const wasAsk = useRef(false)
  const remember = (a = document.activeElement) => {
    if (!a || !ref.current?.contains(a) || !a.matches('input,select,textarea')) return
    let start = null
    let end = null
    try {
      start = a.selectionStart
      end = a.selectionEnd
    } catch {
      /* tipos sin selección */
    }
    saved.current = { el: a, start, end }
  }
  const current = contacts.get(id)
  const names = users.filter((u) => u.active && isSalesRep(u)).map((u) => u.name)
  const isExisting = Boolean(kind === 'task' ? task : kind === 'deal' ? deal : false)
  const existingOwner = kind === 'task' ? task?.owner ?? '' : kind === 'deal' ? deal?.owner ?? '' : ''
  const effectiveDeal = kind === 'task' ? deals.find((d) => d.id === link) || null : deal || null
  const dealOwner = kind === 'task' ? effectiveDeal?.owner || '' : ''
  const contactOwner = current?.responsable || ''

  const [assignment, setAssignment] = useState(() =>
    createInitialAssignmentState({
      kind,
      isExisting,
      existingOwner,
      dealOwner,
      contactOwner,
      profile,
      activeAdvisors: names,
    }),
  )

  useEffect(() => {
    if (kind === 'task' && link && !deals.some((d) => d.id === link && d.lead === id)) {
      setLink('')
    }
  }, [id, link, kind, deals])

  useEffect(() => {
    setAssignment((prev) =>
      applyContextChange(prev, {
        kind,
        dealOwner,
        contactOwner,
        profile,
        activeAdvisors: names,
      }),
    )
  }, [id, link, dealOwner, contactOwner, profile, kind, names.join('|')])

  const assignmentView = resolveAssignmentView(assignment, {
    kind,
    dealOwner,
    activeAdvisors: names,
  })
  const { ownerInactive, dealOwnerInactive, noActiveAdvisors } = assignmentView
  const shared =
    kind === 'chat' && current.telKey && leads.some((l) => l.id !== current.id && l.telKey === current.telKey)
  const [past, acceptPast] = useState(false)
  const linked = deals.filter((d) => d.lead === id && (isOpen(d) || d.id === link))
  const options =
    !lead && ['task', 'deal'].includes(kind)
      ? [...contacts.values()].filter((l) => matchesQuery(l, norm(search), queryDigits(search))).slice(0, 8)
      : []
  useEffect(() => {
    const el = ref.current
    const opener = document.activeElement
    const row = opener?.closest?.('li')
    const near = [row?.nextElementSibling, row?.previousElementSibling]
    el.showModal()
    return () => {
      el.close()
      // Devuelve el foco al control de origen o, si desapareció, a una fila cercana o al contenido principal.
      requestAnimationFrame(() => {
        if (document.activeElement && document.activeElement !== document.body && !document.activeElement.closest('[inert]')) return
        const visible = (n) => n?.isConnected && n.getClientRects().length > 0
        const sib = near.filter(visible).map((n) => n.querySelector('button'))
        const target = [opener, ...sib].find(visible) || document.getElementById('follow-title') || document.querySelector('main')
        target?.focus()
      })
    }
  }, [])
  useLayoutEffect(() => {
    if (ask) {
      wasAsk.current = true
      askRef.current?.querySelector('button')?.focus()
    } else if (wasAsk.current) {
      wasAsk.current = false
      const s = saved.current
      if (s?.el?.isConnected) {
        s.el.focus()
        if (s.start != null) {
          try {
            s.el.setSelectionRange(s.start, s.end)
          } catch {
            /* ignorado */
          }
        }
      }
    }
  }, [ask])
  const cancel = () => {
    if (dirty) {
      remember()
      confirm(true)
    } else exit()
  }
  const submit = async (e) => {
    e.preventDefault()
    if (ask || kind === 'inbox') return
    const values = Object.fromEntries(new FormData(e.currentTarget))
    if (['deal', 'task'].includes(kind) && !id) return fail('Selecciona un contacto de la lista.')
    if (
      ['title', 'action', 'subject', 'body', 'reason', 'name', 'sender', 'line'].some(
        (key) => key in values && !values[key].trim(),
      )
    )
      return fail('Completa los campos sin dejar solo espacios.')
    if (kind === 'user' && users.some((u) => u.id !== user?.id && norm(u.name) === norm(values.name.trim())))
      return fail('Usa un nombre visible distinto para identificar al usuario.')
    if (['deal', 'task'].includes(kind)) {
      const checkOwner = validateAssignmentForSave(assignment, { activeAdvisors: names })
      if (!checkOwner.ok) {
        if (checkOwner.error === NO_ACTIVE_ADVISORS_MSG) return
        return fail(checkOwner.error)
      }
    }
    if (
      kind === 'task' &&
      outcome === 'Pendiente' &&
      !past &&
      new Date(values.day + 'T' + values.time) < new Date()
    ) {
      acceptPast(true)
      return fail('Esa hora ya pasó. Corrige la fecha o confirma que deseas guardar una actividad vencida.')
    }
    if (
      kind === 'user' &&
      (!values.team.trim() ||
        roles.includes(values.name.trim()) ||
        ['Sin asignar', 'Toda la fuerza comercial'].includes(values.name.trim()) ||
        values.name.trim().startsWith('Zona · '))
    )
      return fail('Elige un nombre de usuario distinto de los filtros y un equipo válido.')
    const result = await commit({ ...values, lead: id, link, outcome })
    if (result?.ok === false) fail(result.error)
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-heading"
      className="sales-modal"
      onCancel={(e) => {
        e.preventDefault()
        if (ask) confirm(false)
        else cancel()
      }}
    >
      <form
        onSubmit={submit}
        onBlur={(e) => !ask && remember(e.target)}
        onChange={() => {
          if (kind !== 'inbox') edit(true)
          acceptPast(false)
          fail('')
        }}
      >
        <div className="spread">
          <h2 id="editor-heading">{titles[kind]}</h2>
          <button type="button" aria-label="Cerrar" onClick={cancel}>
            <Icon name="x" />
          </button>
        </div>
        <div hidden={ask} className="editor-body">
          {kind === 'inbox' && (
            <>
              <Field
                title="Buscar por nombre o celular"
                type="search"
                value={search}
                onChange={(e) => filter(e.target.value)}
              />
              <Inbox query={search} />
            </>
          )}
          {lead && (
            <strong>
              {current.nombre} · {current.celular || 'Sin celular'}
            </strong>
          )}
          {!lead && ['deal', 'task'].includes(kind) && (
            <>
              <Field
                title="Buscar contacto"
                placeholder="Nombre o celular"
                value={search}
                onChange={(e) => {
                  filter(e.target.value)
                  pick('')
                  setLink('')
                }}
              />
              <Field title="Contacto">
                <select
                  value={id}
                  required
                  onChange={(e) => {
                    pick(e.target.value)
                    setLink('')
                  }}
                >
                  <option value="">Selecciona un contacto</option>
                  {options.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre} · {l.celular || l.empresa}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
          {kind === 'deal' && (
            <>
              <MachineField initial={deal?.title} />
              <Field
                title="Importe en MXN"
                name="amount"
                type="number"
                min="0.01"
                max="9999999999"
                step="0.01"
                required
                defaultValue={deal?.amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              {usdRate && +amount > 0 && <small>Equivale a {money(+amount)} con el tipo de cambio actual.</small>}
              <Field
                title="Etapa"
                name="stage"
                items={remote?.catalogs.stages??stages}
                value={stage}
                onChange={(e) => setStage(e.target.value)}
              />
              {isOpen({ stage }) ? (
                <Field
                  title="Cierre previsto"
                  type="date"
                  name="due"
                  required
                  defaultValue={deal?.due || shift(today, 7)}
                />
              ) : (
                <p>
                  El cierre se registrará hoy.{' '}
                  {stage === 'Ganada'
                    ? 'El contacto se marcará como cliente y el importe contará para la meta.'
                    : 'Las otras oportunidades seguirán sin cambios.'}
                </p>
              )}
              {stage === 'Perdida' && <Field title="Motivo de pérdida" required name="reason" />}
            </>
          )}
          {kind === 'receipt' && (
            <>
              <strong>
                {deal.title} · {money(deal.amount)}
              </strong>
              <p>
                {deal.stage} · {deal.closed} · {deal.owner}
              </p>
              <p>{deal.reason}</p>
            </>
          )}
          {(kind === 'task' || kind === 'chat') && (
            <>
              {linked.length > 0 && (
                <Field title="Vincular a oportunidad">
                  <select value={link} onChange={(e) => setLink(e.target.value)}>
                    <option value="">Solo contacto</option>
                    {linked.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} · {money(d.amount)}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </>
          )}
          {kind === 'task' && (
            <>
              <Field
                title="Acción"
                required
                name="action"
                defaultValue={task?.accion}
                placeholder="Confirmar demostración por WhatsApp"
              />
              {task && (
                <Field
                  title="Resultado"
                  items={['Pendiente', 'Completada']}
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                />
              )}
              {outcome === 'Pendiente' ? (
                <>
                  <Field
                    title="Fecha"
                    type="date"
                    min="1000-01-01"
                    max="9999-12-31"
                    name="day"
                    required
                    defaultValue={task?.fechaHora.slice(0, 10) || entry.date || today}
                  />
                  <Field
                    title="Hora local"
                    type="time"
                    name="time"
                    required
                    defaultValue={task?.fechaHora.slice(11) || '10:00'}
                  />
                </>
              ) : (
                <Field title="Acuerdo o resultado" required name="reason" />
              )}
            </>
          )}
          {['task', 'deal'].includes(kind) && (
            <>
              <Field
                key={`${kind}-${task?.id || deal?.id || 'new'}`}
                title="Asesor"
                name="owner"
                items={assignmentView.options}
                value={assignmentView.value}
                onChange={(e) => {
                  const owner = e.target.value
                  setAssignment((prev) => applyExplicitSelection(prev, owner))
                }}
              />
              {noActiveAdvisors && (
                <p className="hint" role="alert">
                  {NO_ACTIVE_ADVISORS_MSG}
                </p>
              )}
              {dealOwnerInactive && (
                <p className="hint" role="status">
                  {INACTIVE_DEAL_OWNER_MSG}
                </p>
              )}
              {ownerInactive && (
                <p className="hint" role="status">
                  Responsable actual inactivo ({assignmentView.value}). Se conservará salvo reasignación explícita a un asesor activo.
                </p>
              )}
            </>
          )}
          {kind === 'chat' && (
            <>
              <p>{config.line} · Simulación sin envío. Verifica la identidad antes de registrar el mensaje.</p>
              {shared && (
                <label className="shared">
                  <input type="checkbox" required /> Celular compartido. Confirmo que esta conversación
                  corresponde a {current.nombre}.
                </label>
              )}
              <div className="messages">
                {current.interacciones
                  .filter((i) => i.canal === 'WhatsApp')
                  .slice(0, 5)
                  .reverse()
                  .map((i) => (
                    <div key={i.id} className={i.direction === 'Saliente' ? 'outgoing' : ''}>
                      <small>
                        {i.fecha} · {i.autor || 'Historial'}
                      </small>
                      {i.nota}
                    </div>
                  ))}
              </div>
              <Field title="Dirección" name="direction" items={['Saliente', 'Entrante']} />
              <Field title="Mensaje">
                <textarea name="body" required placeholder="Escribe el mensaje de prueba" />
              </Field>
            </>
          )}
          {kind === 'campaign' && (
            <>
              <p>
                {config.sender} · {entry.segment} · {entry.count} destinatarios
              </p>
              <Field
                title="Asunto"
                name="subject"
                required
                value={subject}
                onChange={(e) => sub(e.target.value)}
              />
              <Field title="Contenido">
                <textarea name="body" required value={body} onChange={(e) => write(e.target.value)} />
              </Field>
              <strong>Vista previa · {subject}</strong>
              <p className="preview">{body}</p>
              <small>Se registra en la demo sin enviar correos.</small>
            </>
          )}
          {kind === 'settings' && (
            <>
              <Field
                title="Remitente de correos masivos"
                type="email"
                name="sender"
                required
                defaultValue={config.sender}
              />
              <Field title="Nombre de la línea de WhatsApp" name="line" required defaultValue={config.line} />
              <Field
                title="Etiqueta de campo opcional"
                name="extra"
                defaultValue={config.extra}
                placeholder="Ej. Material de trabajo"
              />
              <label>
                <input type="checkbox" name="source" defaultChecked={config.showSource} /> Mostrar origen en el
                alta rápida
              </label>
            </>
          )}
          {kind === 'user' && (
            <>
              <Field title="Nombre visible" name="name" readOnly={!!user} required defaultValue={user?.name} />
              <Field title="Correo de Google (para agendar seguimientos)" name="email" type="email" defaultValue={user?.email} />
              <Field title="Perfil" name="role" items={roles} value={userRole} onChange={e => setUserRole(e.target.value)} disabled={!!user} />
              {userRole === 'Asesor' && (
                <Field title="Coordinador a cargo">
                  <select name="coordinatorId" defaultValue={user?.coordinatorId ?? ''}>
                    <option value="">Sin coordinador</option>
                    {users.filter(u => u.active && u.role === 'Coordinación').map(u => (
                      <option key={u.id} value={u.id}>{u.name} · {u.team}</option>
                    ))}
                  </select>
                </Field>
              )}
              {user?.role === 'Coordinación' && user.active && (
                <small>Si das de baja al coordinador, sus asesores quedarán sin coordinador.</small>
              )}
              <Field
                title="Zona o equipo"
                name="team"
                placeholder="Centro"
                required
                pattern=".*\S.*"
                defaultValue={user?.team}
              />
              <Field
                title="Estado"
                name="state"
                items={['Activo', 'Baja']}
                defaultValue={user && !user.active ? 'Baja' : 'Activo'}
              />
              {remote && <label>Contraseña {user?'(opcional)':''}<input name="password" type="password" required={!user} minLength={12} maxLength={256} autoComplete="new-password"/></label>}
              {!remote && user && (
                <label>
                  <input type="checkbox" name="reset" /> Simular restablecimiento de contraseña
                </label>
              )}
              <small>La baja conserva el histórico. </small>
            </>
          )}
          {kind === 'goals' &&
            users
              .filter((u) => isSalesRep(u) && u.active)
              .map((u) => (
                <div key={u.id}>
                  <strong>
                    {u.name} · {u.team}
                  </strong>
                  <div className="two">
                    <Field
                      title="Semana · MXN"
                      type="number"
                      min="1"
                      name={u.id + 'w'}
                      required
                      defaultValue={u.week}
                    />
                    <Field
                      title="Mes · MXN"
                      type="number"
                      min="1"
                      required
                      name={u.id + 'm'}
                      defaultValue={u.goal}
                    />
                  </div>
                </div>
              ))}
          {kind === 'contact' && (
            <>
              <Field title="Correo" name="email" type="email" defaultValue={current.email} />
              <Field title="Empresa (opcional)" name="empresa" list="edit-companies" defaultValue={current.empresa} />
              <datalist id="edit-companies">{remote?.companies.map(c => <option key={c.id} value={c.name} />)}</datalist>
              <label>
                <input type="checkbox" name="optOut" defaultChecked={current.optOut} /> Excluir de correos
                masivos
              </label>
            </>
          )}
          {error && <p role="alert">{error}</p>}
        </div>
        {ask ? (
          <div ref={askRef}>
            <p>¿Descartar los cambios pendientes?</p>
            <div className="actions">
              <Btn onClick={() => confirm(false)}>Seguir editando</Btn>
              <Btn primary onClick={exit}>
                Descartar
              </Btn>
            </div>
          </div>
        ) : (
          <div className="actions">
            <Btn onClick={cancel}>{['receipt', 'inbox'].includes(kind) ? 'Cerrar' : 'Cancelar'}</Btn>
            {!['receipt', 'inbox'].includes(kind) && (
              <button className={btnPrimary}>
                {past
                  ? 'Guardar como vencida'
                  : kind === 'campaign'
                    ? 'Simular campaña'
                    : kind === 'chat'
                      ? 'Registrar simulación'
                      : kind === 'deal' && !isOpen({ stage })
                        ? 'Confirmar cierre'
                        : 'Guardar'}
              </button>
            )}
          </div>
        )}
      </form>
    </dialog>
  )
}
