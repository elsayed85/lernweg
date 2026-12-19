import './ink.css'
import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointer } from 'react'
import { Button } from '@heroui/react'
import { Eraser, PenLine, Undo2, Redo2, Trash2 } from 'lucide-react'
import { getStroke } from 'perfect-freehand'
import { IconAction } from '../ui/IconAction'
import { useStudy } from '../ui/context'

import type { Paper, Tool } from './ink'
type Stroke = Paper['strokes'][number]
function paint(canvas: HTMLCanvasElement, stroke: Stroke, last = true) {
  const ctx = canvas.getContext('2d')!
  const erasing = stroke.tool === 'erase'
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  const outline = getStroke(
    stroke.points.map(([x, y, p]) => [x * w, y * h, p]),
    {
      size: erasing ? 24 : 3.6,
      thinning: erasing ? 0 : 0.62,
      streamline: 0.32,
      smoothing: 0.55,
      simulatePressure: false,
      last,
    },
  )
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
  ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over'
  ctx.fillStyle = stroke.tool === 'blue' ? '#315cc4' : '#144b41'
  ctx.beginPath()
  for (const [x, y] of outline) ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fill()
}

function redraw(canvas: HTMLCanvasElement, paper: Paper) {
  const ratio = Math.min(devicePixelRatio || 1, 3)
  canvas.width = Math.round(canvas.clientWidth * ratio)
  canvas.height = Math.round(canvas.clientHeight * ratio)
  for (const stroke of paper.strokes) paint(canvas, stroke)
}

export function InkPad({ paper, onChange }: { paper: Paper; onChange?: (paper: Paper) => void }) {
  const { t } = useStudy()
  const ref = useRef<HTMLCanvasElement>(null)
  const active = useRef<{ id: number; stroke: Stroke; before: HTMLCanvasElement } | null>(null)
  const [tool, setTool] = useState<Tool>('green')
  const [penOnly, setPenOnly] = useState(() => localStorage.getItem('lernweg.penOnly') === 'true')
  const [, refresh] = useState(0)
  const frame = useRef(0)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => redraw(canvas, paper))
    observer.observe(canvas)
    redraw(canvas, paper)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [paper])

  function renderStroke(last = false) {
    const current = active.current
    const canvas = ref.current
    if (!current || !canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.resetTransform()
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(current.before, 0, 0, canvas.width, canvas.height)
    paint(canvas, current.stroke, last)
  }
  function move(e: ReactPointer<HTMLCanvasElement>) {
    const current = active.current
    if (!current || current.id !== e.pointerId) return
    const box = e.currentTarget.getBoundingClientRect()
    const events = e.nativeEvent.getCoalescedEvents?.()
    for (const p of events?.length ? events : [e.nativeEvent]) {
      current.stroke.points.push([
        (p.clientX - box.left) / box.width,
        (p.clientY - box.top) / box.height,
        p.pointerType === 'pen' ? Math.max(0.14, p.pressure) : 0.55,
      ])
    }
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => renderStroke())
  }
  function start(e: ReactPointer<HTMLCanvasElement>) {
    if (
      active.current ||
      (penOnly && e.pointerType !== 'pen') ||
      (e.button !== 0 && e.button !== 5)
    )
      return
    e.preventDefault()
    const canvas = e.currentTarget
    canvas.setPointerCapture(e.pointerId)
    const before = document.createElement('canvas')
    before.width = canvas.width
    before.height = canvas.height
    before.getContext('2d')!.drawImage(canvas, 0, 0)
    active.current = {
      id: e.pointerId,
      stroke: { tool: e.button === 5 ? 'erase' : tool, points: [] },
      before,
    }
    move(e)
  }
  function finish(e: ReactPointer<HTMLCanvasElement>) {
    const current = active.current
    if (!current || current.id !== e.pointerId) return
    cancelAnimationFrame(frame.current)
    renderStroke(true)
    paper.strokes.push(current.stroke)
    paper.redo = []
    active.current = null
    onChange?.(paper)
    refresh((n) => n + 1)
  }
  function edit(action: 'undo' | 'redo' | 'clear') {
    if (active.current) return
    if (action === 'clear') {
      paper.redo = paper.strokes.reverse()
      paper.strokes = []
    } else {
      const [from, to] =
        action === 'undo' ? [paper.strokes, paper.redo] : [paper.redo, paper.strokes]
      const stroke = from.pop()
      if (stroke) to.push(stroke)
    }
    redraw(ref.current!, paper)
    onChange?.(paper)
    refresh((n) => n + 1)
  }
  return (
    <div className="ink-pad">
      <div className="ink-tools">
        {(['green', 'blue', 'erase'] as const).map((id, i) => (
          <IconAction
            key={id}
            label={
              [t('Green pen', 'قلم أخضر'), t('Blue pen', 'قلم أزرق'), t('Eraser', 'أستيكة')][i]
            }
            aria-pressed={tool === id}
            onPress={() => setTool(id)}
          >
            {id === 'erase' ? (
              <Eraser size={18} />
            ) : (
              <PenLine color={id === 'blue' ? '#315cc4' : '#11624d'} size={18} />
            )}
          </IconAction>
        ))}
        <span />
        <IconAction
          label={t('Undo stroke', 'ارجع خطوة')}
          isDisabled={!paper.strokes.length}
          onPress={() => edit('undo')}
        >
          <Undo2 size={18} />
        </IconAction>
        <IconAction
          label={t('Redo stroke', 'عيد الخطوة')}
          isDisabled={!paper.redo.length}
          onPress={() => edit('redo')}
        >
          <Redo2 size={18} />
        </IconAction>
        <IconAction
          label={t('Clear page', 'امسح الصفحة')}
          isDisabled={!paper.strokes.length}
          onPress={() => edit('clear')}
        >
          <Trash2 size={17} />
        </IconAction>
        <Button
          variant={penOnly ? 'primary' : 'ghost'}
          size="sm"
          aria-pressed={penOnly}
          onPress={() => {
            localStorage.setItem('lernweg.penOnly', String(!penOnly))
            setPenOnly(!penOnly)
          }}
        >
          {t('Pen only', 'قلم بس')}
        </Button>
      </div>
      <canvas
        ref={ref}
        aria-label={t('German handwriting pad', 'مساحة لكتابة الألماني')}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      />
    </div>
  )
}
