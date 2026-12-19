import { Toolbar, Button } from '@heroui/react'
import { IconAction } from '../../ui/IconAction'
import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

import { Minus, Plus, ExternalLink, Maximize, Minimize, Sun } from 'lucide-react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useStudy } from '../../ui/context'
import type { ReaderProps } from './PdfReader'
import { PdfPage } from './PdfPage'

// Stable placeholders preserve scroll geometry even for books with mixed paper sizes.
export function PdfViewport({
  pdf,
  asset,
  positionId,
  startPage,
  exactPage,
  onPage,
  printedPages,
  onPreviewError,
}: ReaderProps & { pdf: PDFDocumentProxy | null; onPreviewError?: () => void }) {
  const notifyPage = useEffectEvent((n: number) => onPage?.(n))
  const printed = useEffectEvent((n: number) =>
    printedPages ? printedPages.find((p) => p.pdf === n)?.print : n,
  )
  const numPages = pdf?.numPages ?? asset.pageRatios!.length
  const { progress, update, t } = useStudy()
  const [width, setWidth] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  const [warm, setWarm] = useState(() => localStorage.lernwegPaper === 'warm')
  const [expanded, expand] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [page, setPage] = useState(() =>
    Math.min(
      numPages,
      Math.floor(
        Math.max(1, (exactPage ? startPage : progress.page[positionId]) || startPage || 1),
      ),
    ),
  )
  const [range, setRange] = useState([page - 1, page - 1])
  const position = useRef({
    index: page - 1,
    fraction:
      exactPage &&
      (printedPages
        ? !printedPages.some(
            (row) => row.pdf === startPage && row.print === progress.page[positionId],
          )
        : positionId === asset.id || startPage !== progress.page[positionId])
        ? 0
        : Math.min(progress.scroll[positionId] || 0, 9999) / 10000,
  })
  const pageWidth = Math.round((width * zoom) / 100)

  useLayoutEffect(() => {
    const view = ref.current!
    if (!view || !width) return
    const sheets = Array.from(view.querySelectorAll<HTMLElement>('.pdf-sheet'))
    const initial = sheets[position.current.index]
    view.scrollTop = initial.offsetTop + initial.offsetHeight * position.current.fraction
    let frame = 0
    let timer = 0
    let previewTimer = 0
    let previousFirst = -1
    let previousLast = -1
    let dirty = false
    function save() {
      if (!dirty) return
      dirty = false
      const { index, fraction } = position.current
      const target = printed(index + 1)
      if (!target) return
      update((p) => ({
        ...p,
        page: { ...p.page, [positionId]: target },
        scroll: { ...p.scroll, [positionId]: Math.round(fraction * 10000) },
        recent: { ...p.recent, [asset.id]: Date.now() },
      }))
    }
    function measure() {
      frame = 0
      const top = view.scrollTop
      let low = 0,
        high = sheets.length
      while (low + 1 < high) {
        const mid = (low + high) >> 1
        if (sheets[mid].offsetTop <= top + 1) low = mid
        else high = mid
      }
      const sheet = sheets[low]
      position.current = {
        index: low,
        fraction: Math.min(0.9999, Math.max(0, (top - sheet.offsetTop) / sheet.offsetHeight)),
      }
      let last = low
      while (last + 1 < sheets.length && sheets[last + 1].offsetTop < top + view.clientHeight)
        last++
      const first = Math.max(0, low - 1)
      notifyPage(low + 1)
      setPage(top + view.clientHeight >= view.scrollHeight - 1 ? numPages : low + 1)
      if (first === previousFirst && last === previousLast) return
      previousFirst = first
      previousLast = last
      const showRange = () =>
        setRange((old) => (old[0] === first && old[1] === last + 1 ? old : [first, last + 1]))
      // Skip pages crossed during a fling without delaying the first visible sheet.
      if (!pdf && dirty) {
        window.clearTimeout(previewTimer)
        previewTimer = window.setTimeout(showRange, 85)
      } else showRange()
    }
    function scroll() {
      dirty = true
      if (!frame) frame = requestAnimationFrame(measure)
      window.clearTimeout(timer)
      timer = window.setTimeout(save, 220)
    }
    function flush() {
      if (frame) {
        cancelAnimationFrame(frame)
        measure()
      }
      save()
    }
    measure()
    view.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('pagehide', flush)
    return () => {
      view.removeEventListener('scroll', scroll)
      window.removeEventListener('pagehide', flush)
      window.clearTimeout(timer)
      flush()
      window.clearTimeout(previewTimer)
    }
  }, [width, zoom, ref, asset.id, positionId, numPages, pdf, update])

  return (
    <section
      className={'pdf-reader' + (warm ? ' warm' : '') + (expanded ? ' expanded' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') expand(false)
      }}
    >
      <Toolbar className="pdf-toolbar" aria-label={t('Reading controls', 'أدوات القراءة')}>
        <span dir="ltr">
          PDF {page} / {numPages}
        </span>
        <IconAction
          label={t('Zoom out', 'صغّر')}
          isDisabled={zoom <= 75}
          onPress={() => setZoom(zoom - 25)}
        >
          <Minus />
        </IconAction>
        <Button
          variant="ghost"
          onPress={() => setZoom(100)}
          aria-label={t('Fit width', 'عرض الصفحة')}
        >
          {zoom}%
        </Button>
        <IconAction
          label={t('Zoom in', 'كبّر')}
          isDisabled={zoom >= 225}
          onPress={() => setZoom(zoom + 25)}
        >
          <Plus />
        </IconAction>
        <IconAction
          label={t('Warm paper', 'لون ورق دافي')}
          aria-pressed={warm}
          onPress={() => {
            localStorage.lernwegPaper = warm ? 'normal' : 'warm'
            setWarm(!warm)
          }}
        >
          <Sun />
        </IconAction>
        <IconAction
          label={t('Full screen', 'ملء الشاشة')}
          aria-pressed={expanded}
          onPress={() => expand(!expanded)}
        >
          {expanded ? <Minimize /> : <Maximize />}
        </IconAction>
        <a
          href={asset.url + '#page=' + page}
          target="_blank"
          rel="noopener"
          aria-label={t('Open original PDF', 'افتح الملف الأصلي')}
        >
          <ExternalLink size={18} />
        </a>
      </Toolbar>
      <div
        ref={ref}
        className="pdf-scroll"
        tabIndex={0}
        role="region"
        aria-label={asset.name}
        dir="ltr"
      >
        {Array.from({ length: numPages }, (_, index) => (
          <div
            key={index}
            className="pdf-sheet"
            style={{ aspectRatio: asset.pageRatios?.[index] ?? 0.7071, width: zoom + '%' }}
          >
            {width > 0 &&
              index >= range[0] &&
              index <= range[1] &&
              (pdf ? (
                <PdfPage pdf={pdf} number={index + 1} width={pageWidth} />
              ) : (
                <div className="pdf-page pdf-preview">
                  <span
                    className="pdf-page-loading"
                    role="status"
                    aria-label={'Loading PDF ' + (index + 1)}
                  >
                    <i />
                    <small>PDF {index + 1}</small>
                  </span>
                  <img
                    fetchPriority={index + 1 === page ? 'high' : 'low'}
                    alt={'PDF ' + (index + 1)}
                    src={'/api/pdf/' + asset.id + '/' + (index + 1)}
                    onLoad={(event) => (event.currentTarget.dataset.ready = 'true')}
                    onError={onPreviewError}
                  />
                </div>
              ))}
          </div>
        ))}
      </div>
    </section>
  )
}
