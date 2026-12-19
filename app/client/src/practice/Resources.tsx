import { Activity } from '../ui/Activity'
import { StudyTabs } from '../ui/StudyTabs'
import { StudyProgress } from '../ui/StudyProgress'
import { ArrowRight, Play, FileText } from 'lucide-react'
import { buttonVariants } from '@heroui/react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { ChoiceField } from '../ui/Fields'
import { sessions } from '../../../shared/core/skills.js'
import { firstTrack, mocks } from '../../../shared/core/practice-index.js'
import { useStudy } from '../ui/context'
import type { Level, Session } from '../../../shared/contracts/course'
import { useMaterial } from '../course/materials'
import { Media } from '../study/Media'
import { Tracks, Tick } from './Controls'

export function Skills({ number }: { number: number }) {
  const { progress, t } = useStudy()
  const navigate = useNavigate()
  const complete = (rows: (typeof sessions)[number]) =>
    rows.every((r) => progress.sessions.includes(r.key))
  const next = sessions.findIndex((rows) => !complete(rows))
  const n = sessions[number - 1] ? number : next < 0 ? 37 : next + 1
  const rows = sessions[n - 1]
  const count = sessions.filter(complete).length
  return (
    <section className="panel stack compact-panel">
      <div className="between">
        <h1>{t('Skills practice')}</h1>
        <small>
          <bdi>
            {count} / {sessions.length}
          </bdi>{' '}
          {t('sessions', 'جلسات')}
        </small>
      </div>
      <StudyProgress value={(100 * count) / sessions.length} aria-label={t('Skills practice')} />
      <ChoiceField
        aria-label={t('Skills session')}
        value={String(n)}
        onChange={(value) => navigate('/skills/' + value)}
        options={sessions.map((items, i) => ({
          value: String(i + 1),
          label: t('Session') + ' ' + (i + 1) + (complete(items) ? ' ✓' : ''),
        }))}
      />
      <p>
        {t(
          n <= 17
            ? 'Repeat the recording aloud. Write what you heard and compare it with the solution. Summarise what you read in your own words.'
            : 'Read the dialogue, play the tracks marked in the book and practise both roles. Finish with a short written summary.',
        )}
      </p>
      {rows.map((row) => (
        <div className="between" key={row.key}>
          <Tick id={row.key} list="sessions" label={row.label} />
          <Link className="text-link" to={row.url}>
            {t('Open')} →
          </Link>
        </div>
      ))}
      {rows.some((r) => r.id === 'LS') && (
        <Link className="text-link" to={'/book/A1-LS?pdf=87&session=' + n}>
          {t('Reading & writing solutions')}
        </Link>
      )}
      <Link className={buttonVariants()} to={n === 37 ? '/finish/A1' : '/skills/' + (n + 1)}>
        {t(n === 37 ? 'Final review' : 'Next session')}
      </Link>
    </section>
  )
}
function FilmList({ level }: { level: Level }) {
  const { course, t } = useStudy()
  const films = useMaterial('films')[level]
  const perSession = level === 'A1' ? 3 : 1
  return (
    <div className="resource-list">
      {course.sessions
        .filter((day) => day.level === level)
        .map((day) => {
          const number = day.tasks.find((task) => task.film)?.film
          if (!number) return null
          const clips = films.slice((number - 1) * perSession, number * perSession)
          return (
            <Activity
              key={day.key}
              kind="video"
              to={'/film/' + day.key}
              title={clips.map((clip) => clip.title).join(' · ')}
              description={
                t('Film', 'فيلم') + ' ' + number + ' · ' + t('Session', 'جلسة') + ' ' + day.number
              }
            />
          )
        })}
    </div>
  )
}
export function Resources({ level }: { level: Level }) {
  const { t } = useStudy()
  const books = useMaterial('supplements')
  const [params] = useSearchParams()
  const section = params.get('section')
  const tab = section === 'exams' || section === 'films' ? section : 'skills'
  const entries = Object.entries(books).filter(
    ([id, book]) =>
      id.startsWith(level + '-') &&
      book.section === (tab === 'skills' ? 'Skills' : 'Exam practice'),
  )
  return (
    <section className="panel stack compact-panel">
      <div className="between">
        <h1>
          {level} · {t('Skills & exams')}
        </h1>
        <Link className="text-link" to={'/finish/' + level}>
          {t('Final review')}
        </Link>
      </div>
      <StudyTabs
        label={t('Skills & exams')}
        selected={tab}
        items={[
          { id: 'skills', title: t('Skills', 'المهارات'), to: '?section=skills' },
          { id: 'exams', title: t('Exam practice', 'الامتحانات'), to: '?section=exams' },
          { id: 'films', title: t('Films', 'الأفلام'), to: '?section=films' },
        ]}
      />
      {level === 'A1' && tab === 'skills' && (
        <Link className="practice-invite" to="/skills">
          <span>
            <strong>{t('Guided skills practice', 'تدريب المهارات الموجّه')}</strong>
            <small>
              {sessions.length} {t('sessions', 'جلسة')} ·{' '}
              {t('Reading, writing, listening and speaking', 'قراءة وكتابة واستماع وكلام')}
            </small>
          </span>
          <ArrowRight size={20} className="forward" />
        </Link>
      )}
      {tab === 'films' ? (
        <FilmList level={level} />
      ) : (
        <div className="resource-list">
          {entries.map(([id, book]) => {
            const exams = Object.entries(mocks).find(([key]) => id === key)?.[1]
            return (
              <div key={id}>
                <Activity
                  to={'/book/' + id}
                  kind={book.tracks.length ? 'audio' : 'pdf'}
                  title={book.title}
                  description={
                    book.docs.length +
                    ' PDF' +
                    (book.tracks.length
                      ? ' · ' + book.tracks.length + ' ' + t('audio tracks', 'تسجيل صوتي')
                      : '')
                  }
                />
                {exams && (
                  <div className="actions mock-links">
                    {exams.map(([pdf, track], index) => (
                      <Link
                        key={pdf}
                        className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                        to={'/book/' + id + '?pdf=' + pdf + '&track=' + track}
                      >
                        {t('Mock exam')} {index + 1}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
export function Book({ id }: { id: string }) {
  const { course, t, progress } = useStudy()
  const [params] = useSearchParams()
  const book = useMaterial('supplements')[id]
  if (!book) return null
  const doc = book.docs[Number(params.get('doc'))] ?? book.docs[0]
  const printed = Number(params.get('page'))
  const target =
    Number(params.get('pdf')) ||
    (printed ? printed + (id === 'A1-LS' ? 2 : id === 'A1-HS' && printed > 61 ? 1 : doc.offset) : 0)
  const pdf = target || progress.page[doc.id] || 1
  const track = Number(params.get('track')) || firstTrack(id, printed || pdf - doc.offset, pdf) || 1
  return (
    <section className="panel stack">
      <div className="between">
        <h1>{book.title}</h1>
        <Link
          className="text-link"
          to={
            params.has('session')
              ? '/skills/' + params.get('session')
              : '/resources/' +
                id.slice(0, 2) +
                (book.section === 'Exam practice' ? '?section=exams' : '')
          }
        >
          {params.has('session') ? t('Skills practice') : t('Skills & exams')}
        </Link>
      </div>
      {(book.docs.length > 1 || id.endsWith('-test')) && (
        <div className="actions">
          {book.docs.length > 1 &&
            book.docs.map((d, i) => (
              <Link key={d.id} className="text-link" to={'?doc=' + i}>
                {d.title}
              </Link>
            ))}
          {id.endsWith('-test') &&
            [3, 76, id === 'A1-test' ? 84 : 85].map((p, i) => (
              <Link key={p} className="text-link" to={'?page=' + p}>
                {t(['Contents', 'Answers', 'Transcripts'][i])}
              </Link>
            ))}
        </div>
      )}
      <div className={book.tracks.length ? 'practice-desk book-reader' : ''}>
        <Media asset={course.assets[doc.id]} page={pdf} exactPage={!!target} />
        {book.tracks.length > 0 && (
          <aside className="stack workbook-audio">
            <Tracks tracks={book.tracks} start={track} />
          </aside>
        )}
      </div>
    </section>
  )
}
export function Films({ day }: { day: Session }) {
  const { t } = useStudy()
  const number = day.tasks.find((task) => task.film)?.film ?? 1
  const count = day.level === 'A1' ? 3 : 1
  const clips = useMaterial('films')[day.level].slice((number - 1) * count, number * count)
  const transcript = useMaterial('lesson-index').groups[day.lesson.id].review.find((r) =>
    r.label.startsWith('Film transcript'),
  )
  const task = day.tasks.find((task) => task.book === 'KB' && task.title.includes('film'))
  return (
    <section className="panel stack">
      <Link className="text-link" to={'/resources/' + day.level + '?section=films'}>
        {t('Films', 'الأفلام')} · {day.level}
      </Link>
      <h1>Film Stationen · {number}</h1>
      {clips.map((c) => (
        <div key={c.number} className="film-clip">
          <h2>
            {c.number} · {c.title}
          </h2>
          <div className="actions">
            <a
              className={buttonVariants({ variant: 'secondary' })}
              target="_blank"
              rel="noreferrer"
              href={c.source}
            >
              <Play size={16} />
              {t('Watch clip')} ↗
            </a>
            {c.video && (
              <a
                className="text-link"
                target="_blank"
                rel="noreferrer"
                href={'https://www.dailymotion.com/video/' + c.video}
              >
                Dailymotion ↗
              </a>
            )}
            {transcript && (
              <Link className="text-link" to={'/file/' + transcript.id + '?page=' + c.page}>
                <FileText size={16} /> {t('Transcript')}
              </Link>
            )}
          </div>
        </div>
      ))}
      {task && (
        <Link className="text-link" to={'/day/' + day.key + '/' + task.key}>
          {t(task.title)}
        </Link>
      )}
      <Link className="text-link" to={'/day/' + day.key}>
        {t('Session', 'جلسة')} {day.number} · {t(day.lesson.title)}
      </Link>
    </section>
  )
}
