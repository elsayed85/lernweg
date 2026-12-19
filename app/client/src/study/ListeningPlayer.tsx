import { Studio } from './Studio'
import { Alert, Button, Dropdown, I18nProvider, Slider, ToggleButton } from '@heroui/react'
import { Check, Pause, Play, RotateCcw, RotateCw, Repeat, Volume2, VolumeX } from 'lucide-react'
import { type ReactNode, useRef, useState, useCallback } from 'react'
import type { Asset } from '../../../shared/contracts/course'
import { IconAction } from '../ui/IconAction'
import { useStudy } from '../ui/context'
import { clock } from './plan'
import './listening.css'

export function ListeningPlayer({
  asset,
  title,
  save,
  onEnded,
}: {
  asset: Asset
  title?: ReactNode
  save: (seconds: number) => void
  onEnded?: () => void
}) {
  const { t, progress } = useStudy()
  const audio = useRef<HTMLAudioElement>(null)
  const [start] = useState(() => progress.time[asset.id] || 0)
  const [duration, setDuration] = useState(0)
  const [time, setTime] = useState(start)
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [loop, setLoop] = useState<[number, number] | null>(null)
  const [failed, setFailed] = useState(false)

  // Cached media can finish loading while React is still preparing the route offscreen.
  const restore = useCallback(
    (player: HTMLAudioElement) => {
      if (Number.isFinite(player.duration)) setDuration(player.duration)
      if (start > 0 && start < player.duration) player.currentTime = start
    },
    [start],
  )
  const attach = useCallback(
    (player: HTMLAudioElement | null) => {
      audio.current = player
      if (!player) return
      if (player.error) setFailed(true)
      if (player.readyState >= player.HAVE_METADATA) restore(player)
    },
    [restore],
  )

  function seek(value: number) {
    if (!audio.current || !duration) return
    const [from, to] = loop ?? [0, duration]
    audio.current.currentTime = Math.min(
      loop ? Math.max(from, to - 0.05) : to,
      Math.max(from, value),
    )
    setTime(audio.current.currentTime)
  }
  function repeat(enabled: boolean) {
    if (!enabled) return setLoop(null)
    const end = Math.min(Math.ceil(duration), Math.floor(time) + 5)
    const start = Math.max(0, end - 5)
    setLoop([start, end])
    seek(start)
  }
  function toggle() {
    const player = audio.current
    if (!player) return
    if (!player.paused) player.pause()
    else
      void player.play().catch((error) => {
        if (error.name !== 'AbortError') setFailed(true)
      })
  }

  return (
    <section className="listening-player" aria-label={asset.name}>
      <audio
        ref={attach}
        preload="metadata"
        src={asset.url}
        onLoadedMetadata={({ currentTarget }) => restore(currentTarget)}
        onDurationChange={({ currentTarget }) => {
          if (Number.isFinite(currentTarget.duration)) setDuration(currentTarget.duration)
        }}
        onTimeUpdate={({ currentTarget }) => {
          if (loop && !currentTarget.ended && currentTarget.currentTime >= loop[1]) {
            seek(loop[0])
            return
          }
          setTime(currentTarget.currentTime)
          if (!currentTarget.ended) save(currentTarget.currentTime)
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={({ currentTarget }) => {
          if (loop) {
            seek(loop[0])
            void currentTarget.play().catch(() => setPlaying(false))
            return
          }
          save(0)
          onEnded?.()
        }}
        onError={() => setFailed(true)}
        muted={muted}
      />
      <div className="between">
        {title ?? <h3 dir="auto">{asset.name}</h3>}
        <Dropdown>
          <Button
            size="sm"
            variant="secondary"
            aria-label={t('Playback speed', 'سرعة التشغيل') + ' ' + speed + '×'}
          >
            <bdi>{speed}×</bdi>
          </Button>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label={t('Playback speed', 'سرعة التشغيل')}
              onAction={(key) => {
                if (audio.current) audio.current.playbackRate = Number(key)
                setSpeed(Number(key))
              }}
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                <Dropdown.Item key={rate} id={rate} textValue={rate + '×'}>
                  <bdi>{rate}×</bdi> {speed === rate && <Check size={16} />}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
      {failed ? (
        <Alert status="warning" role="alert">
          <Alert.Content>
            <a className="text-link" href={asset.url}>
              {t('Open audio file', 'افتح الملف الصوتي')}
            </a>
          </Alert.Content>
        </Alert>
      ) : (
        <div dir="ltr">
          <I18nProvider locale="en">
            {loop ? (
              <Slider
                aria-label={t('Repeat range', 'جزء التكرار')}
                value={loop}
                maxValue={Math.ceil(duration)}
                onChange={(range) => {
                  if (!Array.isArray(range) || range[1] <= range[0] || !audio.current) return
                  setLoop([range[0], range[1]])
                  audio.current.currentTime = range[0]
                  setTime(range[0])
                }}
              >
                <Slider.Track>
                  <Slider.Fill />
                  <Slider.Thumb index={0} aria-label={t('Start', 'البداية')} />
                  <Slider.Thumb index={1} aria-label={t('End', 'النهاية')} />
                </Slider.Track>
              </Slider>
            ) : (
              <Slider
                aria-label={t('Audio position', 'مكان التشغيل')}
                isDisabled={!duration}
                value={Math.floor(time)}
                maxValue={Math.ceil(duration) || 1}
                onChange={(value) => seek(Number(value))}
              >
                <Slider.Track>
                  <Slider.Fill />
                  <Slider.Thumb />
                </Slider.Track>
              </Slider>
            )}
          </I18nProvider>
          <div className="between timestamps">
            <span>{clock(Math.floor(time))}</span>
            {loop && (
              <strong>
                {clock(loop[0])} – {clock(loop[1])}
              </strong>
            )}
            <span>{clock(Math.floor(duration))}</span>
          </div>
          <div className="audio-actions">
            <IconAction
              label={t('Back 5 seconds', 'ارجع ٥ ثواني')}
              isDisabled={!duration}
              onPress={() => seek(time - 5)}
            >
              <RotateCcw />
            </IconAction>
            <IconAction
              label={playing ? t('Pause', 'وقّف') : t('Play', 'شغّل')}
              variant="primary"
              size="lg"
              onPress={toggle}
            >
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </IconAction>
            <IconAction
              label={t('Forward 5 seconds', 'قدّم ٥ ثواني')}
              isDisabled={!duration}
              onPress={() => seek(time + 5)}
            >
              <RotateCw />
            </IconAction>
            <IconAction
              label={muted ? t('Unmute', 'شغّل الصوت') : t('Mute', 'اكتم الصوت')}
              onPress={() => setMuted(!muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </IconAction>
          </div>
        </div>
      )}
      {!failed && duration >= 1 && (
        <div className="loop-tools">
          <ToggleButton className="repeat-toggle" isSelected={!!loop} onChange={repeat}>
            <Repeat size={16} /> {t('Repeat phrase', 'كرّر الجملة')}
          </ToggleButton>
        </div>
      )}
      {(loop || !title) && (
        <small>
          {loop
            ? t(
                'Drag the two handles to choose the phrase. Press Repeat phrase again to stop looping.',
                'حرّك الطرفين عشان تختار الجملة. دوس كرّر الجملة تاني عشان توقف التكرار.',
              )
            : t(
                'Listen once for the main idea. Replay and repeat each line aloud.',
                'اسمع المعنى العام الأول. شغّل تاني وكرّر كل جملة بصوت عالي.',
              )}
        </small>
      )}
      {!failed && (
        <Studio
          key={asset.id}
          id={asset.id}
          time={time}
          pause={() => audio.current?.pause()}
          play={(from, to) => {
            const player = audio.current
            if (!player) return
            setLoop(to ? [from, to] : null)
            player.currentTime = from
            setTime(from)
            void player.play().catch((err) => {
              if (err.name !== 'AbortError') setFailed(true)
            })
          }}
        />
      )}
    </section>
  )
}
