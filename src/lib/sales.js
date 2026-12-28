import { createInitialAssignmentState, validateAssignmentForSave } from './assignment.js'
import { OWNERS } from './data.js'
import { normalizePhone } from './phone.js'
export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function shift(key, n) {
  const d = new Date(key + 'T12:00')
  d.setDate(d.getDate() + n)
  return dayKey(d)
}
export function startOfWeek(key) {
  return shift(key, -((new Date(key + 'T12:00').getDay() + 6) % 7))
}
// `n` siempre está en MXN; con `usdRate` (pesos por dólar) se muestra convertido.
export const money = (n, usdRate) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: usdRate ? 'USD' : 'MXN',
    maximumFractionDigits: 2,
    minimumFractionDigits: usdRate ? 2 : 0,
  }).format(usdRate ? n / usdRate : n)
export const shortDate = (k) =>
  new Date(k + 'T12:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
export const stages = ['Exploración', 'Propuesta', 'Negociación', 'Ganada', 'Perdida']
export const isOpen = (d) => stages.slice(0, 3).includes(d.stage)
export function inPeriod(date, period, today) {
  const start = period === 'Hoy' ? today : period === 'Semana' ? startOfWeek(today) : today.slice(0, 7) + '-01'
  return !!date && date >= start && date <= today
}
export const total = (list) => Math.round(list.reduce((s, d) => s + Math.round(d.amount * 100), 0)) / 100
export function summary(deals, period, today) {
  const won = deals.filter((d) => d.stage === 'Ganada' && inPeriod(d.closed, period, today))
  return { won, sales: total(won) }
}
export const defaultUsers = OWNERS.map((name, i) => ({
  name,
  id: 'u' + i,
  team: ['Centro', 'Centro', 'Norte'][i] || 'Independiente',
  active: true,
  role: 'Asesor',
  goal: 850000,
  week: 245000,
}))
export const initialConfig = {
  sender: 'ventas@example.com',
  line: 'Línea nacional de ventas',
  extra: '',
  showSource: true,
}
export const demoNames = [
  'Valeria Ríos',
  'Diego Navarro',
  'Fernanda Campos',
  'Héctor Salgado',
  'Natalia Méndez',
  'Ricardo Ponce',
  'Ana Beltrán',
  'Mario Guzmán',
  'Isabel Lara',
  'Lucas Ortega',
  'Alma Cortés',
  'Emilio Reyes',
  'Mariana Pérez',
  'Rafael Torres',
]
export function demoData(today = dayKey()) {
  const machines = ['Corte láser de fibra', 'Router CNC', 'Grabado láser CO₂', 'Corte de plasma CNC']
  const actions = [
    'Confirmar demostración',
    'Enviar muestra de corte',
    'Validar medidas de la mesa',
    'Revisar propuesta',
    'Llamar por WhatsApp',
    'Coordinar visita al taller',
    'Confirmar material',
    'Dar seguimiento a la prueba',
  ]
  const leads = demoNames.map((nombre, i) => {
    const number = normalizePhone('442700' + String(1000 + i))
    const equipo = machines[i % 4]
    const celular = number.display
    const tareas =
      i < 8
        ? [
            {
              id: 'demoTask' + i,
              accion: actions[i],
              fechaHora:
                shift(today, [0, 0, -1, 1, 0, 2, 3, -2][i]) +
                'T' +
                ['10:00', '15:30', '12:00', '09:00', '18:00', '11:00', '14:30', '16:00'][i],
              deal: i < 6 ? 'deal' + i : '',
            },
          ]
        : []
    return {
      id: 'cnc' + i,
      nombre,
      celular,
      telKey: number.key,
      empresa: ['Estudio Norte', '', 'Señalética del Bajío', 'Metal Forma'][i % 4],
      email: i === 4 ? '' : 'demo' + i + '@example.com',
      optOut: i === 3,
      origen: ['Expo Manufactura', 'Referido', 'Sitio web', 'LinkedIn'][i % 4],
      canal: ['WhatsApp', 'Llamada', 'Correo'][i % 3],
      iniciativa: 'Del prospecto',
      interes: i % 4 === 2 ? 'Grabado CNC' : 'Corte CNC',
      responsable: i === 7 ? '' : OWNERS[i % 3],
      estatus: ['Calificado', 'Contactado', 'Nuevo'][i % 3],
      interacciones:
        i % 3 === 2
          ? []
          : [
              {
                id: 'demoI' + i,
                tipo: 'Mensaje',
                canal: 'WhatsApp',
                nota: 'Solicitó información sobre ' + equipo + '.',
                fecha: shift(today, -3),
              },
            ],
      tareas,
    }
  })
  const deals = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13].map((i, j) => ({
    id: 'deal' + i,
    lead: leads[i].id,
    title: machines[i % 4],
    owner: leads[i].responsable,
    stage: j < 6 ? stages[[2, 1, 0, 2, 1, 0][i]] : j === 12 ? 'Perdida' : 'Ganada',
    amount: [
      348000, 189500, 96000, 214000, 295000, 172000, 128000, 276000, 194000, 115000, 320000, 280000, 198000,
    ][j],
    due: shift(today, i + 1),
    closed: j < 6 ? '' : shift(today, -[0, 1, 2, 3, 6, 9, 11][j - 6]),
    reason: j === 12 ? 'Presupuesto aplazado' : '',
  }))
  return { leads, deals }
}
export function audience(leads, deals, segment) {
  const clients = new Set(deals.filter((d) => d.stage === 'Ganada').map((d) => d.lead))
  const emails = new Map(),
    blocked = new Set(leads.filter((l) => l.optOut).map((l) => l.email?.trim().toLowerCase()))
  for (const l of leads) {
    const key = l.email?.trim().toLowerCase()
    if (!key || blocked.has(key) || emails.has(key)) continue
    if ((segment === 'Clientes' && !clients.has(l.id)) || (segment === 'Leads' && clients.has(l.id))) continue
    if (
      (segment === 'Corte CNC' && !l.interes?.includes('Corte')) ||
      (segment === 'Grabado CNC' && !l.interes?.toLowerCase().includes('grabado'))
    )
      continue
    emails.set(key, l)
  }
  return [...emails.values()]
}
export function inScope(name, group, users) {
  if (group === 'Toda la fuerza comercial') return true
  if (group === 'Sin asignar') return !name
  if (group.startsWith('Zona · ')) return users.some((u) => u.name === name && u.team === group.slice(7))
  return name === group
}
// Freeze ownership once when importing scenarios without task-level assignment.
export function withTaskOwners(leads) {
  return leads.map((l) =>
    l.tareas.length
      ? { ...l, tareas: l.tareas.map((t) => ({ ...t, owner: t.owner ?? l.responsable ?? '' })) }
      : l,
  )
}

