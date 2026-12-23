import { norm } from './text.js'
import { normalizePhone, phoneQueryDigits } from './phone.js'

export const CHANNELS = ['Llamada', 'WhatsApp', 'Correo', 'Visita', 'Evento']
export const INITIATIVES = ['Del prospecto', 'De Asia Robótica', 'Sin especificar']
export const INTERESTS = ['Por definir', 'Corte CNC', 'Grabado CNC', 'Corte y grabado CNC', 'Otro']
// Valores históricos se conservan y se muestran tal cual.
export const interestLabel = (v, other) => (v === 'Otro' && other ? 'Otro: ' + other : v || '')
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Única fuente del nombre mostrado, ordenado y buscado.
export function displayName(l) {
  if (l.nombres || l.apellidos) return [l.nombres, l.apellidos].filter(Boolean).join(' ').trim()
  return l.nombre
}

export function buildIndex(leads) {
  const index = new Map()
  for (const l of leads) addToIndex(index, l)
  return index
}

export function addToIndex(index, lead) {
  if (!lead.telKey) return
  const ids = index.get(lead.telKey)
  if (ids) ids.push(lead.id)
  else index.set(lead.telKey, [lead.id])
}

// IDs de los registros que ya usan el celular, sin contar excepciones ya otorgadas a este mismo par.
export function findByPhone(index, key) {
  return key ? index.get(key) ?? [] : []
}

export function buildLead(data, id) {
  const phone = normalizePhone(data.celular)
  const nombres = data.nombres.trim()
  const apellidos = data.apellidos.trim()
  return {
    id,
    nombre: `${nombres} ${apellidos}`.trim(),
    extra:data.extra||null,
    nombres,
    apellidos,
    empresa: (data.empresa ?? '').trim(),
    celular: phone.display,
    telKey: phone.key,
    email: (data.email ?? '').trim(),
    canal: data.canal || '',
    iniciativa: data.iniciativa || '',
    interes: data.interes || '',
    interesOtro: data.interes === 'Otro' ? (data.interesOtro ?? '').trim() : '',
    origen: data.origen || '',
    responsable: data.responsable || '',
    estatus: data.estatus || 'Nuevo',
    colaboradores: [],
    gestion: [],
    excepcion: data.excepcion || null,
    interacciones: [],
    tareas: [],
  }
}

export function validatePerson(v) {
  const e = {}
  const phone = normalizePhone(v.celular)
  if (phone.state === 'empty') e.celular = 'Escribe el celular del prospecto.'
  else if (phone.state !== 'valid') e.celular = phone.message
  if (!v.nombres.trim()) e.nombres = 'Escribe el nombre del prospecto.'
  if (!v.apellidos.trim()) e.apellidos = 'Escribe al menos un apellido.'
  if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = 'Escribe un correo con formato nombre@dominio.com.'
  return e
}

const cache = new WeakMap()
function keysOf(l) {
  let k = cache.get(l)
  if (!k) {
    k = { n: norm(displayName(l) ?? ''), e: norm(l.empresa ?? ''), a: norm(l.apellidos ?? ''), t: (l.telKey ?? '').replace('+', '') }
    cache.set(l, k)
  }
  return k
}

// Búsqueda por nombre completo, apellidos, empresa o celular (dígitos parciales).
export function matchesQuery(l, needle, digits = '') {
  if (!needle) return true
  const k = keysOf(l)
  if (k.n.includes(needle) || k.e.includes(needle) || k.a.includes(needle)) return true
  if (!digits || !k.t) return false
  return k.t.includes(digits) || k.t.slice(2).includes(digits)
}

export function queryDigits(q) {
  return phoneQueryDigits(q)
}

export const ACTOR = 'Vendedor de prueba'
let movSeq = 0
const stamp = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
// Bitácora independiente de las interacciones: no altera la última conversación ni los conteos.
const move = (tipo, extra) => ({ id: `mov-${++movSeq}`, fechaHora: stamp(), tipo, actor: ACTOR, ...extra })

export function shareUnits(value) {
  if (!['string','number'].includes(typeof value) || !/^\d{1,3}(\.\d{1,2})?$/.test(String(value))) return null
  const units = Math.round(Number(value) * 100)
  return units <= 10000 ? units : null
}

export function addCollaborator(lead, name, percentage = null) {
  const existing = lead.colaboradores?.includes(name)
  if (!name || lead.responsable === name || (existing && (percentage == null || lead.porcentajes?.[name] === percentage))) return lead
  return {
    ...lead,
    colaboradores: existing ? lead.colaboradores : [...(lead.colaboradores ?? []), name],
    porcentajes: { ...lead.porcentajes, [name]: percentage },
    gestion: [move(existing ? 'Porcentaje actualizado' : 'Compartido', {
      con: name, anterior: '', motivo: percentage == null ? '' : percentage+' %',
    }), ...(lead.gestion ?? [])],
  }
}

export function removeCollaborator(lead, name) {
  if (!(lead.colaboradores ?? []).includes(name)) return lead
  return {
    ...lead,
    colaboradores: lead.colaboradores.filter((c) => c !== name),
    porcentajes: { ...lead.porcentajes, [name]: null },
    gestion: [move('Retirado', { con: name, anterior: '', motivo: '' }), ...(lead.gestion ?? [])],
  }
}

export function reassign(lead, name, motivo) {
  if (!name || !motivo.trim() || name === lead.responsable) return lead
  return {
    ...lead,
    responsable: name,
    colaboradores: (lead.colaboradores ?? []).filter((c) => c !== name),
    porcentajes: { ...lead.porcentajes, [name]: null },
    gestion: [move('Reasignado', { con: name, anterior: lead.responsable || 'Sin asignar', motivo: motivo.trim() }), ...(lead.gestion ?? [])],
  }
}

// La excepción solo vale para este número, esta identidad y estos candidatos exactos.
export function exceptionValid(data, phoneKey, found) {
  const ex = data.excepcion
  if (!ex || ex.key !== phoneKey) return false
  if (ex.identidad !== `${data.nombres.trim()} ${data.apellidos.trim()}`) return false
  return ex.con.length === found.length && ex.con.every((id) => found.includes(id))
}
