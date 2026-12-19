import { snapshotSchema } from '../../../shared/contracts/progress.ts'
import type { Progress } from './progress'

const resource = '/api/progress'
export async function loadSnapshot() {
  const res = await fetch(resource)
  if (res.status === 404 || res.status === 204) return null
  if (!res.ok) throw Error('unavailable')
  return snapshotSchema.parse(await res.json())
}
export async function saveSnapshot(revision: number, progress: Progress) {
  const res = await fetch(resource, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'If-Match': '"' + revision + '"' },
    body: JSON.stringify(progress),
  })
  if (res.status === 412) throw Error('conflict')
  if (!res.ok) throw Error('unavailable')
  return snapshotSchema.parse(await res.json())
}
