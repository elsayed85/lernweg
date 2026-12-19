import { Button, Disclosure } from '@heroui/react'
import { ChevronDown, Mic, Square, Trash2, Repeat, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { German } from '../cards/Words'
import { IconAction } from '../ui/IconAction'
import { useStudy } from '../ui/context'
import { Link } from 'react-router-dom'
import { transcriptPage } from '../../../shared/core/a1'
import { useMaterial } from '../course/materials'
import { clock } from './plan'
import './listening.css'

export function Recorder({ pause }: { pause?: () => void }) {
  const { t } = useStudy()
  const [clip, setClip] = useState('')
  const [state, setState] = useState<'idle' | 'waiting' | 'active' | 'error'>('idle')
  const current = useRef<MediaRecorder | null>(null)
  const generation = useRef(0)
  const timer = useRef(0)
  const warmup = useRef(0)
  const [canStop, enableStop] = useState(false)
  useEffect(
    () => () => {
      generation.current++
      window.clearTimeout(warmup.current)
      window.clearTimeout(timer.current)
      current.current?.stream.getTracks().forEach((track) => track.stop())
      current.current = null
    },
    [],
  )
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip)
    },
    [clip],
  )
  function stop() {
    if (current.current?.state === 'recording') current.current.stop()
  }
  async function record() {
    pause?.()
    const attempt = ++generation.current
    setState('waiting')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (generation.current !== attempt) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const recorder = new MediaRecorder(stream)
      const parts: Blob[] = []
      current.current = recorder
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data)
      }
      recorder.onstop = () => {
        window.clearTimeout(timer.current)
        recorder.stream.getTracks().forEach((track) => track.stop())
        if (current.current !== recorder) return
        current.current = null
        if (parts.length) setClip(URL.createObjectURL(new Blob(parts, { type: recorder.mimeType })))
        setState(parts.length ? 'idle' : 'error')
      }
      enableStop(false)
      recorder.start()
      // An immediate stop can produce an empty WebM header without any samples.
      warmup.current = window.setTimeout(() => enableStop(true), 400)
      setState('active')
      timer.current = window.setTimeout(stop, 60000)
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (generation.current === attempt) setState('error')
    }
  }
  return (
    <div className="voice-lab">
      {clip ? (
        <>
          <audio
            controls
            onError={() => {
              setClip('')
              setState('error')
            }}
            src={clip}
            onPlay={pause}
            aria-label={t('My recording', 'تسجيلي')}
          />
          <Button variant="ghost" onPress={() => setClip('')}>
            <Trash2 size={16} />
            {t('Discard', 'امسح')}
          </Button>
        </>
      ) : (
        <>
          <Button
            variant={state === 'active' ? 'danger-soft' : 'secondary'}
            isDisabled={state === 'waiting' || (state === 'active' && !canStop)}
            onPress={state === 'active' ? stop : record}
          >
            {state === 'active' ? <Square size={15} /> : <Mic size={17} />}
            {state === 'active'
              ? t('Stop recording', 'وقّف التسجيل')
              : t('Record myself', 'سجّل صوتي')}
          </Button>
          <small role="status">
            {state === 'error'
              ? t(
                  'Microphone unavailable. Repeat aloud or write your reply.',
                  'الميكروفون مش متاح. كرّر بصوتك أو اكتب ردك.',
                )
              : t(
                  'Allow the microphone to compare your pronunciation. Up to 60 seconds, kept on this page only.',
                  'اسمح بالميكروفون عشان تقارن نطقك. دقيقة بحد أقصى والتسجيل هنا بس.',
                )}
          </small>
        </>
      )}
    </div>
  )
}

