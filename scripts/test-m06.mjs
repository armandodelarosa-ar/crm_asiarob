import { normalizePhone, phoneQueryDigits } from '../src/lib/phone.js'
import { addCollaborator, addToIndex, buildIndex, buildLead, findByPhone, matchesQuery, reassign, removeCollaborator, validatePerson } from '../src/lib/person.js'
import { generateScenario } from '../src/lib/generator.js'
import { norm } from '../src/lib/text.js'

let pass = 0
let fail = 0
const ok = (cond, name) => {
  if (cond) pass += 1
  else {
    fail += 1
    console.log('FALLA:', name)
  }
}
const key = (s) => normalizePhone(s).key

// Normalización
const K = '+524421234567'
for (const s of ['4421234567', '442 123 4567', '(442) 123-4567', '442-123-4567', '+52 442 123 4567', '+524421234567', '524421234567', '442.123.4567']) ok(key(s) === K, `normaliza ${s}`)
ok(normalizePhone('').state === 'empty', 'vacío')
ok(normalizePhone('442123').state === 'incomplete', 'incompleto')
ok(normalizePhone('44212345678').state === 'invalid', '11 dígitos')
ok(normalizePhone('442abc4567').state === 'invalid', 'letras')
ok(normalizePhone('4421234567 ext 12').state === 'invalid', 'extensión')
ok(normalizePhone('+1 415 555 2671').state === 'valid' && key('+1 415 555 2671') === '+14155552671', 'otro país')
ok(key('+1 415 555 2671') !== K, 'otro país no coincide con México')
ok(normalizePhone('+52 442 123 4567 99').state === 'invalid', 'prefijo duplicado/extra')
ok(phoneQueryDigits('442 12') === '44212' && phoneQueryDigits('Lote') === '' && phoneQueryDigits('12') === '', 'consulta por dígitos')

// Validación del alta
const base = { celular: '4421234567', nombres: 'Ana', apellidos: 'Ruiz', email: '' }
ok(Object.keys(validatePerson(base)).length === 0, 'alta mínima válida')
ok(validatePerson({ ...base, apellidos: ' ' }).apellidos, 'apellido obligatorio')
ok(validatePerson({ ...base, celular: '' }).celular, 'celular obligatorio')
ok(validatePerson({ ...base, email: 'a@b' }).email, 'correo inválido')
ok(!validatePerson({ ...base, email: 'a@b.mx' }).email, 'correo válido')

// Escenarios
const sc = generateScenario({ size: 250, base: new Date(2026, 11, 15, 12, 0) })
const idx = buildIndex(sc.leads)
const withPhone = sc.leads.filter((l) => l.telKey)
ok(sc.leads.length === 250, '250 registros')
ok(withPhone.length === 249, 'un histórico sin celular')
const dup = [...idx.values()].filter((ids) => ids.length > 1)
ok(dup.length === 1 && dup[0].length === 2, 'solo un par comparte celular')
const marianas = sc.leads.filter((l) => l.nombre === 'Mariana Cortés Beltrán')
ok(marianas.length === 2 && marianas[0].telKey !== marianas[1].telKey, 'Marianas con celulares distintos')
ok(sc.leads.some((l) => !l.empresa), 'registro sin empresa')
ok(findByPhone(idx, '+524429990099').length === 0, 'número libre')
const again = generateScenario({ size: 250, base: new Date(2026, 11, 15, 12, 0) })
ok(JSON.stringify(again.leads.slice(0, 40)) === JSON.stringify(sc.leads.slice(0, 40)), 'reproducible')
ok(sc.leads.filter((l) => l.empresa.startsWith('Lote AR26')).length === 26, 'Lote AR26')

// Alta y doble alta
const lead = buildLead({ ...base, empresa: '', canal: '', iniciativa: '', interes: 'Por definir' }, 'x-1')
ok(lead.nombre === 'Ana Ruiz' && lead.telKey === K && lead.interes === 'Por definir', 'buildLead')
const index = buildIndex(sc.leads)
addToIndex(index, lead)
ok(findByPhone(index, K).length === 1, 'índice tras alta')
addToIndex(index, { ...lead, id: 'x-2' })
ok(findByPhone(index, K).length === 2, 'segunda alta requiere excepción en la capa de aplicación')

// Búsqueda
const q = (s, l) => matchesQuery(l, norm(s), phoneQueryDigits(s))
ok(q('442 123', lead) && q('4567', lead) && q('+52 442 123 4567', lead), 'búsqueda por celular parcial/completo')
ok(q('ruiz', lead) && q('ana ruiz', lead) && !q('zzz', lead), 'búsqueda por nombre y apellidos')
ok(q('lote ar26', sc.leads.find((l) => l.empresa.startsWith('Lote AR26'))), 'Lote AR26')
ok(!q('x', { id: 'a', nombre: 'Sin Empresa' }), 'tolera campos ausentes')

// Colaboración
let l = { ...lead, responsable: 'Ana P.' }
l = addCollaborator(l, 'Carlos R.')
ok(l.colaboradores.length === 1 && l.responsable === 'Ana P.', 'compartir no cambia responsable')
ok(addCollaborator(l, 'Carlos R.') === l, 'sin duplicar colaborador')
ok(addCollaborator(l, 'Ana P.') === l, 'el responsable no es colaborador')
ok(reassign(l, 'Sofía G.', '  ') === l, 'reasignar exige motivo')
const r = reassign(l, 'Carlos R.', 'Cambio de zona')
ok(r.responsable === 'Carlos R.' && r.colaboradores.length === 0 && r.gestion[0].tipo === 'Reasignado', 'reasignar')
ok(removeCollaborator(l, 'Carlos R.').colaboradores.length === 0, 'retirar colaborador')
ok(l.interacciones === lead.interacciones && l.tareas === lead.tareas, 'compartir conserva historial')

console.log(`${pass} comprobaciones correctas, ${fail} fallidas`)
process.exit(fail ? 1 : 0)
