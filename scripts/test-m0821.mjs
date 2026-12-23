import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { resolveEditorOwner, validateAndResolveSavedOwner } from '../src/lib/sales.js'

let passed = 0
let failed = 0
function check(name, fn) {
  try {
    fn()
    passed++
    console.log('OK  ', name)
  } catch (err) {
    failed++
    console.log('FAIL', name, '->', err.message)
  }
}

const activeAdvisors = ['Ana P.', 'Sofía G.'] // Carlos R. dado de baja

// Grupo A: Actividades existentes (A12-002 + TEC-001)
check('A1: actividad existente con asesor activo conserva asesor', () => {
  const owner = resolveEditorOwner({
    kind: 'task',
    isExisting: true,
    existingOwner: 'Ana P.',
    contactOwner: 'Sofía G.',
    profile: 'Sofía G.',
    activeAdvisors,
  })
  assert.equal(owner, 'Ana P.')
})

check('A2: actividad existente con asesor inactivo conserva asesor', () => {
  const owner = resolveEditorOwner({
    kind: 'task',
    isExisting: true,
    existingOwner: 'Carlos R.',
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(owner, 'Carlos R.')
})

check('A3: actividad existente sin asignar ("") conserva "" y NO asigna asesor', () => {
  const owner = resolveEditorOwner({
    kind: 'task',
    isExisting: true,
    existingOwner: '',
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(owner, '')
})

check('A4: guardado de actividad sin asignar conserva ""', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: true,
    existingOwner: '',
    submittedOwner: '',
    activeAdvisors,
  })
  assert.equal(res.ok, true)
  assert.equal(res.owner, '')
})

check('A5: actividad con responsable desconocido conserva responsable original', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: true,
    existingOwner: 'Asesor Externo',
    submittedOwner: 'Asesor Externo',
    activeAdvisors,
  })
  assert.equal(res.ok, true)
  assert.equal(res.owner, 'Asesor Externo')
})

check('A6: reasignación explícita a asesor activo actualiza responsable', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: true,
    existingOwner: '',
    submittedOwner: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(res.ok, true)
  assert.equal(res.owner, 'Ana P.')
})

check('A7: reasignación explícita a asesor inactivo es rechazada', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: true,
    existingOwner: 'Ana P.',
    submittedOwner: 'Carlos R.',
    activeAdvisors,
  })
  assert.equal(res.ok, false)
})

// Grupo B: Actividades nuevas (A12-001)
check('B1: nueva actividad desde oportunidad de asesor inactivo NO sugiere al inactivo ni al perfil', () => {
  const owner = resolveEditorOwner({
    kind: 'task',
    isExisting: false,
    dealOwner: 'Carlos R.',
    contactOwner: 'Carlos R.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(owner, '')
})

check('B2: nueva actividad desde oportunidad de asesor activo sugiere al asesor del trato', () => {
  const owner = resolveEditorOwner({
    kind: 'task',
    isExisting: false,
    dealOwner: 'Sofía G.',
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(owner, 'Sofía G.')
})

check('B3: guardado de nueva actividad sin seleccionar asesor es rechazado', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: false,
    submittedOwner: '',
    activeAdvisors,
  })
  assert.equal(res.ok, false)
})

check('B4: guardado de nueva actividad con asesor inactivo es rechazado', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: false,
    submittedOwner: 'Carlos R.',
    activeAdvisors,
  })
  assert.equal(res.ok, false)
})

check('B5: guardado de nueva actividad sin asesores activos es rechazado', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: false,
    submittedOwner: 'Ana P.',
    activeAdvisors: [],
  })
  assert.equal(res.ok, false)
})

check('B6: guardado de nueva actividad con Sofía G. guarda Sofía G.', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: false,
    submittedOwner: 'Sofía G.',
    activeAdvisors,
  })
  assert.equal(res.ok, true)
  assert.equal(res.owner, 'Sofía G.')
})

// Grupo E: Mensajes de interfaz (A12-003 / UX-002)
check('E1: MyDay.jsx muestra "WhatsApp no disponible porque falta el celular."', () => {
  const src = fs.readFileSync(path.resolve('src/components/MyDay.jsx'), 'utf8')
  assert.ok(src.includes('WhatsApp no disponible porque falta el celular.'))
  assert.ok(!src.includes('Sin celular: agrégalo en el expediente para escribir por WhatsApp.'))
})

console.log(`\nResultado: ${passed} aprobadas, ${failed} fallidas`)
if (failed > 0) process.exit(1)
