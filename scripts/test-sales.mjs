import assert from 'node:assert/strict'
import {
  demoData,
  withTaskOwners,
  inScope,
  defaultUsers,
  startOfWeek,
  summary,
  isOpen,
  audience,
  total,
} from '../src/lib/sales.js'
import { reassign } from '../src/lib/person.js'

let n = 0
function check(actual, expected) {
  assert.deepEqual(actual, expected)
  n++
}
const today = '2026-12-16'
const { leads, deals } = demoData(today)
check(startOfWeek('2027-01-03'), '2026-12-28')
check(startOfWeek('2027-01-04'), '2027-01-04')
check(summary(deals, 'Hoy', today).sales, 128000)
check(summary(deals, 'Semana', today).sales, 598000)
check(summary(deals, 'Mes', today).sales, 1313000)
check(deals.filter(isOpen).length, 6)
check(total(deals.filter(isOpen)), 1314500)
check(total([{ amount: 1.1 }, { amount: 0.2 }]), 1.3)
const paid = { stage: 'Ganada', lead: leads[0].id, closed: today, amount: 123000 }
const list = [...deals, paid, { ...paid, closed: '2026-12-17' }, { ...paid, stage: 'Perdida' }]
check(summary(list, 'Semana', today).sales, 721000)
check(summary(list, 'Mes', today).sales, 1436000)
check(summary(list, 'Hoy', today).won.length, 2)
check(audience(leads, deals, 'Clientes').length, 6)
check(audience(leads, list, 'Clientes').length, 7)
check(
  audience(leads, list, 'Leads').some((l) => l.id === paid.lead),
  false,
)
check(audience(leads, deals, 'Leads').length, 6)
const same = { ...leads[0], email: ' DEMO0@EXAMPLE.COM ' }
check(audience([leads[0], same], [], 'Todos').length, 1)
check(audience([leads[0], { ...same, optOut: true }], [], 'Todos').length, 0)
const [contact] = withTaskOwners(leads)
const moved = reassign(contact, 'Sofía G.', 'Zona Norte')
check(moved.responsable, 'Sofía G.')
check(moved.tareas[0].owner, 'Carlos R.')
check(inScope(moved.responsable, 'Zona · Norte', defaultUsers), true)
check(inScope(moved.tareas[0].owner, 'Zona · Norte', defaultUsers), false)
check(inScope(moved.tareas[0].owner, 'Zona · Centro', defaultUsers), true)
check(inScope('', 'Sin asignar', defaultUsers), true)
check(inScope('Ana P.', 'Carlos R.', defaultUsers), false)
console.log(n + ' pruebas comerciales correctas')
