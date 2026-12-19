import { StudyCheck } from '../ui/StudyCheck'
import { Button, Card, Disclosure } from '@heroui/react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Circle, CircleCheck, CirclePlay, Layers } from 'lucide-react'
import type { Session } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import { checkTask, isComplete } from '../study/plan'
import berlin from '../assets/berlin.webp'

function SessionRow({ day, current }: { day: Session; current: boolean }) {
  const { progress, update, t } = useStudy()
  const complete = isComplete(day, progress)
  const Icon = complete ? CircleCheck : current ? CirclePlay : Circle
  const url = '/day/' + day.key
  const label = t('Session', 'جلسة') + ' ' + day.number
  const part = day.tasks[0].part
  const phase = part
    ? t('Foundations', 'الأساسيات') + ' · ' + t('Part', 'الجزء') + ' ' + part
    : day.tasks.some((task) => task.activity === 'lesson')
      ? t('Learn', 'اتعلم')
      : t('Practise', 'اتدرّب')
  const status = complete
    ? t('Complete', 'خلصت')
    : day.tasks.some((task) => progress.steps.includes(task.key))
      ? t('In progress', 'شغّال عليها')
      : phase
  return (
    <Disclosure>
      <div className={'session-row' + (current ? ' current' : '')}>
        <Link to={url}>
          <Icon size={20} />
          <span>
            {label}
            <small>{status}</small>
          </span>
          <ArrowRight size={16} className="forward" />
        </Link>
        <Disclosure.Trigger aria-label={label + ' ' + t('checklist', 'المهام')}>
          <ChevronDown size={17} />
        </Disclosure.Trigger>
      </div>
      <Disclosure.Content>
        <Disclosure.Body className="checklist">
          {day.tasks.map((task) => (
            <div key={task.key}>
              <StudyCheck
                compact
                label={t(task.title)}
                isSelected={progress.steps.includes(task.key)}
                onChange={() => update((p) => checkTask(day, task, p))}
              />
              <Link to={url + '/' + task.key}>{t(task.title)}</Link>
            </div>
          ))}
          <Button
            variant="secondary"
            onPress={() =>
              update((p) =>
                day.tasks.reduce(
                  (state, task) =>
                    state.steps.includes(task.key) === complete
                      ? checkTask(day, task, state)
                      : state,
                  p,
                ),
              )
            }
          >
            {complete ? t('Reopen session', 'افتح الجلسة تاني') : t('Finish session', 'خلّص الجلسة')}
          </Button>
        </Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  )
}

export function LessonCard({ days, current }: { days: Session[]; current: string }) {
  const { progress, t } = useStudy()
  const { lesson } = days[0]
  const next = days.find((day) => !isComplete(day, progress)) ?? days[0]
  const url = '/day/' + next.key
  return (
    <Card className="lesson-card">
      <Link to={url}>
        <div className="lesson-cover">
          <img
            alt=""
            onError={(event) => {
              const image = event.currentTarget
              if (image.getAttribute('src')?.startsWith('/api/'))
                image.src = '/covers/' + lesson.id + '.jpg'
            }}
            src={lesson.number ? '/api/covers/' + lesson.id : berlin}
            className={!lesson.number ? 'foundations' : ''}
          />
          <span>
            {lesson.number
              ? t('Lesson', 'الدرس') + ' ' + lesson.number
              : t('Foundations', 'الأساسيات')}
          </span>
          <small>
            {t('Sessions', 'الجلسات')}{' '}
            <bdi>
              {days[0].number}–{days.at(-1)?.number}
            </bdi>
          </small>
        </div>
        <h3>{t(lesson.title)}</h3>
      </Link>
      <Link className="text-link lesson-cards-link" to={'/lesson/' + lesson.id + '/flashcards'}>
        <Layers size={16} />
        {t('Flashcards')}
        <ArrowRight size={15} className="forward" />
      </Link>
      {days.map((day) => (
        <SessionRow key={day.key} day={day} current={day.key === current} />
      ))}
    </Card>
  )
}
