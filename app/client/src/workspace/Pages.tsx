import { EmptyCollection } from './EmptyCollection'
import { currentSession, videoBlockMinutes } from '../study/plan'
import { Link } from 'react-router-dom'
import { GoalPicker } from '../study/Goal'
import { RadioGroup, Radio } from '@heroui/react'
import { Activity } from '../ui/Activity'
import { useStudy } from '../ui/context'

export function Notebook() {
  const { progress, course, t } = useStudy()
  const today = currentSession(course.sessions, progress.level, progress)
  function entries(text: Record<string, string>, prefix: string) {
    const result = { ...text }
    for (const [key, page] of Object.entries(progress.ink)) {
      if (!key.startsWith(prefix) || !page.lines.length) continue
      const id = key.slice(prefix.length)
      result[id] = [result[id]?.trim(), t('Handwriting', 'كتابة بالإيد')]
        .filter(Boolean)
        .join(' · ')
    }
    return Object.entries(result).filter(([, value]) => value.trim())
  }
  const notes = entries(progress.notes, 'note:')
  const journal = entries(progress.journal, 'journal:')
  const types: Record<string, string> = {
    words: t('Difficult words'),
    mistakes: t('Corrections'),
    writing: t('Writing'),
    drill: t('Guided practice', 'تدريب موجّه'),
  }
  if (!notes.length && !journal.length) return <EmptyCollection notes />
  return (
    <section className="panel stack">
      <div className="between">
        <h2>{t('My notes', 'ملاحظاتي')}</h2>
        <Link className="text-link" to={'/day/' + today.key + '#notes'}>
          {t('Write a note', 'اكتب ملاحظة')}
        </Link>
      </div>
      {!notes.length && (
        <p>
          {t(
            'Notes from your lessons and resources will appear here.',
            'هتلاقي ملاحظات الدروس والملفات هنا.',
          )}
        </p>
      )}
      {notes.map(([id, value]) => {
        const session = course.sessions.find((day) => day.lesson.id === id)
        const asset = course.assets[id]
        const reference = Object.hasOwn(course.registry, id)
        if (!session && !asset && !reference)
          return (
            <p key={id} dir="auto">
              {value}
            </p>
          )
        return (
          <Activity
            key={id}
            kind="notes"
            to={
              session
                ? '/day/' + session.key + '#notes'
                : (asset ? '/file/' : '/reference/') + id + '#notes'
            }
            title={t(session?.lesson.title ?? asset?.name ?? t('Lesson material', 'ملف الدرس'))}
            description={<bdi>{value}</bdi>}
          />
        )
      })}
      {!!journal.length && <h2>{t('Mistake notebook')}</h2>}
      {journal.map(([key, value]) => {
        const [day, label] = key.split(':')
        const session = course.sessions.find((d) => d.key === day)
        const track = label.slice('listen-'.length)
        const listening = session?.tasks.find((task) => task.ids.includes(track))
        return (
          <Activity
            key={key}
            kind="notes"
            to={
              label === 'drill'
                ? '/drill/' + day
                : label.startsWith('listen-')
                  ? '/day/' + day + '/' + (listening?.key ?? 'listen') + '?track=' + track
                  : '/activities/' + day
            }
            title={
              t(session?.lesson.title ?? day) +
              ' · ' +
              (types[label] ?? course.assets[track]?.name ?? t('Listening'))
            }
            description={<bdi>{value}</bdi>}
          />
        )
      })}
    </section>
  )
}

export function Settings() {
  const { t, goal, rtl, switchLanguage } = useStudy()
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="panel stack">
        <h2>{t('Language', 'اللغة')}</h2>
        <RadioGroup
          aria-label={t('Language', 'اللغة')}
          value={rtl ? 'ar-EG' : 'en'}
          onChange={switchLanguage}
        >
          {['en', 'ar-EG'].map((locale) => (
            <Radio key={locale} value={locale} className="preference">
              <Radio.Content>
                <Radio.Control>
                  <Radio.Indicator />
                </Radio.Control>
                <span lang={locale}>{locale === 'en' ? 'English' : 'بالمصري'}</span>
              </Radio.Content>
            </Radio>
          ))}
        </RadioGroup>
        <small>
          {t(
            'Changes menus and instructions. German exercises stay in German.',
            'هتتغيّر لغة القوائم والتعليمات. التمارين الألماني هتفضل زي ما هي.',
          )}
        </small>
      </section>
      <section className="panel stack">
        <div className="between">
          <h2>
            {t('Daily goal', 'هدف النهارده')} · {goal} {t('min', 'دقيقة')}
          </h2>
          <GoalPicker />
        </div>
        <p>{t('Suggested rhythm for a video day', 'خطة مقترحة ليوم فيه فيديو')}</p>
        <div className="study-rhythm">
          {[
            [5, t('Recall', 'افتكر')],
            [videoBlockMinutes(goal), t('Watch')],
            [5, t('Review', 'راجع')],
          ].map(([minutes, label]) => (
            <div key={label}>
              <strong>
                {minutes} {t('min', 'دقيقة')}
              </strong>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <small>
          {t(
            'Pause at a natural break. Only mark a step complete when you finish it.',
            'وقّف عند نهاية فكرة. علّم الخطوة كمكتملة لما تخلّصها كلها.',
          )}
        </small>
      </section>
      <section className="panel md:col-span-2">
        <Activity
          kind="notes"
          to="/progress#transfer"
          title={t('Transfer progress', 'نقل التقدّم')}
          description={t(
            'Export a backup or bring your progress to this browser.',
            'نزّل نسخة احتياطية أو انقل تقدمك للمتصفح ده.',
          )}
        />
        <Activity
          kind="pdf"
          to="/library"
          title={t('Full library and search', 'المكتبة والبحث')}
          description={t(
            'Find books, audio and course references.',
            'دوّر على كتب وتسجيلات ومراجع الكورس.',
          )}
        />
      </section>
    </div>
  )
}
