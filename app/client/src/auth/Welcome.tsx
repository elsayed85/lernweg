import { Button } from '@heroui/react'
import { ArrowRight, Cloud, LogIn, Languages, PenLine } from 'lucide-react'
import { signIn } from './session'

export function Welcome({ problem = false }: { problem?: boolean }) {
  return (
    <main className="welcome">
      <section className="welcome-card">
        <div className="welcome-mark" aria-hidden="true">
          L
        </div>
        <div className="stack">
          <p className="eyebrow">Your German learning workspace</p>
          <h1>Learn German as one connected journey.</h1>
          <p className="welcome-copy">
            Lessons, listening, handwriting, flashcards and visible progress—kept together on every
            device.
          </p>
        </div>
        <div className="welcome-features" aria-label="Highlights">
          <span>
            <Languages /> A1–A2 course
          </span>
          <span>
            <PenLine /> Pencil-ready practice
          </span>
          <span>
            <Cloud /> Secure cloud progress
          </span>
        </div>
        {problem && <p role="alert">Sign-in could not be completed. Please try again.</p>}
        <Button size="lg" onPress={() => void signIn()}>
          <LogIn /> Sign in or create account <ArrowRight />
        </Button>
        <small>
          Choose GitHub or Google through SayedStack Auth. Lernweg never receives your provider
          password.
        </small>
      </section>
    </main>
  )
}
