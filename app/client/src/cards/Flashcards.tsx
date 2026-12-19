import { Button, SearchField, Skeleton } from '@heroui/react'
import { ArrowLeft, BookOpen, ChevronRight, Layers, List, PenLine, TimerReset } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChoiceField } from '../ui/Fields'
import { a1Lesson } from '../../../shared/core/a1'
import { useStudy } from '../ui/context'
import { useStudyTimer } from '../study/Goal'
import { currentSession } from '../study/plan'
import { Reference, ReviewRound } from './ReviewRound'
import { prompts, type Note } from './schedule'
import './cards.css'

import { collection } from './collection'
import { Pronounce, Spelling } from './Pronounce'
import { German, SaveWord, Example } from './Words'
function url(deck: string) {
  return /^a[12]-/.test(deck) ? '/lesson/' + deck + '/flashcards' : '/flashcards/' + deck
}
function Browse({ notes, deck }: { notes: Note[]; deck: string }) {
  const { t } = useStudy()
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(24)
  const clean = (s: string) =>
    s
      .normalize('NFC')
      .toLowerCase()
      .replace(/[\u064b-\u065f]/g, '')
  const matches = notes.filter((n) =>
    clean([n.de, n.en, n.ar, n.plural].join(' ')).includes(clean(query.trim())),
  )
  return (
    <section className="panel fc-browse">
      <SearchField
        aria-label={t('Search cards', 'دوّر في الكروت')}
        value={query}
        onChange={(v) => {
          setQuery(v)
          setLimit(24)
        }}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input
            placeholder={t(
              'Search German, English or Arabic',
              'دوّر بالألماني أو الإنجليزي أو العربي',
            )}
          />
          <SearchField.ClearButton aria-label={t('Clear search', 'امسح البحث')} />
        </SearchField.Group>
      </SearchField>
      <small>
        {matches.length} {t('words and phrases', 'كلمة وتعبير')}
      </small>
      {matches.slice(0, limit).map((n) => (
        <div className="fc-entry" key={n.id}>
          <div className="between">
            <h3 dir="ltr" lang="de">
              <German text={n.de} />
            </h3>
            <div className="actions">
              <SaveWord note={n} compact />
              <Pronounce note={n} />
            </div>
          </div>
          <div className="between">
            <span dir="ltr">{n.en}</span>
            <span dir="rtl" lang="ar">
              {n.ar}
            </span>
          </div>
          {n.plural && (
            <small dir="ltr" lang="de">
              Pl. die {n.plural}
            </small>
          )}
          {n.example ? (
            <p dir="ltr" lang="de">
              <German text={n.example} />
            </p>
          ) : (
            <Example note={n} />
          )}
          <Spelling note={n} />
          <Reference note={n} deck={deck} />
        </div>
      ))}
      {matches.length > limit && (
        <Button variant="secondary" onPress={() => setLimit(limit + 24)}>
          {t('Show more', 'اعرض أكتر')}
        </Button>
      )}
    </section>
  )
}

