import {
  BookMarked,
  Check,
  ChevronRight,
  MessagesSquare,
  Blocks,
  BookOpenCheck,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStudy } from '../ui/context'
import { Portrait, people } from './BerlinArt'
import { scenes, sceneUrl } from './stories'

export function StagePractice({ index }: { index: number }) {
  const { t } = useStudy()
  const s = scenes[index]
  if (!s) return null
  return (
    <div className="practice-strip">
      <Link to={sceneUrl(index)}>
        <Portrait who={s.who} />
        <span>
          <small>
            {t('Berlin conversations', 'محادثات برلين')} · <bdi>{people[s.who].name}</bdi>
          </small>
          <strong>{t(s.goal, s.arabic)}</strong>
        </span>
        <ChevronRight className="forward" size={18} />
      </Link>
      <Link to="/flashcards/mine?mode=browse">
        <BookMarked size={19} />
        {t('My dictionary', 'قاموسي')}
      </Link>
      <Link to="/progress#passport">
        <BookOpenCheck size={19} />
        {t('Passport', 'جواز التقدّم')}
      </Link>
    </div>
  )
}

export function Passport() {
  const {
    t,
    progress: { milestones },
  } = useStudy()
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#passport') document.getElementById('passport')?.focus()
  }, [hash])
  const talks = scenes.filter((_, i) => milestones['talk-' + i]).length
  const builds = scenes.filter((_, i) => milestones['build-' + i]).length
  return (
    <section className="panel stack" id="passport" tabIndex={-1}>
      <div className="between">
        <h2>{t('Progress passport', 'جواز التقدّم')}</h2>
        <span>
          {talks} {t('conversations', 'محادثات')} · {builds} {t('sentences', 'جمل')}
        </span>
      </div>
      <p>
        {t(
          'Earn a stamp by completing both activities in a neighborhood.',
          'كمّل النشاطين في كل حي عشان تاخد الختم.',
        )}
      </p>
      <div className="passport-grid">
        {scenes.map((s, i) => {
          const talk = !!milestones['talk-' + i],
            build = !!milestones['build-' + i]
          return (
            <Link
              key={i}
              to={sceneUrl(i) + (talk && !build ? '?mode=build' : '')}
              data-done={talk && build}
            >
              <small dir="ltr">
                {i < 9 ? 'A1 · ' + (i + 1) : 'A2 · ' + (i - 8)} · {s.place.split(' · ')[0]}
              </small>
              <strong>{t(s.goal, s.arabic)}</strong>
              <span>
                {talk && build ? (
                  <>
                    <Check size={17} />
                    {t('Stamped', 'مختوم')}
                  </>
                ) : (
                  <>
                    <MessagesSquare size={16} />
                    {talk ? '✓' : '–'} {t('Talk', 'حوار')} <Blocks size={16} />
                    {build ? '✓' : '–'} {t('Build', 'تركيب')}
                  </>
                )}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
