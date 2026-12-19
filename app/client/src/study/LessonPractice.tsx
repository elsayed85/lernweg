import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@heroui/react'
import {
  ArrowRight,
  MessagesSquare,
  NotebookPen,
  Lightbulb,
  Check,
  BookOpen,
  Headphones,
  CircleAlert,
} from 'lucide-react'
import { a1Lesson } from '../../../shared/core/a1'
import type { Session } from '../../../shared/contracts/course'
import { useStudy } from '../ui/context'
import { German } from '../cards/Words'
import { Recorder } from './Studio'

type Unit = NonNullable<ReturnType<typeof a1Lesson>>
function QuickCheck({ unit }: { unit: Unit }) {
  const { t } = useStudy()
  const [choice, choose] = useState('')
  const [options] = useState(() =>
    Math.random() < 0.5 ? [unit.answer, unit.distractor] : [unit.distractor, unit.answer],
  )
  const correct = choice === unit.answer
  return (
    <div className="quick-check stack">
      <h3>{t('Quick check', 'سؤال سريع')}</h3>
      <p dir="ltr" lang="de">
        {correct ? unit.question.replace('___', unit.answer) : unit.question}
      </p>
      <div className="actions" dir="ltr">
        {options.map((option) => (
          <Button
            key={option}
            lang="de"
            variant={option === choice ? (correct ? 'primary' : 'danger-soft') : 'outline'}
            aria-pressed={choice === option}
            onPress={() => choose(option)}
          >
            {correct && choice === option && <Check size={16} />}
            {option}
          </Button>
        ))}
      </div>
      {choice && (
        <small role="status">
          {correct
            ? t('Correct', 'إجابة صح')
            : t('Check the tip and try again.', 'راجع النصيحة وجرّب تاني.')}
        </small>
      )}
    </div>
  )
}

export function LessonTip({ unit }: { unit: Unit }) {
  const { t, rtl } = useStudy()
  return (
    <div className="lesson-tip">
      <div>
        <h3>
          <Lightbulb size={18} />
          {rtl ? 'خد بالك' : unit.title}
        </h3>
        <p>
          {t(unit.tip, unit.tipAr)
            .split(/([A-Za-zÄÖÜäöüß]+(?: [A-Za-zÄÖÜäöüß]+)*)/)
            .map((s, i) =>
              rtl && i % 2 ? (
                <bdi key={i} dir="ltr">
                  {s}
                </bdi>
              ) : (
                s
              ),
            )}
        </p>
      </div>
      <QuickCheck unit={unit} />
    </div>
  )
}

function SourceGuide({ unit }: { unit: Unit }) {
  const { t } = useStudy()
  const guide = unit.guide
  if (!guide) return null
  const id = guide.id ?? '9e466a0024318a623be4'
  const page = guide.pages.split('–')[0]
  return (
    <section className="source-guide stack">
      <div className="between flex-wrap gap-2">
        <h3>
          <BookOpen size={18} />
          {t('Lesson map', 'خريطة الدرس')}
        </h3>
        <Link className="text-link" to={'/file/' + id + '?page=' + page}>
          {t(guide.label ?? 'Grammar PDF', guide.labelAr ?? 'ملف القواعد')} · {t('pp.', 'ص')}{' '}
          {guide.pages}
        </Link>
      </div>
      <div className="foundation-goals">
        {guide.goals.map((goal, index) => (
          <div key={goal.en}>
            <b>{index + 1}</b>
            <span>{t(goal.en, goal.ar)}</span>
          </div>
        ))}
      </div>
      <details>
        <summary>
          <CircleAlert size={17} />
          {t('Corrected source notes', 'تصحيحات مهمة على المصدر')}
        </summary>
        <div className="foundation-corrections">
          {guide.careful.map((item) => (
            <article key={item.de}>
              <strong dir="ltr" lang="de">
                {item.de}
              </strong>
              <p>{t(item.en, item.ar)}</p>
            </article>
          ))}
        </div>
      </details>
    </section>
  )
}

