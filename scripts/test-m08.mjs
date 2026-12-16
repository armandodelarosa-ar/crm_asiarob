import { demoData, withTaskOwners, defaultUsers, dayKey } from '../src/lib/sales.js'
import { myDay, progress, rankIn } from '../src/lib/myday.js'

let ok = 0
let bad = 0
const eq = (name, got, want) => {
  const a = JSON.stringify(got)
  const b = JSON.stringify(want)
  if (a === b) ok++
  else {
    bad++
    console.error('FALLA:', name, '\n  obtenido:', a, '\n  esperado:', b)
  }
}
const mk = (now = new Date(2026, 11, 16, 10, 30), mutate) => {
  const d = demoData('2026-12-16')
  let leads = withTaskOwners(d.leads)
  let deals = d.deals
  if (mutate) ({ leads, deals } = mutate({ leads, deals }))
  return { leads, deals, users: defaultUsers, now }
}
const day = (name, ctx = mk()) => myDay({ ...ctx, name })
const names = (ctx, list) => list.map((t) => ctx.leads.find((l) => l.id === t.lead).nombre)

// Carlos R., Centro
{
  const c = mk()
  const d = day('Carlos R.', c)
  eq('Carlos vencidas', names(c, d.agenda.overdue), ['Valeria Ríos'])
  eq('Carlos vencida 10:00', d.agenda.overdue[0].fechaHora, '2026-12-16T10:00')
  eq('Carlos hoy', d.agenda.today.length, 0)
  eq('Carlos actividades/personas', [d.agenda.activities, d.agenda.people], [1, 1])
  eq('Carlos cierres', d.closing.map((x) => [c.leads.find((l) => l.id === x.lead).nombre, x.amount]), [
    ['Valeria Ríos', 348000],
    ['Héctor Salgado', 214000],
  ])
  eq('Carlos hoy ventas', d.todaySales, 128000)
  eq('Carlos semana', [d.week.sales, d.week.count], [322000, 2])
  eq('Carlos meta semanal', [d.week.goal.pct, d.week.goal.excess, d.week.goal.shortfall, d.week.goal.bar], [131, 77000, 0, 100])
  eq('Carlos mes', [d.month.sales, d.month.goal.goal, d.month.goal.shortfall], [602000, 850000, 248000])
  eq('Carlos lugar', [d.ranking.position, d.ranking.total], [1, 2])
}
// Ana P., Centro
{
  const c = mk()
  const d = day('Ana P.', c)
  eq('Ana pendientes', names(c, d.agenda.today).sort(), ['Diego Navarro', 'Natalia Méndez'])
  eq('Ana sin vencidas', d.agenda.overdue.length, 0)
  eq('Ana semana', [d.week.sales, d.week.goal.shortfall], [0, 245000])
  eq('Ana mes', d.month.sales, 115000)
  eq('Ana lugar', [d.ranking.position, d.ranking.total], [2, 2])
  eq('Ana no ve Valeria', names(c, [...d.agenda.today, ...d.agenda.overdue]).includes('Valeria Ríos'), false)
}
// Sofía G., Norte
{
  const c = mk()
  const d = day('Sofía G.', c)
  eq('Sofía vencida', names(c, d.agenda.overdue), ['Fernanda Campos'])
  eq('Sofía semana', d.week.sales, 276000)
  eq('Sofía sola', [d.ranking.alone, d.ranking.total], [true, 1])
}
// Cambio de responsable del contacto
{
  const c = mk(undefined, ({ leads, deals }) => ({
    leads: leads.map((l) => (l.nombre === 'Valeria Ríos' ? { ...l, responsable: 'Ana P.' } : l)),
    deals,
  }))
  eq('Reasignar: tarea sigue con Carlos', names(c, day('Carlos R.', c).agenda.overdue), ['Valeria Ríos'])
  eq('Reasignar: Ana no la recibe', names(c, day('Ana P.', c).agenda.overdue), [])
  eq('Reasignar: trato sigue con Carlos', day('Carlos R.', c).closing.length, 2)
}
// Cierre ganado independiente
{
  const c = mk(undefined, ({ leads, deals }) => ({
    leads,
    deals: deals.map((d) => (d.id === 'deal0' ? { ...d, stage: 'Ganada', closed: '2026-12-16' } : d)),
  }))
  const d = day('Carlos R.', c)
  eq('Ganado: semana/mes', [d.week.sales, d.month.sales], [670000, 950000])
  eq('Ganado: sale de por cerrar', d.closing.map((x) => x.amount), [214000])
  const base = day('Carlos R.').week.sales + day('Ana P.').week.sales + day('Sofía G.').week.sales
  const after = ['Carlos R.', 'Ana P.', 'Sofía G.'].reduce((s, n) => s + day(n, c).week.sales, 0)
  eq('Global semana antes/después', [base, after], [598000, 946000])
}
// Vencimiento: antes y después de la hora
{
  const before = mk(new Date(2026, 11, 16, 9, 59))
  const after = mk(new Date(2026, 11, 16, 10, 1))
  const b = day('Carlos R.', before)
  const a = day('Carlos R.', after)
  eq('Antes: para hoy', [b.agenda.overdue.length, b.agenda.today.length], [0, 1])
  eq('Después: vencida', [a.agenda.overdue.length, a.agenda.today.length], [1, 0])
  eq('Una sola vez', a.agenda.activities, 1)
}
// Reprogramar conserva id y completar retira solo esa
{
  const c = mk()
  const id = day('Carlos R.', c).agenda.overdue[0].id
  const moved = { ...c, leads: c.leads.map((l) => ({ ...l, tareas: l.tareas.map((t) => (t.id === id ? { ...t, fechaHora: '2026-12-17T09:00' } : t)) })) }
  const m = day('Carlos R.', moved)
  eq('Reprogramada sale de vencidas', m.agenda.activities, 0)
  eq('Siguiente compromiso conserva id', m.agenda.next.id, id)
  const done = { ...c, leads: c.leads.map((l) => ({ ...l, tareas: l.tareas.filter((t) => t.id !== id) })) }
  eq('Completada: otras intactas', day('Ana P.', done).agenda.activities, 2)
}
// Tarea sin asignar y sin celular
{
  const c = mk()
  const una = day('', c)
  eq('Sin asignar pertenece a coordinación', names(c, [...una.agenda.today, ...una.agenda.overdue]), ['Mario Guzmán'])
  eq('Asesor no recibe sin asignar', day('Carlos R.', c).agenda.activities, 1)
  const pending = c.leads.flatMap((l) => l.tareas).filter((t) => !t.owner)
  eq('La tarea sin encargado sigue sin encargado', pending.length, 1)
}
// Tratos: dos del mismo contacto, próxima actividad vinculada, otra tarea no cubre
{
  const c = mk(undefined, ({ leads, deals }) => ({
    leads,
    deals: [...deals, { id: 'dealX', lead: 'cnc0', title: 'Router CNC', owner: 'Carlos R.', stage: 'Propuesta', amount: 1000, due: '2026-12-16', closed: '', reason: '' }],
  }))
  const d = day('Carlos R.', c)
  eq('Orden por fecha y etapa', d.closing.map((x) => x.id), ['dealX', 'deal0', 'deal3'])
  eq('Tarea vencida no cuenta como próxima', d.closing.find((x) => x.id === 'deal0').nextTask, null)
  eq('Trato con tarea futura vinculada', d.closing.find((x) => x.id === 'deal3').nextTask?.id, 'demoTask3')
  eq('Otra tarea de la persona no cubre el trato', d.closing.find((x) => x.id === 'dealX').nextTask, null)
}
// Empate, inactivo, sin meta, perdida y recompra
{
  eq('Empate 1,1,3', [rankIn([{ name: 'a', sales: 5 }, { name: 'b', sales: 5 }, { name: 'c', sales: 1 }], 'a'), rankIn([{ name: 'a', sales: 5 }, { name: 'b', sales: 5 }, { name: 'c', sales: 1 }], 'c')], [1, 3])
  eq('Meta cero', progress(100, 0).valid, false)
  eq('Meta ausente', progress(100, NaN).pct, 0)
  eq('Sin exceso', (({ valid, pct, bar, shortfall, excess, reached }) => ({ valid, pct, bar, shortfall, excess, reached }))(progress(100, 200)), { valid: true, pct: 50, bar: 50, shortfall: 100, excess: 0, reached: false })
  const inactive = mk()
  inactive.users = defaultUsers.map((u) => (u.name === 'Ana P.' ? { ...u, active: false } : u))
  const r = day('Carlos R.', inactive).ranking
  eq('Inactivo no cuenta', [r.total, r.alone], [1, true])
  eq('Asesor inactivo sin posición', day('Ana P.', inactive).ranking.position, null)
  const goalless = mk()
  goalless.users = defaultUsers.map((u) => (u.name === 'Carlos R.' ? { ...u, week: 0 } : u))
  eq('Sin meta definida', day('Carlos R.', goalless).week.goal.valid, false)
  const lost = mk(undefined, ({ leads, deals }) => ({
    leads,
    deals: [...deals, { id: 'p', lead: 'cnc0', title: 'x', owner: 'Carlos R.', stage: 'Perdida', amount: 999999, due: '2026-12-16', closed: '2026-12-16', reason: 'x' }],
  }))
  eq('Perdidas no suman ni aparecen', [day('Carlos R.', lost).week.sales, day('Carlos R.', lost).closing.length], [322000, 2])
  const future = mk(undefined, ({ leads, deals }) => ({
    leads,
    deals: [...deals, { id: 'f', lead: 'cnc0', title: 'x', owner: 'Carlos R.', stage: 'Ganada', amount: 50000, due: '2026-12-16', closed: '2026-12-20', reason: '' }],
  }))
  eq('Cierres futuros no suman', day('Carlos R.', future).week.sales, 322000)
  const recompra = mk(undefined, ({ leads, deals }) => ({
    leads,
    deals: [...deals, { id: 'r', lead: 'cnc6', title: 'x', owner: 'Carlos R.', stage: 'Ganada', amount: 1000, due: '2026-12-16', closed: '2026-12-16', reason: '' }],
  }))
  eq('Recompra suma como trato nuevo', day('Carlos R.', recompra).week.count, 3)
}
// Lunes de cambio de mes y año
{
  const c = { ...mk(new Date(2027, 0, 4, 9, 0)), deals: [{ id: 'y', lead: 'cnc0', title: 'x', owner: 'Carlos R.', stage: 'Ganada', amount: 100, due: '2027-01-04', closed: '2026-12-30', reason: '' }] }
  const d = day('Carlos R.', c)
  eq('Lunes 4 ene: semana vacía y mes vacío', [d.week.sales, d.month.sales], [0, 0])
  const w = { ...c, now: new Date(2027, 0, 1, 9, 0) }
  eq('Viernes 1 ene: semana desde lunes 28 dic', day('Carlos R.', w).week.sales, 100)
  eq('dayKey local a medianoche', dayKey(new Date(2026, 11, 16, 0, 0)), '2026-12-16')
}
// 08.1 · Desempate por etapa con la misma fecha
{
  const mkDeal = (id, stage, due) => ({ id, lead: 'cnc0', title: id, owner: 'Carlos R.', stage, amount: 1, due, closed: '', reason: '' })
  const c = { ...mk(), deals: [mkDeal('e', 'Exploración', '2026-12-17'), mkDeal('n', 'Negociación', '2026-12-17'), mkDeal('p', 'Propuesta', '2026-12-17'), mkDeal('antes', 'Exploración', '2026-12-16')] }
  eq('Misma fecha: Negociación, Propuesta, Exploración', day('Carlos R.', c).closing.map((x) => x.id), ['antes', 'n', 'p', 'e'])
  const lim = { ...mk(), deals: [mkDeal('v', 'Propuesta', '2026-12-10'), mkDeal('d7', 'Exploración', '2026-12-23'), mkDeal('d8', 'Negociación', '2026-12-24'), { ...mkDeal('g', 'Ganada', '2026-12-17'), closed: '2026-12-16' }, mkDeal('x', 'Perdida', '2026-12-17')] }
  eq('Ventana: vencido y día 7 entran; día 8, ganada y perdida no', day('Carlos R.', lim).closing.map((x) => x.id), ['v', 'd7'])
}
// 08.1 · Meta pendiente nunca se muestra cumplida
{
  const s = (a, b) => { const p = progress(a, b); return [p.pctText, p.reached, p.shortfall, p.excess, p.bar < 100] }
  eq('670000 / 671000', s(670000, 671000), ['Menos del 100%', false, 1000, 0, true])
  eq('670999.99 / 671000', s(670999.99, 671000), ['Menos del 100%', false, 0.01, 0, true])
  eq('671000 / 671000', s(671000, 671000), ['100%', true, 0, 0, false])
  eq('322000 / 245000', s(322000, 245000), ['131%', true, 0, 77000, false])
  for (const g of [undefined, 0, NaN, -5, null]) eq('Meta inválida ' + g, [progress(100, g).valid, progress(100, g).reached, progress(100, g).bar], [false, false, 0])
  const c = mk(undefined, ({ leads, deals }) => ({ leads, deals: [...deals, { id: 'w', lead: 'cnc0', title: 'x', owner: 'Carlos R.', stage: 'Ganada', amount: 348000, due: '2026-12-16', closed: '2026-12-16', reason: '' }] }))
  const users = defaultUsers.map((u) => (u.name === 'Carlos R.' ? { ...u, week: 671000 } : u))
  const d = myDay({ ...c, users, name: 'Carlos R.' })
  eq('Caso de referencia con meta de 671000', [d.week.sales, d.week.goal.reached, d.week.goal.shortfall, d.week.goal.pctText], [670000, false, 1000, 'Menos del 100%'])
}
console.log(`${ok} comprobaciones correctas, ${bad} fallidas`)
process.exit(bad ? 1 : 0)
