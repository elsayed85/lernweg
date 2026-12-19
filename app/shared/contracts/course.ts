export type Level = 'A1' | 'A2'
export interface Asset {
  id: string
  name: string
  url: string
  kind: string
  pageRatios?: number[]
  previewPages?: boolean
  preview?: string
  book?: string
  supplement?: string
  path: string
  level?: string
  online?: { id: string; seconds: number; watch: string; embed: string }
}
export interface Lesson {
  id: string
  title: string
  goal: string
  assets: string[]
  number?: number
  level: Level
}
export interface Task {
  key: string
  title: string
  minutes: number
  ids: string[]
  activity?: string
  page?: number
  part?: number
  printedPage?: number
  book?: string
  note?: string
  detail?: string
  film?: number
  supplement?: string
}
export interface Session {
  key: string
  level: Level
  number: number
  lesson: Lesson
  tasks: Task[]
  prompt: string
  listening?: string
}
export interface Course {
  assets: Record<string, Asset>
  lessons: Record<string, Lesson>
  sessions: Session[]
  translations: Record<string, string>
  externalVideos?: Record<string, NonNullable<Asset['online']> & { name: string }>
  // Includes external links, speaking prompts and page-specific bookmarks.
  registry: Record<string, unknown>
}