export function LessonPractice({ day }: { day: Session }) {
  const { course, t } = useStudy()
  const [recording, showRecorder] = useState(false)
  const unit = a1Lesson(day)
  if (!unit) return null
  const second = day.number % 2 === 0
  const recall = second && unit.recall
  const exercise = recall || unit
  const extras =
    unit.extras ??
    (day.lesson.number
      ? [
          {
            label: 'Repeat the lesson aloud',
            ar: 'كرّر الدرس بصوت عالي',
            path: '/lesson/' + day.lesson.id + '/speaking',
          },
          {
            label: 'Complete the lesson dictation',
            ar: 'حل إملاء الدرس',
            path: '/lesson/' + day.lesson.id + '/writing',
          },
          {
            label: 'Check transcripts and solutions',
            ar: 'راجع النصوص والحلول',
            path: '/lesson/' + day.lesson.id + '/review',
          },
        ]
      : undefined)
  const other = course.sessions.find(
    (s) =>
      s.level === 'A1' &&
      s.number === day.number + (second ? -1 : 1) &&
      s.lesson.id === day.lesson.id,
  )
  const path = '/day/' + day.key
  return (
    <section className="panel lesson-practice stack">
      <div className="between flex-wrap gap-2">
        <h2>{t('Put it together', 'اربط اللي اتعلمته')}</h2>
        {other && (
          <Link className="text-link" to={'/day/' + other.key}>
            {second
              ? t('Review part 1', 'راجع الجزء الأول')
              : t('Continue to part 2', 'كمّل الجزء التاني')}{' '}
            <ArrowRight className="forward" size={16} />
          </Link>
        )}
      </div>
      <SourceGuide unit={unit} />
      <LessonTip unit={unit} />
      <h3>{recall ? t('Try it from memory', 'جرّب من غير ما تبص') : t('Your turn', 'دورك')}</h3>
      <p>{t(exercise.task, exercise.ar)}</p>
      <div className="actions flex-wrap" dir="ltr">
        {unit.words.map((word) => (
          <span className="lesson-term" key={word} lang="de">
            <German text={word} whole />
          </span>
        ))}
      </div>
      {unit.listen && (
        <div className="foundation-listen stack">
          <h3>
            <Headphones size={17} />
            {t('Listen and compare', 'اسمع وقارن')}
          </h3>
          <p>
            {t(
              'Tap a word to hear its sourced recording.',
              'اضغط على الكلمة واسمع التسجيل الموثّق.',
            )}
          </p>
          <div className="actions flex-wrap" dir="ltr">
            {unit.listen.map((word) => (
              <span className="lesson-term" key={word} lang="de">
                <German text={word} whole />
              </span>
            ))}
          </div>
        </div>
      )}
      {extras && (
        <div className="lesson-extras stack">
          <h3>{t('Use it again', 'استخدم اللي اتعلمته تاني')}</h3>
          {extras.map((item) => (
            <Link className="text-link" key={item.path} to={item.path}>
              {t(item.label, item.ar)} <ArrowRight className="forward" size={16} />
            </Link>
          ))}
        </div>
      )}
      <details>
        <summary>{t('Sample answer')}</summary>
        <p dir="ltr" lang="de">
          <German text={exercise.example} />
        </p>
      </details>
      <details onToggle={(e) => showRecorder(e.currentTarget.open)}>
        <summary>{t('Try speaking', 'جرّب تتكلّم')}</summary>
        <p>{t(day.prompt)}</p>
        {recording && <Recorder />}
      </details>
      <div className="actions flex-wrap">
        <Link className="text-link" to={'/drill/' + day.key}>
          <MessagesSquare size={17} />
          {t('Guided practice', 'تدريب موجه')}
        </Link>
        <Link className="text-link" to={path + '#notes'}>
          <NotebookPen size={17} />
          {t('Write a note', 'اكتب ملاحظة')}
        </Link>
      </div>
    </section>
  )
}
