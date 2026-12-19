import { SavedInk } from '../ui/SavedInk'
import { StudyTabs } from '../ui/StudyTabs'
import { buttonVariants, Button, ToggleButton, Tooltip } from '@heroui/react'
import { useState, useEffect } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ChoiceField, NoteField } from '../ui/Fields'
import { ArrowRight, Bookmark, Check } from 'lucide-react'
import { instruction } from '../../../shared/core/directions.js'
import { useStudy } from '../ui/context'
import type { Session, Task } from '../../../shared/contracts/course'
import { afterSession, recentTrack, checkTask, practiceKey, toggle, stageOf } from './plan'
import { Media } from './Media'
import './study.css'
import { useStudyTimer } from './Goal'
import { TaskWorkbook } from '../practice/Workbook'
import { Journal, Tick } from '../practice/Controls'
import { SessionPlan } from './SessionPlan'
import { LessonTip } from './LessonPractice'
import { a1Lesson } from '../../../shared/core/a1'
import { SessionHero } from '../path/SessionHero'

export function SaveButton({ id }: { id: string }) {
  const { progress, update, t } = useStudy()
  const saved = progress.saved.includes(id)
  return (
    <Tooltip>
      <ToggleButton
        isIconOnly
        variant="ghost"
        aria-label={t('Save', 'احفظ')}
        isSelected={saved}
        onChange={() => update((p) => ({ ...p, saved: toggle(p.saved, id) }))}
      >
        <Bookmark size={21} fill={saved ? 'currentColor' : 'none'} />
      </ToggleButton>
      <Tooltip.Content>
        {saved ? t('Remove from saved', 'شيل من المحفوظات') : t('Save', 'احفظ')}
      </Tooltip.Content>
    </Tooltip>
  )
}

export function Notes({ id, label }: { id: string; label?: string }) {
  const { progress, update, t } = useStudy()
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#notes') document.getElementById('notes')?.focus()
  }, [hash])
  return (
    <>
      <NoteField
        rows={3}
        maxLength={20000}
        id="notes"
        dir="auto"
        label={label ?? t('My notes', 'ملاحظاتي')}
        placeholder={
          label
            ? t('Try a sentence in German…', 'جرّب تكتب جملة بالألماني…')
            : t('Write a sentence or a new word…', 'اكتب جملة أو كلمة جديدة…')
        }
        value={progress.notes[id] ?? ''}
        onChange={(e) => {
          const value = e.currentTarget.value
          update((p) => ({ ...p, notes: { ...p.notes, [id]: value } }))
        }}
      />
      <SavedInk id={'note:' + id} />
    </>
  )
}
function ContinueStudy({ day, task }: { day: Session; task?: Task }) {
  const { course, progress, t } = useStudy()
  const path = '/day/' + day.key
  const next = day.tasks.find((item) => !progress.steps.includes(item.key))
  const to = !task
    ? path
    : next
      ? path + '/' + next.key
      : afterSession(day, course.sessions, progress)
  return (
    <Link className={buttonVariants()} to={to}>
      {!task
        ? t('Session plan', 'خطة الجلسة')
        : next
          ? t('Next step', 'الخطوة الجاية') + ' · ' + t(next.title)
          : to.startsWith('/day/')
            ? t('Next session', 'الجلسة الجاية')
            : t('Final review')}
      <ArrowRight className="forward" size={17} />
    </Link>
  )
}

