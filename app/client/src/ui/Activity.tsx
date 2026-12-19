import { Link } from 'react-router-dom'
import { ChevronRight, Layers, Check, Headphones, BookOpen, Play, FileText } from 'lucide-react'
import type { ReactNode } from 'react'

const icons: Record<string, typeof Play> = {
  cards: Layers,
  video: Play,
  pdf: BookOpen,
  audio: Headphones,
}
export function Activity({
  kind,
  to,
  title,
  description,
  done,
}: {
  kind: string
  to: string
  title: ReactNode
  description: ReactNode
  done?: boolean
}) {
  const Icon = done ? Check : (icons[kind] ?? FileText)
  return (
    <Link to={to} className="activity">
      <span className={'tile ' + (done ? 'done' : kind)}>
        <Icon size={22} fill={kind === 'video' && !done ? 'currentColor' : 'none'} />
      </span>
      <span className="activity-label">
        <strong dir="auto">{title}</strong>
        <small>{description}</small>
      </span>
      <ChevronRight className="forward" size={19} />
    </Link>
  )
}
