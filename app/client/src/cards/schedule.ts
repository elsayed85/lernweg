import { createEmptyCard, fsrs, type Grade, State } from 'ts-fsrs'
import type { CardReview } from '../../../shared/contracts/progress.ts'
import { dayKey } from '../study/plan.ts'

export interface Note {
  id: string
  de: string
  en: string
  ar?: string
  word: string
  lessons: string[]
  source: string
  arabicSource?: string
  example?: string
  sample?: { text: string; author: string; link: string }
  gap?: string
  answer?: string
  cue?: string
  plural?: string
  ipa?: string
  goethe: string[]
  pages: Record<string, [string, string]>
  audio?: { url: string; page: string; artist: string; license: string }
}
export type Mode = 'read' | 'write' | 'gap'
export interface Prompt {
  note: Note
  mode: Mode
  key: string
}
type Reviews = Record<string, CardReview>
export function prompts(notes: Note[]): Prompt[] {
  return notes.flatMap((note) => {
    const modes: Mode[] = ['read', 'write']
    if (note.gap) modes.push('gap')
    return modes.map((mode) => ({ key: note.id + ':' + mode, mode, note }))
  })
}
const scheduler = fsrs({ enable_fuzz: false })
export const grades = [1, 2, 3, 4] as const
export function rate(previous: CardReview | undefined, grade: Grade, now: number): CardReview {
  const history = previous?.history ?? []
  const card = scheduler.next(previous ?? createEmptyCard(now), now, grade).card
  if (card.state === State.New) throw Error('Missing schedule')
  return {
    ...card,
    state: card.state,
    due: card.due.getTime(),
    last_review: now,
    history: [...history, [now, dayKey(new Date(now)), grade]],
  }
}

export function round(cards: Prompt[], reviews: Reviews, now: number, dueOnly = false) {
  const due = cards
    .filter((c) => reviews[c.key]?.due <= now)
    .sort((a, b) => reviews[a.key].due - reviews[b.key].due)
  const fresh = dueOnly ? [] : cards.filter((c) => !reviews[c.key])
  const queue: Prompt[] = []
  const seen = new Set<string>()
  // A gap should never immediately give away the answer to its sibling.
  for (const card of [...due, ...fresh]) {
    if (seen.has(card.note.id)) continue
    queue.push(card)
    seen.add(card.note.id)
    if (queue.length === 10) break
  }
  return queue
}