function TaskPanel({ day, task }: { day: Session; task?: Task }) {
  useStudyTimer()
  const { course, progress, update, t } = useStudy()
  const ids = task?.ids ?? [day.listening!]
  const [params] = useSearchParams()
  const [id, setId] = useState(
    () => ids.find((value) => value === params.get('track')) ?? recentTrack(ids, progress),
  )
  const index = ids.indexOf(id)
  const nextTrack = ids[index + 1]
  const asset = course.assets[id]
  const checked = task
    ? progress.steps.includes(task.key)
    : progress.practice.includes(practiceKey(day))
  const tip = task?.activity === 'lesson' ? a1Lesson(day) : undefined
  const guide = task ? instruction(task, day, day.lesson) : null
  function countPass(track: string) {
    update((p) => ({
      ...p,
      listens: { ...p.listens, [track]: Math.min(4, (p.listens[track] ?? 0) + 1) },
    }))
  }
  const toggleDone = () =>
    update((p) =>
      task ? checkTask(day, task, p) : { ...p, practice: toggle(p.practice, practiceKey(day)) },
    )
  return (
    <section className="panel stack task-panel">
      <Link className="text-link" to={'/day/' + day.key}>
        {day.level} · {t('Session', 'جلسة')} {day.number}
        {task && (
          <>
            {' '}
            · {t('Step', 'خطوة')}{' '}
            <bdi>
              {day.tasks.indexOf(task) + 1} / {day.tasks.length}
            </bdi>
          </>
        )}
      </Link>
      <div className="between">
        <h1>{guide ? t(guide.title) : t('Listen and repeat', 'اسمع وكرّر')}</h1>
        <SaveButton id={id} />
      </div>
      <p>
        {guide ? t(guide.how) : t('Optional listening practice', 'تدريب استماع اختياري')}
        {!guide && !day.lesson.number && ' · ' + t('Lesson 1', 'الدرس الأول')}
      </p>
      {task?.activity === 'vocabulary' && (
        <Link
          className="text-link"
          to={'/lesson/' + day.lesson.id + '/flashcards?session=' + day.key}
        >
          {t('Flashcards')} <ArrowRight className="forward" size={16} />
        </Link>
      )}
      {task?.note && <p>{t(task.note)}</p>}
      {ids.length > 1 && (
        <div className="between track-picker">
          <ChoiceField
            aria-label={t('Track', 'التسجيل')}
            options={ids.map((value) => ({
              value,
              label: course.assets[value].name + ' · ' + (progress.listens[value] ?? 0) + '/4',
            }))}
            value={id}
            onChange={setId}
          />
          {nextTrack && (
            <Button variant="secondary" onPress={() => setId(nextTrack)}>
              {t('Next', 'التالي')} <ArrowRight size={16} className="forward" />
            </Button>
          )}
        </div>
      )}
      {(task?.film || task?.supplement) && (
        <Link
          className="text-link"
          to={
            task.supplement ? '/book/' + task.supplement + '?page=' + task.page : '/film/' + day.key
          }
        >
          {task.supplement ? t('Open full exercise tools', 'افتح التمارين كاملة') : t('Watch clip')}
        </Link>
      )}
      {task?.book ? (
        <TaskWorkbook task={task} lesson={day.lesson.id} />
      ) : (
        <Media
          key={id}
          asset={asset}
          page={task?.page}
          audioTitle={
            ids.length > 1 ? (
              <strong>
                {t('Track', 'تسجيل')}{' '}
                <bdi>
                  {index + 1} / {ids.length}
                </bdi>
              </strong>
            ) : undefined
          }
          positionId={task?.key}
          onEnded={() => countPass(id)}
        />
      )}
      {tip && (
        <details className="lesson-practice">
          <summary>{t('Lesson tip & quick check', 'نصيحة الدرس وسؤال سريع')}</summary>
          <LessonTip unit={tip} />
          <Link
            className="text-link"
            to={'/lesson/' + day.lesson.id + '/flashcards?session=' + day.key}
          >
            {t('Practise the key words', 'اتدرّب على الكلمات الأساسية')}
          </Link>
        </details>
      )}
      {asset.kind === 'audio' && (
        <>
          <Button
            variant="secondary"
            isDisabled={progress.listens[id] >= 4}
            onPress={() => countPass(id)}
          >
            {t('Count a pass')} · <bdi dir="ltr">{progress.listens[id] ?? 0} / 4</bdi>
          </Button>
          <Journal id={day.key + ':listen-' + id} label={t('Write what you hear')} />
        </>
      )}
      <div className="actions">
        <Button
          variant={checked ? 'secondary' : 'primary'}
          aria-pressed={checked}
          onPress={toggleDone}
        >
          <Check size={17} />
          {checked ? t('Completed', 'خلّصت') : t('Mark complete', 'علّم كمكتمل')}
        </Button>
        {checked ? (
          <ContinueStudy day={day} task={task} />
        ) : (
          task && (
            <small>{t('Only after finishing the full task', 'بعد ما تخلّص المهمة كلها')}</small>
          )
        )}
      </div>
    </section>
  )
}

