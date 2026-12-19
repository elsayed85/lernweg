import { remaining } from '../../../shared/core/journey.js'
import type { Session, Task, Level } from '../../../shared/contracts/course.ts'
import type { Progress } from '../storage/progress.ts'

export function isComplete(day: Session, p: Progress) {
  return day.tasks.every((task) => p.steps.includes(task.key))
}
export function currentSession(sessions: Session[], level: Level, p: Progress) {
  const path = sessions.filter((day) => day.level === level)
  return path.find((day) => !isComplete(day, p)) ?? path[path.length - 1]
}
export function toggle(values: string[], id: string) {
  return values.includes(id) ? values.filter((value) => value !== id) : [...values, id]
}
export function checkTask(day: Session, task: Task, p: Progress, now = new Date()): Progress {
  const steps = toggle(p.steps, task.key)
  const started = { ...p.started }
  if (task.activity === 'vocabulary' && steps.includes(task.key)) {
    started[day.lesson.id] ??= Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  }
  return { ...p, steps, started }
}
export function practiceKey(day: Session) {
  return day.key + ':' + day.listening
}
export function clock(seconds: number) {
  const m = Math.floor(seconds / 60)
  return [m >= 60 ? Math.floor(m / 60) : null, m % 60, Math.floor(seconds % 60)]
    .filter((x) => x !== null)
    .map((x, i) => String(x).padStart(i ? 2 : 1, '0'))
    .join(':')
}
export function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}
export function weekOf(date: Date) {
  const monday = new Date(date)
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday)
    day.setDate(day.getDate() + i)
    return day
  })
}

export function stageOf(day: Session) {
  return Math.ceil(day.number / 6)
}
export function videoBlockMinutes(goal: number) {
  return Math.max(5, goal - 10)
}
export function taskMinutes(task: Task, video: boolean, goal: number, elapsed: number) {
  if (!video) return task.minutes
  return Math.min(videoBlockMinutes(goal), Math.max(1, task.minutes - Math.floor(elapsed / 60)))
}

export function recentTrack(ids: string[], progress: Progress) {
  return ids.reduce((latest, id) =>
    (progress.recent[id] ?? 0) > (progress.recent[latest] ?? 0) ? id : latest,
  )
}
export function afterSession(day: Session, sessions: Session[], progress: Progress) {
  const pending = sessions.filter((item) => item.level === day.level && !isComplete(item, progress))
  const following = pending.find((item) => item.number > day.number) ?? pending[0]
  return following ? '/day/' + following.key : '/finish/' + day.level
}
export function sessionStatus(day: Session, p: Progress) {
  const pending = day.tasks.filter((task) => !p.steps.includes(task.key))
  const { minutes } = remaining(day, day.tasks, p)
  const next = pending[0] ?? day.tasks[0]
  return {
    minutes,
    next,
    done: day.tasks.length - pending.length,
    resume: p.time[recentTrack(next.ids, p)] || 0,
  }
}
