import type { Course } from '../../../shared/contracts/course'

export async function loadCourse(): Promise<Course> {
  let last: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch('/api/course', { cache: 'no-store' })
      if (!response.ok) throw Error('Course request failed with ' + response.status)
      return await response.json()
    } catch (error) {
      last = error
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** attempt))
    }
  }
  throw last instanceof Error ? last : Error('Cannot load course')
}
