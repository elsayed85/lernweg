import { Passport } from '../explore/Passport'
import { Alert, AlertDialog, Button, Chip } from '@heroui/react'
import { StudyProgress } from '../ui/StudyProgress'
import { Link, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useStudy } from '../ui/context'
import { exportProgress, type Progress } from '../storage/progress'
import { Goal } from '../study/Goal'
import { Activity } from '../ui/Activity'
import { isComplete, currentSession, sessionStatus } from '../study/plan'
import { ActivityHeatmap } from './ActivityHeatmap'

function ConfirmImport({
  action,
  question,
  onConfirm,
}: {
  action: string
  question: string
  onConfirm: () => void
}) {
  const { t } = useStudy()
  return (
    <AlertDialog>
      <Button variant="danger-soft">{action}</Button>
      <AlertDialog.Backdrop isKeyboardDismissDisabled={false}>
        <AlertDialog.Container size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Heading>{action}</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>{question}</AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="secondary" autoFocus>
                {t('Cancel', 'إلغاء')}
              </Button>
              <Button slot="close" variant="danger" onPress={onConfirm}>
                {action}
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  )
}

function Transfer() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#transfer') document.getElementById('transfer')?.focus()
  }, [hash])
  const file = useRef<HTMLInputElement>(null)
  const { t, store, progress, syncPhase } = useStudy()
  const [preview, setPreview] = useState<Progress>()
  const [message, setMessage] = useState('')
  async function importFile(file: File | null) {
    if (!file) return
    setPreview(undefined)
    setMessage('')
    try {
      if (file.size > 8000000) throw Error()
      setPreview(store.preview(await file.text()))
    } catch {
      setMessage(t('Choose a valid Lernweg backup under 8 MB.', 'اختار نسخة سليمة أصغر من ٨ ميجا.'))
    }
  }
  function combine(incoming: Progress) {
    try {
      store.combine(incoming)
      setPreview(undefined)
      setMessage(t('Progress merged.', 'دمجنا التقدّم.'))
      return true
    } catch {
      setMessage(
        t('Merge failed. Reload and check storage.', 'الدمج فشل. راجع المساحة وحدّث الصفحة.'),
      )
      return false
    }
  }
  return (
    <section className="panel stack">
      <div className="between">
        <h2 tabIndex={-1} id="transfer">
          {t('Data & backup', 'البيانات والنسخ الاحتياطي')}
        </h2>
        <Chip color={syncPhase === 'synced' ? 'success' : 'default'} variant="soft">
          {syncPhase === 'synced'
            ? t('Synced', 'اتزامن')
            : syncPhase === 'saving'
              ? t('Saving…', 'بيتحفظ…')
              : syncPhase === 'offline'
                ? t('Offline copy', 'نسخة أوفلاين')
                : syncPhase === 'local'
                  ? t('Local development', 'تشغيل محلي')
                  : t('Connecting…', 'بيتصل…')}
        </Chip>
      </div>
      <p>
        {t(
          'Your learning progress syncs automatically to your account. This device keeps an offline copy.',
          'تقدّمك بيتزامن تلقائيًا مع حسابك، والجهاز ده محتفظ بنسخة أوفلاين.',
        )}
      </p>
      <div className="actions">
        <Button onPress={() => exportProgress(progress)}>{t('Export progress', 'نزّل نسخة')}</Button>
        <input
          type="file"
          hidden
          ref={file}
          accept=".json,application/json"
          onChange={(e) => {
            void importFile(e.target.files?.[0] ?? null)
            e.target.value = ''
          }}
        />
        <Button variant="secondary" onPress={() => file.current?.click()}>
          {t('Import progress', 'استورد نسخة')}
        </Button>
        {store.canRestore() && (
          <ConfirmImport
            action={t('Undo last import', 'تراجع عن آخر استيراد')}
            question={t(
              'Restore the previous snapshot? Later edits will be lost.',
              'ترجع للنسخة السابقة؟ هتفقد التعديلات الأحدث.',
            )}
            onConfirm={() => {
              try {
                store.restore()
                setMessage('')
              } catch {
                setMessage(t('Cannot restore', 'مش قادرين نرجع النسخة'))
              }
            }}
          />
        )}
      </div>
      {preview && (
        <div className="actions">
          <span>
            {preview.steps.length} {t('tasks', 'مهام')} · {Object.keys(preview.notes).length}{' '}
            {t('notes', 'ملاحظات')}
          </span>
          <Button onPress={() => combine(preview)}>{t('Merge', 'ادمج')}</Button>
          <ConfirmImport
            action={t('Replace', 'استبدل')}
            question={t('Replace browser progress with this backup?', 'تستبدل التقدم بالنسخة دي؟')}
            onConfirm={() => {
              try {
                store.replace(preview)
                setPreview(undefined)
                setMessage(t('Progress restored', 'رجعنا التقدم'))
              } catch {
                setMessage(t('Cannot restore', 'مش قادرين نرجع النسخة'))
              }
            }}
          />
          <Button variant="ghost" onPress={() => setPreview(undefined)}>
            {t('Cancel', 'إلغاء')}
          </Button>
        </div>
      )}
      {message && (
        <Alert role="status">
          <Alert.Content>{message}</Alert.Content>
        </Alert>
      )}
    </section>
  )
}

