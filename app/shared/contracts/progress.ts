import { z } from 'zod'

const ids = z.array(z.string().max(200))
const mapOf = <T extends z.ZodType>(schema: T) => z.record(z.string().max(200), schema)
const numberMap = mapOf(z.int().nonnegative())
const textMap = mapOf(z.string().max(20000))
const count = z.int().nonnegative()
const time = count.max(8640000000000000)
const cardReview = z.object({
  due: time,
  last_review: time,
  stability: z.number().nonnegative(),
  difficulty: z.number().min(0).max(10),
  elapsed_days: count,
  scheduled_days: count,
  learning_steps: count,
  reps: count,
  lapses: count,
  state: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  // Compact timestamp, local study day and rating. The card key and timestamp identify a review.
  history: z.array(
    z.tuple([time, z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/), z.int().min(1).max(4)]),
  ),
})
export type CardReview = z.infer<typeof cardReview>

// v1 is the existing browser export. Course-specific references are checked
// by the consumer so the progress service never needs access to private media.
export const progressSchema = z.strictObject({
  level: z.enum(['A1', 'A2']),
  last: z.string().optional(),
  done: ids,
  saved: ids,
  studied: ids,
  steps: ids,
  practice: ids,
  sessions: ids,
  recalled: ids,
  time: numberMap,
  page: numberMap,
  scroll: numberMap,
  recent: numberMap,
  activity: z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), count.max(9999)).default({}),
  started: numberMap,
  listens: numberMap,
  notes: textMap,
  journal: textMap,
  lastVideo: textMap,
  focus: textMap,
  words: z
    .record(z.string().regex(/^[a-f0-9]{24}$/), z.object({ at: time, saved: z.boolean() }))
    .default({}),
  milestones: z.record(z.string().regex(/^[a-z0-9-]{1,64}$/), time).default({}),
  ink: z
    .record(
      z.string().max(240),
      z.object({
        at: time,
        lines: z.array(
          z
            .string()
            .regex(/^[012][a-zA-Z0-9+/]+={0,2}$/)
            .refine((s) => {
              const binary = s.slice(1)
              const bytes =
                (binary.length / 4) * 3 - (binary.endsWith('==') ? 2 : binary.endsWith('=') ? 1 : 0)
              return binary.length % 4 === 0 && bytes > 0 && bytes % 4 === 0
            }),
        ),
      }),
    )
    .default({}),
  cards: z.record(z.string().regex(/^[a-f0-9]{24}:(read|gap|write)$/), cardReview).default({}),
  coach: mapOf(
    z.object({ at: z.int().nonnegative(), again: z.boolean(), stage: z.int().min(0).max(5) }),
  ),
  work: mapOf(z.object({ answer: z.string().max(20000), done: z.boolean() })),
})
export const snapshotSchema = z.object({
  revision: z.int().nonnegative(),
  progress: progressSchema.nullable(),
})
