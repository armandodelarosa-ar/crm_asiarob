// Pruebas de lógica deterministas del Microsprint 04 (sin dependencias): node scripts/test-m04.mjs
import { generateScenario, SCENARIOS } from '../src/lib/generator.js'
import { classifyTasks, followSortKey, matchesFollowView } from '../src/lib/tasks.js'
import { norm } from '../src/lib/text.js'

let failed = 0
const ok = (name, cond, extra = '') => {
  if (!cond) failed += 1
  console.log(`${cond ? 'OK  ' : 'FAIL'} ${name} ${extra}`)
}
const base = new Date(2026, 11, 15, 10, 0)
const search = (leads, q) => leads.filter((l) => norm(l.nombre).includes(norm(q)) || norm(l.empresa).includes(norm(q)))

for (const s of SCENARIOS.filter((x) => x.id !== 'original')) {
  const t0 = performance.now()
  const a = generateScenario({ size: s.size, base })
  const ms = performance.now() - t0
  const b = generateScenario({ size: s.size, base })
  ok(`A · ${s.label}: tamaño exacto ${s.size}`, a.leads.length === s.size, `(${ms.toFixed(1)} ms)`)
  ok(`A · ${s.label}: repetible`, JSON.stringify(a.leads) === JSON.stringify(b.leads))
  const ids = new Set()
  a.leads.forEach((l) => { ids.add(l.id); l.tareas.forEach((t) => ids.add(t.id)); l.interacciones.forEach((i) => ids.add(i.id)) })
  const expected = a.leads.reduce((n, l) => n + 1 + l.tareas.length + l.interacciones.length, 0)
  ok(`A · ${s.label}: IDs únicos`, ids.size === expected)
  const ar04 = search(a.leads, 'Muestra AR04')
  ok(`B · ${s.label}: AR04 = 4`, ar04.length === 4)
  const info = new Map(ar04.map((l) => [l.id, classifyTasks(l.tareas, base)]))
  const view = (v) => ar04.filter((l) => matchesFollowView(info.get(l.id), v))
  const ven = view('vencidos').sort((x, y) => followSortKey(info.get(x.id), 'vencidos').localeCompare(followSortKey(info.get(y.id), 'vencidos')))
  ok(`B · ${s.label}: vencidos 2 en orden B–A`, ven.length === 2 && ven[0].id === a.controls.B.id && ven[1].id === a.controls.A.id)
  ok(`B · ${s.label}: hoy 1, sin próxima 2`, view('hoy').length === 1 && view('sin').length === 2)
  const sinCarlos = view('sin').filter((l) => l.responsable === 'Carlos R.')
  ok(`B · ${s.label}: Carlos + sin próxima = C`, sinCarlos.length === 1 && sinCarlos[0].id === a.controls.C.id)
  ok(`B · ${s.label}: Sin asignar = D`, ar04.filter((l) => !l.responsable).map((l) => l.id).join() === a.controls.D.id)
  const maxInt = Math.max(...a.leads.map((l) => l.interacciones.length))
  const need = s.size >= 1000 ? 200 : 50
  ok(`F · ${s.label}: expediente con ≥${need} interacciones`, maxInt >= need, `(${maxInt})`)
  ok(`${s.label}: fechas válidas (no futuras)`, a.leads.every((l) => l.interacciones.every((i) => i.fecha <= '2026-12-15' && /^\d{4}-\d\d-\d\d$/.test(i.fecha))))
  if (s.size >= 250) {
    const lote = search(a.leads, 'Lote AR26')
    const sin = lote.filter((l) => !classifyTasks(l.tareas, base).next)
    ok(`C · ${s.label}: Lote AR26 = 26 sin tareas`, lote.length === 26 && sin.length === 26 && lote.every((l) => !norm(l.empresa).includes('ar04')))
  }
  ok(`${s.label}: homónimos`, a.controls.homonimos.length === 2)
}
const other = generateScenario({ size: 250, seed: 1, base })
const same = generateScenario({ size: 250, base })
ok('A · otra semilla cambia datos', JSON.stringify(other.leads) !== JSON.stringify(same.leads))
console.log(failed ? `\n${failed} pruebas fallidas` : '\nTodas las pruebas de lógica pasaron')
process.exit(failed ? 1 : 0)
