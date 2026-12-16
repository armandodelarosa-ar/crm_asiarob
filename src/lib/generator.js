import { INTERACTION_TYPES, ORIGINS, OWNERS, STATUSES } from './data.js'

export const SEED = 4204

export const SCENARIOS = [
  {id:'sales',label:'Comercial CNC',size:14,hint:'Ventas, actividades y clientes de demostración'},
  { id: 'original', label: 'Original', size: 4, hint: 'Los cuatro prospectos originales' },
  { id: 'demo', label: 'Demostración', size: 25, hint: 'Nombres largos, estados vacíos y una página completa' },
  { id: 'individual', label: 'Cartera individual', size: 250, hint: 'Priorización diaria y filtros combinados' },
  { id: 'equipo', label: 'Equipo comercial', size: 1000, hint: 'Varios responsables, homónimos e historial extenso' },
  { id: 'extensa', label: 'Cartera extensa', size: 10000, hint: 'Coste de filtrado, orden y apertura de fichas' },
]

const pad = (n, w = 2) => String(n).padStart(w, '0')
const dayStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const dtStr = (d) => `${dayStr(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes())
const atTime = (d, n, h, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h, m)

export function roundToMinute(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes())
}

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST = ['José', 'María', 'Juan', 'Ana', 'Luis', 'Guadalupe', 'Miguel Ángel', 'Fernanda', 'Ricardo', 'Verónica', 'Héctor', 'Itzel', 'Óscar', 'Daniela', 'Arturo', 'Paola', 'Iván', 'Lucía', 'Raúl', 'Yolanda', 'Sergio', 'Karla', 'Emiliano', 'Rocío', 'Andrés', 'Mónica', 'Joaquín', 'Nadia', 'Tomás', 'Elena', 'Víctor Manuel', 'María José', 'Cuauhtémoc', 'Jimena', 'Gonzalo', 'Abril']
const LAST = ['Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez', 'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Jiménez', 'Reyes', 'Díaz', 'Torres', 'Gutiérrez', 'Ruiz', 'Mendoza', 'Aguilar', 'Ortiz', 'Castillo', 'Moreno', 'Romero', 'Álvarez', 'Chávez', 'Rivera', 'Juárez', 'Domínguez', 'Núñez', 'Peña', 'Ibarra', 'Zamora', 'Quintero', 'Del Valle', 'De la Cruz', 'Ochoa', 'Treviño']
const CORE = ['Maquinados', 'Troquelados', 'Empaques', 'Automatización', 'Logística', 'Fundición', 'Estampados', 'Soldaduras', 'Ensambles', 'Plásticos', 'Transportes', 'Metalmecánica', 'Etiquetas', 'Moldes', 'Herramentales', 'Distribución', 'Almacenes', 'Tratamientos Térmicos']
const MID = ['Industriales', 'de Precisión', 'del Bajío', 'del Norte', 'Integrales', 'Avanzados', 'del Pacífico', 'de Occidente', 'Peninsulares', 'del Centro', 'Regiomontanos', 'Laguneros']
const TAIL = ['S.A. de C.V.', 'S. de R.L. de C.V.', 'y Asociados', 'Grupo Industrial', 'MX']
const CITIES = ['Querétaro', 'Monterrey', 'Guadalajara', 'León', 'Saltillo', 'Puebla', 'Apodaca', 'Irapuato', 'San Luis Potosí', 'Aguascalientes']
const TASKS = ['Llamar para confirmar requerimientos', 'Enviar ficha técnica de la celda robotizada', 'Confirmar visita a planta', 'Revisar necesidades de paletizado con el área de producción', 'Dar seguimiento a la propuesta preliminar', 'Agendar demostración de soldadura colaborativa', 'Preguntar por el calendario de paro de línea y la ventana de instalación prevista para el siguiente trimestre']
const NOTES = ['Pidió información sobre automatización de la línea de empaque.', 'Solicitó una visita a planta para medir tiempos de ciclo.', 'Comentó que el presupuesto se define al cierre de trimestre.', 'Quedó en compartir los planos de la estación actual.', 'Compara alternativas de otro proveedor; pidió referencias.', 'Interesado en paletizado para dos líneas.\nPendiente validar espacio disponible.', 'Acordó revisar la propuesta con su gerente de producción el próximo mes.', 'No contestó; se dejó mensaje.', 'Necesita cotizar mantenimiento preventivo de brazos robóticos.']
const NO_SPACES = 'CotizaciónRevisiónPendienteAutomatizaciónLíneaEnsambleMetalmecánicaPrecisiónIndustrialMéxico2026'

const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)]
function weighted(rnd, items) {
  let r = rnd() * items.reduce((s, i) => s + i[1], 0)
  for (const [v, w] of items) {
    r -= w
    if (r < 0) return v
  }
  return items[0][0]
}

export function generateScenario({ size, seed = SEED, base = roundToMinute() }) {
  const rnd = mulberry32(seed + size)
  const ref = roundToMinute(base)
  const sid = `g${size}`
  const leads = []
  let seq = 0
  const make = (data) => {
    seq += 1
    const n = pad(seq, 5)
    const lead = { id: `${sid}-lead-${n}`, interacciones: [], tareas: [], ...data }
    leads.push(lead)
    return lead
  }
  const addTask = (lead, accion, date) => {
    lead.tareas.push({ id: `${lead.id}-t${lead.tareas.length + 1}`, accion, fechaHora: dtStr(date) })
  }
  const addInt = (lead, tipo, nota, fecha) => {
    lead.interacciones.push({ id: `${lead.id}-i${lead.interacciones.length + 1}`, tipo, nota, fecha: dayStr(fecha) })
  }

  // Casos de control AR04: tareas de hoy repartidas entre la referencia y el final del día.
  const endOfDay = atTime(ref, 1, 0)
  const slot = (endOfDay - ref) / 3
  const roundTo5 = (ms) => {
    const d = new Date(ref.getTime() + ms)
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0)
    return d
  }
  const A = make({ nombre: 'Adriana Leyva Montes', empresa: 'Muestra AR04 Automatización', origen: 'Referido', responsable: 'Carlos R.', estatus: 'Contactado' })
  addTask(A, 'Llamar para revisar la propuesta', atTime(ref, -1, 9, 30))
  addTask(A, 'Confirmar visita a planta', roundTo5(slot))
  addTask(A, 'Enviar ficha técnica', roundTo5(slot * 2))
  addInt(A, 'Llamada', 'Quedó en revisar la propuesta con su equipo.', addDays(ref, -2))
  const B = make({ nombre: 'Bruno Casillas Ortega', empresa: 'Muestra AR04 Empaques', origen: 'Expo Manufactura', responsable: 'Ana P.', estatus: 'Nuevo' })
  addTask(B, 'Dar seguimiento a la cotización', atTime(ref, -3, 11))
  const C = make({ nombre: 'Claudia Mondragón Reyes', empresa: 'Muestra AR04 Logística', origen: 'Sitio web', responsable: 'Carlos R.', estatus: 'Calificado' })
  const D = make({ nombre: 'Diego Anaya Fuentes', empresa: 'Muestra AR04 Metalmecánica', origen: '', responsable: '', estatus: 'Nuevo' })
  addTask(D, 'Primer contacto telefónico', atTime(ref, 1, 10))

  const reserved = []
  // Homónimos, parecidos y localizable más allá de la primera página.
  const homA = { nombre: 'Mariana Cortés Beltrán', empresa: 'Sistemas de Empaque del Bajío', responsable: 'Ana P.', origen: 'LinkedIn', estatus: 'Contactado' }
  const homB = { nombre: 'Mariana Cortés Beltrán', empresa: 'Logística Integral Querétaro', responsable: 'Sofía G.', origen: 'Referido', estatus: 'Nuevo' }
  const simA = { nombre: 'Carlos Treviño Salas', empresa: 'Troquelados de Precisión', responsable: 'Carlos R.', origen: 'Sitio web', estatus: 'Nuevo' }
  const simB = { nombre: 'Carlos Trevino Salas', empresa: 'Troquelados de Precision', responsable: 'Carlos R.', origen: 'Sitio web', estatus: 'Nuevo' }
  const far = { nombre: 'Xóchitl Ibarra Quintanilla-Zárate', empresa: 'Fundición y Moldes Peninsulares del Golfo y del Centro S.A. de C.V.', responsable: 'Sofía G.', origen: 'Expo Manufactura', estatus: 'Calificado' }
  const heavy = { nombre: 'Rodrigo Villaseñor Aguirre-Del Valle', empresa: 'Ensambles Automotrices de Occidente', responsable: 'Carlos R.', origen: 'Referido', estatus: 'Contactado' }
  const nospace = { nombre: 'Paola Echeverría', empresa: 'Industrias_Metalmecánicas_Integrales_del_Pacífico_Mexicano_Sociedad_Anónima_de_Capital_Variable', responsable: 'Ana P.', origen: 'Sitio web', estatus: 'Nuevo' }
  const farIndex = size >= 100 ? 40 : size - 1
  const inserts = new Map([
    [6, heavy],
    [8, homA],
    [9, nospace],
    [Math.min(farIndex - 3, size - 4), homB],
    [Math.min(farIndex - 2, size - 3), simA],
    [Math.min(farIndex - 1, size - 2), simB],
    [farIndex, far],
  ])

  const loteCount = size >= 250 ? 26 : 0
  const total = size
  const randomLead = () => {
    const nombre = `${pick(rnd, FIRST)} ${pick(rnd, LAST)} ${pick(rnd, LAST)}`
    const tail = rnd() < 0.3 ? ` ${pick(rnd, MID)}` : ''
    const city = rnd() < 0.25 ? ` ${pick(rnd, CITIES)}` : ''
    const empresa = `${pick(rnd, CORE)}${tail} ${pick(rnd, TAIL)}${city}`
    const lead = make({
      nombre,
      empresa,
      origen: weighted(rnd, [[ORIGINS[0], 30], [ORIGINS[1], 22], [ORIGINS[2], 18], [ORIGINS[3], 22], ['', 8]]),
      responsable: weighted(rnd, [[OWNERS[0], 45], [OWNERS[1], 25], [OWNERS[2], 20], ['', 10]]),
      estatus: weighted(rnd, [[STATUSES[0], 52], [STATUSES[1], 33], [STATUSES[2], 15]]),
    })
    const nInt = weighted(rnd, [[0, 40], [1, 30], [2, 18], [3, 8], [5, 4]])
    for (let k = 0; k < nInt; k += 1) {
      const nota = rnd() < 0.02 ? NO_SPACES : pick(rnd, NOTES)
      addInt(lead, pick(rnd, INTERACTION_TYPES), nota, addDays(ref, -(1 + Math.floor(rnd() * 420))))
    }
    lead.interacciones.sort((a, b) => b.fecha.localeCompare(a.fecha))
    const profile = weighted(rnd, [['none', 45], ['future', 30], ['over', 10], ['today', 8], ['mixed', 7]])
    const task = () => pick(rnd, TASKS)
    if (profile === 'future' || profile === 'mixed') addTask(lead, task(), atTime(ref, 1 + Math.floor(rnd() * 20), 9 + Math.floor(rnd() * 8), rnd() < 0.5 ? 0 : 30))
    if (profile === 'over' || profile === 'mixed') addTask(lead, task(), atTime(ref, -(1 + Math.floor(rnd() * 12)), 9 + Math.floor(rnd() * 8)))
    if (profile === 'today') addTask(lead, task(), roundTo5(slot * (0.5 + rnd())))
    return lead
  }

  const heavyCount = size >= 1000 ? 220 : size >= 250 ? 80 : 55
  const loteStart = Math.min(60, Math.max(size - loteCount, 0))
  while (leads.length < total) {
    const idx = leads.length
    if (inserts.has(idx)) {
      const lead = make(inserts.get(idx))
      if (lead.nombre === heavy.nombre) {
        // Historial extenso con fechas válidas que cruzan el cambio de año.
        for (let k = 0; k < heavyCount; k += 1) {
          addInt(lead, INTERACTION_TYPES[k % INTERACTION_TYPES.length], `Registro de seguimiento ${pad(heavyCount - k, 3)}: ${pick(rnd, NOTES).replace(/\n/g, ' ')}`, addDays(ref, -(k * 2 + 1)))
        }
        addTask(lead, 'Revisar acuerdo comercial vigente', atTime(ref, 4, 10))
      }
      if (lead.nombre === far.nombre) addInt(lead, 'Reunión', 'Acordó revisar el alcance del proyecto en planta.', addDays(ref, -5))
      if (lead.nombre === homA.nombre) addInt(lead, 'Llamada', 'Pidió propuesta para empaque secundario.', addDays(ref, -3))
      if (lead.nombre === nospace.nombre) addInt(lead, 'Mensaje', NO_SPACES.repeat(2), addDays(ref, -4))
      continue
    }
    if (loteCount && idx >= loteStart && reserved.length < loteCount) {
      reserved.push(make({ nombre: `${pick(rnd, FIRST)} ${pick(rnd, LAST)} ${pick(rnd, LAST)}`, empresa: `Lote AR26 ${pick(rnd, CORE)} ${pad(reserved.length + 1)}`, origen: pick(rnd, ORIGINS), responsable: pick(rnd, OWNERS), estatus: 'Nuevo' }))
      continue
    }
    randomLead()
  }

  // Celulares ficticios deterministas por posición (no consumen rnd). Casos de control en docs/usabilidad/prospectos-06.
  const phoneOf = (d) => ({ celular: `+52 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`, telKey: `+52${d}` })
  leads.forEach((l, i) => Object.assign(l, phoneOf(`4425${pad(i + 1, 6)}`)))
  const shared = phoneOf('4429990001')
  for (const l of leads) {
    if (l.nombre === simA.nombre || l.nombre === simB.nombre) Object.assign(l, shared)
  }
  if (size >= 25) {
    leads[7].empresa = ''
    leads[10].celular = ''
    leads[10].telKey = ''
  }

  const count = (key) => leads.reduce((acc, l) => ((acc[l[key] || 'Sin dato'] = (acc[l[key] || 'Sin dato'] || 0) + 1), acc), {})
  const summary = {
    estatus: count('estatus'),
    responsable: count('responsable'),
    origen: count('origen'),
    conTareas: leads.filter((l) => l.tareas.length).length,
    conInteracciones: leads.filter((l) => l.interacciones.length).length,
    maxInteracciones: leads.reduce((m, l) => Math.max(m, l.interacciones.length), 0),
  }
  const ref4 = (l) => ({ id: l.id, nombre: l.nombre })
  return {
    leads,
    meta: { seed, size, base: dtStr(ref) },
    controls: {
      A: ref4(A), B: ref4(B), C: ref4(C), D: ref4(D),
      pesado: ref4(leads.find((l) => l.nombre === heavy.nombre)),
      homonimos: leads.filter((l) => l.nombre === homA.nombre).map(ref4),
      lejano: ref4(leads.find((l) => l.nombre === far.nombre)),
      lote: reserved.length,
    },
    summary,
  }
}
