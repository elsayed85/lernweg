import { gzipSync } from 'node:zlib'

// Only immutable release indexes may occupy this process cache. Media streams separately.
const names = [
  'study-map',
  'practice',
  'assignments',
  'daily',
  'lesson-index',
  'source-index',
  'youtube',
  'page-sizes',
  'films',
  'supplements',
  'card-references',
  'checklists',
]
const indexes = new Set(names.map((name) => '/content/' + name + '.json'))

export function indexCache(read) {
  const cache = new Map()
  function get(path) {
    if (!cache.has(path)) {
      const pending = read(path).then((plain) => ({ plain, gzip: gzipSync(plain) }))
      cache.set(path, pending)
      pending.catch(() => cache.delete(path))
    }
    return cache.get(path)
  }
  return {
    read: async (path) => (await get(path)).plain,
    handles: (req, path) =>
      indexes.has(path) &&
      req.method === 'GET' &&
      !req.headers.range &&
      /\bgzip\b/.test(req.headers['accept-encoding'] ?? ''),
    async serve(path, res) {
      try {
        const { gzip } = await get(path)
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
          'Content-Length': gzip.length,
          Vary: 'Accept-Encoding',
        })
        res.end(gzip)
      } catch {
        res.writeHead(503).end()
      }
    },
    warm: () => Promise.allSettled([...indexes].map(get)),
  }
}
