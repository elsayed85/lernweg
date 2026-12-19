import { StagePractice } from '../explore/Passport'
import { sceneIndex } from '../explore/stories'
import { StudyTabs } from '../ui/StudyTabs'
import { Chip } from '@heroui/react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, CalendarCheck } from 'lucide-react'
import PracticeMenu from './PracticeMenu'
import { useStudy } from '../ui/context'
import { currentSession, isComplete, stageOf } from '../study/plan'
import { SessionHero } from './SessionHero'
import { LessonCard } from './LessonCard'
import { reviews } from '../../../shared/core/repetition.js'
import { Guides } from './Guides'

export function StudyPath() {
  const { course, progress, update, t } = useStudy()
  const params = useParams()
  const level = params.level === 'A1' || params.level === 'A2' ? params.level : progress.level
  const sessions = course.sessions.filter((d) => d.level === level)
  const day = currentSession(sessions, level, progress)
  const count = Math.ceil(sessions.length / 6)
  const requested = Number(params.stage)
  const stage =
    Number.isInteger(requested) && requested > 0 && requested <= count ? requested : stageOf(day)
  const visible = sessions.filter((d) => stageOf(d) === stage)
  const selectedDay = visible.find((d) => !isComplete(d, progress)) ?? visible[visible.length - 1]
  const complete = visible.filter((d) => isComplete(d, progress)).length
  const due = reviews(
    progress,
    sessions.map((day) => ({ ...day, id: day.lesson.id })),
  ).filter((item) => item.due.length).length
  const cardsDue = Object.values(progress.cards).filter((card) => card.due <= Date.now()).length
  const practiceDue =
    level === 'A1' &&
    Object.values(progress.coach).some(
      (item) =>
        item.again ||
        (item.stage < 5 && Date.now() - item.at >= [0, 1, 3, 7, 14][item.stage] * 86400000),
    )
  const current = isComplete(day, progress) ? '' : day.key
  return (
    <>
      <div className="between path-heading">
        <h1>{t('Study path')}</h1>
        <StudyTabs
          className="levels"
          label={t('Level', 'المستوى')}
          selected={level}
          onSelect={(id) => {
            if (id === 'A1' || id === 'A2') update((p) => ({ ...p, level: id }))
          }}
          items={['A1', 'A2'].map((id) => ({
            id,
            to: '/path/' + id,
            title: (
              <span>
                <bdi>{id}</bdi> · {t(id === 'A1' ? 'Beginner' : 'Elementary')}
              </span>
            ),
          }))}
        />
      </div>
      <SessionHero day={selectedDay} />
      <StagePractice index={sceneIndex(level, stage)} />
      {current && stage !== stageOf(day) && (
        <Link className="text-link mt-3" to={'/path/' + level + '/' + stageOf(day)}>
          {t('Back to my session', 'ارجع لجلستي')} · {day.number}
        </Link>
      )}
      {cardsDue > 0 && (
        <Link className="stage-check text-link" to="/flashcards/due">
          <CalendarCheck size={18} />
          {t('Flashcards')} · {cardsDue} {t('due now', 'للمراجعة')}
          <ArrowRight size={16} className="forward" />
        </Link>
      )}
      {practiceDue && (
        <a className="stage-check text-link" href="#/drill/review">
          {t('Review earlier practice', 'راجع التدريبات اللي فاتت')}
        </a>
      )}
      <Guides key={level} level={level} />
      <div className="stages">
        <strong>{t('Stage', 'مرحلة')}</strong>
        <div>
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              to={'/path/' + level + '/' + n}
              aria-current={stage === n ? 'step' : undefined}
              aria-label={t('Stage', 'مرحلة') + ' ' + n}
            >
              {n}
            </Link>
          ))}
        </div>
        <a href={'#/finish/' + level} className="text-link">
          {t('After stage ' + count, 'بعد المرحلة ' + count)}{' '}
          <ArrowRight className="forward" size={16} />
        </a>
      </div>
      <div className="between stage-intro">
        <h2>
          {t('Stage', 'مرحلة')} {stage}
          <Chip color="accent" variant="soft">
            <bdi>
              {complete} / {visible.length}
            </bdi>{' '}
            {t('sessions', 'جلسات')}
          </Chip>
        </h2>
        <PracticeMenu day={selectedDay} />
      </div>
      <div className="lesson-grid">
        {visible.map(
          (first, index) =>
            index % 2 === 0 && (
              <LessonCard
                key={first.key}
                days={visible.slice(index, index + 2)}
                current={current}
              />
            ),
        )}
      </div>
      <a className="stage-check text-link" href={'#/review/' + level + '/' + stage}>
        <CalendarCheck size={18} />
        {t('Stage check · Optional')}{' '}
        {due > 0 && ' · ' + due + ' ' + t('reviews due', 'مراجعة مطلوبة')}{' '}
        <ArrowRight className="forward" size={17} />
      </a>
    </>
  )
}
