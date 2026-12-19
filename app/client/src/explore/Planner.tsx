import { Button, Modal } from '@heroui/react'
import { Clock3, Pause, Play, ArrowRight, X } from 'lucide-react'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Session } from '../../../shared/contracts/course'
import { sessionStatus, clock, currentSession, isComplete, stageOf } from '../study/plan'
import { useStudy } from '../ui/context'
import { IconAction } from '../ui/IconAction'

interface Step {
  to: string
  label: string
  minutes: number
}
interface Block {
  steps: Step[]
  index: number
  remaining: number
  paused: boolean
}
const Planner = createContext<(session?: Session) => void>(() => {})
export const usePlanner = () => useContext(Planner)

function PlanDialog({
  day,
  close,
  start,
}: {
  day: Session
  close: () => void
  start: (steps: Step[]) => void
}) {
  const { t, progress } = useStudy()
  const [duration, setDuration] = useState(20)
  const { next } = sessionStatus(day, progress)
  const due = Object.values(progress.cards).some((c) => c.due <= Date.now())
  const done = isComplete(day, progress)
  const lesson = '/lesson/' + day.lesson.id + '/flashcards?session=' + day.key
  const recall = {
    to: due ? '/flashcards/due' : lesson,
    label: due
      ? t('Review due cards', 'راجع الكروت المطلوبة')
      : t('Lesson flashcards', 'كروت الدرس'),
    minutes: duration === 10 ? 3 : 5,
  }
  const listen = day.listening
    ? {
        to: '/day/' + day.key + '/listen',
        label: t('Listen and repeat', 'اسمع وكرّر'),
        minutes: duration === 45 ? 8 : 5,
      }
    : { to: lesson + '&mode=write', label: t('Write from memory', 'اكتب من الذاكرة'), minutes: 5 }
  const practice = {
    to: '/berlin/' + day.level + '/' + stageOf(day),
    label: t('Berlin conversation', 'محادثة في برلين'),
    minutes: 4,
  }
  const steps = [recall]
  if (duration === 45 || done) steps.push(listen)
  if (duration === 45) steps.push(practice)
  const remaining = duration - steps.reduce((sum, s) => sum + s.minutes, 0)
  if (!done) {
    const minutes = Math.min(next.minutes, remaining)
    steps.splice(1, 0, { to: '/day/' + day.key + '/' + next.key, label: t(next.title), minutes })
    if (minutes < remaining)
      steps.push({
        to: lesson + '&mode=write',
        label: t('Write from memory', 'اكتب من الذاكرة'),
        minutes: remaining - minutes,
      })
  } else
    steps.push({
      to: '/day/' + day.key + '#notes',
      label: t('Summarise the lesson', 'لخّص الدرس'),
      minutes: remaining,
    })
  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <Modal.Container size="md">
        <Modal.Dialog>
          <Modal.CloseTrigger />
          <Modal.Header>
            <Modal.Heading>{t('How much time do you have?', 'عندك وقت قد إيه؟')}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <p>
              {day.key} · {t(day.lesson.title)}
            </p>
            <div className="duration-options">
              {[10, 20, 45].map((n) => (
                <Button
                  key={n}
                  variant={duration === n ? 'primary' : 'secondary'}
                  aria-pressed={duration === n}
                  onPress={() => setDuration(n)}
                >
                  {n} {t('min', 'دقيقة')}
                </Button>
              ))}
            </div>
            <ol className="plan-preview">
              {steps.map((s, i) => (
                <li className="between" key={i}>
                  <span>
                    {i + 1}. {s.label}
                  </span>
                  <bdi>
                    {s.minutes} {t('min', 'دقيقة')}
                  </bdi>
                </li>
              ))}
            </ol>
            <small>
              {t(
                'The timer guides each block. You decide when a lesson step is complete.',
                'المؤقت بينظّم وقتك. إنت اللي بتحدد إمتى خلّصت مهمة الدرس.',
              )}
            </small>
          </Modal.Body>
          <Modal.Footer>
            <Button onPress={() => start(steps)}>
              {t('Start plan', 'ابدأ الخطة')}
              <ArrowRight size={17} className="forward" />
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  )
}
function Ribbon({
  block,
  setBlock,
}: {
  block: Block
  setBlock: React.Dispatch<React.SetStateAction<Block | null>>
}) {
  const navigate = useNavigate()
  const { t } = useStudy()
  const remaining = block.remaining
  const finished = remaining === 0
  const step = block.steps[block.index]
  const next = block.steps[block.index + 1]
  useEffect(() => {
    if (block.paused || finished) return
    const timer = setInterval(() => {
      if (!document.hidden)
        setBlock((b) => (b && !b.paused ? { ...b, remaining: Math.max(0, b.remaining - 1) } : b))
    }, 1000)
    return () => clearInterval(timer)
  }, [block.paused, finished, setBlock])
  return (
    <div className="plan-ribbon">
      <div className="wrap">
        <IconAction
          label={block.paused ? t('Resume timer', 'كمّل المؤقت') : t('Pause timer', 'وقّف المؤقت')}
          onPress={() => setBlock({ ...block, remaining, paused: !block.paused })}
        >
          {block.paused ? <Play size={16} /> : <Pause size={16} />}
        </IconAction>
        {remaining ? (
          <strong dir="ltr">{clock(remaining)}</strong>
        ) : (
          <strong role="status">{t('Time’s up', 'الوقت خلص')}</strong>
        )}
        <button onClick={() => navigate(step.to)}>{step.label}</button>
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            if (!next) {
              setBlock(null)
              return
            }
            setBlock({
              ...block,
              index: block.index + 1,
              paused: false,
              remaining: next.minutes * 60,
            })
            navigate(next.to)
          }}
        >
          {next ? t('Next', 'التالي') : t('Finish', 'خلّص')}
        </Button>
        <IconAction label={t('End plan', 'انهي الخطة')} onPress={() => setBlock(null)}>
          <X size={17} />
        </IconAction>
      </div>
    </div>
  )
}
export function PlannerProvider({ children }: { children: ReactNode }) {
  const { course, progress } = useStudy()
  const [day, setDay] = useState<Session>()
  const [block, setBlock] = useState<Block | null>(null)
  const navigate = useNavigate()
  return (
    <Planner.Provider
      value={(s) => setDay(s ?? currentSession(course.sessions, progress.level, progress))}
    >
      {block && <Ribbon block={block} setBlock={setBlock} />}
      {children}
      {day && (
        <PlanDialog
          day={day}
          close={() => setDay(undefined)}
          start={(steps) => {
            setDay(undefined)
            setBlock({ steps, index: 0, paused: false, remaining: steps[0].minutes * 60 })
            navigate(steps[0].to)
          }}
        />
      )}
    </Planner.Provider>
  )
}
export function PlanButton({ day }: { day: Session }) {
  const open = usePlanner()
  const { t } = useStudy()
  return (
    <button className="text-link" onClick={() => open(day)}>
      <Clock3 size={17} />
      {t('Plan my time', 'نظّم وقتي')}
    </button>
  )
}
