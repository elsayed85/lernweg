import { Link } from 'react-router-dom'
import { Disclosure } from '@heroui/react'
import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Archive,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  Compass,
  LibraryBig,
} from 'lucide-react'
import type { Level } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'

import { guides as catalog } from '../../../shared/core/guides.js'
export function Guides({ level }: { level: Level }) {
  const { t } = useStudy()
  const [more, setMore] = useState(false)
  const guides = [
    [catalog.learn, Compass, 'video'],
    [catalog[level === 'A1' ? 'oldA1' : 'oldA2'], Archive, 'notes'],
    [catalog[level], CalendarCheck, 'pdf'],
    [catalog.improve, BookOpen, 'pdf'],
    [catalog.cards, LibraryBig, 'audio'],
  ] as const
  return (
    <Disclosure className="guides">
      <div className="between">
        <Disclosure.Trigger className="text-link">
          <Compass size={19} />
          {t('Start here · Study guides')} <ChevronDown size={16} />
        </Disclosure.Trigger>
        <a className="text-link" href={'#/resources/' + level}>
          <LibraryBig size={18} />
          {t('Skills & exams')}
        </a>
      </div>
      <Disclosure.Content>
        <Disclosure.Body>
          <div className="between guide-title">
            <h3>{t('Before your first lesson')}</h3>
            <a className="text-link" href={'#/plan/' + level}>
              {t('Full ' + level + ' plan & resources', 'خطة ' + level + ' والمصادر')}{' '}
              <ArrowRight className="forward" size={16} />
            </a>
          </div>
          <div className="guide-grid">
            {guides.slice(0, more ? 5 : 3).map(([[id, label, detail], Icon, kind]) => (
              <Link to={'/file/' + id} key={id}>
                <span className={'tile ' + kind}>
                  <Icon size={20} />
                </span>
                <span>
                  {t(label)}
                  <small dir="auto">{t(detail)}</small>
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
          {more && (
            <div className="actions">
              {['Books', 'Vocabulary books', 'Audio', 'Grammar', 'All course references'].map(
                (label, i) => (
                  <a
                    key={label}
                    className="text-link"
                    href={
                      '#/library?level=' +
                      level +
                      '&' +
                      [
                        'scope=books',
                        'kind=pdf&q=Wortschatz',
                        'kind=audio',
                        'kind=pdf&q=Grammatik',
                        'scope=shared',
                      ][i]
                    }
                  >
                    {t(label)}
                  </a>
                ),
              )}
            </div>
          )}
          <button className="text-link more" aria-expanded={more} onClick={() => setMore(!more)}>
            {t('More guides & course files')} <ChevronDown size={16} />
          </button>
        </Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  )
}
