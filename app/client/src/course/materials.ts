import { revisePractice } from '../../../shared/core/a1'
import { use } from 'react'
import type { Level, Asset } from '../../../shared/contracts/course'

export interface Entry {
  id: string
  label: string
  page?: number
  reason?: string
}
export interface BookEntry extends Entry {
  first: number
  pages: (number | null)[]
  bank?: string[]
  track?: number
}
export interface Prompt {
  title: string
  instruction: string
  question: string
  answer: string
  guide: string
  page: number
}
interface Extra {
  id: string
  title: string
  activity?: string
  page?: number
  supplement?: string
}
interface Pack {
  cards: string[][]
  quiz: string[]
  why: string
  cue: string
  model: string
  write: string
  example: string
}
interface Clip {
  number: number
  title: string
  source: string
  page: number
  video?: string
}
interface Book {
  title: string
  section: string
  docs: { id: string; title: string; count: number; offset: number }[]
  tracks: { id: string; title: string }[]
}
export interface Reference {
  id: string
  name: string
  url: string
  detail: string
  linked: string[]
  kind: string
}
type Video = NonNullable<Asset['online']> & { name: string }
interface Materials {
  'lesson-index': {
    groups: Record<string, Record<string, Entry[]> & { workbook: BookEntry[] }>
    prompts: Record<string, Prompt>
    shared: Record<string, string[]>
    extraLevels: Record<string, string>
  }
  'source-index': { items: Record<string, Reference> }
  youtube: { videos: Record<string, Video> }
  daily: {
    days: Record<string, Record<'reinforce' | 'practice' | 'check' | 'more', Extra[]>>
    weekends: Record<string, Extra[]>
  }
  practice: {
    packs: Pack[]
    goals: string[]
    outcomes: number[][]
    readings: Record<Level, string[][]>
  }
  'card-references': (Entry | null)[][]
  checklists: Record<Level, Record<string, string[]>[]>
  films: Record<Level, Clip[]>
  supplements: Record<string, Book>
}

const cache = new Map<keyof Materials, Promise<unknown>>()
function load<K extends keyof Materials>(key: K): Promise<Materials[K]> {
  if (!cache.has(key)) {
    const pending = fetch('/content/' + key + '.json').then(async (response) => {
      if (!response.ok) throw Error('Course material unavailable')
      const material = await response.json()
      if (key === 'practice') revisePractice(material)
      return material
    })
    cache.set(key, pending)
    // React retries suspended renders with the same promise. The error boundary offers a reload.
  }
  return cache.get(key) as Promise<Materials[K]>
}
export function useMaterial<K extends keyof Materials>(key: K) {
  return use(load(key))
}
