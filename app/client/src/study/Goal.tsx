import { Button, Dropdown, ProgressCircle } from '@heroui/react'
import { useEffect, useState } from 'react'

import { Pencil, Check, Target } from 'lucide-react'
import './session-plan.css'
import { dayKey, weekOf } from './plan'
import { useStudy } from '../ui/context'

function timeKey(date: Date) {
  return 'lernweg.study.' + dayKey(date)
}
function elapsed(date: Date) {
  return Number(localStorage.getItem(timeKey(date))) || 0
}

// Count visible study time only. Flush partial intervals when leaving an activity.
export function useStudyTimer() {
  useEffect(() => {
    let since = performance.now()
    function flush() {
      const now = performance.now()
      const date = new Date()
      const seconds = Math.min(10, (now - since) / 1000)
      since = now
      if (seconds > 0) localStorage.setItem(timeKey(date), String(elapsed(date) + seconds))
    }
    let timer: number | undefined
    function visibility() {
      if (timer !== undefined) {
        window.clearInterval(timer)
        flush()
        timer = undefined
      }
      if (!document.hidden) {
        since = performance.now()
        timer = window.setInterval(flush, 5000)
      }
    }
    visibility()
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
      if (timer !== undefined) {
        window.clearInterval(timer)
        flush()
      }
    }
  }, [])
}
export function GoalPicker() {
  const { setGoal, goal, t } = useStudy()
  const label = t('Edit daily goal', 'غيّر هدفك')
  return (
    <Dropdown>
      <Button variant="ghost" isIconOnly aria-label={label}>
        <Pencil size={17} />
      </Button>
      <Dropdown.Popover placement="bottom end" className="w-48">
        <Dropdown.Menu aria-label={label} onAction={(key) => setGoal(Number(key))}>
          {[15, 25, 35, 45, 60].map((n) => (
            <Dropdown.Item key={n} id={n} textValue={n + ' ' + t('min', 'دقيقة')}>
              {n} {t('min', 'دقيقة')}
              {goal === n && <Check size={16} className="ms-auto text-accent" />}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
export function Goal() {
  const { goal, t, rtl } = useStudy()
  const [now] = useState(() => new Date())
  const minutes = Math.floor(elapsed(now) / 60)
  const percent = Math.min(100, Math.floor((minutes * 100) / goal))
  return (
    <section className="panel daily-goal">
      <div className="between">
        <h2>{t('Daily goal', 'هدف النهارده')}</h2>
        <GoalPicker />
      </div>
      <div className="goal-number">
        <ProgressCircle
          className="goal-ring"
          value={percent}
          aria-label={t('Daily goal', 'هدف النهارده')}
        >
          <ProgressCircle.Track>
            <ProgressCircle.TrackCircle />
            <ProgressCircle.FillCircle />
          </ProgressCircle.Track>
          <Target size={31} />
        </ProgressCircle>
        <div>
          <b>{minutes}</b>
          <strong>
            {' '}
            / {goal} {t('min', 'دقيقة')}
          </strong>
          <p>
            {minutes >= goal
              ? t('Goal reached!', 'وصلت لهدفك!')
              : t('Study time today', 'وقت مذاكرتك النهارده')}
          </p>
        </div>
      </div>
      <div className="week">
        {weekOf(now).map((day) => {
          const done = elapsed(day) >= goal * 60
          return (
            <div
              key={dayKey(day)}
              className={done ? 'reached' : dayKey(day) === dayKey(now) ? 'current' : ''}
              title={day.toLocaleDateString()}
            >
              {day.toLocaleDateString(rtl ? 'ar-EG' : 'en', { weekday: rtl ? 'short' : 'narrow' })}
              <span>{done ? <Check size={16} /> : day.getDate()}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
