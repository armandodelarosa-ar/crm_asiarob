import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { resolveEditorOwner, resolveSavedOwner } from '../src/lib/sales.js'

let passed = 0
function check(name, fn) {
  fn()
  passed++
  console.log('OK  ', name)
}

// 1. TEC-001: Integridad del responsable en actividades y oportunidades
const activeAdvisors = ['Ana M.', 'Sofía L.'] // Carlos R. dado de baja

check('TEC-001: editor conserva responsable inactivo en actividad existente', () => {
  const owner = resolveEditorOwner({
    existingOwner: 'Carlos R.',
    contactOwner: 'Ana M.',
    profile: 'Ana M.',
    activeAdvisors,
  })
  assert.equal(owner, 'Carlos R.')
})

check('TEC-001: guardado conserva responsable inactivo si no hay reasignación explícita', () => {
  const saved = resolveSavedOwner({
    submittedOwner: 'Carlos R.',
    existingOwner: 'Carlos R.',
    activeAdvisors,
  })
  assert.equal(saved, 'Carlos R.')
})

check('TEC-001: guardado conserva responsable original si submittedOwner viene vacío', () => {
  const saved = resolveSavedOwner({
    submittedOwner: '',
    existingOwner: 'Carlos R.',
    activeAdvisors,
  })
  assert.equal(saved, 'Carlos R.')
})

check('TEC-001: reasignación explícita a asesor activo sí actualiza el responsable', () => {
  const saved = resolveSavedOwner({
    submittedOwner: 'Sofía L.',
    existingOwner: 'Carlos R.',
    activeAdvisors,
  })
  assert.equal(saved, 'Sofía L.')
})

check('A14-001: un titular inactivo requiere elección aunque el perfil esté activo', () => {
  const owner = resolveEditorOwner({
    existingOwner: '',
    contactOwner: 'Carlos R.', // inactivo
    profile: 'Ana M.',
    activeAdvisors,
  })
  assert.equal(owner, '')
})

check('TEC-001: oportunidad existente también conserva responsable inactivo', () => {
  const owner = resolveEditorOwner({
    existingOwner: 'Carlos R.',
    contactOwner: 'Ana M.',
    profile: 'Ana M.',
    activeAdvisors,
  })
  assert.equal(owner, 'Carlos R.')
})

// 2. UX-002: Mensaje coherente en LeadForm.jsx
check('UX-002: LeadForm indica corregir el número en este formulario', () => {
  const src = fs.readFileSync(path.resolve('src/components/LeadForm.jsx'), 'utf8')
  assert.ok(src.includes('corrige el número en este formulario'))
  assert.ok(!src.includes('Abre el expediente existente, corrige el número o confirma'))
})

// 3. TEC-002: Autoridad documental e índice en README
check('TEC-002: existe 00_AUTORIDAD_DOCUMENTAL.md y README.md tiene índice', () => {
  assert.ok(fs.existsSync(path.resolve('reglas_diseno/00_AUTORIDAD_DOCUMENTAL.md')))
  const readme = fs.readFileSync(path.resolve('README.md'), 'utf8')
  assert.ok(readme.includes('00_AUTORIDAD_DOCUMENTAL.md'))
})

console.log(`\n${passed} comprobaciones de Microsprint 08.2 correctas`)
