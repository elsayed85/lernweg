// Each pair is two consecutive study days, in the order of the Arabic tables.
// V = video and vocabulary, G = grammar, L = listening, C = Kommunikation,
// B = Arbeitsbuch, F = Film Stationen, S = both supplementary skills books.
const pairs = {
  A1: [
    'VG CBL',
    'VL CB',
    'VL CBF',
    'VL CB',
    'VL CB',
    'VG CBFL',
    'VG CBL',
    'VG CBL',
    'VG CBFL',
    'VG CBL',
    'VG CBL',
    'VGC BFL',
    'VG CBL',
    'VL CB',
    'VL CBF',
    'VL CB',
    'VL CB',
    'VG CBLF',
    'VG CBL',
    'VG CBL',
    'VG CBLF',
    'VG CBL',
    'VL CB',
    'VG CBLF',
  ],
  A2: [
    'VGL CBS',
    'VGL CBS',
    'VGL CBF',
    'VGL CBS',
    'VL CBS',
    'VGL CBF',
    'VGL CBS',
    'VG CBL',
    'VGL CBF',
    'VGL CBS',
    'VG CBL',
    'VGL CBF',
    'VGL CBS',
    'VG CBL',
    'VGL CBF',
    'VGL CBS',
    'VC BL',
    'VGL CBF',
    'VGL CBS',
    'VL CBS',
    'VGL CBF',
    'VGL CBS',
    'VGL CBS',
    'VGL CBF',
  ],
}
const skills = {
  1: ['6–11', '5–8'],
  2: ['14–18', '9–11'],
  4: ['20–24', '12–18'],
  5: ['27–30', '19–25'],
  7: ['39–43', '30–37'],
  10: ['46–49', '38–43'],
  13: ['52–57', '44–47'],
  16: ['70–75', '56–65'],
  19: ['80–87', '66–73'],
  20: ['90–95', '74–81'],
  22: ['98–103', '82–89'],
  23: ['106–112', '90–94'],
}
export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
export function timetable(level, assignments, groups) {
  const days = [],
    a1 = level === 'A1'
  function add(id, page, tasks) {
    const index = days.length,
      week = 1 + Math.floor(index / 6)
    const key = level + '-' + (index + 1)
    // Keep the original listening completion key when restoring the missing A2 lesson 23 grammar row.
    const order = key === 'A2-45' ? [0, 1, 3, 2] : null
    days.push({
      key,
      id,
      page,
      week,
      day: weekdays[index % 6],
      tasks: tasks.map((t, i) => ({ ...t, key: key + '-' + (order ? order[i] : i) })),
    })
  }
  if (a1) {
    const id = 'a1-foundations'
    for (const part of [1, 2])
      add(id, 5, [
        { title: 'Watch Foundations · Part ' + part, activity: 'lesson', part },
        {
          title: 'Study grammar · ' + (part === 1 ? '1–5' : '6–11'),
          file: assignments[id].handout,
          page: part === 1 ? 1 : 6,
        },
      ])
  }
  for (const [index, pair] of pairs[level].entries()) {
    const n = index + 1,
      id = level.toLowerCase() + '-' + String(n).padStart(2, '0')
    const a = assignments[id],
      [ab, kb] = groups[id].workbook
    const volume = n <= 12 ? 1 : 2
    const start = a1 && n === 16 ? 33 : !a1 && n === 12 ? 89 : ab.first
    const end = ab.first + ab.pages.length - 1
    const audio = !a1 && n === 12 ? 9 : n
    const film = a1 ? n - 2 + '–' + n : n / 3
    const tasks = {
      V: [
        { title: 'Watch Lesson ' + n, activity: 'lesson' },
        {
          title: a1 ? 'Memorise lesson vocabulary' : 'Memorise vocabulary · ' + a.vocabulary,
          ...(a1 ? { detail: 'Lesson sheet · Original plan pp. ' + a.vocabulary } : {}),
          activity: 'vocabulary',
        },
      ],
      G: [{ title: 'Study grammar · ' + a.grammar, file: a.handout, page: a.pdf }],
      C: [
        {
          title: 'Memorise Kommunikation',
          detail: 'Kursbuch ' + volume + ' · p. ' + (kb.first + 3),
          book: 'KB',
          page: kb.first + 3,
        },
      ],
      B: [
        {
          title: 'Solve workbook exercises',
          detail: 'Arbeitsbuch ' + volume + ' · pp. ' + start + '–' + end,
          book: 'AB',
          page: start,
          note:
            a1 && [7, 11].includes(n)
              ? 'Scan missing p. ' + (n === 7 ? 56 : 87) + '. Replacement practice included.'
              : !a1 && n === 12
                ? 'The plan includes p. 89 from Lesson 11.'
                : a1 && n === 16
                  ? 'The plan starts at p. 33.'
                  : '',
        },
      ],
      L: [
        {
          title: 'Listen to Lesson ' + audio,
          detail: 'Each track in order, at least 4×',
          activity: 'listening',
          other: audio !== n ? 'a2-09' : null,
          note: audio !== n ? 'The PDF specifies Lesson 9.' : '',
        },
      ],
      F: [
        {
          title: 'Watch Film Stationen · ' + film,
          film: n / 3,
          detail: 'Watch online · Transcript included',
        },
        {
          title: 'Answer the film questions',
          detail: 'Kursbuch ' + volume + ' · p. ' + (kb.first + 5),
          book: 'KB',
          page: kb.first + 5,
        },
      ],
      S: [
        {
          title: 'Hören und Sprechen',
          detail: 'Solve pp. ' + skills[n]?.[0],
          supplement: 'A2-HS',
          page: parseInt(skills[n]?.[0]),
        },
        {
          title: 'Lesen und Schreiben',
          detail: 'Solve pp. ' + skills[n]?.[1],
          supplement: 'A2-LS',
          page: parseInt(skills[n]?.[1]),
        },
      ],
    }
    pair.split(' ').forEach((codes, i) =>
      add(
        id,
        a.page + Number(a1 && n === 5 && i === 1),
        [...codes].flatMap((c) => tasks[c]),
      ),
    )
  }
  return days
}
export const completed = (state, d) => d.tasks.every((t) => state.steps.includes(t.key))
export function materialLink(task, d, assets) {
  if (task.external)
    return Object.values(assets).find((a) => a.kind === 'link' && a.url.includes(task.external))
      ?.url
  const query = new URLSearchParams({ day: d.key })
  if (task.page) query.set('page', task.page)
  if (task.supplement) return '#book/' + task.supplement + '?' + query
  if (task.film) return '#film/' + d.key
  if (task.file) return '#file/' + task.file + '?' + query
  if (task.part) query.set('part', task.part)
  if (task.book) query.set('book', task.book)
  return '#lesson/' + (task.other || d.id) + '/' + (task.activity || 'workbook') + '?' + query
}
