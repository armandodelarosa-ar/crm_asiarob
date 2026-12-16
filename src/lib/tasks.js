export function parseLocal(fechaHora) {
  const [date, time = '00:00'] = fechaHora.split('T')
  const [y, m, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, mi)
}

export function classifyTasks(tareas, now = new Date()) {
  const t = now.getTime()
  const sorted = [...tareas].sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))
  const upcoming = sorted.filter((x) => parseLocal(x.fechaHora).getTime() >= t)
  const overdue = sorted.filter((x) => parseLocal(x.fechaHora).getTime() < t)
  const today = upcoming.filter((x) => {
    const d = parseLocal(x.fechaHora)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  })
  return { next: upcoming[0] ?? null, upcoming, overdue, today, total: sorted.length }
}

export const FOLLOW_VIEWS = [
  { value: 'vencidos', label: 'Con vencidos' },
  { value: 'hoy', label: 'Para hoy' },
  { value: 'sin', label: 'Sin próxima acción' },
]

export function matchesFollowView(info, view) {
  if (!view) return true
  if (view === 'vencidos') return info.overdue.length > 0
  if (view === 'hoy') return info.today.length > 0
  if (view === 'sin') return !info.next
  return true
}

// Clave de orden por vista; null conserva el orden original (sort estable).
export function followSortKey(info, view) {
  if (view === 'vencidos') return info.overdue[0]?.fechaHora ?? null
  if (view === 'hoy') return info.today[0]?.fechaHora ?? null
  return null
}
