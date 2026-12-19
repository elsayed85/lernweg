export type Tool = 'green' | 'blue' | 'erase'
type Stroke = { tool: Tool; points: number[][] }
export type Paper = { strokes: Stroke[]; redo: Stroke[] }

// Pack two 12-bit coordinates and 8-bit pressure into four bytes per point.
const tools: Tool[] = ['green', 'blue', 'erase']
const fixed = (n: number) => Math.max(0, Math.min(4095, Math.round(n * 4095)))
export function encodeInk(paper: Paper) {
  return paper.strokes.map((stroke) => {
    let bytes = ''
    for (const [x, y, pressure] of stroke.points) {
      const a = fixed(x),
        b = fixed(y)
      bytes += String.fromCharCode(
        a >> 4,
        ((a & 15) << 4) | (b >> 8),
        b & 255,
        Math.round(pressure * 255),
      )
    }
    return tools.indexOf(stroke.tool) + btoa(bytes)
  })
}
export function readInk(lines: string[]): Paper {
  return {
    redo: [],
    strokes: lines.map((line) => {
      const data = atob(line.slice(1))
      const points: number[][] = []
      for (let i = 0; i < data.length; i += 4) {
        const middle = data.charCodeAt(i + 1)
        points.push([
          ((data.charCodeAt(i) << 4) | (middle >> 4)) / 4095,
          (((middle & 15) << 8) | data.charCodeAt(i + 2)) / 4095,
          data.charCodeAt(i + 3) / 255,
        ])
      }
      return { tool: tools[Number(line[0])], points }
    }),
  }
}
