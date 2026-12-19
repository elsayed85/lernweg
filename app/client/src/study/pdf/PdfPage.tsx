import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

interface PageProps {
  pdf: PDFDocumentProxy
  number: number
  width: number
}

export function PdfPage({ pdf, number, width }: PageProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const target = canvas.current
    if (!target || !width) return
    let active = true
    let task: RenderTask | undefined
    setLoading(true)
    pdf
      .getPage(number)
      .then((page) => {
        if (!active) return
        const density = Math.min(1.5, Math.max(1, window.devicePixelRatio))
        const pixels = Math.min(1800, Math.ceil(width * density))
        const viewport = page.getViewport({ scale: pixels / page.getViewport({ scale: 1 }).width })
        target.width = viewport.width
        target.height = viewport.height
        task = page.render({ canvas: target, viewport })
        return task.promise
      })
      .then(() => {
        if (active) setLoading(false)
      })
      .catch(() => {
        if (!active) return
        if (attempt < 1) window.setTimeout(() => active && retry(attempt + 1), 350)
        else setFailed(true)
      })
    return () => {
      active = false
      task?.cancel()
    }
  }, [pdf, number, width, attempt])
  return failed ? (
    <span role="alert">
      PDF · {number} ⚠{' '}
      <button
        className="text-link"
        onClick={() => {
          setFailed(false)
          retry((value) => value + 1)
        }}
      >
        Retry
      </button>
    </span>
  ) : (
    <div className="pdf-page">
      {loading && (
        <span className="pdf-page-loading" role="status" aria-label={'Loading PDF ' + number}>
          <i />
          <small>PDF {number}</small>
        </span>
      )}
      <canvas ref={canvas} aria-label={'PDF ' + number} data-ready={!loading} />
    </div>
  )
}
