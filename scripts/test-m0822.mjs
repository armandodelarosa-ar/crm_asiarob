import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  createInitialAssignmentState,
  applyContextChange,
  applyExplicitSelection,
  resolveAssignmentView,
  validateAssignmentForSave,
  NO_ACTIVE_ADVISORS_MSG,
} from '../src/lib/assignment.js'

let passed = 0
function check(name, fn) {
  fn()
  passed++
  console.log('OK  ', name)
}

const activeAdvisors = ['Carlos R.', 'Ana P.', 'Sofía G.']
const withoutCarlos = ['Ana P.', 'Sofía G.']

// Grupo A: Selección antes del contacto (A13-001 Escenario B)
check('A01-A04: elegir Sofía antes de seleccionar Valeria conserva a Sofía', () => {
  let state = createInitialAssignmentState({
    kind: 'task',
    isExisting: false,
    contactOwner: '',
    profile: 'Ana P.',
    activeAdvisors,
  })
  state = applyExplicitSelection(state, 'Sofía G.')
  state = applyContextChange(state, {
    kind: 'task',
    dealOwner: '',
    contactOwner: 'Carlos R.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(state.selectedOwner, 'Sofía G.')
  const res = validateAssignmentForSave(state, { activeAdvisors })
  assert.equal(res.ok, true)
  assert.equal(res.owner, 'Sofía G.')
})

// Grupo B: Cambio de contacto (A13-001 Escenario A)
check('B01-B08: Valeria -> Sofía -> Diego conserva a Sofía', () => {
  let state = createInitialAssignmentState({
    kind: 'task',
    isExisting: false,
    contactOwner: 'Carlos R.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  state = applyExplicitSelection(state, 'Sofía G.')
  state = applyContextChange(state, {
    kind: 'task',
    dealOwner: '',
    contactOwner: 'Ana P.', // Diego Navarro
    profile: 'Ana P.',
    activeAdvisors,
  })
  assert.equal(state.selectedOwner, 'Sofía G.')
  assert.equal(validateAssignmentForSave(state, { activeAdvisors }).owner, 'Sofía G.')
})

// Grupo C: Cambio de oportunidad
check('C01-C07: vincular, cambiar y quitar oportunidad conserva elección explícita', () => {
  let state = createInitialAssignmentState({
    kind: 'task',
    isExisting: false,
    contactOwner: 'Carlos R.',
    profile: 'Ana P.',
    activeAdvisors,
  })
  state = applyExplicitSelection(state, 'Sofía G.')
  state = applyContextChange(state, { kind: 'task', dealOwner: 'Ana P.', contactOwner: 'Carlos R.', profile: 'Ana P.', activeAdvisors })
  assert.equal(state.selectedOwner, 'Sofía G.')
  state = applyContextChange(state, { kind: 'task', dealOwner: '', contactOwner: 'Carlos R.', profile: 'Ana P.', activeAdvisors })
  assert.equal(state.selectedOwner, 'Sofía G.')
})

// Grupo D: Asesor de oportunidad inactivo (A13-002)
check('D01-D06: vincular manualmente trato de asesor inactivo exige selección explícita', () => {
  let state = createInitialAssignmentState({
    kind: 'task',
    isExisting: false,
    dealOwner: '',
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors: withoutCarlos,
  })
  assert.equal(state.selectedOwner, 'Ana P.') // sugerencia inicial sin trato
  // Usuario vincula manualmente trato de Carlos R. (inactivo)
  state = applyContextChange(state, {
    kind: 'task',
    dealOwner: 'Carlos R.',
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors: withoutCarlos,
  })
  assert.equal(state.selectedOwner, '')
  const view = resolveAssignmentView(state, { kind: 'task', dealOwner: 'Carlos R.', activeAdvisors: withoutCarlos })
  assert.equal(view.dealOwnerInactive, true)
  const badSave = validateAssignmentForSave(state, { activeAdvisors: withoutCarlos })
  assert.equal(badSave.ok, false)
  state = applyExplicitSelection(state, 'Sofía G.')
  const goodSave = validateAssignmentForSave(state, { activeAdvisors: withoutCarlos })
  assert.equal(goodSave.ok, true)
  assert.equal(goodSave.owner, 'Sofía G.')
})

// Grupo E: Actividades históricas
check('E01-E03: edición conserva activo, inactivo y sin asignar ("")', () => {
  const sActive = createInitialAssignmentState({ kind: 'task', isExisting: true, existingOwner: 'Ana P.', activeAdvisors: withoutCarlos })
  assert.equal(validateAssignmentForSave(sActive, { activeAdvisors: withoutCarlos }).owner, 'Ana P.')

  const sInactive = createInitialAssignmentState({ kind: 'task', isExisting: true, existingOwner: 'Carlos R.', activeAdvisors: withoutCarlos })
  assert.equal(resolveAssignmentView(sInactive, { kind: 'task', activeAdvisors: withoutCarlos }).ownerInactive, true)
  assert.equal(validateAssignmentForSave(sInactive, { activeAdvisors: withoutCarlos }).owner, 'Carlos R.')

  const sUnassigned = createInitialAssignmentState({ kind: 'task', isExisting: true, existingOwner: '', activeAdvisors: withoutCarlos })
  assert.equal(sUnassigned.selectedOwner, '')
  assert.equal(validateAssignmentForSave(sUnassigned, { activeAdvisors: withoutCarlos }).owner, '')
})

// Grupo G: Casos límite
check('G01: cero asesores activos bloquea guardado con mensaje unificado', () => {
  const state = createInitialAssignmentState({ kind: 'task', isExisting: false, activeAdvisors: [] })
  const res = validateAssignmentForSave(state, { activeAdvisors: [] })
  assert.equal(res.ok, false)
  assert.equal(res.error, NO_ACTIVE_ADVISORS_MSG)
})

check('G09: selección explícita que deja de ser válida se limpia a pendiente', () => {
  let state = createInitialAssignmentState({ kind: 'task', isExisting: false, profile: 'Ana P.', activeAdvisors })
  state = applyExplicitSelection(state, 'Carlos R.')
  state = applyContextChange(state, { kind: 'task', dealOwner: '', contactOwner: 'Ana P.', profile: 'Ana P.', activeAdvisors: withoutCarlos })
  assert.equal(state.selectedOwner, '')
  assert.equal(validateAssignmentForSave(state, { activeAdvisors: withoutCarlos }).ok, false)
})

// UX 14.1: Mensaje único sin duplicados
check('UX 14.1: SalesEditor.jsx usa NO_ACTIVE_ADVISORS_MSG sin alertas duplicadas', () => {
  const src = fs.readFileSync(path.resolve('src/components/SalesEditor.jsx'), 'utf8')
  assert.ok(src.includes('NO_ACTIVE_ADVISORS_MSG'))
  assert.ok(!src.includes('Activa al menos un asesor para asignar'))
})

console.log(`\n${passed} comprobaciones de Microsprint 08.2.2 correctas`)
