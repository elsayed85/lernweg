import type { z } from 'zod'
import { progressSchema } from '../../../shared/contracts/progress.ts'
import { decode, merge, normalize } from '../../../shared/core/progress.js'
import { startExisting } from '../../../shared/core/repetition.js'
import type { Course } from '../../../shared/contracts/course'

export type Progress = z.infer<typeof progressSchema>
export type Change = (current: Progress) => Progress

export function localDay(timestamp = Date.now()) {
  const date = new Date(timestamp)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => (index ? String(part).padStart(2, '0') : String(part)))
    .join('-')
}

function activitySignal(progress: Progress) {
  return (
    progress.done.length +
    progress.studied.length +
    progress.steps.length +
    progress.practice.length +
    progress.sessions.length +
    progress.recalled.length +
    Object.keys(progress.words).length +
    Object.keys(progress.coach).length +
    Object.keys(progress.milestones).length +
    Object.values(progress.listens).reduce((sum, count) => sum + count, 0) +
    Object.values(progress.work).filter((row) => row.done).length +
    Object.values(progress.cards).reduce((sum, card) => sum + card.history.length, 0)
  )
}

export function recordActivity(current: Progress, next: Progress, timestamp = Date.now()) {
  const added = Math.max(0, activitySignal(next) - activitySignal(current))
  if (!added) return next
  const day = localDay(timestamp)
  return {
    ...next,
    activity: {
      ...next.activity,
      [day]: Math.min(9999, (next.activity[day] ?? current.activity[day] ?? 0) + added),
    },
  }
}

export function openProgress(
  course: Course,
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  key = 'lernweg',
) {
  const registry = { ...course.registry, ...course.assets }
  const previousKey = key + '.previous'
  const days = course.sessions.map((d) => ({ ...d, id: d.lesson.id }))
  const parse = (raw: unknown) => {
    const progress = progressSchema.parse(normalize(raw, registry, course.lessons))
    startExisting(progress, { days })
    return progress
  }
  const read = () => storage.getItem(key) ?? '{}'
  let source = read()
  let current = parse(JSON.parse(source))
  const listeners = new Set<() => void>()
  const publish = () => listeners.forEach((listener) => listener())

  function update(change: Change) {
    if (source !== read()) throw Error('conflict')
    const next = change(current)
    const json = JSON.stringify(next)
    storage.setItem(key, json)
    current = next
    source = json
    publish()
  }
  function preview(text: string) {
    return progressSchema.parse(decode(text, registry, course.lessons))
  }
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    get: () => current,
    update,
    preview,
    replace(incoming: Progress) {
      if (source !== read()) throw Error('conflict')
      const result = parse(incoming)
      storage.setItem(previousKey, source)
      update(() => result)
    },
    combine(incoming: Progress) {
      if (source !== read()) throw Error('conflict')
      const result = parse(merge(current, incoming))
      storage.setItem(previousKey, source)
      update(() => result)
    },
    restore() {
      const previous = storage.getItem(previousKey)
      if (!previous) return
      const restored = parse(JSON.parse(previous))
      update(() => restored)
      storage.removeItem(previousKey)
    },
    canRestore: () => Boolean(storage.getItem(previousKey)),
  }
}

export function exportProgress(progress: Progress) {
  const exported = new Date().toISOString()
  const data = JSON.stringify({ app: 'Lernweg', version: 1, exported, progress }, null, 2)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  link.download = 'lernweg-' + exported.slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
