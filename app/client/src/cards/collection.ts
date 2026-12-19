import { useState, useEffect } from 'react'
import type { Note } from './schedule'

let cached: Promise<Note[]> | undefined
export function collection() {
  return (cached ??= fetch('/api/flashcards')
    .then(async (res) => {
      if (!res.ok) throw Error('Unavailable')
      return (await res.json()) as Note[]
    })
    .catch((err) => {
      cached = undefined
      throw err
    }))
}
type Index = Map<string, Note[]>
let index: Index | undefined
function lookup(notes: Note[]) {
  if (index) return index
  const result: Index = new Map()
  for (const note of notes) {
    for (const key of new Set([
      note.word,
      note.de,
      note.de.replace(/^(der|die|das) /, ''),
      note.plural,
    ])) {
      if (!key) continue
      const entries = result.get(key) ?? []
      entries.push(note)
      result.set(key, entries)
    }
  }
  for (const [key, entries] of [...result]) {
    if (!result.has(key.toLowerCase())) result.set(key.toLowerCase(), entries)
  }
  return (index = result)
}
export function useWords() {
  const [words, setWords] = useState(index)
  useEffect(() => {
    if (words) return
    let active = true
    collection().then(
      (notes) => {
        if (active) setWords(lookup(notes))
      },
      () => {},
    )
    return () => {
      active = false
    }
  }, [words])
  return words
}
