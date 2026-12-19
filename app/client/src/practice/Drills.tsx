import { German } from '../cards/Words'
import { Alert, Button, Chip, Card as PracticeCard } from '@heroui/react'
import { Check, CircleCheck, RotateCcw, Eye } from 'lucide-react'
import { StudyProgress } from '../ui/StudyProgress'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { createDrills } from '../../../shared/core/drills.js'
import type { Session } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import { useMaterial } from '../course/materials'
import { Journal } from './Controls'

interface Card {
  unit: number
  i?: number
  topic?: number
  key: string
  day: Session
}

export function Drills({ id }: { id: string }) {
  const { course, progress, t, update } = useStudy()
  const { packs, goals, outcomes } = useMaterial('practice')
  const refs = useMaterial('card-references')
  const { drills, dueItems, rate } = createDrills(outcomes)
  const days = course.sessions.filter((day) => day.level === 'A1')
  const [params] = useSearchParams()
  const goal = params.get('goal')
  const [items] = useState<Card[]>(() =>
    id === 'review'
      ? dueItems(progress, days).slice(0, 5)
      : days
          .filter((d) => d.key === id)
          .flatMap(drills)
          .filter((item) => goal === null || String(item.topic) === goal),
  )
  const [index, setIndex] = useState(() =>
    id === 'review'
      ? 0
      : Math.max(
          0,
          items.findIndex((item) => !progress.coach[item.key]),
        ),
  )
  const item = items[index]
  const back = goal !== null ? '/finish/A1' : id === 'review' ? '/path/A1' : '/activities/' + id
  function advance(again: boolean) {
    update((p) => {
      const next = { ...p, coach: { ...p.coach }, steps: [...p.steps] }
      rate(next, item, again)
      return next
    })
    setIndex(index + 1)
  }
  if (!item)
    return (
      <div className="panel stack drill-finish">
        <CircleCheck size={48} />
        <h1>{t(items.length ? 'Practice complete' : 'No reviews due')}</h1>
        <Link className="text-link" to={back}>
          {goal !== null
            ? t('Final review')
            : id === 'review'
              ? t('Study path')
              : t('All activities', 'كل الأنشطة')}
        </Link>
      </div>
    )
  const { unit, i = -1, topic, day } = item
  const pack = packs[unit]
  const card = i >= 0 && i < 3
  const title =
    topic != null
      ? goals[topic]
      : card
        ? pack.cards[i][1]
        : i === 3
          ? pack.quiz[0]
          : i === 4
            ? pack.cue
            : pack.write
  const model = card
    ? pack.cards[i][0]
    : i === 3
      ? pack.quiz[1]
      : i === 4
        ? pack.model
        : pack.example
  const ref = refs[unit]?.[i]
  return (
    <section className="stack drill">
      <div className="between">
        <Link className="text-link" to={back}>
          {t('Guided practice', 'تدريب موجه')} · {day.key}
        </Link>
        <Chip color="accent" variant="soft">
          <bdi>
            {index + 1} / {items.length}
          </bdi>
        </Chip>
      </div>
      <StudyProgress
        aria-label={t('Guided practice', 'تدريب موجه')}
        value={(100 * (index + 1)) / items.length}
      />
      <PracticeCard className="drill-card" key={item.key}>
        <h1 dir="auto" aria-live="polite">
          {t(title)}
        </h1>
        {i === 5 && <Journal id={day.key + ':drill'} label={t('Your answer')} />}
        <Question
          model={model}
          skill={topic != null}
          answers={i === 3 ? pack.quiz.slice(1) : []}
          why={pack.why}
          advance={advance}
        />
      </PracticeCard>
      <div className="actions drill-links">
        {ref && (
          <Link className="text-link" to={'/file/' + ref.id + '?page=' + ref.page}>
            {t(ref.label)} · {ref.page}
          </Link>
        )}
        <Link className="text-link" to={'/day/' + day.key}>
          {t(day.lesson.title)}
        </Link>
      </div>
    </section>
  )
}
function Question({
  model,
  skill,
  answers,
  why,
  advance,
}: {
  model: string
  skill: boolean
  answers: string[]
  why: string
  advance: (again: boolean) => void
}) {
  const { t } = useStudy()
  const [choice, choose] = useState('')
  const [options] = useState(() => {
    const list = [...answers]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  })
  if (!skill && !choice)
    return options.length ? (
      <div className="actions">
        {options.map((answer) => (
          <Button key={answer} variant="secondary" onPress={() => choose(answer)}>
            {answer}
          </Button>
        ))}
      </div>
    ) : (
      <>
        <p>{t('Try it without notes before you decide.')}</p>
        <Button onPress={() => choose(model)}>
          <Eye />
          {t('Show answer', 'اعرض الإجابة')}
        </Button>
      </>
    )
  const wrong = options.length > 0 && choice !== model
  return (
    <>
      {!skill && (
        <h3 lang="de" dir="ltr" role="status">
          <German text={model} />
        </h3>
      )}
      {options.length > 0 && (
        <Alert status={wrong ? 'warning' : 'success'} role="status">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>{t(wrong ? 'Try again later' : 'Correct')}</Alert.Title>
            <Alert.Description>{t(why)}</Alert.Description>
          </Alert.Content>
        </Alert>
      )}
      <div className="actions">
        <Button variant="secondary" onPress={() => advance(true)}>
          <RotateCcw />
          {t('Practise again')}
        </Button>
        {!wrong && (
          <Button onPress={() => advance(false)}>
            <Check />
            {t(skill ? 'I can do this' : 'Got it')}
          </Button>
        )}
      </div>
    </>
  )
}
