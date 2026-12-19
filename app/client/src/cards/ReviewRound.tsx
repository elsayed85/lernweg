import { Button, Chip } from '@heroui/react'
import { CheckCircle2, CornerDownLeft, Undo2, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudy } from '../ui/context'
import type { Paper } from '../ui/ink'
import { InkPad } from '../ui/InkPad'

import { StudyProgress } from '../ui/StudyProgress'
import type { CardReview } from '../../../shared/contracts/progress'
import { grades, rate, round, type Prompt, type Note } from './schedule'

import { Pronounce, Spelling } from './Pronounce'
import { Portrait } from '../explore/BerlinArt'
import { German, SaveWord } from './Words'
function Translation({ note }: { note: Note }) {
  return (
    <div className="fc-translation">
      <strong dir="ltr" lang="en">
        {note.en}
      </strong>
      {note.ar && (
        <span dir="rtl" lang="ar">
          {note.ar}
        </span>
      )}
    </div>
  )
}

export function Reference({ note, deck }: { note: Note; deck: string }) {
  const { t, course } = useStudy()
  const page = note.pages[deck]
  const audio = note.audio
  return (
    <details className="fc-ref">
      <summary>
        {t('Sources & lesson links', 'المصادر والدروس')} · {t('Draft', 'مسودة')}
      </summary>
      {note.arabicSource === 'course' && (
        <p>
          {t(
            'Arabic from the course sheet. Check the original context.',
            'العربي من ورقة الدرس. راجع المعنى في سياقه.',
          )}
        </p>
      )}
      {page && course.assets[page[0]] && (
        <Link to={'/file/' + page[0] + '?page=' + page[1]}>
          {t('Vocabulary sheet', 'ورقة الكلمات')} · {page[1]}
        </Link>
      )}
      {note.lessons.map(
        (id) =>
          course.lessons[id] && (
            <Link key={id} to={'/lesson/' + id + '/flashcards'}>
              {t(course.lessons[id].title)}
            </Link>
          ),
      )}
      {note.goethe.length > 0 && <p dir="ltr">Goethe · {note.goethe.join(' / ')}</p>}
      {note.source === 'freedict' ? (
        <p>FreeDict · Ding DE–EN 1.9-fd1</p>
      ) : ['editorial', 'pilot'].includes(note.source) ? (
        <p>Lernweg</p>
      ) : null}
      {['en', 'de'].map((lang) => (
        <a
          key={lang}
          target="_blank"
          rel="noreferrer"
          href={'https://' + lang + '.wiktionary.org/wiki/' + encodeURIComponent(note.word)}
        >
          Wiktionary ({lang}) · Kaikki · CC BY-SA 4.0 ↗
        </a>
      ))}
      {audio && (
        <a target="_blank" rel="noreferrer" href={audio.page}>
          {audio.artist} · {audio.license} ↗
        </a>
      )}
    </details>
  )
}

function Question({ card, shown, paper }: { card: Prompt; shown: boolean; paper: Paper }) {
  const { t } = useStudy()
  const { mode, note } = card
  const write = mode === 'write',
    gap = mode === 'gap'
  return (
    <>
      <div className={'fc-face ' + (write ? 'is-writing' : '')} aria-live="polite">
        <small>
          {write
            ? t('Write it in German', 'اكتب بالألماني')
            : gap
              ? t('Fill the gap', 'كمّل الجملة')
              : t('What does this mean?', 'يعني إيه؟')}
        </small>
        {write ? (
          <Translation note={note} />
        ) : (
          <h2 dir="ltr" lang="de">
            {gap ? note.gap : shown ? <German text={note.de} /> : note.de}
          </h2>
        )}
        {!write && note.cue && (
          <p dir="ltr" lang="de">
            {note.cue}
          </p>
        )}
        {gap && !shown && <p dir="ltr">{note.en}</p>}
        {!write && !gap && !shown && <Pronounce note={note} />}
      </div>
      {write && <InkPad paper={paper} />}
      {shown && (
        <div className="fc-back" aria-live="polite">
          {write || gap ? (
            <h2 dir="ltr" lang="de">
              <German text={(gap ? note.answer : note.de) ?? ''} />
            </h2>
          ) : (
            <Translation note={note} />
          )}
          <div className="fc-phonetics" dir="ltr">
            <Pronounce note={note} />
            {note.ipa}
            {note.plural && <span lang="de">Pl. die {note.plural}</span>}
          </div>
          <Spelling note={note} />
          {note.example && (
            <p dir="ltr" lang="de">
              <German text={note.example} />
            </p>
          )}
        </div>
      )}
    </>
  )
}

