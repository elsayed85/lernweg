import { homedir } from 'node:os'
import { flashcardHandler } from './catalog/flashcards.mjs'
import { runRenderer, previewHandler } from './media/previews.mjs'
import { searchHandler } from './catalog/search.mjs'
import { indexCache } from './catalog/indexes.mjs'
import { releaseReader } from './media/release.mjs'
import { coverHandler } from './media/covers.mjs'
import { catalogHandler } from './catalog/handler.mjs'
import { createPool } from './progress/database.mjs'
import { postgresProgress } from './progress/repository.mjs'
import { progressHandler } from './progress/handler.mjs'
import { authHandler } from './auth/handler.mjs'
import { developmentSessions, oauthSessions } from './auth/session.mjs'
import http from 'node:http'
import { realpath } from 'node:fs/promises'
import { serveFile } from './media/files.mjs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectCourse, proxyCourse } from './media/remote.mjs'
const root = fileURLToPath(new URL('../', import.meta.url))
try {
  process.loadEnvFile(resolve(root, '../.env'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
const { PORT = 4173, HOST = '127.0.0.1' } = process.env
const protectedRuntime =
  process.env.NODE_ENV === 'production' || !['127.0.0.1', '::1'].includes(HOST)
const sessions = protectedRuntime
  ? oauthSessions({
      issuer: process.env.AUTH_ISSUER,
      audience: process.env.AUTH_AUDIENCE ?? 'https://api.sayedstack.com',
      secret: process.env.AUTH_SESSION_SECRET,
    })
  : developmentSessions()
const authenticate = authHandler(sessions)
const configuredRoot = process.env.LERNWEG_DATA_ROOT
if (!configuredRoot && process.env.NODE_ENV === 'production')
  throw Error('Production requires LERNWEG_DATA_ROOT on the VPS.')
if (configuredRoot && !configuredRoot.startsWith('/'))
  throw Error('LERNWEG_DATA_ROOT must be absolute')
const dataRoot = configuredRoot && (await realpath(configuredRoot))
const origin = dataRoot ? null : await connectCourse()
const read = releaseReader(dataRoot, origin)
const flashcards = flashcardHandler(
  process.env.LERNWEG_STUDY_ROOT ??
    (!dataRoot && process.env.NODE_ENV !== 'production' && ['127.0.0.1', '::1'].includes(HOST)
      ? resolve(homedir(), '.local/share/lernweg')
      : null),
)
const search = searchHandler(read)
const indexes = indexCache(read)
const python = process.env.LERNWEG_PDF_PYTHON
const render =
  origin?.renderPage ??
  (python && ((id, page) => runRenderer(python, ['-B', '-', id, page], dataRoot)))
const previews = render && previewHandler(render)
const catalog = catalogHandler(indexes.read, Boolean(previews))
void indexes.warm()
const covers = coverHandler(read)
const pool = process.env.LERNWEG_DATABASE_URL ? createPool(process.env.LERNWEG_DATABASE_URL) : null
const progress = pool ? progressHandler(postgresProgress(pool)) : null
const server = http
  .createServer(async (req, res) => {
    const fail = (status) => res.writeHead(status).end()
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (req.url === '/health' && ['GET', 'HEAD'].includes(req.method))
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"status":"ok"}')
    if (req.url === '/api/auth/session') return authenticate(req, res)
    if (
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return fail(403)
    const learner = sessions.read(req)
    const requestedPath = decodeURIComponent(req.url.split('?')[0])
    const publicFile =
      ['/', '/auth/callback'].includes(requestedPath) || requestedPath.startsWith('/assets/')
    if (!learner && !publicFile) return fail(401)
    if (req.url === '/api/progress') return progress ? progress(req, res, learner.sub) : fail(404)
    if (!['HEAD', 'GET'].includes(req.method)) return fail(405)
    try {
      const path = requestedPath
      if (path.startsWith('/api/pdf/'))
        return previews && req.method === 'GET' ? previews(path, res) : fail(404)
      if (path === '/classic.html') return res.writeHead(302, { Location: '/' }).end()
      if (path === '/api/search') return search(req, res)
      if (path.startsWith('/api/flashcards') || path.startsWith('/api/transcripts/'))
        return await flashcards(req, res, path)
      if (path === '/api/course') return catalog(req, res)
      if (path.startsWith('/api/covers/'))
        return covers(req, res, path.slice('/api/covers/'.length))
      const content = path.startsWith('/content/'),
        cover = path.startsWith('/covers/')
      if (
        !path.startsWith('/') ||
        path.includes('\\') ||
        path.includes('\0') ||
        path.split('/').some((p) => p.startsWith('.'))
      )
        return fail(403)
      if (content || cover) {
        if (
          !/^\/(content|covers)\/[a-zA-Z0-9_./-]+$/.test(path) ||
          path.endsWith('/') ||
          path.includes('//')
        )
          return fail(404)
        if (indexes.handles(req, path)) return indexes.serve(path, res)
        if (origin) return proxyCourse(req, res, cover ? '/public' + path : path, origin)
      }
      return await serveFile(req, res, path === '/auth/callback' ? '/' : path, { root, dataRoot })
    } catch {
      fail(404)
    }
  })
  .listen(+PORT, HOST, function () {
    console.log(`Lernweg http://${HOST}:${this.address().port}`)
  })
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => {
    server.close()
    server.closeAllConnections()
    origin?.close()
    void pool?.end()
  })
