import { Modal, SearchField } from '@heroui/react'
import { ArrowUpRight, Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { currentSession, sessionStatus } from '../study/plan'
import { useStudy } from '../ui/context'
import { usePlanner } from './Planner'

type Action = { title: string; run: () => void; hint?: string }
export function Commands({
  close,
  focus,
  theme,
}: {
  close: () => void
  focus: Action
  theme: Action
}) {
  const { course, t, progress } = useStudy()
  const plan = usePlanner()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [index, highlight] = useState(0)
  const term = query.trim().toLowerCase()
  const day = currentSession(course.sessions, progress.level, progress)
  const next = sessionStatus(day, progress).next
  function go(title: string, path: string, hint?: string): Action {
    return { title, run: () => navigate(path), hint }
  }
  const resume = localStorage.getItem('lernweg.resume')
  const library = go(
    t('Search library') + (term ? ' · ' + query : ''),
    '/library?search&q=' + encodeURIComponent(query),
  )
  const known =
    resume &&
    /^\/(day|lesson|flashcards|drill|file|book|activities|review|berlin)\/[a-zA-Z0-9_~/-]+(?:\?[^#]*)?$/.test(
      resume,
    )
  const suggestions = [
    ...(known ? [go(t('Resume exercise', 'كمّل التمرين'), resume)] : []),
    go(t('Continue', 'كمّل') + ' · ' + t(next.title), '/day/' + day.key + '/' + next.key, day.key),
    go(t('Due reviews', 'المراجعات المطلوبة'), '/flashcards/due'),
    go(t('My dictionary', 'قاموسي'), '/flashcards/mine?mode=browse'),
    { title: t('Plan my time', 'نظّم وقتي'), run: () => plan() },
    go(t('Berlin conversations', 'محادثات برلين'), '/berlin'),
    ...Object.values(course.assets)
      .filter((a) => (term ? a.name.toLowerCase().includes(term) : progress.recent[a.id]))
      .sort((a, b) => (progress.recent[b.id] ?? 0) - (progress.recent[a.id] ?? 0))
      .slice(0, term ? 5 : 2)
      .map((a) => go(a.name, '/file/' + a.id, t('Library'))),
    go(t('Flashcards'), '/flashcards'),
    go(t('Progress passport', 'جواز التقدّم'), '/progress#passport'),
    go(t('Notebook', 'كشكولي'), '/notebook'),
    focus,
    theme,
    go(t('Study path'), '/'),
    go(t('Progress'), '/progress'),
    go(t('Listening studio', 'استوديو الاستماع'), '/day/' + day.key + '/listen'),
    go(t('Saved'), '/saved'),
    go(t('Settings', 'الإعدادات'), '/settings'),
    ...course.sessions.map((s) =>
      go(s.key + ' · ' + t(s.lesson.title), '/day/' + s.key, t('Session', 'جلسة')),
    ),
  ]
  const matches = term
    ? suggestions.filter((a) => a.title.toLowerCase().includes(term)).slice(0, 12)
    : suggestions.slice(0, 12)
  const actions = [...matches, library]
  function pick(action: Action) {
    close()
    action.run()
  }
  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <Modal.Container size="lg">
        <Modal.Dialog className="command-dialog">
          <div
            onKeyDownCapture={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                const selected =
                  (index + (e.key === 'ArrowDown' ? 1 : -1) + actions.length) % actions.length
                highlight(selected)
                document.getElementById('cmd-' + selected)?.scrollIntoView({ block: 'nearest' })
              } else if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
                e.preventDefault()
                pick(actions[index])
              }
            }}
          >
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>{t('Quick actions', 'اختصارات')}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <SearchField
                autoFocus
                aria-label={t('Search actions and materials', 'دوّر في الاختصارات والملفات')}
                value={query}
                onChange={(v) => {
                  highlight(0)
                  setQuery(v)
                }}
              >
                <SearchField.Group>
                  <Search size={17} />
                  <SearchField.Input
                    aria-activedescendant={'cmd-' + index}
                    placeholder={t(
                      'Find a lesson, file or action…',
                      'دوّر على درس أو ملف أو اختصار…',
                    )}
                  />
                  <SearchField.ClearButton aria-label={t('Clear', 'امسح')} />
                </SearchField.Group>
              </SearchField>
              <div className="command-list">
                {actions.map((action, i) => (
                  <button
                    key={i}
                    id={'cmd-' + i}
                    data-active={i === index}
                    onFocus={() => highlight(i)}
                    onClick={() => pick(action)}
                  >
                    <span dir="auto">{action.title}</span>
                    {'hint' in action && action.hint && <small>{action.hint}</small>}
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </div>
            </Modal.Body>
          </div>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  )
}
