import { z } from 'zod'
import { timetable } from '../../shared/core/timetable.js'
import type { Course, Session, Task } from '../../shared/contracts/course.ts'

const strings = z.array(z.string())
const records = <T extends z.ZodType>(schema: T) => z.record(z.string(), schema)
const mapSchema = z.object({
  assets: records(
    z.object({
      id: z.string(),
      name: z.string(),
      path: z.string(),
      level: z.string().optional(),
      kind: z.string(),
      bytes: z.number().optional(),
      preview: z
        .string()
        .regex(/^\/content\/notes\/[a-f0-9]{20}\.txt$/)
        .optional(),
      book: z.string().optional(),
      url: z
        .string()
        .regex(/^(\/content\/media\/[\w.-]+|https:\/\/www\.youtube\.com\/watch\?v=[\w-]+)$/),
      online: z
        .object({
          id: z.string(),
          seconds: z.number(),
          watch: z.string().startsWith('https://www.youtube.com/watch?'),
          embed: z.string().startsWith('https://www.youtube-nocookie.com/embed/'),
        })
        .optional(),
    }),
  ),
  lessons: records(
    z.object({
      id: z.string(),
      title: z.string(),
      level: z.enum(['A1', 'A2']),
      goal: z.string(),
      assets: strings,
      number: z.number().optional(),
    }),
  ),
  externalVideos: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      watch: z.string().startsWith('https://www.youtube.com/watch?'),
      embed: z.string().startsWith('https://www.youtube-nocookie.com/embed/'),
    }),
  ),
})
const dailySchema = z.object({
  days: records(
    z.object({
      id: z.string(),
      prompt: z.string(),
      required: z.array(
        z.object({ key: z.string(), minutes: z.number().positive(), ids: strings.min(1) }),
      ),
    }),
  ),
})
const indexSchema = z.object({
  groups: records(records(z.array(z.looseObject({ id: z.string(), page: z.number().optional() })))),
  prompts: records(z.unknown()),
})
// Join by stable task key, including the non-sequential A2-45 keys.
export async function buildCourse(
  read: (name: string) => Promise<unknown>,
  previews = false,
): Promise<Course> {
  const [map, daily, index, assignments, practice, sources, channel, dimensions] =
    await Promise.all([
      read('study-map').then(mapSchema.parse),
      read('daily').then(dailySchema.parse),
      read('lesson-index').then(indexSchema.parse),
      read('assignments'),
      read('practice').then(z.object({ translations: records(z.string()) }).parse),
      read('source-index').then(z.object({ items: records(z.unknown()) }).parse),
      read('youtube').then(z.object({ videos: records(z.unknown()) }).parse),
      read('page-sizes').then(records(z.array(z.number().positive())).parse),
    ])
  const { assets, lessons } = map
  for (const asset of Object.values(assets)) {
    if (asset.kind === 'pdf')
      Object.assign(asset, {
        pageRatios: dimensions[asset.url],
        previewPages:
          previews &&
          (asset.bytes ?? 0) > 512 * 1024 &&
          asset.url === '/content/media/' + asset.id + '.pdf',
      })
  }
  const registry: Record<string, unknown> = Object.fromEntries(
    Object.keys({ ...sources.items, ...channel.videos, ...index.prompts }).map((id) => [id, true]),
  )
  const externalVideos: NonNullable<Course['externalVideos']> = {}
  for (const video of map.externalVideos) {
    registry[video.id] = true
    if (!Object.hasOwn(channel.videos, video.id))
      externalVideos[video.id] = { ...video, seconds: 0 }
  }
  for (const [id, groups] of Object.entries(index.groups)) {
    for (const row of Object.values(groups).flat()) if (row.page) registry[id + '~' + row.id] = true
  }
  const sessions: Session[] = []
  for (const level of ['A1', 'A2'] as const) {
    const days: { key: string; id: string; tasks: Task[] }[] = timetable(
      level,
      assignments,
      index.groups,
    )
    for (const day of days) {
      const info = daily.days[day.key]
      const lesson = lessons[day.id]
      if (!lesson || info?.id !== lesson.id || info.required.length !== day.tasks.length)
        throw Error('Invalid session ' + day.key)
      const tasks = day.tasks.map((task) => {
        const required = info.required.find((t) => t.key === task.key)
        if (!required || required.ids.some((id) => assets[id]?.id !== id))
          throw Error('Invalid task ' + task.key)
        registry[task.key] = true
        const id = required.ids[0]
        const row = index.groups[day.id].workbook?.find((entry) => entry.id === id)
        let page = task.page
        if (task.book && row?.page && page && typeof row.first === 'number') {
          const pages = z.array(z.number().nullable()).parse(row.pages)
          page = pages[page - row.first] ?? row.page + page - row.first
        }
        return { ...task, ...required, page, printedPage: task.book ? task.page : undefined }
      })
      // Foundations has no recordings of its own. Preview the first numbered lesson.
      const group = index.groups[day.id === 'a1-foundations' ? 'a1-01' : day.id]
      sessions.push({
        key: day.key,
        number: Number(day.key.slice(3)),
        level,
        lesson,
        tasks,
        prompt: info.prompt,
        listening: group.listening?.[0]?.id,
      })
    }
  }
  return {
    externalVideos,
    sessions,
    assets,
    lessons,
    translations: practice.translations,
    registry,
  }
}
