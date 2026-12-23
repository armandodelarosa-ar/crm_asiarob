import { isSalesRep } from './roles.js'
import { classifyTasks, parseLocal } from './tasks.js'
import { dayKey, shift, stages, isOpen, summary, total } from './sales.js'

export const CLOSE_WINDOW_DAYS = 7

// Etapa más avanzada primero: Negociación, Propuesta, Exploración.
export const stageRank = (stage) => stages.indexOf(stage)

// Criterio único de avance: se compara en centavos y el porcentaje solo se redondea para mostrarlo
// sin llegar a 100 mientras falte dinero.
export function progress(sales, goal) {
  const g = Number.isFinite(goal) ? Math.round(goal * 100) : 0
  if (g <= 0) return { valid: false, sales, goal: 0, pct: 0, raw: 0, bar: 0, shortfall: 0, excess: 0, reached: false, label: 'Sin meta definida' }
  const s = Math.round((Number.isFinite(sales) ? sales : 0) * 100)
  const raw = (100 * s) / g
  const reached = s >= g
  let pct = Math.round(raw)
  if (!reached && pct >= 100) pct = 99.9
  const shown = reached ? pct : pct >= 99.9 ? 99.9 : pct
  return {
    valid: true,
    sales,
    goal,
    pct: shown,
    pctText: reached ? `${pct}%` : shown >= 99.9 ? 'Menos del 100%' : `${shown}%`,
    raw,
    bar: Math.min(100, raw),
    shortfall: reached ? 0 : (g - s) / 100,
    excess: reached ? (s - g) / 100 : 0,
    reached,
    label: reached ? 'Meta alcanzada' : 'Meta pendiente',
  }
}

// Posición por competencia: los empates comparten lugar y el siguiente salta (1, 1, 3).
export function rankIn(rows, name) {
  const me = rows.find((r) => r.name === name)
  if (!me) return null
  return 1 + rows.filter((r) => r.sales > me.sales).length
}

export function myDay({ leads, deals, users, name, now = new Date() }) {
  const today = dayKey(now)
  const user = users.find((u) => u.name === name && isSalesRep(u)) || null

  const mine = []
  const byDeal = new Map()
  const nowMs = now.getTime()
  for (const l of leads) {
    for (const t of l.tareas) {
      const owner = t.owner ?? l.responsable ?? ''
      if (owner === name) mine.push({ ...t, owner, lead: l.id })
      if (t.deal && parseLocal(t.fechaHora).getTime() >= nowMs) {
        const cur = byDeal.get(t.deal)
        if (!cur || t.fechaHora < cur.fechaHora) byDeal.set(t.deal, { ...t, lead: l.id })
      }
    }
  }
  const info = classifyTasks(mine, now)
  const people = (list) => new Set(list.map((t) => t.lead)).size
  const agenda = {
    overdue: info.overdue,
    today: info.today,
    activities: info.overdue.length + info.today.length,
    people: people([...info.overdue, ...info.today]),
    overduePeople: people(info.overdue),
    todayPeople: people(info.today),
    next: info.overdue.length || info.today.length ? null : info.next,
  }

  const limit = shift(today, CLOSE_WINDOW_DAYS)
  const closing = deals
    .filter((d) => d.owner === name && isOpen(d) && d.due && d.due <= limit)
    .sort((a, b) => a.due.localeCompare(b.due) || stageRank(b.stage) - stageRank(a.stage))
    .map((d) => ({ ...d, nextTask: byDeal.get(d.id) || null, overdue: d.due < today }))

  const own = deals.filter((d) => d.owner === name)
  const week = summary(own, 'Semana', today)
  const month = summary(own, 'Mes', today)
  const weekGoal = progress(week.sales, user ? user.week : NaN)
  const monthGoal = progress(month.sales, user ? user.goal : NaN)

  const peers = user
    ? users.filter((u) => isSalesRep(u) && u.active && u.team === user.team)
    : []
  const byOwner = new Map()
  for (const d of deals) {
    if (!byOwner.has(d.owner)) byOwner.set(d.owner, [])
    byOwner.get(d.owner).push(d)
  }
  const board = peers
    .map((u) => {
      const s = summary(byOwner.get(u.name) || [], 'Semana', today)
      return { id: u.id, name: u.name, sales: s.sales, closes: s.won.length, goal: progress(s.sales, u.week) }
    })
    .sort((a, b) => b.sales - a.sales || a.name.localeCompare(b.name))
  const position = user && user.active ? rankIn(board, name) : null

  return {
    today,
    user,
    agenda,
    closing,
    week: { ...week, goal: weekGoal, count: week.won.length },
    month: { ...month, goal: monthGoal, count: month.won.length },
    todaySales: summary(own, 'Hoy', today).sales,
    ranking: { board, position, total: board.length, alone: board.length < 2 },
    sum: total,
  }
}
