import { ListeningPlayer } from './ListeningPlayer'
import { Skeleton, buttonVariants } from '@heroui/react'
import { type ReactNode, lazy, Suspense, useCallback, useEffect, useState } from 'react'
import YouTube, { type YouTubePlayer } from 'react-youtube'
import type { Asset } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import type { ReaderProps } from './pdf/PdfReader'
import { TextPreview } from './TextPreview'
import { clock, videoBlockMinutes } from './plan'

const PdfReader = lazy(() => import('./pdf/PdfReader'))

function Video({
  video,
  id,
  save,
}: {
  video: NonNullable<Asset['online']>
  id: string
  save: (seconds: number) => void
}) {
  const { progress, goal, t } = useStudy()
  const [start] = useState(() => progress.time[id] || 0)
  const [playing, setPlaying] = useState<YouTubePlayer | null>(null)
  const [failed, setFailed] = useState(false)
  const opts = {
    host: 'https://www.youtube-nocookie.com',
    playerVars: { start, playsinline: 1, origin: location.origin },
  }
  const position = progress.time[id] || 0
  useEffect(() => {
    if (!playing) return
    const sample = () => save(playing.getCurrentTime())
    const timer = setInterval(sample, 2000)
    window.addEventListener('pagehide', sample)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pagehide', sample)
    }
  }, [playing, save])
  return (
    <>
      <YouTube
        className="video-frame"
        videoId={video.id}
        opts={opts}
        onPlay={(e) => setPlaying(e.target)}
        onPause={(e) => {
          save(e.target.getCurrentTime())
          setPlaying(null)
        }}
        onEnd={() => {
          setPlaying(null)
          save(0)
        }}
        onError={() => setFailed(true)}
      />
      {failed && (
        <p role="alert">
          {t('Player unavailable. Try the direct link.', 'المشغّل مش متاح. جرّب اللينك المباشر.')}
        </p>
      )}
      <div className="actions">
        <bdi>
          {clock(position)}
          {video.seconds ? ' / ' + clock(video.seconds) : ''}
        </bdi>
        <a
          className="text-link"
          target="_blank"
          rel="noopener noreferrer"
          href={video.watch + '&t=' + position + 's'}
        >
          YouTube ↗
        </a>
      </div>
      <p>
        {t('Suggested pause', 'وقفة مقترحة')} ·{' '}
        <bdi>
          {clock(Math.min(start + videoBlockMinutes(goal) * 60, video.seconds || Infinity))}
        </bdi>
      </p>
    </>
  )
}

export function Media({
  asset,
  page,
  positionId,
  audioTitle,
  onEnded,
  ...options
}: Pick<ReaderProps, 'exactPage' | 'onPage' | 'printedPages'> & {
  asset: Asset
  page?: number
  positionId?: string
  audioTitle?: ReactNode
  onEnded?: () => void
}) {
  const { store, t, update } = useStudy()
  const { id } = asset

  const save = useCallback(
    (value: number) => {
      const seconds = Math.floor(value)
      if (!Number.isSafeInteger(seconds) || seconds < 0 || store.get().time[id] === seconds) return
      update((p) => ({
        ...p,
        time: { ...p.time, [id]: seconds },
        recent: { ...p.recent, [id]: Date.now() },
      }))
    },
    [id, store, update],
  )
  if (asset.online) return <Video id={id} video={asset.online} save={save} />
  if (asset.kind === 'audio')
    return (
      <ListeningPlayer key={id} title={audioTitle} asset={asset} save={save} onEnded={onEnded} />
    )
  if (asset.kind === 'pdf')
    return (
      <Suspense fallback={<Skeleton className="h-[74dvh]" />}>
        <PdfReader
          {...options}
          key={positionId ?? id}
          asset={asset}
          startPage={page}
          positionId={positionId ?? id}
        />
      </Suspense>
    )
  return (
    <>
      {asset.kind === 'image' ? (
        <img src={asset.url} alt={asset.name} style={{ maxWidth: '100%' }} />
      ) : asset.preview || ['text', 'subtitle'].includes(asset.kind) ? (
        <TextPreview id={id} url={asset.preview ?? asset.url} />
      ) : null}
      <a className={buttonVariants()} href={asset.url} download>
        {t('Download', 'نزّل الملف')}
      </a>
    </>
  )
}
