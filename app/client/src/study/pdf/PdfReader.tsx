import { Spinner } from '@heroui/react'
import { useEffect, useState } from 'react'
import type { PDFDocumentProxy, PDFDocumentLoadingTask } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { Asset } from '../../../../shared/contracts/course'
import { useStudy } from '../../ui/context'
import { PdfViewport } from './PdfViewport'
import './reader.css'

export interface ReaderProps {
  asset: Asset
  startPage?: number
  exactPage?: boolean
  onPage?: (page: number) => void
  printedPages?: { pdf: number | null; print: number }[]
  positionId: string
}

export default function PdfReader(props: ReaderProps) {
  const { t } = useStudy()
  const { url } = props.asset
  const [pdf, setPdf] = useState<PDFDocumentProxy>()
  const [error, setError] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [attempt, retry] = useState(0)
  const preview = !!props.asset.previewPages && !!props.asset.pageRatios?.length && !fallback
  useEffect(() => {
    if (preview) return
    let active = true
    let load: PDFDocumentLoadingTask | undefined
    async function open() {
      const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
      if (!active) return
      GlobalWorkerOptions.workerSrc = worker
      load = getDocument({
        url,
        disableStream: true,
        disableAutoFetch: true,
        rangeChunkSize: 512 * 1024,
      })
      const doc = await load.promise
      if (active) setPdf(doc)
    }
    void open().catch(() => {
      if (!active) return
      if (attempt < 1) window.setTimeout(() => active && retry(attempt + 1), 400)
      else setError(true)
    })
    return () => {
      active = false
      void load?.destroy()
    }
  }, [url, preview, attempt])
  if (preview) return <PdfViewport {...props} pdf={null} onPreviewError={() => setFallback(true)} />
  if (error)
    return (
      <div className="actions">
        <button
          className="text-link"
          onClick={() => {
            setError(false)
            retry((value) => value + 1)
          }}
        >
          {t('Retry page', 'جرّب الصفحة تاني')}
        </button>
        <a className="text-link" href={url} target="_blank" rel="noopener">
          {t('Open original PDF', 'افتح الملف الأصلي')} ↗
        </a>
      </div>
    )
  return pdf ? (
    <PdfViewport {...props} pdf={pdf} />
  ) : (
    <div className="pdf-document-loading" role="status">
      <Spinner size="lg" />
      <strong>{t('Preparing the PDF…', 'بنجهّز ملف الـ PDF…')}</strong>
      <small>{t('The first page can take a moment.', 'أول صفحة ممكن تاخد لحظة.')}</small>
    </div>
  )
}
