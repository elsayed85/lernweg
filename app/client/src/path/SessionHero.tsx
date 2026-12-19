import { PlanButton } from '../explore/Planner'
import { buttonVariants } from '@heroui/react'
import { StudyProgress } from '../ui/StudyProgress'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Flag, Clock3, CircleCheck } from 'lucide-react'
import type { Session } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import { afterSession, isComplete, stageOf, sessionStatus, taskMinutes, clock } from '../study/plan'
import { BerlinScene } from '../explore/BerlinArt'
import { sceneIndex } from '../explore/stories'
import './path.css'

export function SessionHero({ day, overview = false }: { day: Session; overview?: boolean }) {
  const { progress, t, course, goal } = useStudy()
  const sessions = course.sessions.filter((d) => d.level === day.level)
  const count = sessions.filter((d) => isComplete(d, progress)).length
  const { minutes, next, done, resume } = sessionStatus(day, progress)
  const path = '/day/' + day.key
  const taskPath = path + '/' + next.key
  const duration = [
    minutes >= 60 ? Math.floor(minutes / 60) + ' ' + t('h', 'س') : null,
    minutes % 60 ? (minutes % 60) + ' ' + t('min', 'دقيقة') : null,
  ]
    .filter(Boolean)
    .join(' ')
  const finished = done === day.tasks.length
  const Heading = overview ? 'h1' : 'h2'
  const video = course.assets[next.ids[0]].kind === 'video'
  const block = taskMinutes(next, video, goal, resume)
  const destination = finished ? afterSession(day, sessions, progress) : taskPath
  const action = finished
    ? destination.startsWith('/day/')
      ? t('Next session', 'الجلسة الجاية')
      : t('Final review')
    : resume
      ? t('Resume at', 'كمّل من') + ' ' + clock(resume)
      : t('Start step', 'ابدأ الخطوة') + ' ' + (day.tasks.indexOf(next) + 1)
  return (
    <section className="hero">
      <BerlinScene scene={sceneIndex(day.level, stageOf(day))} />
      <div className="hero-copy">
        <div className="eyebrow">
          <Flag size={16} /> <bdi>{day.level}</bdi> · {t('Stage', 'المرحلة')} {stageOf(day)} ·{' '}
          {t('Session', 'الجلسة')} {day.number}
        </div>
        <Heading>{t(day.lesson.title)}</Heading>
        {overview ? (
          <p>{t(day.lesson.goal)}</p>
        ) : (
          <div className="course-count">
            <StudyProgress
              className="w-[126px]"
              value={(count / sessions.length) * 100}
              aria-label={t('Sessions complete', 'الجلسات المكتملة')}
            />
            {t(
              count + ' of ' + sessions.length + ' sessions complete',
              'خلّصت ' + count + ' من ' + sessions.length + ' جلسة',
            )}
          </div>
        )}
        <div className="status-line">
          {finished || overview ? (
            <span>
              <CircleCheck size={17} />
              <bdi>
                {done} / {day.tasks.length}
              </bdi>
              {t('steps', 'خطوات')}
            </span>
          ) : (
            <span>{t(next.title)}</span>
          )}
          {!finished && (
            <span>
              <Clock3 size={17} />
              {overview
                ? t('Total time left', 'إجمالي الوقت المتبقي') + ' · ' + duration
                : block +
                  ' ' +
                  t('min', 'دقيقة') +
                  (block < next.minutes ? t(' block', ' مذاكرة') : '')}
            </span>
          )}
        </div>
        <div className="actions">
          <Link className={buttonVariants()} to={destination}>
            <CalendarCheck size={18} />
            {action}
          </Link>
          <Link className="text-link" to={overview ? '/activities/' + day.key : path}>
            {overview ? t('All activities', 'كل الأنشطة') : t('Session plan', 'خطة الجلسة')}
            <ArrowRight className="forward" size={16} />
          </Link>
          <PlanButton day={day} />
        </div>
      </div>
    </section>
  )
}
