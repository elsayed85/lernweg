import { Button } from '@heroui/react'
import { Download, Flame, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Progress } from '../storage/progress'
import { localDay } from '../storage/progress'
import { useStudy } from '../ui/context'
import './activity-heatmap.css'

type Period = 'day' | 'week' | 'month' | 'year'

function keyFromDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => (index ? String(part).padStart(2, '0') : String(part)))
    .join('-')
}

function addPoint(points: Record<string, number>, key: string, amount = 1) {
  points[key] = (points[key] ?? 0) + amount
}

function normalizeDay(key: string) {
  const [year, month, day] = key.split('-')
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
}

export function activityByDay(progress: Progress) {
  const dated: Record<string, number> = {}
  for (const card of Object.values(progress.cards))
    for (const [, day] of card.history) addPoint(dated, normalizeDay(day))
  for (const item of Object.values(progress.words)) addPoint(dated, localDay(item.at))
  for (const item of Object.values(progress.coach)) addPoint(dated, localDay(item.at))
  for (const timestamp of Object.values(progress.milestones)) addPoint(dated, localDay(timestamp))
  for (const item of Object.values(progress.ink)) addPoint(dated, localDay(item.at))
  const points = { ...dated }
  for (const [day, count] of Object.entries(progress.activity))
    points[day] = Math.max(count, points[day] ?? 0)
  return points
}

function datesFor(period: Period, now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let days = period === 'day' ? 1 : period === 'week' ? 7 : period === 'month' ? 35 : 371
  if (period === 'week') end.setDate(end.getDate() + (6 - end.getDay()))
  const start = new Date(end)
  start.setDate(end.getDate() - days + 1)
  if (period === 'month') {
    start.setDate(start.getDate() - start.getDay())
    days = 35
  }
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}

function level(value: number) {
  if (!value) return 0
  if (value < 3) return 1
  if (value < 6) return 2
  if (value < 10) return 3
  return 4
}

function streak(points: Record<string, number>, now = new Date()) {
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!points[keyFromDate(cursor)]) cursor.setDate(cursor.getDate() - 1)
  let count = 0
  while (points[keyFromDate(cursor)]) {
    count++
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}