export function ReviewRound({
  cards,
  deck,
  now,
  restart,
  drill,
}: {
  cards: Prompt[]
  deck: string
  now: number
  drill?: string
  restart: () => void
}) {
  const { t, progress, store, update, rtl, course } = useStudy()
  const [queue] = useState(() => round(cards, progress.cards, now, deck === 'due'))
  const [answers, setAnswers] = useState<{ previous?: CardReview; grade: number }[]>([])
  const [reveal, setReveal] = useState(0)
  const [papers] = useState(() => queue.map((): Paper => ({ strokes: [], redo: [] })))
  const index = answers.length
  const card = queue[index]
  const actions = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!card || !actions.current) return
    const button = actions.current
    // Reveal may add an answer below a tall writing surface. Leave room for bottom navigation.
    const frame = requestAnimationFrame(() => {
      const bottom = button.getBoundingClientRect().bottom
      const nav = document.querySelector('.topbar nav')
      const edge =
        nav && getComputedStyle(nav).position === 'fixed'
          ? nav.getBoundingClientRect().top
          : window.innerHeight
      if (bottom > edge - 14) window.scrollBy({ top: bottom - edge + 14, behavior: 'instant' })
      else if (!reveal) {
        const top = button.closest('.fc-round')?.getBoundingClientRect().top ?? 0
        if (top < 0) window.scrollBy({ top: top - 8, behavior: 'instant' })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [card, reveal])
  const prior = card && progress.cards[card.key]
  const last = answers.at(-1)
  const upcoming = cards.filter((c) => progress.cards[c.key]?.due <= now).length
  function apply(key: string, value?: CardReview) {
    const before = store.get()
    update((p) => {
      const cards = { ...p.cards }
      if (value) cards[key] = value
      else delete cards[key]
      return { ...p, cards }
    })
    return store.get() !== before
  }
  function answer(grade: (typeof grades)[number]) {
    if (!card || !reveal || store.get().cards[card.key] !== prior) return
    if (apply(card.key, rate(prior, grade, Date.now()))) {
      setAnswers([...answers, { previous: prior, grade }])
      setReveal(0)
    }
  }
  function undo() {
    if (last && apply(queue[index - 1].key, last.previous)) {
      setAnswers(answers.slice(0, -1))
      setReveal(Date.now())
    }
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector('[role="listbox"], [aria-modal=true]') ||
        (e.target as Element)?.closest('input, textarea, [contenteditable=true], [role=combobox]')
      )
        return
      if (
        e.code === 'Space' &&
        card &&
        !reveal &&
        !(e.target as Element)?.closest('button,a,summary')
      ) {
        e.preventDefault()
        setReveal(Date.now())
      } else if (reveal && /^[1-4]$/.test(e.key)) {
        e.preventDefault()
        answer(grades[Number(e.key) - 1])
      } else if (e.key === 'z' && last) {
        e.preventDefault()
        undo()
      }
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  const back = (
    <Button variant="ghost" size="sm" onPress={undo} isDisabled={!last}>
      <Undo2 size={16} />
      {t('Undo rating', 'تراجع عن التقييم')}
    </Button>
  )
  if (!card) {
    const fresh = deck !== 'due' && cards.some((c) => !progress.cards[c.key])
    const next = cards
      .map((c) => progress.cards[c.key]?.due)
      .filter((d) => d > now)
      .sort((a, b) => a - b)[0]
    return (
      <section className="panel fc-end">
        {index ? (
          <span className="round-award">
            <Portrait who={index % 4} />
            <CheckCircle2 size={23} />
          </span>
        ) : (
          <CheckCircle2 size={42} />
        )}
        <h2>{index ? t('Round complete', 'خلصت الجولة') : t('All caught up', 'خلصت المراجعة')}</h2>
        {!!index && (
          <p>
            {index} {t('reviewed', 'كارت اتراجع')} · {answers.filter((a) => a.grade === 1).length}{' '}
            {t('marked Again', 'هتراجعهم تاني')}
          </p>
        )}
        {next && !upcoming ? (
          <small>
            {t('Next review', 'المراجعة الجاية')} ·{' '}
            {new Date(next).toLocaleString(rtl ? 'ar-EG' : 'en', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </small>
        ) : null}
        {drill && (
          <Link className="text-link" to={drill}>
            {t('Use these words in practice', 'استخدم الكلمات في التدريب')}
          </Link>
        )}
        {fresh || upcoming ? (
          <Button onPress={restart}>
            <RotateCcw size={17} />
            {upcoming
              ? t('Review due cards', 'راجع كروت دلوقتي')
              : t('Next round', 'الجولة الجاية')}
          </Button>
        ) : (
          <Link className="text-link" to="/">
            {t('Study path')}
          </Link>
        )}
        {last && back}
      </section>
    )
  }
  const source = course.lessons[card.note.lessons[0]]
  const labels = [t('Again', 'تاني'), t('Hard', 'صعب'), t('Good', 'كويس'), t('Easy', 'سهل')]
  return (
    <section className="fc-round">
      <div className="fc-status">
        <bdi>
          {index + 1} / {queue.length}
        </bdi>
        <StudyProgress
          value={((index + 1) * 100) / queue.length}
          aria-label={t('Round progress', 'تقدّم الجولة')}
        />
        {back}
      </div>
      <div className="panel fc-paper" key={card.key}>
        <div className="between">
          <Chip color="accent" variant="soft" size="sm">
            {prior ? t('Review', 'مراجعة') : t('New', 'جديد')}
          </Chip>
          <small>
            {deck === 'due' && source
              ? t(source.title)
              : card.mode === 'write'
                ? t('Self-check · temporary ink', 'راجع بنفسك · الكتابة مؤقتة')
                : t('German', 'ألماني')}
          </small>
        </div>
        <Question card={card} shown={!!reveal} paper={papers[index]} />
      </div>
      <div ref={actions} className="fc-actions">
        {!reveal ? (
          <Button className="fc-show" onPress={() => setReveal(Date.now())}>
            {t('Show answer', 'اظهر الإجابة')}
            <CornerDownLeft size={17} />
          </Button>
        ) : (
          <div className="fc-ratings" dir="ltr">
            {grades.map((grade, i) => {
              const mins = Math.round((rate(prior, grade, reveal).due - reveal) / 60000)
              return (
                <Button
                  key={grade}
                  variant="secondary"
                  onPress={() => answer(grade)}
                  aria-keyshortcuts={String(grade)}
                >
                  <strong>{labels[i]}</strong>
                  <span dir="auto">
                    {mins < 1440
                      ? mins + ' ' + t('min', 'دقيقة')
                      : Math.round(mins / 1440) + ' ' + t('d', 'يوم')}
                  </span>
                </Button>
              )
            })}
          </div>
        )}
      </div>
      <small className="fc-keys">
        {reveal
          ? t('Choose how well you remembered · 1–4', 'قيّم افتكرت الإجابة قد إيه · ١–٤')
          : t('Space to reveal · Z to undo', 'مسافة للإجابة · Z للتراجع')}
      </small>
      {!!reveal && <SaveWord note={card.note} />}
      {!!reveal && <Reference note={card.note} deck={deck} />}
    </section>
  )
}
