import { buttonVariants, EmptyState } from '@heroui/react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStudy } from '../ui/context'
import { currentSession } from '../study/plan'

export function EmptyCollection({ notes = false }: { notes?: boolean }) {
  const { course, progress, t } = useStudy()
  const current = currentSession(course.sessions, progress.level, progress)
  return (
    <EmptyState className="panel collection-intro">
      <svg aria-hidden="true" width="216" height="118" viewBox="0 0 216 118">
        <circle cx="102" cy="64" r="52" fill="#e1f4e9" />
        <circle cx="133" cy="36" r="17" fill="#ffcd66" />
        <path
          fill="#b1dccc"
          d="M28 100V73h11V55h18v25h15V62h24v38m33 0V75h13V59h17v14h19V63h11v37"
        />
        <path d="m68 79 3-47 4 47M71 33V8" stroke="#196c58" fill="#196c58" />
        <path d="M71 8v10" stroke="#de8249" />
        <circle cx="71" cy="34" r="7" fill="#468c74" />
        <path d="M64 34h14" stroke="#fff0d5" />
        <path d="m85 21 5 3 6-4m5-7 4 2 4-3" fill="none" stroke="#448670" />
        <path d="M17 99h182" stroke="#206a54" strokeLinecap="round" />
        <path fill="#116b54" d="M49 60q32-10 59 7 24-17 59-7v43q-34-6-59 7-25-13-59-7Z" />
        <path
          fill="#fff8e8"
          stroke="#175544"
          strokeLinejoin="round"
          d="M55 54q34-6 53 11 19-17 53-11v42q-35-5-53 9-18-14-53-9Z"
        />
        <path
          d="M108 65v40M65 66q17-1 31 6M65 75q17-1 31 6M65 84q10-1 18 2M120 74q13-7 31-7M120 83q13-7 31-7"
          fill="none"
          stroke="#93b9a6"
        />
        {notes ? (
          <g transform="rotate(35 141 61)">
            <rect x="136" y="29" width="10" height="51" fill="#fdb736" rx="2" />
            <path d="M136 80h10l-5 12Z" fill="#ad6a37" />
            <path d="M136 36h10" stroke="#326d5b" />
          </g>
        ) : (
          <path d="M132 54q5-1 13-2v29l-7-5-6 6Z" fill="#e57846" />
        )}
      </svg>
      <h2>
        {notes
          ? t('Your first note', 'أول ملاحظة ليك')
          : t('Keep useful materials close', 'خلّي مصادرك المفضلة قريبة')}
      </h2>
      <p>
        {notes
          ? t(
              'Write a phrase from today’s lesson. You can revisit it here alongside your corrections.',
              'اكتب جملة من درس النهارده. هتلاقيها هنا مع تصحيحاتك.',
            )
          : t(
              'Use the bookmark on a book, recording or lesson resource to save it here.',
              'دوس على علامة الحفظ في أي كتاب أو تسجيل أو ملف من الدرس عشان تلاقيه هنا.',
            )}
      </p>
      <Link className={buttonVariants()} to={notes ? '/day/' + current.key + '#notes' : '/library'}>
        {notes ? t('Write a note', 'اكتب ملاحظة') : t('Browse library', 'تصفّح المكتبة')}{' '}
        <ArrowRight className="forward" size={16} />
      </Link>
    </EmptyState>
  )
}
