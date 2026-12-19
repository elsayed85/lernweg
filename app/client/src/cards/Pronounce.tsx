import { useRef, useState, useEffect } from 'react'
import { Volume2, Snail, AudioLines } from 'lucide-react'
import { IconAction } from '../ui/IconAction'
import { useStudy } from '../ui/context'
import type { Note } from './schedule'

let playing: HTMLAudioElement | undefined
export function Pronounce({
  note,
}: {
  note: Pick<Note, 'de' | 'audio'> & Partial<Pick<Note, 'word'>>
}) {
  const { t } = useStudy()
  const [failed, setFailed] = useState(false)
  const player = useRef<HTMLAudioElement | null>(null)
  const speech = useRef<SpeechSynthesisUtterance | null>(null)
  const clip = note.audio
  useEffect(() => {
    setFailed(false)
    return () => {
      player.current?.pause()
      if (playing === player.current) playing = undefined
      if (speech.current) window.speechSynthesis?.cancel()
    }
  }, [note.de, clip?.url])
  function speak() {
    setFailed(false)
    playing?.pause()
    const synth = window.speechSynthesis
    const voices = synth?.getVoices().filter((v) => /^de[-_]DE$/i.test(v.lang) && v.localService)
    const german =
      voices?.find((v) => /premium|enhanced|anna|petra|siri/i.test(v.name)) ?? voices?.[0]
    if (!german) {
      setFailed(true)
      return
    }
    synth.cancel()
    const voice = new SpeechSynthesisUtterance(note.de)
    voice.lang = 'de-DE'
    voice.voice = german
    speech.current = voice
    voice.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') setFailed(true)
    }
    synth.speak(voice)
  }
  async function play(slow: boolean) {
    if (!clip) return
    setFailed(false)
    window.speechSynthesis?.cancel()
    playing?.pause()
    const audio = player.current ?? new Audio()
    player.current = audio
    playing = audio
    if (!audio.src || audio.error) audio.src = clip.url
    audio.currentTime = 0
    audio.preservesPitch = true
    audio.playbackRate = slow ? 0.78 : 1
    try {
      await audio.play()
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setFailed(true)
    }
  }
  return (
    <span className="fc-listen">
      {clip ? (
        <>
          <IconAction
            label={t('Hear recording', 'اسمع التسجيل') + ' · ' + (note.word ?? note.de)}
            onPress={() => play(false)}
          >
            <Volume2 size={20} />
          </IconAction>
          <IconAction
            label={t('Slow recording', 'تسجيل بطيء') + ' · ' + (note.word ?? note.de)}
            onPress={() => play(true)}
          >
            <Snail size={17} />
          </IconAction>
        </>
      ) : (
        <button type="button" className="synthetic" onClick={speak}>
          <AudioLines size={16} />
          {t('Device voice', 'صوت آلي')}
        </button>
      )}
      {failed && (
        <small role="status">
          {clip ? (
            <a href={clip.page} target="_blank" rel="noreferrer">
              {t('Open recording source ↗', 'افتح مصدر التسجيل ↗')}
            </a>
          ) : (
            t('No German voice available', 'مفيش صوت ألماني متاح')
          )}
        </small>
      )}
    </span>
  )
}

export function Spelling({ note }: { note: Note }) {
  const { t } = useStudy()
  return (
    <details className="spell-guide">
      <summary>{t('Spelling & audio', 'التهجئة والصوت')}</summary>
      <div lang="de" dir="ltr">
        {note.de
          .normalize('NFC')
          .split(/\s+/)
          .map((word, i) => (
            <span key={i}>
              {[...word].map((letter, j) => (
                <b key={j}>{letter}</b>
              ))}
            </span>
          ))}
      </div>
      {note.audio ? (
        <a href={note.audio.page} target="_blank" rel="noreferrer">
          {t('Recording', 'التسجيل')} · <bdi>{note.word}</bdi> · Wikimedia Commons ↗
        </a>
      ) : (
        <small>
          {t(
            'No sourced recording. Device speech is synthetic.',
            'مفيش تسجيل موثّق. صوت الجهاز آلي.',
          )}
        </small>
      )}
    </details>
  )
}
