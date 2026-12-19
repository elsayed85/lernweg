import { Alert, Button, I18nProvider, Skeleton } from '@heroui/react'
import { lazy, Suspense, useState, useLayoutEffect, useEffect } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'

import { Services, useStudy, type AppServices } from './ui/context'
import { RouteBoundary } from './ui/RouteBoundary'
import { Shell } from './ui/Shell'
import { StudyPath } from './path/StudyPath'
import { recordActivity } from './storage/progress'

const Notebook = lazy(() =>
  import('./workspace/Pages').then(({ Notebook }) => ({ default: Notebook })),
)
const Settings = lazy(() =>
  import('./workspace/Pages').then(({ Settings }) => ({ default: Settings })),
)
const Berlin = lazy(() => import('./explore/Berlin'))
const Flashcards = lazy(() => import('./cards/Flashcards'))
const Library = lazy(() => import('./workspace/Library'))
const PracticePage = lazy(() => import('./practice/PracticePage'))
const ProgressPage = lazy(() =>
  import('./workspace/ProgressPage').then((m) => ({ default: m.ProgressPage })),
)
const SessionPage = lazy(() =>
  import('./study/SessionPage').then((m) => ({ default: m.SessionPage })),
)
const ResourcePage = lazy(() =>
  import('./study/SessionPage').then((m) => ({ default: m.ResourcePage })),
)

function StorageWarning({ conflict }: { conflict: boolean }) {
  const { t } = useStudy()
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        {conflict
          ? t(
              'Progress changed in another tab. Reload before making changes.',
              'التقدّم اتغيّر في صفحة تانية. حدّث الصفحة قبل ما تكمّل.',
            )
          : t(
              'Cannot save progress. Check browser storage.',
              'مش قادرين نحفظ التقدّم. راجع مساحة المتصفح.',
            )}
      </Alert.Content>
      <Button variant="secondary" onPress={() => location.reload()}>
        {t('Reload', 'حدّث الصفحة')}
      </Button>
    </Alert>
  )
}

export function App({
  course,
  store,
  user,
  sync,
}: Pick<AppServices, 'course' | 'store' | 'user' | 'sync'>) {
  const [rtl, setRtl] = useState(() => localStorage.lernwegLanguage === 'ar-EG')
  const [goal, changeGoal] = useState(() => Number(localStorage.lernwegGoal) || 35)
  const [problem, setProblem] = useState('')
  const { pathname, hash, search } = useLocation()
  // Keep tab focus and selection animations when switching within a study view.
  const view = pathname === '/' ? '/path' : pathname.replace(/^\/(path|lesson|day)\/.*$/, '/$1')
  useLayoutEffect(() => {
    document.documentElement.lang = rtl ? 'ar-EG' : 'en'
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  }, [rtl])
  useEffect(() => {
    if (!hash && !/^\/path\/A[12]\/\d+$/.test(pathname)) window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    const refresh = (e: StorageEvent) => {
      if (e.key === 'lernweg') setProblem('conflict')
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  const services: AppServices = {
    course,
    store,
    user,
    sync,
    rtl,
    goal,
    setGoal(minutes) {
      localStorage.lernwegGoal = String(minutes)
      changeGoal(minutes)
    },
    switchLanguage() {
      localStorage.lernwegLanguage = rtl ? 'en' : 'ar-EG'
      setRtl(!rtl)
    },
    update(change) {
      try {
        store.update((current) => recordActivity(current, change(current)))
      } catch (error) {
        setProblem(error instanceof Error ? error.message : 'storage')
      }
    },
  }
  return (
    <Services.Provider value={services}>
      <I18nProvider locale={rtl ? 'ar-EG' : 'en'}>
        <Shell>
          {problem && <StorageWarning conflict={problem === 'conflict'} />}
          <RouteBoundary key={view}>
            <Suspense fallback={<Skeleton className="h-[220px]" />}>
              <Routes>
                <Route path="/berlin/:level?/:stage?" element={<Berlin />} />
                <Route path="/" element={<StudyPath />} />
                <Route path="/path/:level?/:stage?" element={<StudyPath />} />
                <Route path="/day/:id/:task?" element={<SessionPage />} />
                <Route path="/file/:id" element={<ResourcePage />} />
                <Route path="/flashcards/:id?" element={<Flashcards />} />
                <Route
                  path="/lesson/:id/flashcards"
                  element={/([?&])(pdf|item)=/.test(search) ? <PracticePage /> : <Flashcards />}
                />
                <Route path="/library" element={<Library />} />
                <Route path="/saved" element={<Library key="saved" savedOnly />} />
                {[
                  'activities/:id',
                  'lesson/:id/:section?',
                  'drill/:id',
                  'review/:id/:section',
                  'plan/:id',
                  'finish/:id',
                  'skills/:id?',
                  'resources/:id',
                  'book/:id',
                  'film/:id',
                  'reference/:id',
                ].map((path) => (
                  <Route key={path} path={'/' + path} element={<PracticePage />} />
                ))}
                <Route path="/notebook" element={<Notebook />} />
                <Route path="/progress" element={<ProgressPage />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </RouteBoundary>
        </Shell>
      </I18nProvider>
    </Services.Provider>
  )
}
