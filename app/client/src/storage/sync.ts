import type { openProgress } from './progress'
import { loadSnapshot, saveSnapshot } from './remote'

export type SyncPhase = 'connecting' | 'saving' | 'synced' | 'local' | 'offline'

export function createSyncStatus() {
  let phase: SyncPhase = 'connecting'
  const listeners = new Set<() => void>()
  return {
    get: () => phase,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(next: SyncPhase) {
      if (next === phase) return
      phase = next
      listeners.forEach((listener) => listener())
    },
  }
}

export type SyncStatus = ReturnType<typeof createSyncStatus>

export async function startSync(store: ReturnType<typeof openProgress>, status: SyncStatus) {
  let revision = 0
  let stopped = false
  let timer = 0
  let saving: Promise<void> | null = null

  async function reconcile() {
    const snapshot = await loadSnapshot()
    if (!snapshot) return false
    revision = snapshot.revision
    if (snapshot.progress) store.combine(snapshot.progress)
    return true
  }

  async function save() {
    if (stopped || saving) return
    status.set('saving')
    saving = (async () => {
      try {
        const snapshot = await saveSnapshot(revision, store.get())
        revision = snapshot.revision
        status.set('synced')
      } catch (error) {
        if (!(error instanceof Error) || error.message !== 'conflict') throw error
        if (await reconcile()) {
          const snapshot = await saveSnapshot(revision, store.get())
          revision = snapshot.revision
          status.set('synced')
        }
      } finally {
        saving = null
      }
    })()
    await saving
  }

  const available = await reconcile()
  if (!available) {
    status.set('local')
    return () => {}
  }
  const unsubscribe = store.subscribe(() => {
    window.clearTimeout(timer)
    timer = window.setTimeout(
      () =>
        void save().catch((error) => {
          status.set('offline')
          console.error(error)
        }),
      900,
    )
  })
  try {
    await save()
  } catch (error) {
    status.set('offline')
    throw error
  }
  return () => {
    stopped = true
    window.clearTimeout(timer)
    unsubscribe()
  }
}
