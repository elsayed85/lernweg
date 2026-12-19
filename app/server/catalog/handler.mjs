import { gzipSync } from 'node:zlib'
import { buildCourse } from './build.ts'

export function catalogHandler(readFile, previews = false) {
  async function read(name) {
    const bytes = await readFile('/content/' + name + '.json')
    return JSON.parse(bytes.toString('utf8'))
  }
  // One immutable release per process. Concurrent requests share the first build.
  let pending
  async function load() {
    const plain = Buffer.from(JSON.stringify(await buildCourse(read, previews)))
    return { plain, gzip: gzipSync(plain) }
  }
  function catalog() {
    pending ??= load().catch((error) => {
      pending = undefined
      throw error
    })
    return pending
  }
  // Start warming the private index before the first browser navigation.
  void catalog().catch(() => console.error('Course index unavailable. Will retry on request.'))
  return async (req, res) => {
    try {
      const data = await catalog()
      const gzip = /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')
      const body = gzip ? data.gzip : data.plain
      if (gzip) res.setHeader('Content-Encoding', 'gzip')
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Content-Length': body.length,
        Vary: 'Accept-Encoding',
      })
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(503).end()
    }
  }
}
