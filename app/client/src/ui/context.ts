import { createContext, useContext, useSyncExternalStore, useCallback } from 'react'
import type { Course } from '../../../shared/contracts/course'
import type { openProgress, Change } from '../storage/progress'
import { ar } from '../../../shared/core/dictionary.js'
import type { AuthUser } from '../auth/session'
import type { SyncStatus } from '../storage/sync'

export interface AppServices {
  course: Course
  store: ReturnType<typeof openProgress>
  update: (change: Change) => void
  rtl: boolean
  switchLanguage: () => void
  goal: number
  setGoal: (minutes: number) => void
  user: AuthUser
  sync: SyncStatus
}
export const Services = createContext<AppServices | null>(null)
export function useStudy() {
  const ctx = useContext(Services)
  if (!ctx) throw Error('Missing study provider')
  const { store, rtl } = ctx
  const progress = useSyncExternalStore(store.subscribe, store.get)
  const syncPhase = useSyncExternalStore(ctx.sync.subscribe, ctx.sync.get)
  const t = useCallback(
    (label: string, arabic?: string): string => {
      return rtl ? (arabic ?? ar(label)) : label
    },
    [rtl],
  )
  return { ...ctx, progress, syncPhase, t }
}
