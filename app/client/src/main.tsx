import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './ui/theme.css'
import './ui/base.css'
import { loadCourse } from './course/load'
import { installTranslations } from '../../shared/core/dictionary.js'
import { openProgress } from './storage/progress'
import { App } from './App'
import { authenticate, keepSessionAlive } from './auth/session'
import { Welcome } from './auth/Welcome'
import { createSyncStatus, startSync } from './storage/sync'

// Preserve previously bookmarked study URLs after retiring the second HTML entry.
if (/^#[a-z]/.test(location.hash)) history.replaceState(null, '', '#/' + location.hash.slice(1))
const root = createRoot(document.getElementById('root')!)
async function start() {
  let message = 'The course is unavailable. Check the private course connection.'
  try {
    let user
    try {
      user = await authenticate()
    } catch (error) {
      console.error(error)
      root.render(<Welcome problem />)
      return
    }
    if (!user) {
      root.render(<Welcome />)
      return
    }
    keepSessionAlive()
    const course = await loadCourse()
    installTranslations(course.translations)
    message = 'Unable to open browser progress. Your saved data has been left in place.'
    const key = user.sub === 'development' ? 'lernweg' : 'lernweg.' + user.sub
    if (!localStorage.getItem(key) && localStorage.getItem('lernweg')) {
      localStorage.setItem(key, localStorage.getItem('lernweg')!)
      localStorage.removeItem('lernweg')
    }
    const store = openProgress(course, localStorage, key)
    const sync = createSyncStatus()
    void startSync(store, sync).catch((error) => {
      sync.set('offline')
      console.error(error)
    })
    root.render(
      <StrictMode>
        <HashRouter>
          <App course={course} store={store} user={user} sync={sync} />
        </HashRouter>
      </StrictMode>,
    )
  } catch (error) {
    console.error(error)
    root.render(
      <div className="splash">
        <strong>Lernweg</strong>
        {message}
        <button onClick={() => location.reload()}>Retry</button>
      </div>,
    )
  }
}
void start()
