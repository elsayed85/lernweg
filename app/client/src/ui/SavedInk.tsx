import { Button, Skeleton } from '@heroui/react'
import { PenLine, ChevronDown } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useStudy } from './context'
import { readInk, encodeInk, type Paper } from './ink'

const InkPad = lazy(() => import('./InkPad').then((m) => ({ default: m.InkPad })))

export function SavedInk({ id }: { id: string }) {
  return <Page key={id} id={id} />
}
function Page({ id }: { id: string }) {
  const { t, progress, update } = useStudy()
  const [paper] = useState(() => readInk(progress.ink[id]?.lines ?? []))
  const [open, setOpen] = useState(() => !!paper.strokes.length)
  function save(page: Paper) {
    const entry = { at: Date.now(), lines: encodeInk(page) }
    update((p) => ({ ...p, ink: { ...p.ink, [id]: entry } }))
  }
  return (
    <div className="min-w-0">
      <Button variant="ghost" aria-expanded={open} onPress={() => setOpen(!open)}>
        <PenLine size={16} />
        {t('Handwriting', 'كتابة بالإيد')}
        <ChevronDown size={15} className={open ? 'rotate-180' : ''} />
      </Button>
      {open && (
        <Suspense fallback={<Skeleton className="h-[210px]" />}>
          <InkPad paper={paper} onChange={save} />
        </Suspense>
      )}
    </div>
  )
}
