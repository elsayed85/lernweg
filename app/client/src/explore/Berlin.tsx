import { Button } from '@heroui/react'
import { BookOpenCheck, Sparkles, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStudy } from '../ui/context'
import { ChoiceField } from '../ui/Fields'
import { German } from '../cards/Words'
import { originals, dialogues } from './dialogue'
import { DialogueAudio, DialoguePlayer, useDialogue } from './DialogueAudio'
import { Recorder } from '../study/Studio'
import { useStudyTimer } from '../study/Goal'
import { currentSession, stageOf } from '../study/plan'
import { BerlinScene, Portrait, people } from './BerlinArt'
import { scenes, sceneIndex, sceneUrl } from './stories'

function DialogueRecorder() {
  const { stop } = useDialogue()
  return <Recorder pause={stop} />
}

function Line({ text, mine = false }: { text: string; mine?: boolean }) {
  const { stop } = useDialogue()
  return (
    <div className="chat-line" data-mine={mine} dir="ltr" lang="de">
      <span>
        <German text={text} onLookup={stop} />
      </span>
      <DialogueAudio text={text} />
    </div>
  )
}

function Achievement({ index, build }: { index: number; build: boolean }) {
  const {
    t,
    progress: { milestones },
  } = useStudy()
  const stamped = milestones['talk-' + index] && milestones['build-' + index]
  const next = stamped ? index + 1 : index
  return (
    <div className="achievement">
      <div role="status">
        <Sparkles size={24} />
        {stamped
          ? t('Berlin stamp earned!', 'خدت ختم برلين!')
          : build
            ? t('Sentence complete!', 'ركّبت الجملة!')
            : t('Conversation complete!', 'كمّلت الحوار!')}
      </div>
      <div className="actions">
        {scenes[next] && (
          <Link
            className="text-link"
            to={sceneUrl(next) + (!build && !stamped ? '?mode=build' : '')}
          >
            {stamped
              ? t('Next scene', 'المشهد الجاي')
              : build
                ? t('Try the conversation', 'جرّب الحوار')
                : t('Build a sentence', 'ركّب جملة')}
          </Link>
        )}
        <Link className="text-link" to="/progress#passport">
          <BookOpenCheck size={16} />
          {t('View passport', 'شوف جواز التقدّم')}
        </Link>
      </div>
    </div>
  )
}

function Conversation({ index, award }: { index: number; award: () => void }) {
  const { t } = useStudy()
  const story = scenes[index]
  const [path, setPath] = useState<number>()
  const [done, setDone] = useState(false)
  const [hint, setHint] = useState(false)
  const { stop } = useDialogue()
  const options = path === undefined ? story.choices : story.replies
  return (
    <>
      <Line text={story.question} />
      {path !== undefined && (
        <>
          <Line text={story.choices[path]} mine />
          <Line text={story.follow[path]} />
        </>
      )}
      {done && path !== undefined ? (
        <>
          <Line text={story.replies[path]} mine />
          <Achievement index={index} build={false} />
        </>
      ) : (
        <>
          <strong>
            {path === undefined
              ? t('Choose your reply', 'اختار ردك')
              : t('Match the follow-up', 'اختار الرد المناسب')}
          </strong>
          <div className="chat-choices" dir="ltr">
            {options.map((line, n) => (
              <div key={line} className="chat-choice">
                <Button
                  variant="outline"
                  lang="de"
                  onPress={() => {
                    stop()
                    if (path === undefined) setPath(n)
                    else if (path === n) {
                      setDone(true)
                      setHint(false)
                      award()
                    } else setHint(true)
                  }}
                >
                  {line}
                </Button>
                <DialogueAudio text={line} />
              </div>
            ))}
          </div>
          {hint && (
            <p role="status">
              {t('Try the other reply for this conversation.', 'جرّب الرد التاني للحوار ده.')}
            </p>
          )}
        </>
      )}
      {path !== undefined && (
        <Button
          variant="ghost"
          onPress={() => {
            stop()
            setPath(undefined)
            setDone(false)
            setHint(false)
          }}
        >
          <RotateCcw size={15} />
          {t('Try another path', 'جرّب حوار تاني')}
        </Button>
      )}
    </>
  )
}

