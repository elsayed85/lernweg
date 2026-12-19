// Physical PDF positions, checked against each contents page. H&S repeats printed page 61.
const hs = [
  7, 9, 10, 11, 11, 13, 15, 16, 19, 19, 21, 23, 25, 29, 31, 33, 35, 37, 41, 44, 48, 49, 51, 53, 55,
  57, 59, 61, 64, 64, 68, 70, 72, 73,
]
const tracks = [
  2, 5, 7, 9, 11, 12, 13, 16, 17, 19, 21, 23, 25, 27, 30, 31, 33, 35, 37, 39, 41, 42, 44, 46, 48,
  49, 50, 51, 53, 54, 55, 56, 58, 59,
]
const ls = [
  5, 8, 10, 11, 12, 13, 14, 16, 18, 21, 23, 25, 28, 32, 35, 38, 40, 42, 44, 49, 52, 55, 58, 61, 65,
  66, 70, 74, 77, 80, 83,
]
const names =
  'A1 A2 A3 A4 B1 B2 B3 B4 B5 C1 C2 C3 C4 D1 D2 D3 E1 E2 E3 F1 F2 F3 F4 G1 G2 G3 G4 H1 H2 H3 H4'.split(
    ' ',
  )
const units = [7, 21, 33, 45, 57, 69, 81, 93, 105, 117, 128]
export const sessions = Array.from({ length: 37 }, (_, i) => {
  const tasks = []
  if (i < 17) {
    for (let j = i * 2; j < i * 2 + 2; j++)
      tasks.push({
        id: 'HS',
        pdf: hs[j],
        track: tracks[j],
        label: 'Hören & Sprechen · Exercise ' + (j + 1),
      })
    for (let j = i * 2; j < Math.min(i * 2 + 2, ls.length); j++)
      tasks.push({ id: 'LS', pdf: ls[j] + 2, label: 'Lesen & Schreiben · ' + names[j] })
  } else {
    const unit = Math.floor((i - 17) / 2),
      start = units[unit],
      end = units[unit + 1] - 1,
      mid = Math.floor((start + end) / 2)
    const second = (i - 17) % 2
    tasks.push({
      id: 'TA',
      pdf: second ? mid + 1 : start,
      label:
        'Themen Aktuell · Unit ' +
        (unit + 1) +
        ' · pp. ' +
        (second ? mid + 1 : start) +
        '–' +
        (second ? end : mid),
    })
  }
  return tasks.map((t, j) => ({
    ...t,
    key: 'session-' + (i + 1) + '-' + j,
    url:
      '/book/A1-' +
      t.id +
      '?pdf=' +
      t.pdf +
      '&session=' +
      (i + 1) +
      (t.track ? '&track=' + t.track : ''),
  }))
})