function Deck({ notes, deck }: { notes: Note[]; deck: string }) {
  const { t, course, progress } = useStudy()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const lesson = course.lessons[deck]
  const session =
    course.sessions.find((s) => s.lesson.id === deck && s.key === params.get('session')) ??
    course.sessions.find((s) => s.lesson.id === deck)
  const dueOnly = deck === 'due'
  const mode = dueOnly ? 'due' : (params.get('mode') ?? 'read')
  const [now, setNow] = useState(Date.now)
  const [batch, setBatch] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 10000)
    return () => clearInterval(timer)
  }, [])
  const all = useMemo(() => prompts(notes), [notes])
  const focus = a1Lesson(session)?.words
  const selected = useMemo(() => {
    const matches = notes.filter(
      (n) =>
        deck === 'all' ||
        (deck === 'mine' ? progress.words[n.id]?.saved : n.lessons.includes(deck)),
    )
    if (!focus) return matches
    const rank = (word: string) => {
      const i = focus.indexOf(word)
      return i < 0 ? focus.length : i
    }
    return matches.sort((a, b) => rank(a.de) - rank(b.de))
  }, [notes, deck, progress.words, focus])
  const cards = useMemo(
    () =>
      dueOnly
        ? all.filter((c) => progress.cards[c.key])
        : prompts(selected).filter((c) =>
            mode === 'write' ? c.mode === 'write' : c.mode !== 'write',
          ),
    [all, dueOnly, mode, selected, progress.cards],
  )
  const due = Object.values(progress.cards).filter((c) => c.due <= now).length
  const here = cards.filter((c) => progress.cards[c.key]?.due <= now).length
  const fresh = cards.filter((c) => !progress.cards[c.key]).length
  const options = [
    { value: 'due', label: t('All due reviews', 'كل المراجعات المطلوبة') + ' · ' + due },
    { value: 'mine', label: t('My dictionary', 'قاموسي') },
    { value: 'all', label: t('All vocabulary', 'كل الكلمات') },
    ...Object.values(course.lessons).map((l) => ({
      value: l.id,
      label: l.level + (l.number ? ' · ' + l.number : '') + ' · ' + t(l.title),
    })),
    ...['A1', 'A2'].map((level) => ({
      value: 'extra-' + level,
      label: level + ' · ' + t('Extra vocabulary', 'كلمات إضافية'),
    })),
  ]
  const title = lesson ? t(lesson.title) : options.find((o) => o.value === deck)?.label
  const home = session ? '/day/' + session.key : '/'
  const modes = [
    ['read', Layers, t('Review', 'مراجعة')],
    ['write', PenLine, t('Write', 'اكتب')],
    ['browse', List, t('Browse', 'تصفّح')],
  ] as const
  if (!title) return <Link to="/">{t('Study path')}</Link>
  return (
    <div className="fc-shell">
      <div className="fc-head">
        <Link to={home} className="text-link">
          <ArrowLeft size={16} className="forward" />
          {session
            ? session.level + ' · ' + t('Session', 'جلسة') + ' ' + session.number
            : t('Study path')}
        </Link>
        <div className="between">
          <h1>{t('Flashcards')}</h1>
          {!dueOnly && (
            <Link className="fc-due" to="/flashcards/due">
              <TimerReset size={17} />
              {due} {t('due now', 'للمراجعة')}
            </Link>
          )}
        </div>
      </div>
      <div className="fc-layout">
        <aside className="fc-side">
          <div className="panel fc-selector">
            <ChoiceField
              aria-label={t('Choose a deck', 'اختار مجموعة')}
              options={options}
              value={deck}
              onChange={(k) =>
                navigate(url(k) + (['all', 'mine'].includes(k) ? '?mode=browse' : ''))
              }
            />
            <div className="fc-stats">
              {[
                [here, t('Due', 'مطلوب')],
                [cards.length - fresh - here, t('Scheduled', 'مجدول')],
                [fresh, t('New', 'جديد')],
              ].map(([v, label]) => (
                <span key={label}>
                  <strong>{v}</strong>
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="panel fc-links">
            <Link to="/flashcards/mine?mode=browse">
              <BookOpen size={17} />
              {t('My dictionary', 'قاموسي')} ·{' '}
              {Object.values(progress.words).filter((w) => w.saved).length}
              <ChevronRight className="forward" size={16} />
            </Link>
            <Link to="/flashcards/all?mode=browse">
              <List size={17} />
              {t('All vocabulary', 'كل الكلمات')}
              <ChevronRight className="forward" size={16} />
            </Link>
            {lesson?.number && (
              <>
                <Link to={'/lesson/' + deck + '/vocabulary'}>
                  <BookOpen size={17} />
                  {t('Vocabulary', 'الكلمات')}
                  <ChevronRight className="forward" size={16} />
                </Link>
                <Link to={url(deck) + '?pdf=1'}>
                  <Layers size={17} />
                  {t('Publisher’s PDF flashcards')}
                  <ChevronRight className="forward" size={16} />
                </Link>
              </>
            )}
          </div>
        </aside>
        <div className="fc-main">
          {!dueOnly && (
            <div className="fc-modes" role="group" aria-label={t('Study mode', 'طريقة المذاكرة')}>
              {modes.map(([value, Icon, label]) => (
                <Button
                  key={value}
                  variant="ghost"
                  aria-pressed={mode === value}
                  onPress={() => {
                    const next = new URLSearchParams(params)
                    next.set('mode', value)
                    setParams(next, { replace: true })
                  }}
                >
                  <Icon size={17} />
                  {label}
                </Button>
              ))}
            </div>
          )}
          {deck === 'mine' && !selected.length ? (
            <section className="panel stack">
              <h2>{t('Keep words here', 'احفظ الكلمات هنا')}</h2>
              <p>
                {t(
                  'Select the bookmark beside a word to add its practice cards here.',
                  'اضغط على علامة الحفظ جنب الكلمة عشان تضيف كروتها هنا.',
                )}
              </p>
              <Link className="text-link" to="/flashcards/all?mode=browse">
                {t('Browse all vocabulary', 'تصفّح كل الكلمات')}
              </Link>
            </section>
          ) : mode === 'browse' ? (
            <Browse notes={selected} deck={deck} />
          ) : (
            <ReviewRound
              key={mode + batch + session?.key}
              drill={focus && session ? '/drill/' + session.key : undefined}
              now={now}
              cards={cards}
              deck={deck}
              restart={() => {
                setNow(Date.now())
                setBatch((b) => b + 1)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default function Flashcards() {
  useStudyTimer()
  const { course, progress, t } = useStudy()
  const { id = currentSession(course.sessions, progress.level, progress).lesson.id } = useParams()
  const [notes, setNotes] = useState<Note[] | null>()
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    collection().then(
      (result) => {
        if (active) setNotes(result)
      },
      () => {
        if (active) setNotes(null)
      },
    )
    return () => {
      active = false
    }
  }, [retry])
  if (notes === undefined) return <Skeleton className="h-[380px]" />
  if (!notes)
    return (
      <section className="panel stack">
        <h1>{t('Flashcards')}</h1>
        <p>
          {t(
            'The private card collection is unavailable on this server.',
            'مجموعة الكروت الخاصة مش متاحة على السيرفر ده.',
          )}
        </p>
        <div className="actions">
          <Button
            onPress={() => {
              setNotes(undefined)
              setRetry((n) => n + 1)
            }}
          >
            {t('Retry', 'جرّب تاني')}
          </Button>
          <Link className="text-link" to="/">
            {t('Study path')}
          </Link>
        </div>
      </section>
    )
  return <Deck key={id} deck={id} notes={notes} />
}
