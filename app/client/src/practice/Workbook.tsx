import { SavedInk } from '../ui/SavedInk'
import type { Task } from '../../../shared/contracts/course'
import './practice.css'
import { PenLine, Check } from 'lucide-react'
import { StudyTabs } from '../ui/StudyTabs'
import { Button, Sheet, TextField, Input, Label, FieldError } from '@heroui/react'
import { useCompact } from '../ui/useCompact'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChoiceField, NoteField } from '../ui/Fields'
import { useStudy } from '../ui/context'
import { useMaterial, type BookEntry } from '../course/materials'
import { Media } from '../study/Media'
import { Tracks } from './Controls'

function Answers({
  page,
  bookKey,
  pages,
  position,
}: {
  page: number
  bookKey: string
  pages: number[]
  position: string
}) {
  const { progress, update, t } = useStudy()
  const compact = useCompact()
  const [number, setNumber] = useState('')
  const label = number.trim().toLowerCase()
  const prefix = bookKey + ':' + page + ':'
  const key = prefix + label
  const valid = /^[0-9a-z.-]{1,12}$/.test(label) && label !== 'page'
  const written = Object.keys(progress.ink)
    .filter((id) => id.startsWith('work:' + prefix) && progress.ink[id].lines.length)
    .map((id) => id.slice(5))
  const saved = [...new Set([...Object.keys(progress.work), ...written])].filter(
    (k) => k.startsWith(prefix) && k !== prefix + 'page',
  )
  const row = valid ? progress.work[key] : undefined
  const pageDone = !!progress.work[prefix + 'page']?.done
  function save(answer: string, done: boolean) {
    if (valid) update((p) => ({ ...p, work: { ...p.work, [key]: { answer, done } } }))
  }
  function complete() {
    update((p) => {
      const work = { ...p.work, [prefix + 'page']: { done: !pageDone, answer: '' } }
      const studied = p.studied.filter((k) => k !== position)
      if (pages.every((n) => work[bookKey + ':' + n + ':page']?.done)) studied.push(position)
      return { ...p, work, studied }
    })
  }
  const title = t('My answers', 'إجاباتي') + ' · ' + page
  const fields = (
    <div className="stack answer-fields">
      {saved.length > 0 && (
        <div className="actions">
          {saved.map((k) => (
            <Button variant="secondary" key={k} onPress={() => setNumber(k.slice(prefix.length))}>
              {k.slice(prefix.length)} {progress.work[k]?.done ? '✓' : ''}
            </Button>
          ))}
        </div>
      )}
      <TextField fullWidth value={number} onChange={setNumber} isInvalid={!!number && !valid}>
        <Label>{t('Exercise number', 'رقم التمرين')}</Label>
        <Input dir="ltr" placeholder="2a" maxLength={12} />
        <FieldError>
          {t('Use letters, numbers, dots or hyphens', 'استخدم حروف وأرقام أو نقطة أو شرطة')}
        </FieldError>
      </TextField>
      <NoteField
        label={t('Your answer', 'إجابتك')}
        disabled={!valid}
        value={row?.answer ?? ''}
        dir="auto"
        rows={4}
        maxLength={20000}
        onChange={(e) => save(e.target.value, !!row?.done)}
      />
      {valid && <SavedInk id={'work:' + key} />}
      <Button
        isDisabled={!valid}
        variant="secondary"
        aria-pressed={!!row?.done}
        onPress={() => save(row?.answer ?? '', !row?.done)}
      >
        {row?.done && <Check />}
        {t('Mark exercise complete', 'علّم التمرين كمكتمل')}
      </Button>
      <Button aria-pressed={pageDone} onPress={complete}>
        {pageDone && <Check />}
        {t('Mark page complete', 'علّم الصفحة كمكتملة')}
      </Button>
    </div>
  )
  if (!compact)
    return (
      <section className="stack">
        <h3>{title}</h3>
        {fields}
      </section>
    )
  return (
    <Sheet>
      <Sheet.Trigger>
        <Button className="answer-trigger">
          <PenLine />
          {title}
        </Button>
      </Sheet.Trigger>
      <Sheet.Backdrop>
        <Sheet.Content>
          <Sheet.Dialog>
            <Sheet.Handle />
            <Sheet.CloseTrigger aria-label={t('Close', 'اقفل')} />
            <Sheet.Header>
              <Sheet.Heading>{title}</Sheet.Heading>
            </Sheet.Header>
            <Sheet.Body>{fields}</Sheet.Body>
          </Sheet.Dialog>
        </Sheet.Content>
      </Sheet.Backdrop>
    </Sheet>
  )
}
function MissingPage({ page }: { page: number }) {
  const { t } = useStudy()
  return (
    <section className="panel stack">
      <h2>
        {t('Replacement exercise', 'تمرين بديل')} · {page}
      </h2>
      <p lang="de">
        {page === 56
          ? 'Mira spielt oft Gitarre. Am Freitag geht sie mit Noah schwimmen. Noah hört gern Musik, aber er spielt kein Instrument. Wer spielt Gitarre? Was machen sie am Freitag?'
          : '08 Uhr Kaffee machen · 10 Uhr Deutsch lernen · 14 Uhr die Küche aufräumen · 18 Uhr Freunde treffen. Was hast du gestern gemacht? Schreibe vier Sätze im Perfekt.'}
      </p>
      <details>
        <summary>{t('Sample answer', 'إجابة نموذجية')}</summary>
        {page === 56
          ? 'Mira spielt Gitarre. Am Freitag gehen sie zusammen schwimmen.'
          : 'Um acht Uhr habe ich Kaffee gemacht. Um zehn Uhr habe ich Deutsch gelernt. Um zwei Uhr habe ich die Küche aufgeräumt. Um sechs Uhr habe ich Freunde getroffen.'}
      </details>
    </section>
  )
}
function Desk({ lesson, book, task }: { lesson: string; book: BookEntry; task?: Task }) {
  const { course, progress, t } = useStudy()
  const [params] = useSearchParams()
  const group = useMaterial('lesson-index').groups[lesson]
  const code = book.bank ? 'AB' : 'KB'
  const position = lesson + '~' + book.id
  const pages = book.pages.map((pdf, i) => ({ pdf, print: book.first + i }))
  if (lesson === 'a2-12' && code === 'AB') pages.unshift({ pdf: book.page! - 1, print: 89 })
  // Task bookmarks record PDF pages. Lesson bookmarks and answers use printed pages.
  const requested = task
    ? (pages.find((p) => p.pdf === progress.page[task.key])?.print ?? task.printedPage)
    : Number(params.get('page')) || progress.page[position]
  const [selected, setSelected] = useState(pages.find((p) => p.print === requested) ?? pages[0])
  const [jump, setJump] = useState(0)
  const [current, setCurrent] = useState(selected.print)
  const [solution, show] = useState(false)
  function select(page: typeof selected, showSolution = false) {
    setSelected(page)
    setCurrent(page.print)
    show(showSolution)
    setJump((previous) => previous + 1)
  }
  const ref = group.review?.find((r) => r.label === 'Workbook answers')
  const tracks =
    book.bank?.map((id, i) => ({ id, title: t('Track') + ' ' + (i + 1) })) ??
    (group.listening ?? []).map((r) => ({ id: r.id, title: r.label }))
  const inLesson = pages.some((p) => p.print === current)
  return (
    <div className="practice-desk">
      <div className="stack">
        <div className="actions page-actions">
          <ChoiceField
            label={t('Printed page')}
            value={String(current)}
            options={[
              ...(!current ? [{ label: t('Choose page'), value: '0', disabled: true }] : []),
              ...pages.map((p) => ({
                value: String(p.print),
                label: t('Page') + ' ' + p.print + (p.pdf ? '' : ' · ' + t('Replacement exercise')),
              })),
            ]}
            onChange={(value) => {
              const next = pages.find((p) => p.print === Number(value))
              if (next) select(next)
            }}
          />
          {code === 'AB' && ref && (
            <Button
              variant="secondary"
              onPress={() => {
                select(pages.find((p) => p.print === current) ?? selected, !solution)
              }}
            >
              {t(solution ? 'Hide solution' : 'Show solution')}
            </Button>
          )}
        </div>
        {pages
          .filter((p) => !p.pdf)
          .map((p) => (
            <Button variant="ghost" key={p.print} onPress={() => select(p)}>
              {t('Replacement exercise')} · {p.print}
            </Button>
          ))}
        {solution && ref ? (
          <Media key="solution" asset={course.assets[ref.id]} page={ref.page} exactPage />
        ) : selected.pdf ? (
          <Media
            key={jump}
            asset={course.assets[book.id]}
            page={selected.pdf}
            exactPage
            positionId={task?.key ?? position}
            onPage={(n) => setCurrent(pages.find((p) => p.pdf === n)?.print ?? 0)}
            printedPages={task ? undefined : pages}
          />
        ) : (
          <MissingPage page={selected.print} />
        )}
      </div>
      <aside className="stack workbook-tools">
        {tracks.length > 0 && (
          <div className="stack workbook-audio">
            <Tracks tracks={tracks} start={book.track} />
          </div>
        )}
        {inLesson ? (
          <Answers
            page={current}
            key={current}
            bookKey={lesson + ':' + code}
            pages={pages.map((p) => p.print)}
            position={position}
          />
        ) : (
          <p>{t('Choose a lesson page to save answers', 'اختار صفحة من الدرس عشان تحفظ إجابتك')}</p>
        )}
      </aside>
    </div>
  )
}
export function TaskWorkbook({ lesson, task }: { lesson: string; task: Task }) {
  const group = useMaterial('lesson-index').groups[lesson]
  const book = group.workbook.find((entry) => entry.id === task.ids[0])
  if (!book) throw Error('Book missing from lesson index')
  return <Desk lesson={lesson} book={book} task={task} />
}

export function Workbook({ lesson }: { lesson: string }) {
  const [params] = useSearchParams()
  const group = useMaterial('lesson-index').groups[lesson]
  const { t } = useStudy()
  const book =
    group.workbook.find((b) => (b.bank ? 'AB' : 'KB') === params.get('book')) ?? group.workbook[0]
  return (
    <>
      {group.workbook.length > 1 && (
        <StudyTabs
          className="book-tabs"
          variant="secondary"
          label={t('Books', 'الكتب')}
          selected={book.id}
          items={group.workbook.map((b) => ({
            id: b.id,
            to: '?book=' + (b.bank ? 'AB' : 'KB'),
            title: t(b.label),
          }))}
        />
      )}
      <Desk key={lesson + book.id + params.toString()} lesson={lesson} book={book} />
    </>
  )
}
