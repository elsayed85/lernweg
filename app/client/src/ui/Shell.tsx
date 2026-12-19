import { Commands } from '../explore/Commands'
import { PlannerProvider } from '../explore/Planner'
import '../explore/tools.css'
import { Button, Dropdown, Tooltip } from '@heroui/react'
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Route,
  LibraryBig,
  Bookmark,
  NotebookPen,
  ChartPie,
  Settings,
  Search,
  Maximize,
  Minimize,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  UserRound,
} from 'lucide-react'
import logo from '../../icon.svg'
import { useStudy } from './context'
import './navigation.css'
import { signOut } from '../auth/session'
import { IconAction } from './IconAction'

export function Language() {
  const { rtl, switchLanguage } = useStudy()
  return (
    <Button
      variant="ghost"
      className="language"
      lang={rtl ? 'en' : 'ar-EG'}
      onPress={switchLanguage}
    >
      {rtl ? 'English' : 'بالمصري'}
    </Button>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { t, user } = useStudy()
  const { pathname, search } = useLocation()
  const [commands, setCommands] = useState(false)
  const [focused, setFocused] = useState(false)
  const [night, setNight] = useState(() => localStorage.getItem('lernweg.night') === 'true')
  const focus = {
    title: focused ? t('Exit focus', 'اقفل التركيز') : t('Focus mode', 'وضع التركيز'),
    run: () => setFocused((v) => !v),
  }
  const theme = {
    title: night ? t('Day mode', 'الوضع النهاري') : t('Evening mode', 'الوضع الليلي'),
    run: () => setNight((v) => !v),
  }
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', night)
    localStorage.setItem('lernweg.night', String(night))
    document
      .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
      ?.setAttribute('content', night ? '#0d0f12' : '#fafaf7')
  }, [night])
  useEffect(() => {
    if (/^\/(day|lesson|flashcards|drill|file|book|activities|review|berlin)\//.test(pathname))
      localStorage.setItem('lernweg.resume', pathname + search)
  }, [pathname, search])
  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!document.querySelector('[aria-modal="true"]')) setCommands(true)
      }
      if (e.key === 'Escape' && !document.querySelector('[aria-modal="true"],[role=listbox]'))
        setFocused(false)
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [])
  const section = pathname.split('/')[1]
  const items = [
    ['path', Route, t('Study path')],
    ['library', LibraryBig, t('Library')],
    ['saved', Bookmark, t('Saved')],
    ['notebook', NotebookPen, t('Notebook', 'كشكولي')],
    ['progress', ChartPie, t('Progress')],
  ] as const
  const active = ['file', 'reference'].includes(section)
    ? 'library'
    : ['library', 'saved', 'notebook', 'progress', 'settings'].includes(section)
      ? section
      : 'path'
  const heading = items.find(([id]) => id === active)?.[2] ?? t('Settings', 'الإعدادات')
  return (
    <PlannerProvider>
      <div className={focused ? 'focus-mode' : 'normal-mode'}>
        {focused && (
          <Button className="leave-focus" size="sm" variant="secondary" onPress={focus.run}>
            <Minimize size={15} />
            {focus.title}
          </Button>
        )}
        <header className="topbar">
          <div className="wrap">
            <Link className="brand" to="/">
              <img width="38" height="38" src={logo} alt="" />
              Lernweg
            </Link>
            <nav aria-label={t('Main navigation', 'التنقل الرئيسي')}>
              {items.map(([id, Icon, title]) => (
                <Link
                  key={id}
                  to={id === 'path' ? '/' : '/' + id}
                  aria-current={active === id ? 'page' : undefined}
                >
                  <Icon size={19} />
                  {title}
                </Link>
              ))}
            </nav>
            <div className="tools">
              <div className="tool-cluster">
                <IconAction
                  className="icon-button"
                  label={t('Quick actions', 'اختصارات') + ' (⌘ / Ctrl + K)'}
                  onPress={() => setCommands(true)}
                >
                  <Search size={19} />
                </IconAction>
                <IconAction className="icon-button" label={focus.title} onPress={focus.run}>
                  <Maximize size={18} />
                </IconAction>
                <IconAction className="icon-button" label={theme.title} onPress={theme.run}>
                  {night ? <Sun size={19} /> : <Moon size={19} />}
                </IconAction>
              </div>
              <Tooltip delay={450}>
                <Link
                  className="icon-button"
                  to="/settings"
                  aria-label={t('Settings', 'الإعدادات')}
                >
                  <Settings size={19} />
                </Link>
                <Tooltip.Content>{t('Settings', 'الإعدادات')}</Tooltip.Content>
              </Tooltip>
              <Language />
              <Dropdown>
                <Dropdown.Trigger
                  className="account-trigger"
                  aria-label={t('Account menu', 'قائمة الحساب')}
                >
                  {user.picture ? (
                    <img
                      className="account-avatar"
                      src={user.picture}
                      alt=""
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="account-avatar account-avatar--fallback">
                      <UserRound size={18} />
                    </span>
                  )}
                  <ChevronDown className="account-chevron" size={14} />
                </Dropdown.Trigger>
                <Dropdown.Popover placement="bottom end" className="account-popover">
                  <Dropdown.Menu aria-label={t('Account menu', 'قائمة الحساب')}>
                    <Dropdown.Item id="identity" isDisabled textValue={user.name || user.login}>
                      <span className="account-identity">
                        <strong>{user.name || user.login}</strong>
                        <small>{user.login}</small>
                      </span>
                    </Dropdown.Item>
                    <Dropdown.Item
                      id="signout"
                      textValue={t('Sign out', 'تسجيل الخروج')}
                      onAction={() => void signOut()}
                    >
                      <LogOut size={17} />
                      {t('Sign out', 'تسجيل الخروج')}
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </div>
          </div>
        </header>
        <main className="wrap">
          {active !== 'path' && <h1 className="page-title">{heading}</h1>}
          {children}
        </main>
        {commands && <Commands close={() => setCommands(false)} theme={theme} focus={focus} />}
      </div>
    </PlannerProvider>
  )
}
