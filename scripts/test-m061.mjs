import { ACTOR, CHANNELS, INTERESTS, addCollaborator, buildLead, exceptionValid, interestLabel, reassign, removeCollaborator } from '../src/lib/person.js'

let pass = 0
let fail = 0
const ok = (c, n) => (c ? (pass += 1) : (fail += 1, console.log('FALLA:', n)))

// Catálogo comercial
for (const v of ['Corte CNC', 'Grabado CNC', 'Corte y grabado CNC', 'Otro', 'Por definir']) ok(INTERESTS.includes(v), `interés ${v}`)
ok(!INTERESTS.includes('Paletizado'), 'catálogo sustituido')
ok(CHANNELS.includes('Llamada') && CHANNELS.includes('WhatsApp') && !CHANNELS.includes('Llamada entrante'), 'canales')
ok(interestLabel('Otro', 'Soldadura') === 'Otro: Soldadura' && interestLabel('Paletizado', '') === 'Paletizado' && interestLabel('', '') === '', 'etiqueta de interés conserva históricos')
const base = { celular: '4421234567', nombres: 'Ana Lucía', apellidos: 'De la Cruz Pérez', empresa: '', email: '', canal: 'WhatsApp', iniciativa: 'Del prospecto', interes: 'Corte CNC', origen: 'Expo Manufactura' }
const lead = buildLead(base, 'n-1')
ok(lead.interes === 'Corte CNC' && lead.canal === 'WhatsApp' && lead.origen === 'Expo Manufactura' && lead.empresa === '', 'alta A')
ok(buildLead({ ...base, interes: 'Otro', interesOtro: ' Fresado ' }, 'n-2').interesOtro === 'Fresado', 'Otro especificado')

// Excepción ligada a número, identidad y candidatos
const ex = { key: '+524421234567', identidad: 'Ana Lucía De la Cruz Pérez', con: ['a', 'b'] }
const d = { ...base, excepcion: ex }
ok(exceptionValid(d, '+524421234567', ['b', 'a']), 'excepción válida')
ok(!exceptionValid({ ...d, nombres: 'Otra' }, '+524421234567', ['a', 'b']), 'cambia nombre')
ok(!exceptionValid({ ...d, apellidos: 'X' }, '+524421234567', ['a', 'b']), 'cambia apellidos')
ok(!exceptionValid(d, '+524421234568', ['a', 'b']), 'cambia teléfono')
ok(!exceptionValid(d, '+524421234567', ['a', 'b', 'c']), 'aparece otro candidato')
ok(!exceptionValid(d, '+524421234567', ['a']), 'desaparece candidato')
ok(!exceptionValid(base, '+524421234567', ['a']), 'sin excepción')

// Bitácora
let l = { ...lead, responsable: 'Carlos R.', interacciones: [], tareas: [{ id: 't' }] }
l = addCollaborator(l, 'Ana P.')
l = addCollaborator(l, 'Sofía G.')
l = removeCollaborator(l, 'Sofía G.')
l = reassign(l, 'Ana P.', 'Cambio de zona')
ok(l.gestion.length === 4, 'cuatro movimientos')
ok(new Set(l.gestion.map((g) => g.id)).size === 4, 'IDs únicos')
ok(l.gestion.every((g) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(g.fechaHora) && g.actor === ACTOR), 'fecha y actor')
const r = l.gestion[0]
ok(r.tipo === 'Reasignado' && r.anterior === 'Carlos R.' && r.con === 'Ana P.' && r.motivo === 'Cambio de zona', 'reasignación completa')
ok(l.responsable === 'Ana P.' && l.colaboradores.length === 0, 'nuevo titular sale de colaboradores')
ok(l.tareas.length === 1 && l.interacciones.length === 0, 'tareas e interacciones intactas')
ok(reassign(l, 'Sofía G.', '') === l && removeCollaborator(l, 'Nadie') === l, 'sin movimiento si se cancela o no aplica')

console.log(`${pass} comprobaciones correctas, ${fail} fallidas`)
process.exit(fail ? 1 : 0)
