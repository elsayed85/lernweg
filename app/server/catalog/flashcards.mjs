import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { gzip } from 'node:zlib'
import { promisify } from 'node:util'

const compress = promisify(gzip)

// Only the deck, pronunciation clips and timed text are exposed. The source archives and drafts stay private.
export function flashcardHandler(root) {
  let cached
  return async (req, res, path) => {
    const fail = () => res.writeHead(404).end()
    if (!root) return fail()
    const transcript = /^\/api\/transcripts\/([0-9a-f]{20})$/.exec(path)
    if (transcript) {
      const data = await readFile(join(root, 'transcripts', transcript[1] + '.json'))
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      return res.end(data)
    }
    const audio = /^\/api\/flashcards\/audio\/([a-f0-9]{40})$/.exec(path)
    if (audio) {
      const body = await readFile(join(root, 'sources', 'audio', 'lw-' + audio[1] + '.ogg'))
      res.writeHead(200, { 'Content-Type': 'audio/ogg', 'Content-Length': body.length })
      return res.end(body)
    }
    if (path !== '/api/flashcards') return fail()
    const file = join(root, 'flashcards.json')
    const { mtimeMs } = await stat(file)
    if (cached?.mtimeMs !== mtimeMs) {
      const raw = await readFile(file)
      cached = { mtimeMs, raw, compressed: await compress(raw) }
    }
    const useGzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '')
    const body = useGzip ? cached.compressed : cached.raw
    if (useGzip) res.setHeader('Content-Encoding', 'gzip')
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': body.length,
      Vary: 'Accept-Encoding',
    })
    res.end(body)
  }
}