export function ProgressPage() {
  const { progress, course, t } = useStudy()
  const day = currentSession(course.sessions, progress.level, progress)
  const { next } = sessionStatus(day, progress)
  const complete = isComplete(day, progress)
  const recent = Object.keys(progress.recent)
    .filter((id) => course.assets[id])
    .sort((a, b) => progress.recent[b] - progress.recent[a])
    .slice(0, 6)
  return (
    <div className="stack">
      <div className="grid gap-4 md:grid-cols-2">
        <Goal />
        <section className="panel stack">
          <h2>{t('Up next', 'الخطوة الجاية')}</h2>
          <div>
            <Activity
              kind={complete ? 'review' : course.assets[next.ids[0]].kind}
              to={complete ? '/finish/' + day.level : '/day/' + day.key + '/' + next.key}
              title={complete ? t('Final review') : t(next.title)}
              description={complete ? day.level : day.level + ' · ' + t(day.lesson.title)}
            />
            <Activity
              kind="cards"
              to="/flashcards"
              title={t('Flashcards')}
              description={
                Object.keys(progress.cards).length + ' ' + t('cards started', 'كارت بدأت فيهم')
              }
            />
            <Activity
              kind="notes"
              to="/notebook"
              title={t('Notebook', 'كشكولي')}
              description={t('My notes and corrections', 'ملاحظاتي وتصحيحاتي')}
            />
          </div>
        </section>
      </div>
      <ActivityHeatmap />
      <div className="grid gap-4 sm:grid-cols-2">
        {['A1', 'A2'].map((level) => {
          const sessions = course.sessions.filter((day) => day.level === level)
          if (!sessions.length) return null
          const finished = sessions.filter((d) => isComplete(d, progress)).length
          const tasks = sessions.flatMap((d) => d.tasks)
          const checked = tasks.filter((task) => progress.steps.includes(task.key)).length
          return (
            <section className="panel stack" key={level}>
              <div className="between">
                <h2>
                  <Link className="text-accent" to={'/path/' + level}>
                    {level} · {t(level === 'A1' ? 'Beginner' : 'Elementary')}
                  </Link>
                </h2>
                <Chip color="accent" variant="soft">
                  <bdi>
                    {finished} / {sessions.length}
                  </bdi>{' '}
                  {t('sessions', 'جلسة')}
                </Chip>
              </div>
              <StudyProgress
                value={(100 * checked) / tasks.length}
                aria-label={level + ' · ' + t('required tasks', 'مهمة مطلوبة')}
              />
              <p>
                {checked} / {tasks.length} {t('required tasks', 'مهمة مطلوبة')}
              </p>
            </section>
          )
        })}
      </div>
      {recent.length > 0 && (
        <section className="panel stack">
          <h2>{t('Recently opened')}</h2>
          {recent.map((id) => (
            <Link className="text-link" to={'/file/' + id} key={id}>
              {course.assets[id].name}
            </Link>
          ))}
        </section>
      )}
      <Passport />
      <Transfer />
    </div>
  )
}
