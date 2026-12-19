import { Link } from 'react-router-dom'
import type { Session } from '../../../shared/contracts/course'
import { ArrowRight, Mic } from 'lucide-react'
import { useStudy } from '../ui/context'
import { Activity } from '../ui/Activity'
import { practiceKey, taskMinutes } from './plan'
import { LessonPractice } from './LessonPractice'
import { Goal } from './Goal'

export function SessionPlan({ day }: { day: Session }) {
  const { progress: p, t, course, goal } = useStudy()
  const path = '/day/' + day.key
  const hasExtra = day.listening && !day.tasks.some((task) => task.ids.includes(day.listening!))
  return (
    <>
      <div className="dashboard">
        <section className="panel plan">
          <div className="between">
            <h2>{t('Session steps', 'خطوات الجلسة')}</h2>
          </div>
          {day.tasks.map((task) => {
            const asset = course.assets[task.ids[0]]
            const kind = asset.kind
            const label = task.part
              ? t('Foundations', 'الأساسيات') + ' · ' + t('Part', 'الجزء') + ' ' + task.part
              : day.lesson.number
                ? t(task.title)
                : t('Grammar basics', 'أساسيات القواعد')
            const duration = taskMinutes(task, kind === 'video', goal, p.time[asset.id] ?? 0)
            const activity =
              kind === 'video'
                ? t('Video lesson', 'فيديو')
                : kind === 'audio'
                  ? t('Listening', 'استماع')
                  : t('Reading', 'قراءة')
            return (
              <Activity
                key={task.key}
                kind={kind}
                to={path + '/' + task.key}
                title={label}
                done={p.steps.includes(task.key)}
                description={
                  activity +
                  ' · ' +
                  duration +
                  ' ' +
                  t('min', 'دقيقة') +
                  (kind === 'video' && duration < task.minutes ? t(' block', ' مذاكرة') : '')
                }
              />
            )
          })}
          <Activity
            kind="cards"
            to={'/lesson/' + day.lesson.id + '/flashcards?session=' + day.key}
            title={t('Flashcards')}
            description={t('Recall words or write them by hand', 'راجع الكلمات أو اكتبها بإيدك')}
          />
          {hasExtra && (
            <Activity
              kind="audio"
              to={path + '/listen'}
              title={t('Listen and repeat', 'اسمع وكرّر')}
              description={t(
                'Audio practice · 5 min · Optional',
                'تدريب استماع · ٥ دقايق · اختياري',
              )}
              done={p.practice.includes(practiceKey(day))}
            />
          )}
        </section>
        <Goal />
      </div>
      {day.level === 'A1' ? (
        <LessonPractice key={day.key} day={day} />
      ) : (
        <section className="panel prompt">
          <span className="tile">
            <Mic size={22} />
          </span>
          <div>
            <h3>{t('Speaking prompt', 'تدريب الكلام')}</h3>
            <p>{t(day.prompt)}</p>
          </div>
          <Link className="text-link" to={path + '#notes'}>
            {t('Write a note', 'اكتب ملاحظة')} <ArrowRight className="forward" size={16} />
          </Link>
        </section>
      )}
    </>
  )
}
