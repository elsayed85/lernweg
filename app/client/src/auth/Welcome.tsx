import { Button } from '@heroui/react'
import { ArrowRight, Brain, Check, Cloud, LogIn, PenLine, Play } from 'lucide-react'
import { signIn } from './session'
import logo from '../../icon.svg'
import berlin from '../assets/berlin.webp'

export function Welcome({ problem = false }: { problem?: boolean }) {
  return (
    <main className="welcome">
      <nav className="welcome-nav" aria-label="Lernweg">
        <a className="welcome-brand" href="/">
          <img src={logo} alt="" />
          <span>Lernweg</span>
        </a>
        <Button variant="ghost" onPress={() => void signIn()}>
          <LogIn /> Sign in
        </Button>
      </nav>

      <section className="welcome-hero">
        <div className="welcome-message">
          <p className="welcome-kicker">
            <span>Built for real progress</span> A1 + A2 German
          </p>
          <h1>German that finally feels connected.</h1>
          <p className="welcome-copy">
            Follow a clear path from your first words to confident conversations. Lessons,
            listening, handwriting and smart review work together in one beautiful workspace.
          </p>
          {problem && (
            <p className="welcome-alert" role="alert">
              Sign-in could not be completed. Please try again.
            </p>
          )}
          <div className="welcome-actions">
            <Button size="lg" onPress={() => void signIn()}>
              Start learning <ArrowRight />
            </Button>
            <span>
              <Check /> Free to start · progress saved
            </span>
          </div>
        </div>

        <div className="welcome-visual" aria-label="Explore German through everyday life in Berlin">
          <div className="welcome-art">
            <p>
              <span>Explore Berlin</span> Learn through everyday moments
            </p>
            <img src={berlin} alt="An illustrated Berlin skyline with a yellow tram" />
          </div>
          <div className="welcome-float welcome-float--plan">
            <Play />{' '}
            <span>
              <small>Your learning path</small>Lesson → Practice → Review
            </span>
          </div>
          <div className="welcome-float welcome-float--sync">
            <Cloud />{' '}
            <span>
              <small>Always with you</small>Progress saved securely
            </span>
          </div>
        </div>
      </section>

      <section className="welcome-benefits" aria-label="Why Lernweg works">
        <article>
          <span>
            <Play />
          </span>
          <div>
            <h2>One clear next step</h2>
            <p>Open Lernweg and know exactly what to study today.</p>
          </div>
        </article>
        <article>
          <span>
            <Brain />
          </span>
          <div>
            <h2>Remember what you learn</h2>
            <p>Built-in smart flashcards return at the right moment.</p>
          </div>
        </article>
        <article>
          <span>
            <PenLine />
          </span>
          <div>
            <h2>Learn by doing</h2>
            <p>Listen, speak, write and practise naturally—even with a pencil.</p>
          </div>
        </article>
      </section>

      <footer className="welcome-footer">
        <span>© SayedStack</span>
        <span>Secure sign-in with Google or GitHub</span>
      </footer>
    </main>
  )
}