function Sentence({ index, award }: { index: number; award: () => void }) {
  const { t } = useStudy()
  const story = scenes[index]
  const words = story.choices[0].split(' ')
  const [order] = useState(() => {
    const ids = words.map((_, i) => i)
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * i)
      ;[ids[i], ids[j]] = [ids[j], ids[i]]
    }
    return ids
  })
  const [answer, setAnswer] = useState<number[]>([])
  const [hint, setHint] = useState(false)
  const full = answer.length === words.length
  const mismatch = answer.findIndex((id, i) => words[id] !== words[i])
  const done = full && mismatch === -1
  function change(next: number[]) {
    setAnswer(next)
    setHint(false)
    if (next.length === words.length && next.every((id, i) => words[id] === words[i])) award()
  }
  return (
    <>
      <p>
        {t(
          'Tap the words in order. Tap again to put a word back.',
          'دوس على الكلمات بالترتيب. دوس تاني عشان ترجع الكلمة.',
        )}
      </p>
      <strong>{t(story.translation, story.translationAr)}</strong>
      {done ? (
        <>
          <Line text={story.choices[0]} mine />
          <Achievement index={index} build />
        </>
      ) : (
        <>
          <div className="word-tray" dir="ltr" lang="de">
            {answer.map((id) => (
              <Button
                key={id}
                variant="secondary"
                onPress={() => change(answer.filter((x) => x !== id))}
              >
                {words[id]}
              </Button>
            ))}
          </div>
          <div className="actions" dir="ltr" lang="de">
            {order
              .filter((id) => !answer.includes(id))
              .map((id) => (
                <Button key={id} variant="outline" onPress={() => change([...answer, id])}>
                  {words[id]}
                </Button>
              ))}
          </div>
          {full && <p role="status">{t('Try a different word order.', 'جرّب ترتيب تاني.')}</p>}
          {hint && (
            <p role="status">
              {t('Start with', 'ابدأ بـ')}{' '}
              <bdi>
                {words.slice(0, (mismatch === -1 ? answer.length : mismatch) + 1).join(' ')}
              </bdi>
            </p>
          )}
        </>
      )}
      <div className="actions">
        {!done && (
          <Button variant="secondary" onPress={() => setHint(true)}>
            {t('Hint', 'تلميح')}
          </Button>
        )}
        <Button variant="ghost" onPress={() => change([])}>
          <RotateCcw size={16} />
          {t('Reset sentence', 'ركّب تاني')}
        </Button>
      </div>
    </>
  )
}

export default function Berlin() {
  useStudyTimer()
  const { level, stage } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { t, progress, course, update } = useStudy()
  const day = currentSession(course.sessions, progress.level, progress)
  const raw = sceneIndex(level ?? day.level, Number(stage ?? stageOf(day)))
  const index = scenes[raw] ? raw : 0
  const story = scenes[index]
  const recordings = [...dialogues[index].keys()].filter((line) => originals[line])
  const person = people[story.who]
  const build = params.get('mode') === 'build'
  function award() {
    const key = (build ? 'build-' : 'talk-') + index
    update((p) => ({
      ...p,
      milestones: { ...p.milestones, [key]: p.milestones[key] ?? Date.now() },
    }))
  }
  return (
    <div className="berlin-layout">
      <aside className="stack">
        <h1>{t('Berlin conversations', 'محادثات برلين')}</h1>
        <ChoiceField
          aria-label={t('Scene', 'المشهد')}
          value={sceneUrl(index)}
          onChange={(v) => navigate(v + (build ? '?mode=build' : ''))}
          options={scenes.map((s, i) => ({
            label: (i < 9 ? 'A1 · ' + (i + 1) : 'A2 · ' + (i - 8)) + ' · ' + s.place,
            value: sceneUrl(i),
          }))}
        />
        <BerlinScene scene={index} />
        <details className="meet-berlin" key={story.who}>
          <summary>
            {t('Meet', 'اتعرّف على')} <bdi>{person.name}</bdi>
          </summary>
          <p>{t(person.bio, person.bioAr)}</p>
        </details>
        <Link className="text-link" to="/progress#passport">
          <BookOpenCheck size={16} />
          {t('Progress passport', 'جواز التقدّم')}
        </Link>
      </aside>
      <section className="panel stack">
        <DialoguePlayer index={index} key={index + String(build)}>
          <div className="actions">
            <Portrait who={story.who} />
            <div>
              <small>
                <bdi>{person.name}</bdi> · {t(person.job, person.ar)}
              </small>
              <h2>{t(story.goal, story.arabic)}</h2>
            </div>
          </div>
          <div className="actions">
            <Button
              aria-pressed={!build}
              variant={build ? 'secondary' : 'primary'}
              onPress={() => setParams({})}
            >
              {t('Conversation', 'محادثة')}
            </Button>
            <Button
              aria-pressed={build}
              variant={build ? 'primary' : 'secondary'}
              onPress={() => setParams({ mode: 'build' })}
            >
              {t('Sentence builder', 'تركيب الجملة')}
            </Button>
          </div>
          {build ? (
            <Sentence key={index} index={index} award={award} />
          ) : (
            <Conversation key={index} index={index} award={award} />
          )}
          <details className="voice-credit">
            <summary>
              {recordings.length
                ? t('Recorded & synthetic voices', 'تسجيلات وأصوات آلية')
                : t('Synthetic German voices', 'أصوات ألماني آلية')}
            </summary>
            <span>
              {t('German speech generated with Piper.', 'نطق ألماني آلي باستخدام Piper.')}
            </span>
            {recordings.map((line) => {
              const rec = originals[line]
              return (
                <span key={line} dir="ltr">
                  <a
                    href={'https://tatoeba.org/en/sentences/show/' + rec.id}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {line} · {rec.name} / Tatoeba
                  </a>{' '}
                  ·{' '}
                  <a
                    href={'https://creativecommons.org/licenses/' + rec.license + '/4.0/'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    CC {rec.license.toUpperCase()} 4.0
                  </a>
                </span>
              )
            })}
          </details>
          <DialogueRecorder />
        </DialoguePlayer>
      </section>
    </div>
  )
}
