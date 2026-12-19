import { Skeleton } from '@heroui/react'
import { useEffect, useRef, useState } from 'react'
import { useStudy } from '../ui/context'

export function TextPreview({ id, url }: { id: string; url: string }) {
  const { store, update, t } = useStudy()
  const [text, setText] = useState<string | null>()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error()
        return response.text()
      })
      .then(setText)
      .catch(() => {
        if (!controller.signal.aborted) setText(null)
      })
    return () => controller.abort()
  }, [url])
  useEffect(() => {
    if (box.current) box.current.scrollTop = store.get().scroll[id] || 0
  }, [text, store, id])
  if (text === undefined) return <Skeleton className="h-[180px]" />
  if (text === null) return <p>{t('Preview unavailable', 'المعاينة مش متاحة')}</p>
  return (
    <div
      tabIndex={0}
      ref={box}
      style={{ maxHeight: '65dvh', overflow: 'auto', whiteSpace: 'pre-wrap', lineHeight: 1.8 }}
      onScroll={(e) => {
        const value = Math.max(0, Math.round(e.currentTarget.scrollTop))
        update((p) => ({ ...p, scroll: { ...p.scroll, [id]: value } }))
      }}
    >
      {text.split('\n').map((line, i) => (
        <div dir="auto" key={i}>
          {line || ' '}
        </div>
      ))}
    </div>
  )
}
