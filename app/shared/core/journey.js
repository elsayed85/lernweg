export function videoBlock(task, required, assets, state) {
  if (task?.activity !== 'lesson') return null
  const id = required.find((t) => t.key === task.key)?.ids[0]
  const duration = assets[id]?.online?.seconds
  const start = state.time[id] || 0
  if (!duration || start >= duration) return null
  return [start, Math.min(duration, start + 25 * 60)]
}

// Keep the original timetable keys for notes, bookmarks and imported progress.
export function remaining(d, required, state) {
  const pending = required.filter((t) => !state.steps.includes(t.key))
  const minutes = pending.reduce((total, t) => {
    const task = d.tasks.find((x) => x.key === t.key)
    // Only video positions reflect elapsed study time. Other estimates are per task.
    const elapsed = task.activity === 'lesson' ? state.time[t.ids[0]] || 0 : 0
    return total + Math.max(1, t.minutes - Math.floor(elapsed / 60))
  }, 0)
  return { minutes, done: required.length - pending.length, total: required.length }
}