function TranscriptLink({ id }: { id: string }) {
  const { course, t } = useStudy()
  const { groups } = useMaterial('lesson-index')
  const entry = Object.entries(groups).find(
    ([key, g]) => key.startsWith('a1-') && g.listening?.some((item) => item.id === id),
  )
  if (!entry) return null
  const [key, group] = entry
  const reference = group.review?.find((item) => item.label === 'Coursebook transcript')
  if (!reference?.page) return null
  const page = transcriptPage(Number(key.slice(3)), reference.page, course.assets[id].name)
  if (!page) return null
  return (
    <Link className="text-link" to={'/file/' + reference.id + '?page=' + page}>
      {t('Coursebook transcript', 'نص كتاب الدرس')} · <bdi>{course.assets[id].name}</bdi> ·{' '}
      {t('p.', 'ص')} {page}
    </Link>
  )
}

type Cue = { start: number; end: number; text: string }
export function Studio({
  id,
  time,
  play,
  pause,
}: {
  id: string
  time: number
  play: (from: number, to?: number) => void
  pause: () => void
}) {
  const { course, t } = useStudy()
  const [cues, setCues] = useState<Cue[]>()
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const [follow, setFollow] = useState(true)
  useEffect(() => {
    if (!open || cues) return
    const controller = new AbortController()
    fetch('/api/transcripts/' + id, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => setCues(rows))
      .catch(() => {
        if (!controller.signal.aborted) setCues([])
      })
    return () => controller.abort()
  }, [open, id, cues])
  const active = cues
    ? Math.max(
        -1,
        cues.findLastIndex((cue) => time >= cue.start),
      )
    : -1
  useEffect(() => {
    if (!open || !follow || active < 0 || !list.current) return
    const wrap = list.current
    const row = wrap.children[active] as HTMLElement
    if (row)
      wrap.scrollTo({
        top: row.offsetTop - wrap.clientHeight / 2 + row.clientHeight / 2,
        behavior: 'smooth',
      })
  }, [active, open, follow])
  return (
    <Disclosure isExpanded={open} onExpandedChange={setOpen}>
      <Disclosure.Trigger className="text-link studio-trigger">
        <Mic size={16} />
        {t('Listening studio', 'استوديو الاستماع')}
        <ChevronDown size={16} />
      </Disclosure.Trigger>
      <Disclosure.Content>
        <Disclosure.Body className="stack">
          {open && course.assets[id]?.level === 'A1' && <TranscriptLink id={id} />}
          {!cues ? (
            <small>{t('Loading transcript…', 'بنحمّل النص…')}</small>
          ) : cues.length ? (
            <>
              <div className="between">
                <small>
                  {t(
                    'Automatic transcript · check against the audio',
                    'تفريغ تلقائي · راجع الكلام مع الصوت',
                  )}
                </small>
                <Button
                  variant={follow ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-pressed={follow}
                  onPress={() => setFollow(!follow)}
                >
                  {t('Follow', 'تابع')}
                </Button>
              </div>
              <div
                className="transcript"
                ref={list}
                onWheel={() => setFollow(false)}
                onTouchMove={() => setFollow(false)}
                dir="ltr"
              >
                {cues.map((cue, i) => (
                  <div className="cue" key={i} aria-current={i === active ? 'true' : undefined}>
                    <button
                      className="cue-play"
                      onClick={() => {
                        setFollow(true)
                        play(cue.start)
                      }}
                      aria-label={t('Play from', 'شغّل من') + ' ' + clock(Math.floor(cue.start))}
                    >
                      <Play size={13} />
                      {clock(Math.floor(cue.start))}
                    </button>
                    <span lang="de">
                      <German text={cue.text} onLookup={pause} />
                    </span>
                    <IconAction
                      label={t('Loop line', 'كرّر السطر') + ' ' + (i + 1)}
                      onPress={() => {
                        setFollow(true)
                        play(cue.start, cue.end)
                      }}
                    >
                      <Repeat size={16} />
                    </IconAction>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <small>
              {t(
                'No timed text for this track. Use Repeat phrase and record your version.',
                'مفيش نص بالتوقيت للتسجيل ده. كرّر جزء وسجّل نطقك.',
              )}
            </small>
          )}
          {open && <Recorder pause={pause} />}
        </Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  )
}
