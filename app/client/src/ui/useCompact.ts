import { useSyncExternalStore } from 'react'

const compact = window.matchMedia('(max-width: 760px)')
function subscribe(listener: () => void) {
  compact.addEventListener('change', listener)
  return () => compact.removeEventListener('change', listener)
}

export function useCompact() {
  return useSyncExternalStore(subscribe, () => compact.matches)
}
