import lessons from '../a1-lessons.json' with { type: 'json' }
import guides from '../a1-guides.json' with { type: 'json' }
import type { Session } from '../contracts/course.ts'

const expanded = lessons.map((lesson, index) => {
  const id = index > 1 ? 'a1-' + String(index - 1).padStart(2, '0') : ''
  const addition = guides[id as keyof typeof guides]
  return addition ? { ...lesson, ...addition } : lesson
})

export function a1Lesson(day?: Session) {
  if (day?.level !== 'A1') return
  const unit = day.lesson.number ? day.lesson.number + 1 : day.number - 1
  return expanded[unit]
}

// The lesson index points at the start of a lesson. These exercises start
// on a later page in the same volume. The audit checks the printed headings.
// Encode lettered subparts as tenths, so 3c comes before 4.
const turns: Record<number, number[]> = {
  1: [7],
  2: [3.3],
  4: [4],
  5: [6],
  7: [8],
  10: [3, 5],
  13: [9],
  19: [8],
  23: [3],
}
export function transcriptPage(lesson: number, start: number, name: string) {
  const match = /^Lektion (\d+), (\d+)([abc]?)/.exec(name)
  if (!match || Number(match[1]) !== lesson) return
  const task = Number(match[2]) + ' abc'.indexOf(match[3]) / 10
  return start + (turns[lesson] ?? []).filter((point) => task >= point).length
}

// Apply edits to a newly loaded copy, leaving private source releases untouched.
// Only match the exact original so a revised publisher or teacher version wins.
export function revisePractice(data: {
  packs: {
    cue?: string
    model?: string
    write?: string
    example: string
  }[]
  readings?: { A1?: string[][] }
}) {
  const foundations = data.packs[1]
  if (foundations?.cue === 'Greet a teacher and introduce yourself.') {
    foundations.cue = 'Say one sentence each with ich, du and wir.'
    foundations.model = 'Ich wohne in Berlin. Du wohnst in Bonn. Wir lernen Deutsch.'
    foundations.write = 'Write one sentence with ich, one with du and one with wir.'
    foundations.example = 'Ich lerne Deutsch. Du lernst Englisch. Wir lernen zusammen.'
  }
  const wishes = data.packs[18]
  if (wishes?.example === 'Ich will Deutsch lernen. Ich möchte in Wien arbeiten.')
    wishes.example = 'Ich will Deutsch lernen. Ich möchte nämlich in Wien arbeiten.'
  const train = data.readings?.A1?.[3]
  if (train?.[2] === 'Was hat die Person gekauft? Wie spät war der Zug?')
    train[2] = 'Was hat die Person gekauft? Wie viel Verspätung hatte der Zug?'
}