/**
 * Resolve the initial owner shown in the editor.
 * Existing activities/deals preserve their original owner (including '' for unassigned, or inactive).
 * New records only default to active advisors; if the contextual deal owner is inactive, return ''
 * to force an explicit selection.
 */
export function resolveEditorOwner({
  kind = 'task',
  isExisting,
  existingOwner = '',
  dealOwner = '',
  contactOwner = '',
  profile = '',
  activeAdvisors = [],
}) {
  return createInitialAssignmentState({
    kind, isExisting: isExisting ?? Boolean(existingOwner), existingOwner,
    contactOwner, dealOwner, profile, activeAdvisors,
  }).selectedOwner
}

/**
 * Validate and resolve the owner on save.
 * Returns { ok: true, owner } or { ok: false, error }.
 */
export function validateAndResolveSavedOwner({
  isExisting = false,
  existingOwner = '',
  submittedOwner = '',
  activeAdvisors = [],
}) {
  return validateAssignmentForSave(
    { isExisting, originalOwner: existingOwner, selectedOwner: submittedOwner },
    { activeAdvisors },
  )
}

/**
 * Protect the save operation so an existing record's owner is never silently
 * overwritten by an active fallback; reassignment must be explicit to an active advisor.
 */
export function resolveSavedOwner({ submittedOwner, existingOwner, activeAdvisors }) {
  if (submittedOwner && activeAdvisors.includes(submittedOwner)) return submittedOwner
  if (existingOwner && (!submittedOwner || submittedOwner === existingOwner)) return existingOwner
  if (existingOwner) return existingOwner
  return ''
}
