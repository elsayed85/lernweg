// Track numbers are one-based. Hören und Sprechen CD 2 follows the 34 tracks of CD 1.
const listening = {
  6: 2,
  14: 6,
  20: 11,
  27: 15,
  39: 24,
  46: 29,
  52: 33,
  70: 41,
  80: 46,
  90: 50,
  98: 55,
  106: 59,
}
const tests = {
  'A1-test': [
    1, 6, 12, 13, 17, 21, 22, 26, 30, 31, 35, 36, 40, 41, 46, 47, 51, 52, 57, 61, 62, 67, 72, 76,
  ],
  'A2-test': [
    1, 2, 8, 10, 11, 12, 13, 14, 15, 16, 21, 27, 28, 33, 34, 39, 41, 43, 49, 50, 51, 54, 58, 59,
  ],
}
// Physical PDF pages, followed by the first listening track.
export const mocks = {
  'A1-fit': [[95, 57]],
  'A2-fit': [[104, 44]],
  'A2-goethe': [
    [139, 39],
    [157, 43],
    [175, 47],
  ],
  'A2-telc': [
    [135, 39],
    [150, 53],
    [165, 67],
  ],
}
export function firstTrack(id, printed, pdf) {
  if (id === 'A2-HS') return listening[printed]
  if (tests[id] && printed >= 4 && printed <= 75) return tests[id][Math.floor((printed - 4) / 3)]
  return mocks[id]?.find(([p]) => p === pdf)?.[1]
}
