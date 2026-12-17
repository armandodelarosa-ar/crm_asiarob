import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  createInitialAssignmentState,
  applyContextChange,
  applyExplicitSelection,
  validateAssignmentForSave,
  NO_ACTIVE_ADVISORS_MSG,
} from '../src/lib/assignment.js'
import { validateAndResolveSavedOwner } from '../src/lib/sales.js'

let passed = 0
function check(name, fn) {
  fn()
  passed++
  console.log('OK  ', name)
}

const active = ['Ana P.', 'Sofía G.'] // Carlos R. inactivo

// A14-001: Contactos -> Programar seguimiento no permite asignar a asesor inactivo
check('A14-001: validateAndResolveSavedOwner rechaza asesor inactivo en seguimiento nuevo', () => {
  const res = validateAndResolveSavedOwner({
    isExisting: false,
    existingOwner: '',
    submittedOwner: 'Carlos R.',
    activeAdvisors: active,
  })
  assert.equal(res.ok, false)
})

check('A14-001: LeadDetail.jsx y App.jsx usan validación centralizada', () => {
  const leadDetail = fs.readFileSync(path.resolve('src/components/LeadDetail.jsx'), 'utf8')
  const app = fs.readFileSync(path.resolve('src/App.jsx'), 'utf8')
  assert.ok(leadDetail.includes('validateAssignmentForSave'))
  assert.ok(app.includes('validateAndResolveSavedOwner'))
})

// A14-002: Selección eliminada explícitamente ('cleared') se conserva al cambiar contacto o trato
check('A14-002: selección eliminada explícitamente se conserva al cambiar de contacto', () => {
  let state = createInitialAssignmentState({
    kind: 'task',
    isExisting: false,
    contactOwner: 'Ana P.',
    profile: 'Ana P.',
    activeAdvisors: active,
  })
  assert.equal(state.selectedOwner, 'Ana P.')
  state = applyExplicitSelection(state, '')
  assert.equal(state.selectionSource, 'cleared')
  assert.equal(state.selectedOwner, '')

  state = applyContextChange(state, {
    kind: 'task',
    dealOwner: 'Sofía G.',
    contactOwner: 'Sofía G.',
    profile: 'Ana P.',
    activeAdvisors: active,
  })
  assert.equal(state.selectionSource, 'cleared')
  assert.equal(state.selectedOwner, '')
  assert.equal(validateAssignmentForSave(state, { activeAdvisors: active }).ok, false)

  state = applyExplicitSelection(state, 'Sofía G.')
  assert.equal(state.selectionSource, 'explicit')
  assert.equal(validateAssignmentForSave(state, { activeAdvisors: active }).owner, 'Sofía G.')
})

// A14-003: Sin referencia a setError inexistente
check('A14-003: SalesEditor.jsx no contiene llamadas a setError', () => {
  const src = fs.readFileSync(path.resolve('src/components/SalesEditor.jsx'), 'utf8')
  assert.ok(!/\bsetError\s*\(/.test(src))
})

// A14-004: Sin alertas duplicadas cuando no hay asesores activos
check('A14-004: SalesEditor.jsx no duplica NO_ACTIVE_ADVISORS_MSG al guardar', () => {
  const src = fs.readFileSync(path.resolve('src/components/SalesEditor.jsx'), 'utf8')
  assert.ok(src.includes('if (checkOwner.error === NO_ACTIVE_ADVISORS_MSG) return'))
})

check('Sin titular activo, la ficha exige selección aunque haya un perfil activo', () => {
  for (const contactOwner of ['', 'Carlos R.']) {
    const state = createInitialAssignmentState({ contactOwner, profile: active[0], activeAdvisors: active })
    assert.equal(state.selectedOwner, '')
    assert.equal(validateAssignmentForSave(state, { activeAdvisors: active }).ok, false)
  }
})

check('Una elección invalidada requiere nueva decisión, incluso al cambiar de contacto', () => {
  let state = applyExplicitSelection(createInitialAssignmentState({ activeAdvisors: active }), active[1])
  for (const contactOwner of [active[0], '']) {
    state = applyContextChange(state, { contactOwner, activeAdvisors: [active[0]] })
    assert.equal(state.selectedOwner, '')
  }
})

console.log(`\n${passed} comprobaciones de Microsprint 08.2.3 correctas`)
