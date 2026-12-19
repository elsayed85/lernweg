import { Recorder } from '../study/Studio'
import { Pronounce } from '../cards/Pronounce'
import { German } from '../cards/Words'
import { ChoiceField } from '../ui/Fields'
import { ArrowRight, Mic, ChevronDown } from 'lucide-react'
import { StudyTabs } from '../ui/StudyTabs'
import { Accordion, Chip, Disclosure, buttonVariants } from '@heroui/react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useStudy } from '../ui/context'
import { useMaterial } from '../course/materials'
import { Media } from '../study/Media'
import { Notes, SaveButton } from '../study/SessionPage'
import { Journal, Tick } from './Controls'
import { Workbook } from './Workbook'
import type { Session } from '../../../shared/contracts/course'

const activitySections = [
  ['reinforce', 'Reinforce', 'ثبّت المعلومة'],
  ['practice', 'Practise', 'اتدرّب'],
  ['check', 'Check', 'اختبر نفسك'],
  ['more', 'More', 'أنشطة أكتر'],
] as const

export function Activities({ day }: { day: Session }) {
  const { t } = useStudy()
  const info = useMaterial('daily').days[day.key]
  return (
    <>
      <section className="panel stack">
        <Link className="text-link" to={'/day/' + day.key}>
          {day.key} · {t(day.lesson.title)}
        </Link>
        <h1>{t('All activities', 'كل الأنشطة')}</h1>
        <div className="actions">
          <Link
            className={buttonVariants({ variant: 'secondary' })}
            to={'/lesson/' + day.lesson.id + '/flashcards?session=' + day.key}
          >
            {t('Flashcards')}
          </Link>
          {day.level === 'A1' && (
            <Link className={buttonVariants()} to={'/drill/' + day.key}>
              {t('Guided practice', 'تدريب موجه')}
            </Link>
          )}
          <Link
            className={buttonVariants({ variant: 'secondary' })}
            to={'/lesson/' + day.lesson.id + '/lesson'}
          >
            {t('Lesson materials', 'ملفات الدرس')}
          </Link>
        </div>
        <Accordion allowsMultipleExpanded defaultExpandedKeys={['reinforce']}>
          {activitySections.map(([key, name, arabic]) =>
            info[key]?.length ? (
              <Accordion.Item key={key} id={key}>
                <Accordion.Heading>
                  <Accordion.Trigger>
                    {t(name, arabic)}{' '}
                    <Chip size="sm" color="accent" variant="soft">
                      {info[key].length}
                    </Chip>
                    <Accordion.Indicator className="ms-auto" />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body>
                    {info[key].map((row, index) => (
                      <div key={index} className="practice-line">
                        <Tick id={day.key + ':' + row.id} label={t(row.title)} />
                        <Link
                          className="text-link"
                          to={
                            row.supplement
                              ? '/book/' + row.supplement + '?page=' + ((row.page ?? 1) - 1)
                              : row.activity
                                ? '/lesson/' +
                                  day.lesson.id +
                                  '/' +
                                  row.activity +
                                  '?item=' +
                                  row.id
                                : '/file/' + row.id + '?page=' + (row.page || 1)
                          }
                        >
                          {t('Open', 'افتح')} <ArrowRight size={16} className="forward" />
                        </Link>
                      </div>
                    ))}
                  </Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            ) : null,
          )}
        </Accordion>
      </section>
      <section className="panel stack">
        <h2>{t('Mistake notebook')}</h2>
        {['words', 'mistakes', 'writing'].map((key, i) => (
          <Journal
            key={key}
            id={day.key + ':' + key}
            label={t(['Difficult words', 'Corrections', 'Writing'][i])}
          />
        ))}
        <Tick id={day.key + ':reflection'} label={t('Recall exercise', 'تدريب التذكر')} />
      </section>
    </>
  )
}
export function Lesson({ id, section }: { id: string; section: string }) {
  const { course, t } = useStudy()
  const navigate = useNavigate()
  const { groups } = useMaterial('lesson-index')
  const [params] = useSearchParams()
  const group = groups[id]
  if (!group || !course.lessons[id]) return <Link to="/">{t('Study path')}</Link>
  const items = group[section] ?? []
  const index = Math.max(
    0,
    items.findIndex((r) => r.id === params.get('item')),
  )
  const row = items[index]
  const next = items[index + 1]
  const day = course.sessions.find((d) => d.lesson.id === id)
  return (
    <section className="panel stack lesson-panel">
      <div className="between">
        <h1>{t(course.lessons[id].title)}</h1>
        {day && (
          <Link className="text-link" to={'/activities/' + day.key}>
            {t('All activities')}
          </Link>
        )}
      </div>
      <StudyTabs
        label={t('Lesson materials', 'ملفات الدرس')}
        selected={section}
        items={Object.keys(group)
          .filter((k) => group[k].length)
          .map((k) => ({
            id: k,
            to: '/lesson/' + id + '/' + k,
            title: t(k[0].toUpperCase() + k.slice(1)),
          }))}
      />
      {(section === 'vocabulary' || section === 'flashcards') && (
        <Link className="text-link" to={'/lesson/' + id + '/flashcards'}>
          {t('Study interactive flashcards', 'ذاكر بالكروت التفاعلية')}
          <ArrowRight className="forward" size={16} />
        </Link>
      )}
      {section === 'workbook' && row ? (
        <Workbook lesson={id} />
      ) : row ? (
        <>
          {items.length > 1 && (
            <div className="actions lesson-picker">
              <ChoiceField
                aria-label={t('Choose an exercise', 'اختار تمرين')}
                options={items.map((item, i) => ({ value: String(i), label: t(item.label) }))}
                value={String(index)}
                onChange={(value) => navigate('?item=' + items[Number(value)].id)}
              />
              <small dir="ltr">
                {index + 1} / {items.length}
              </small>
              {next && (
                <Link className={buttonVariants({ variant: 'secondary' })} to={'?item=' + next.id}>
                  {t('Next', 'التالي')}
                  <ArrowRight size={16} className="forward" />
                </Link>
              )}
            </div>
          )}
          <Material key={section + row.id} id={row.id} page={row.page} lesson={id} />
        </>
      ) : (
        <p>{t('Choose a section', 'اختار قسم')}</p>
      )}
      <div className="lesson-check">
        <Tick list="done" id={id} label={t('Finished the whole lesson', 'خلّصت الدرس كله')} />
      </div>
    </section>
  )
}
export function Material({ id, page, lesson }: { id: string; page?: number; lesson?: string }) {
  const { course, t } = useStudy()
  const { prompts } = useMaterial('lesson-index')
  const { videos } = useMaterial('youtube')
  const { items } = useMaterial('source-index')
  const prompt = prompts[id],
    video = videos[id] ?? course.externalVideos?.[id],
    link = items[id]
  const asset =
    course.assets[id] ??
    (video && {
      id,
      kind: 'video',
      path: 'YouTube',
      name: video.name,
      url: video.watch,
      online: video,
    })
  if (!asset && !prompt && !link) return <p>{t('Resource unavailable', 'المصدر مش متاح')}</p>
  return (
    <>
      {asset?.kind !== 'audio' && (
        <div className="between">
          <h3 dir="auto">{t(asset?.name ?? prompt?.title ?? link.name)}</h3>
          <SaveButton id={id} />
        </div>
      )}
      {asset ? (
        <Media
          key={id}
          asset={asset}
          audioTitle={
            <div className="actions">
              <h3 dir="auto">{t(asset.name)}</h3>
              <SaveButton id={id} />
            </div>
          }
          page={page}
          positionId={lesson && page ? lesson + '~' + id : id}
          exactPage={!lesson && !!page}
        />
      ) : prompt ? (
        <div className="roleplay">
          <div className="stack">
            <div className="between">
              <strong className="actions">
                <Mic size={18} />
                {t('Say it aloud', 'جاوب بصوت عالي')}
              </strong>
              <Link className="text-link" to={'/file/' + prompt.guide + '?page=' + prompt.page}>
                {t('Guide')}
              </Link>
            </div>
            <h2 dir="ltr" lang="de">
              <German text={prompt.question} />
              <Pronounce note={{ de: prompt.question }} />
            </h2>
            <p>{t(prompt.instruction)}</p>
            <Recorder key={id} pause={() => window.speechSynthesis?.cancel()} />
          </div>
          <div className="stack">
            <Notes id={id} label={t('My response', 'إجابتي')} />
            <Disclosure>
              <Disclosure.Trigger className="text-link">
                {t('Sample answer')} <ChevronDown size={16} />
              </Disclosure.Trigger>
              <Disclosure.Content>
                <Disclosure.Body>
                  <p lang="de" dir="ltr">
                    <German text={prompt.answer} />
                  </p>
                </Disclosure.Body>
              </Disclosure.Content>
            </Disclosure>
          </div>
        </div>
      ) : (
        <>
          <p dir="auto">{link.detail}</p>
          {/^https?:\/\//.test(link.url) && (
            <a className="text-link" href={link.url} target="_blank" rel="noreferrer">
              {link.name} ↗
            </a>
          )}
          {link.linked.map((k) => (
            <Link key={k} className="text-link" to={'/file/' + k}>
              {course.assets[k]?.name ?? videos[k]?.name ?? k}
            </Link>
          ))}
        </>
      )}
      <Tick
        list="studied"
        id={lesson && page ? lesson + '~' + id : id}
        label={
          prompt
            ? t('Practised this question', 'اتدرّبت على السؤال ده')
            : t('Studied this resource', 'ذاكرت الملف ده')
        }
      />
      {!prompt && <Notes id={id} />}
    </>
  )
}