export function ActivityHeatmap() {
  const { progress, t, rtl } = useStudy()
  const [period, setPeriod] = useState<Period>('month')
  const points = useMemo(() => activityByDay(progress), [progress])
  const dates = datesFor(period)
  const visible = dates.filter((date) => date <= new Date())
  const total = visible.reduce((sum, date) => sum + (points[keyFromDate(date)] ?? 0), 0)
  const active = visible.filter((date) => points[keyFromDate(date)]).length
  const run = streak(points)
  const labels: [Period, string, string][] = [
    ['day', 'Day', 'يوم'],
    ['week', 'Week', 'أسبوع'],
    ['month', 'Month', 'شهر'],
    ['year', 'Year', 'سنة'],
  ]

  function download() {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1350
    const context = canvas.getContext('2d')!
    const dark = document.documentElement.classList.contains('dark')
    const background = dark ? '#0d0f12' : '#f7f9f6'
    const foreground = dark ? '#f2f4f7' : '#192f2c'
    const muted = dark ? '#a4abb5' : '#586d65'
    const shades = dark
      ? ['#252a30', '#173f35', '#1e6a51', '#2da477', '#58d6a3']
      : ['#e2eae5', '#bfe9d7', '#79d3ae', '#2fa879', '#086953']
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.direction = rtl ? 'rtl' : 'ltr'
    context.textAlign = rtl ? 'right' : 'left'
    const edge = rtl ? 1010 : 70
    context.fillStyle = foreground
    context.font = '700 64px Geist, Cairo, sans-serif'
    context.fillText('Lernweg', edge, 110)
    context.font = '650 42px Geist, Cairo, sans-serif'
    context.fillText(t('My German study rhythm', 'إيقاع مذاكرتي للألماني'), edge, 180)
    context.fillStyle = muted
    context.font = '500 27px Geist, Cairo, sans-serif'
    context.fillText(
      `${t(labels.find(([key]) => key === period)![1], labels.find(([key]) => key === period)![2])} · ${active} ${t('active days', 'يوم مذاكرة')} · ${total} ${t('study actions', 'خطوة')}`,
      edge,
      235,
    )
    context.fillText(`${run} ${t('day streak', 'يوم متواصل')} 🔥`, edge, 280)

    const columns = Math.ceil(dates.length / 7)
    const gap = period === 'year' ? 5 : 12
    const size = period === 'year' ? 13 : period === 'month' ? 54 : period === 'week' ? 90 : 180
    const chartWidth = columns * size + (columns - 1) * gap
    const chartHeight = Math.min(7, dates.length) * size + (Math.min(7, dates.length) - 1) * gap
    const left = (canvas.width - chartWidth) / 2
    const top = 410 + Math.max(0, (560 - chartHeight) / 2)
    dates.forEach((date, index) => {
      const column = Math.floor(index / 7)
      const row = index % 7
      context.fillStyle = shades[level(points[keyFromDate(date)] ?? 0)]
      context.beginPath()
      context.roundRect(
        left + column * (size + gap),
        top + row * (size + gap),
        size,
        size,
        Math.max(3, size * 0.18),
      )
      context.fill()
    })
    context.fillStyle = foreground
    context.font = '650 34px Geist, Cairo, sans-serif'
    context.fillText(t('Small steps become fluency.', 'الخطوات الصغيرة بتعمل طلاقة.'), edge, 1160)
    context.fillStyle = muted
    context.font = '500 24px Geist, Cairo, sans-serif'
    context.fillText(
      new Intl.DateTimeFormat(rtl ? 'ar-EG' : 'en', { dateStyle: 'long' }).format(new Date()),
      edge,
      1210,
    )
    context.fillText('lernweg · private study progress', edge, 1270)
    const link = document.createElement('a')
    link.download = `lernweg-${period}-${localDay()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <section className="panel stack activity-board" aria-labelledby="activity-title">
      <div className="between activity-heading">
        <div>
          <h2 id="activity-title">{t('Study activity', 'نشاط المذاكرة')}</h2>
          <p>
            {t(
              'Build a visible rhythm, one useful action at a time.',
              'ابني إيقاع واضح، خطوة مفيدة كل مرة.',
            )}
          </p>
        </div>
        <Share2 aria-hidden="true" />
      </div>
      <div className="period-picker" aria-label={t('Activity period', 'فترة النشاط')}>
        {labels.map(([key, en, ar]) => (
          <button key={key} aria-pressed={period === key} onClick={() => setPeriod(key)}>
            {t(en, ar)}
          </button>
        ))}
      </div>
      <div className="activity-summary">
        <span>
          <strong>{total}</strong>
          {t('study actions', 'خطوة')}
        </span>
        <span>
          <strong>{active}</strong>
          {t('active days', 'يوم مذاكرة')}
        </span>
        <span>
          <strong>{run}</strong>
          <Flame size={16} /> {t('day streak', 'يوم متواصل')}
        </span>
      </div>
      <div className="heatmap-scroll" dir="ltr">
        <div className="heatmap" data-period={period}>
          {dates.map((date) => {
            const key = keyFromDate(date)
            const count = points[key] ?? 0
            return (
              <span
                key={key}
                data-level={date > new Date() ? 0 : level(count)}
                title={`${new Intl.DateTimeFormat(rtl ? 'ar-EG' : 'en', { dateStyle: 'medium' }).format(date)} · ${count} ${t('study actions', 'خطوة')}`}
                aria-label={`${key}: ${count}`}
              />
            )
          })}
        </div>
      </div>
      <div className="activity-footer between">
        <small>
          {t(
            'Darker squares mean more completed study actions.',
            'المربعات الأغمق معناها خطوات مذاكرة أكتر.',
          )}
        </small>
        <Button variant="secondary" onPress={download}>
          <Download size={17} /> {t('Save Instagram image', 'نزّل صورة لإنستجرام')}
        </Button>
      </div>
    </section>
  )
}
