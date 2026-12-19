import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'

const script = readFileSync(new URL('./render-page.py', import.meta.url))
export function runRenderer(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      command,
      args,
      { cwd, encoding: 'buffer', timeout: 12000, maxBuffer: 4 * 1024 * 1024 },
      (error, bytes) => {
        if (error || !bytes.length) reject(Error('PDF page unavailable'))
        else resolve(bytes)
      },
    )
    child.stdin.on('error', reject)
    child.stdin.end(script)
  })
}

export function previewHandler(render) {
  const pages = new Map()
  const waiting = []
  let running = 0
  async function load(id, page) {
    if (running >= 4) await new Promise((resolve) => waiting.push(resolve))
    running++
    try {
      return await render(id, page)
    } finally {
      running--
      waiting.shift()?.()
    }
  }
  return async (path, res) => {
    const match = /^\/api\/pdf\/([a-f0-9]{20})\/([1-9]\d{0,3})$/.exec(path)
    if (!match) return res.writeHead(404).end()
    let pending = pages.get(path)
    if (!pending) {
      if (waiting.length >= 16) return res.writeHead(503).end()
      pending = load(match[1], match[2])
      pending.catch(() => pages.delete(path))
    }
    pages.delete(path)
    pages.set(path, pending)
    if (pages.size > 24) pages.delete(pages.keys().next().value)
    try {
      const bytes = await pending
      res
        .writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': bytes.length })
        .end(bytes)
    } catch {
      res.writeHead(503).end()
    }
  }
}
