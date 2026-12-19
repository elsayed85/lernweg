import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Volume2, Square, Snail } from 'lucide-react'
import { IconAction } from '../ui/IconAction'
import { useStudy } from '../ui/context'
import { dialogues, originals } from './dialogue'

const files = import.meta.glob<string>('../assets/berlin/*.mp3', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

type Playback = { text: string; slow: boolean }
type Controls = {
  current?: Playback
  error?: string
  play: (text: string, slow: boolean) => void
  stop: () => void
}
const Dialogue = createContext<Controls | null>(null)
export function useDialogue() {
  const value = useContext(Dialogue)
  if (!value) throw Error('Missing dialogue player')
  return value
}
export function DialoguePlayer({ index, children }: { index: number; children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [current, setCurrent] = useState<Playback>()
  const [error, setError] = useState<string>()
  useEffect(() => {
    const player = audio.current
    return () => player?.pause()
  }, [])
  function stop() {
    audio.current?.pause()
    setCurrent(undefined)
  }
  function play(text: string, slow: boolean) {
    const player = audio.current
    if (!player) return
    stop()
    if (current?.text === text && current.slow === slow) return
    const clip = files['../assets/berlin/' + dialogues[index].get(text)?.file]
    if (!clip) {
      setError(text)
      return
    }
    setError(undefined)
    setCurrent({ text, slow })
    player.src = clip
    player.preservesPitch = true
    player.playbackRate = slow ? 0.78 : 1
    void player.play().catch((e) => {
      if (e.name !== 'AbortError') {
        setCurrent(undefined)
        setError(text)
      }
    })
  }
  return (
    <Dialogue.Provider value={{ current, error, play, stop }}>
      <audio ref={audio} onEnded={() => setCurrent(undefined)} preload="none" />
      {children}
    </Dialogue.Provider>
  )
}
export function DialogueAudio({ text }: { text: string }) {
  const { t } = useStudy()
  const { play, current, error } = useDialogue()
  return (
    <span
      className="line-audio"
      data-original={!!originals[text]}
      role="group"
      aria-label={
        originals[text]
          ? t('Human recording', 'تسجيل بشري')
          : t('Synthetic German voice', 'صوت ألماني آلي')
      }
    >
      {[false, true].map((slow) => {
        const active = current?.text === text && current.slow === slow
        const Icon = active ? Square : slow ? Snail : Volume2
        const title = active
          ? t('Stop playback', 'وقّف الصوت')
          : slow
            ? t('Listen slowly', 'اسمع ببطء')
            : t('Listen', 'اسمع')
        return (
          <IconAction
            key={String(slow)}
            variant={active ? 'primary' : 'ghost'}
            label={title + ' · ' + text}
            onPress={() => play(text, slow)}
          >
            <Icon size={18} />
          </IconAction>
        )
      })}
      {error === text && <small role="status">{t('Audio unavailable', 'الصوت مش متاح')}</small>}
    </span>
  )
}