export function SessionPage() {
  const { id, task: key } = useParams()
  const { course, progress: p, t } = useStudy()
  const day = course.sessions.find((d) => d.key === id)
  if (!day) return <Navigate to="/path" replace />
  if (!key)
    return (
      <>
        <div className="day-tabs">
          <Link className="text-link" to={'/path/' + day.level + '/' + stageOf(day)}>
            {day.level} · {t('Stage', 'مرحلة')} {stageOf(day)}
          </Link>
          <StudyTabs
            label={t('Sessions', 'الجلسات')}
            selected={day.key}
            items={course.sessions
              .filter((d) => d.level === day.level && stageOf(d) === stageOf(day))
              .map((d) => ({
                id: d.key,
                title: t('Session', 'جلسة') + ' ' + d.number,
                to: '/day/' + d.key,
              }))}
          />
        </div>
        <SessionHero day={day} overview />
        <SessionPlan day={day} />
        <section className="panel session-notes">
          <Notes id={day.lesson.id} />
        </section>
      </>
    )
  const selected = day.tasks.find((task) => task.key === key)
  const extra = key === 'listen' && Boolean(day.listening)
  const task = extra
    ? undefined
    : (selected ?? day.tasks.find((task) => !p.steps.includes(task.key)) ?? day.tasks[0])
  const next = course.sessions.find((s) => s.level === day.level && s.number === day.number + 1)
  return (
    <div className={task?.book ? 'stack book-step' : 'study-grid'}>
      <section className="panel stack task-outline">
        <Link className="text-link" to={'/day/' + day.key}>
          {t('Session plan', 'خطة الجلسة')}
        </Link>
        <h2>{t(day.lesson.title)}</h2>
        {day.tasks.map((item) => (
          <Link
            key={item.key}
            className={task === item ? 'selected' : ''}
            to={'/day/' + id + '/' + item.key}
          >
            {p.steps.includes(item.key) && <Check size={17} />} {t(item.title)}
            <small>
              {item.minutes} {t('min', 'دقيقة')}
            </small>
          </Link>
        ))}
        {day.listening && !day.tasks.some((item) => item.ids.includes(day.listening!)) && (
          <Link className={extra ? 'selected' : ''} to={'/day/' + id + '/listen'}>
            {p.practice.includes(practiceKey(day)) && '✓ '}
            {t('Listen and repeat', 'اسمع وكرّر')}
            <small>{t('Optional', 'اختياري')}</small>
          </Link>
        )}
        {next && (
          <Link className="text-link" to={'/day/' + next.key}>
            {t('Next session', 'الجلسة الجاية')}
          </Link>
        )}
      </section>
      <div className="stack">
        <TaskPanel key={day.key + (task?.key ?? 'listen')} day={day} task={task} />
        <section className="panel stack">
          <p>{t(day.prompt)}</p>
          <Notes id={day.lesson.id} />
        </section>
      </div>
    </div>
  )
}
export function ResourcePage() {
  useStudyTimer()
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const page = Number(params.get('page'))
  const { course, t } = useStudy()
  const asset = course.assets[id]
  if (!Object.hasOwn(course.assets, id))
    return (
      <Navigate to={Object.hasOwn(course.registry, id) ? '/reference/' + id : '/library'} replace />
    )
  return (
    <section className="panel stack">
      <Link className="text-link" to="/library">
        {t('Library')}
      </Link>
      <div className="between">
        <h2 dir="auto">{asset.name}</h2>
        <SaveButton id={id} />
      </div>
      <Media
        key={id + page}
        asset={asset}
        exactPage={Number.isInteger(page) && page > 0}
        page={page || undefined}
      />
      <Tick list="studied" id={id} label={t('Studied', 'ذاكرته')} />
      <Notes id={id} />
    </section>
  )
}
