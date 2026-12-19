import { German } from '../cards/Words'
import { Accordion, Chip, Button, buttonVariants } from '@heroui/react'
import { Link } from 'react-router-dom'
import { reviews, recall } from '../../../shared/core/repetition.js'
import { guides } from '../../../shared/core/guides.js'
import { createDrills } from '../../../shared/core/drills.js'
import type { Level, Session } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import { useMaterial } from '../course/materials'
import { StudyProgress } from '../ui/StudyProgress'
import { stageOf, isComplete, currentSession } from '../study/plan'
import { Tick } from './Controls'

function Repetition({ days }: { days: Session[] }) {
  const { progress, update, t, rtl } = useStudy()
  const queue = reviews(
    progress,
    days.map((day) => ({ ...day, id: day.lesson.id })),
  )
  return (
    <section className="panel stack">
      <h2>{t('Vocabulary review', 'مراجعة الكلمات')}</h2>
      {!queue.length && <p>{t('No reviews due')}</p>}
      {queue.map((item) => (
        <div className="between" key={item.d.id}>
          <Link className="text-link" to={'/lesson/' + item.d.id + '/vocabulary'}>
            {t(item.d.lesson.title)}
          </Link>
          {item.due.length ? (
            <Button
              variant="secondary"
              onPress={() =>
                update((p) => {
                  const next = { ...p, recalled: [...p.recalled] }
                  recall(next, item)
                  return next
                })
              }
            >
              {t('Reviewed', 'راجعت')}
            </Button>
          ) : (
            <small>
              {new Date(item.when * 86400000).toLocaleDateString(rtl ? 'ar-EG' : 'en', {
                timeZone: 'UTC',
                dateStyle: 'medium',
              })}
            </small>
          )}
        </div>
      ))}
    </section>
  )
}
export function StageReview({ level, stage }: { level: Level; stage: number }) {
  const { course, t } = useStudy()
  const { packs, outcomes, readings } = useMaterial('practice')
  const { drills } = createDrills(outcomes)
  const { prompts } = useMaterial('lesson-index')
  const extras = useMaterial('daily').weekends[level + '-' + stage]
  const days = course.sessions.filter((d) => d.level === level)
  const week = days.filter((d) => stageOf(d) === stage)
  const current = week.at(-1)
  if (!current) return null
  const [title, story, question, answer] = readings[level][stage - 1]
  return (
    <>
      <h1>
        {level} · {t('Stage check')} {stage}
      </h1>
      <div className="review-grid">
        <section className="panel stack">
          <h2>{t('Speaking check')}</h2>
          {week
            .filter((day) => day.tasks.some((task) => task.activity === 'lesson'))
            .map((d) => {
              const prompt = prompts['roleplay-' + d.lesson.id]
              const pack = level === 'A1' ? packs[drills(d)[0].unit] : undefined
              return (
                <div className="stack" key={d.key}>
                  <Tick id={d.key + ':speaking-check'} label={t(pack?.cue ?? prompt.instruction)} />
                  {prompt && (
                    <p dir="ltr">
                      <German text={prompt.question} />
                    </p>
                  )}
                  <details>
                    <summary>{t('Sample answer')}</summary>
                    <p dir="ltr">
                      <German text={pack?.model ?? prompt.answer} />
                    </p>
                  </details>
                </div>
              )
            })}
        </section>
        <div className="stack">
          <section className="panel stack">
            <h2>{title}</h2>
            <p dir="ltr">
              <German text={story} />
            </p>
            <h3 dir="ltr">
              <German text={question} />
            </h3>
            <details>
              <summary>{t('Sample answer')}</summary>
              <p dir="ltr" lang="de">
                <German text={answer} />
              </p>
            </details>
            <Tick id={current.key + ':reading'} label={t('Reading practice')} />
          </section>
          <Repetition days={days} />
          <section className="panel stack">
            <h2>{t('Optional')}</h2>
            {extras?.map((r) => (
              <div className="between" key={r.id}>
                <Tick id={current.key + ':' + r.id} label={t(r.title)} />
                <Link className="text-link" to={'/file/' + r.id + '?page=' + (r.page || 1)}>
                  {t('Open')} →
                </Link>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  )
}
export function Plan({ level }: { level: Level }) {
  const { course, t, progress } = useStudy()
  const days = course.sessions.filter((d) => d.level === level)
  return (
    <>
      <section className="panel stack">
        <h1>
          {level} · {t('Study path')}
        </h1>
        <div className="actions">
          <Link className="text-link" to={'/file/' + guides[level][0]}>
            {t(guides[level][1])}
          </Link>
          <Link className="text-link" to={'/resources/' + level}>
            {t('Skills practice')}
          </Link>
          <Link className="text-link" to={'/finish/' + level}>
            {t('Final review')}
          </Link>
        </div>
        <Accordion
          allowsMultipleExpanded
          defaultExpandedKeys={[String(stageOf(currentSession(days, level, progress)))]}
        >
          {Array.from(new Set(days.map(stageOf)), (stage) => {
            const group = days.filter((d) => stageOf(d) === stage)
            const count = group.filter((d) => isComplete(d, progress)).length
            return (
              <Accordion.Item key={stage} id={String(stage)}>
                <Accordion.Heading>
                  <Accordion.Trigger>
                    {t('Stage')} {stage}
                    <Chip color="accent" variant="soft">
                      <bdi>
                        {count} / {group.length}
                      </bdi>{' '}
                      {t('sessions', 'جلسات')}
                    </Chip>
                    <Accordion.Indicator className="ms-auto" />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body>
                    {group.map((d) => (
                      <div key={d.key} className="practice-line plan-row">
                        <Link className="text-link" to={'/day/' + d.key}>
                          {isComplete(d, progress) ? '✓ ' : ''}
                          {d.number} · {t(d.lesson.title)}
                        </Link>
                        <small>{d.tasks.map((task) => t(task.title)).join(' · ')}</small>
                      </div>
                    ))}
                  </Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            )
          })}
        </Accordion>
      </section>
      <Repetition days={days} />
    </>
  )
}
export function Finish({ level }: { level: Level }) {
  const { t, progress, course } = useStudy()
  const parts = useMaterial('checklists')[level]
  const { goals, outcomes } = useMaterial('practice')
  const { drills } = createDrills(outcomes)
  const byTopic = new Map<number, string>()
  if (level === 'A1')
    for (const day of course.sessions.filter((d) => d.level === 'A1'))
      for (const item of drills(day)) if (item.topic != null) byTopic.set(item.topic, day.key)
  const original = level === 'A1' ? guides.oldA1 : guides.oldA2
  const topics = parts.flatMap((part) => Object.values(part).flat())
  const count = topics.filter((_, i) => progress.steps.includes(level + '-review-' + i)).length
  let index = 0
  // Allocate stable topic IDs before any accordion panels mount.
  const sections = parts.map((part) =>
    Object.entries(part).map(([name, rows]) => ({
      name,
      rows: rows.map((topic) => ({ topic, n: index++ })),
    })),
  )
  return (
    <>
      <section className="panel stack">
        <h1>
          {level} · {t('Final review')}
        </h1>
        <div className="actions">
          {level === 'A1' && (
            <Link className={buttonVariants()} to="/skills">
              {t('Skills practice')} · 37
            </Link>
          )}
          <Link className="text-link" to={'/resources/' + level + '?section=exams'}>
            {t('Mock exams')}
          </Link>
          <Link className="text-link" to={'/library?level=' + level + '&q=Arbeitsbuch+Lösungen'}>
            {t('Workbook answers')}
          </Link>
          <Link
            className="text-link"
            to={'/file/' + original[0] + '?page=' + (level === 'A1' ? 14 : 15)}
          >
            {t('Exam resources')}
          </Link>
        </div>
        <h2>
          {t('Checklist', 'قائمة المراجعة')} · {count} / {topics.length}
        </h2>
        <StudyProgress
          value={(100 * count) / topics.length}
          aria-label={t('Checklist', 'قائمة المراجعة')}
        />
        {sections.map((part, i) => (
          <section key={i}>
            <h3>
              {level}.{i + 1}
            </h3>
            <Accordion allowsMultipleExpanded>
              {part.map(({ name, rows }) => (
                <Accordion.Item key={name} id={name}>
                  <Accordion.Heading>
                    <Accordion.Trigger>
                      {t(name)}
                      <Chip color="accent" variant="soft">
                        <bdi>
                          {
                            rows.filter(({ n }) => progress.steps.includes(level + '-review-' + n))
                              .length
                          }{' '}
                          / {rows.length}
                        </bdi>
                      </Chip>
                      <Accordion.Indicator className="ms-auto" />
                    </Accordion.Trigger>
                  </Accordion.Heading>
                  <Accordion.Panel>
                    <Accordion.Body>
                      {rows.map(({ topic, n }) => (
                        <div className="practice-line" key={n}>
                          <Tick list="steps" id={level + '-review-' + n} label={topic} />
                          {byTopic.has(n) && (
                            <Link
                              className="text-link"
                              to={'/drill/' + byTopic.get(n) + '?goal=' + n}
                            >
                              {t(goals[n])} →
                            </Link>
                          )}
                        </div>
                      ))}
                    </Accordion.Body>
                  </Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </section>
        ))}
      </section>
    </>
  )
}
