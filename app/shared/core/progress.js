const lists = ['done', 'saved', 'studied']
const maps = ['time', 'lastVideo', 'notes', 'page', 'recent', 'scroll', 'focus']
export function normalize(raw, assets, lessons, strict = false) {
  const check = (ok) => {
    if (!ok) throw Error('The backup contains invalid progress data.')
  }
  const known = (dict, id) => typeof id === 'string' && Object.hasOwn(dict, id)
  check(raw && typeof raw === 'object' && !Array.isArray(raw))
  const out = { level: raw.level ?? 'A1' }
  check(['A1', 'A2'].includes(out.level))
  if (known(lessons, raw.last)) out.last = raw.last
  for (const k of lists) {
    const ids = raw[k] ?? []
    check(Array.isArray(ids) && ids.every((id) => typeof id === 'string'))
    out[k] = [...new Set(ids.filter((id) => known(k === 'done' ? lessons : assets, id)))]
  }
  for (const k of maps) {
    const pairs = raw[k] ?? {}
    check(pairs && typeof pairs === 'object' && !Array.isArray(pairs))
    out[k] = {}
    for (const [id, value] of Object.entries(pairs)) {
      const lesson = known(lessons, id)
      if (k === 'focus') {
        if (!lesson || !known(assets, value)) continue
      } else if (k === 'lastVideo') {
        if (!lesson || !lessons[id].assets.includes(value) || assets[value]?.kind !== 'video')
          continue
      } else if (k === 'notes') {
        check(typeof value === 'string' && value.length <= 20000)
        if (!lesson && !known(assets, id)) continue
      } else {
        check(Number.isSafeInteger(value) && value >= 0)
        const taskPage = ['page', 'scroll'].includes(k) && /^A[12]-[1-9]\d?-\d+$/.test(id)
        if (!taskPage && !known(assets, id)) continue
      }
      out[k][id] = value
    }
  }
  const steps = raw.steps ?? []
  check(
    Array.isArray(steps) &&
      steps.every(
        (k) => typeof k === 'string' && /^A[12]-(?:[1-9][0-9]?|review)-[0-9]{1,3}$/.test(k),
      ),
  )
  out.steps = [...new Set(steps)]
  for (const [k, pattern] of [
    ['sessions', /^session-(?:[1-9]|[12]\d|3[0-7])-[0-3]$/],
    ['practice', /^A[12]-[0-9]{1,2}:[A-Za-z0-9_-]{1,60}$/],
    ['recalled', /^a[12]-[0-9]{2}\/(1|3|7|14|30)$/],
  ]) {
    const list = raw[k] ?? []
    check(Array.isArray(list) && list.every((id) => typeof id === 'string' && pattern.test(id)))
    out[k] = [...new Set(list)]
  }
  for (const k of ['started', 'journal']) {
    const map = raw[k] ?? {}
    check(typeof map === 'object' && !Array.isArray(map))
    out[k] = {}
    for (const [key, value] of Object.entries(map)) {
      if (k === 'started')
        check(known(lessons, key) && Number.isSafeInteger(value) && value >= 0 && value < 100000)
      else
        check(
          /^A[12]-[0-9]{1,2}:(words|mistakes|writing|drill|listen-[a-f0-9]{20})$/.test(key) &&
            typeof value === 'string' &&
            value.length <= 20000,
        )
      out[k][key] = value
    }
  }
  // The shared progress schema checks the FSRS payload on import and on load.
  out.words = raw.words ?? {}
  out.activity = {}
  for (const [day, points] of Object.entries(raw.activity ?? {})) {
    check(/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isSafeInteger(points) && points >= 0)
    out.activity[day] = Math.min(9999, points)
  }
  out.milestones = raw.milestones ?? {}
  out.ink = raw.ink === undefined ? {} : raw.ink
  out.cards = raw.cards === undefined ? {} : raw.cards
  out.coach = {}
  out.listens = {}
  for (const name of ['coach', 'listens']) {
    const map = raw[name] ?? {}
    check(map && typeof map === 'object' && !Array.isArray(map))
    for (const [key, row] of Object.entries(map)) {
      if (name === 'listens') {
        check(
          known(assets, key) &&
            assets[key].kind === 'audio' &&
            Number.isInteger(row) &&
            row >= 0 &&
            row <= 4,
        )
        out.listens[key] = row
      } else {
        check(/^A1-(?:[1-9]|[1-4]\d|50):(?:[0-5]|s\d{1,3})$/.test(key))
        check(
          Number.isSafeInteger(row?.at) &&
            row.at >= 0 &&
            typeof row.again === 'boolean' &&
            Number.isInteger(row.stage) &&
            row.stage >= 0 &&
            row.stage <= 5,
        )
        out.coach[key] = { at: row.at, again: row.again, stage: row.stage }
      }
    }
  }
  out.work = {}
  const work = raw.work ?? {}
  check(typeof work === 'object' && !Array.isArray(work))
  for (const [key, row] of Object.entries(work)) {
    const [lesson, book, page, label, ...rest] = key.split(':')
    check(
      !rest.length &&
        ['AB', 'KB'].includes(book) &&
        /^[1-9]\d{0,2}$/.test(page) &&
        /^(page|[0-9a-z.-]{1,12})$/i.test(label || ''),
    )
    check(
      typeof row?.answer === 'string' &&
        row.answer.length <= 20000 &&
        typeof row.done === 'boolean',
    )
    if (known(lessons, lesson)) out.work[key] = { answer: row.answer, done: row.done }
  }
  if (strict)
    check(
      [...lists, ...maps.filter((k) => k !== 'focus'), 'level'].every((k) => Object.hasOwn(raw, k)),
    )
  return out
}
export function decode(text, assets, lessons) {
  const file = JSON.parse(text)
  if (file?.app !== 'Lernweg' || file.version !== 1)
    throw Error('Choose a Lernweg version 1 JSON backup.')
  return normalize(file.progress, assets, lessons, true)
}
export function merge(local, incoming) {
  const result = { ...local, steps: [...new Set([...local.steps, ...incoming.steps])] }
  for (const k of lists) result[k] = [...new Set([...local[k], ...incoming[k]])]
  for (const k of maps) result[k] = { ...local[k], ...incoming[k] }
  for (const [id, note] of Object.entries(local.notes)) {
    const other = incoming.notes[id]
    if (!other || note.includes(other)) result.notes[id] = note
    else if (note && !other.includes(note)) result.notes[id] = note + '\n\n— Imported —\n' + other
  }
  for (const [id, stamp] of Object.entries(local.recent))
    if (stamp > (incoming.recent[id] || 0)) {
      result.recent[id] = stamp
      for (const k of ['time', 'page', 'scroll']) if (id in local[k]) result[k][id] = local[k][id]
    }
  for (const k of ['practice', 'recalled', 'sessions'])
    result[k] = [...new Set([...local[k], ...incoming[k]])]
  result.started = { ...incoming.started }
  for (const [key, day] of Object.entries(local.started))
    result.started[key] = Math.min(day, result.started[key] ?? day)
  result.journal = { ...local.journal, ...incoming.journal }
  for (const [key, note] of Object.entries(local.journal)) {
    const remote = incoming.journal[key]
    if (!remote) result.journal[key] = note
    else if (!remote.includes(note))
      result.journal[key] = note.includes(remote) ? note : note + '\n\n— Imported —\n' + remote
  }
  result.listens = { ...local.listens }
  for (const [id, n] of Object.entries(incoming.listens))
    result.listens[id] = Math.max(result.listens[id] || 0, n)
  result.milestones = { ...incoming.milestones, ...local.milestones }
  result.activity = { ...incoming.activity }
  for (const [day, points] of Object.entries(local.activity))
    result.activity[day] = Math.max(points, result.activity[day] ?? 0)
  result.words = { ...local.words }
  for (const [id, entry] of Object.entries(incoming.words ?? {}))
    if (!result.words[id] || entry.at > result.words[id].at) result.words[id] = entry
  result.ink = { ...local.ink }
  for (const [id, entry] of Object.entries(incoming.ink || {}))
    if (!result.ink[id] || entry.at > result.ink[id].at) result.ink[id] = entry
  result.cards = { ...local.cards }
  for (const [id, remote] of Object.entries(incoming.cards || {})) {
    const mine = result.cards[id]
    if (!mine) result.cards[id] = remote
    else {
      const latest = remote.last_review > mine.last_review ? remote : mine
      const events = new Map([...mine.history, ...remote.history].map((event) => [event[0], event]))
      result.cards[id] = { ...latest, history: [...events.values()].sort((a, b) => a[0] - b[0]) }
    }
  }
  result.coach = { ...local.coach }
  for (const [id, row] of Object.entries(incoming.coach))
    if (!result.coach[id] || row.at > result.coach[id].at) result.coach[id] = row
  for (const [key, row] of Object.entries(result.coach)) {
    const topic = key.split(':s')[1]
    if (topic && row.again) result.steps = result.steps.filter((k) => k !== 'A1-review-' + topic)
  }
  result.work = { ...local.work, ...incoming.work }
  for (const [key, row] of Object.entries(local.work)) {
    const other = incoming.work[key]
    if (!other) continue
    const answer =
      !row.answer || other.answer.includes(row.answer)
        ? other.answer
        : !other.answer || row.answer.includes(other.answer)
          ? row.answer
          : row.answer + '\n\n— Imported —\n' + other.answer
    result.work[key] = { answer, done: row.done || other.done }
  }
  if (!result.last) result.last = incoming.last
  return result
}
