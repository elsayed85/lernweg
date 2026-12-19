export const intervals = [1, 3, 7, 14, 30]
export function calendarDay(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
}
export function setRequired(state, d, keys, checked, today = calendarDay()) {
  const next = new Set(state.steps)
  for (const key of keys) {
    if (checked) next.add(key)
    else next.delete(key)
  }
  state.steps = [...next]
  const vocabulary = d.tasks.find((t) => t.activity === 'vocabulary')
  if (vocabulary && checked && keys.includes(vocabulary.key)) state.started[d.id] ??= today
}
export function startExisting(state, plans, today = calendarDay()) {
  const before = Object.keys(state.started).length
  for (const d of Object.values(plans).flat()) {
    if (d.tasks.some((t) => t.activity === 'vocabulary' && state.steps.includes(t.key)))
      state.started[d.id] ??= today
  }
  return Object.keys(state.started).length !== before
}
export function reviews(state, days, today = calendarDay()) {
  const out = []
  for (const d of days) {
    if (!d.tasks.some((t) => t.activity === 'vocabulary' && state.steps.includes(t.key))) continue
    const start = state.started[d.id]
    if (start === undefined) continue
    const pending = intervals.filter((i) => !state.recalled.includes(d.id + '/' + i))
    if (pending.length)
      out.push({ d, when: start + pending[0], due: pending.filter((i) => start + i <= today) })
  }
  return out.sort((a, b) => a.when - b.when)
}
export function recall(state, item) {
  for (const n of item.due) {
    const key = item.d.id + '/' + n
    if (!state.recalled.includes(key)) state.recalled.push(key)
  }
}
