import { Button, Modal } from '@heroui/react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStudy } from '../ui/context'
import { useWords } from './collection'
import { Pronounce, Spelling } from './Pronounce'
import type { Note } from './schedule'
import './words.css'

export function SaveWord({ note, compact = false }: { note: Note; compact?: boolean }) {
  const { progress, update, t } = useStudy()
  const saved = !!progress.words[note.id]?.saved
  const Icon = saved ? BookmarkCheck : Bookmark
  const label = saved
    ? t('Saved in my dictionary', 'محفوظة في قاموسي')
    : t('Save to my dictionary', 'احفظ في قاموسي')
  return (
    <Button
      className="save-word"
      variant={saved ? 'secondary' : 'ghost'}
      isIconOnly={compact}
      size="sm"
      aria-pressed={saved}
      aria-label={label}
      onPress={() =>
        update((p) => ({
          ...p,
          words: { ...p.words, [note.id]: { at: Date.now(), saved: !saved } },
        }))
      }
    >
      <Icon size={18} />
      {!compact && label}
    </Button>
  )
}

export function Example({ note }: { note: Note }) {
  const { t } = useStudy()
  const sample = note.sample
  if (note.example)
    return (
      <p dir="ltr" lang="de">
        {note.example}
      </p>
    )
  if (!sample) return null
  return (
    <details className="word-sample">
      <summary>
        {t('Automatic example · check the meaning', 'مثال مختار آليًا · راجع المعنى')}
      </summary>
      <div dir="ltr">
        <p lang="de">{sample.text}</p>
        <a target="_blank" rel="noreferrer" href={sample.link}>
          Tatoeba · {sample.author} · CC BY 2.0 FR ↗
        </a>
      </div>
    </details>
  )
}

export function German({
  text,
  onLookup,
  whole = false,
}: {
  text: string
  onLookup?: () => void
  whole?: boolean
}) {
  const words = useWords()
  const { t } = useStudy()
  const [selected, select] = useState<Note[]>([])
  if (!words || !text) return <>{text}</>
  return (
    <>
      {(whole ? [text] : text.split(/([\p{L}]+(?:-[\p{L}]+)*)/gu)).map((token, i) => {
        const entries = (whole || i % 2) && (words.get(token) ?? words.get(token.toLowerCase()))
        return entries ? (
          <button
            type="button"
            key={i}
            className="tap-word"
            aria-haspopup="dialog"
            onClick={() => {
              onLookup?.()
              select(entries)
            }}
          >
            {token}
          </button>
        ) : (
          token
        )
      })}
      {selected.length > 0 && (
        <Modal.Backdrop
          isOpen
          onOpenChange={(open) => {
            if (!open) select([])
          }}
        >
          <Modal.Container size="sm">
            <Modal.Dialog className="word-dialog">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{t('Word details', 'تفاصيل الكلمة')}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                {selected.map((note) => (
                  <section className="word-definition" key={note.id}>
                    <div className="between">
                      <h2 lang="de" dir="ltr">
                        {note.de}
                      </h2>
                      <Pronounce note={note} />
                    </div>
                    <small dir="ltr">
                      {note.ipa} {note.plural ? ' · Pl. die ' + note.plural : ''}
                    </small>
                    <div className="between flex-wrap">
                      <strong dir="ltr">{note.en}</strong>
                      <strong lang="ar" dir="rtl">
                        {note.ar}
                      </strong>
                    </div>
                    <Spelling note={note} />
                    <Example note={note} />
                    <SaveWord note={note} />
                  </section>
                ))}
              </Modal.Body>
              <Modal.Footer>
                <Link
                  className="text-link"
                  to="/flashcards/mine?mode=browse"
                  onClick={() => select([])}
                >
                  {t('My dictionary', 'قاموسي')}
                </Link>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      )}
    </>
  )
}
