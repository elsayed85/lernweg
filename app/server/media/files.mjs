import { resolve, extname } from 'node:path'
import { stat, realpath } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
const types = {
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mjs: 'text/javascript',
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  json: 'application/json',
  pdf: 'application/pdf',
  txt: 'text/plain; charset=utf-8',
  mp4: 'video/mp4',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'video/webm',
}

export async function serveFile(req, res, path, { root, dataRoot }) {
  const fail = (status) => res.writeHead(status).end()
  const content = path.startsWith('/content/'),
    cover = path.startsWith('/covers/')
  const dir = content
    ? resolve(dataRoot, 'content')
    : cover
      ? resolve(dataRoot, 'public/covers')
      : resolve(root, 'dist')
  let file = resolve(
    dir,
    path === '/' ? 'index.html' : path.replace(/^\/(content\/|covers\/)?/, ''),
  )
  if (!file.startsWith(dir + '/') || !(await realpath(file)).startsWith(dir + '/')) return fail(403)
  const type = types[extname(file).slice(1).toLowerCase()] || 'application/octet-stream'
  if (path.startsWith('/assets/')) {
    // Only fingerprinted build outputs may be reused by the browser.
    res.setHeader('Cache-Control', 'private, max-age=31536000, immutable')
    if (/\.(m?js|css)$/.test(file)) {
      res.setHeader('Vary', 'Accept-Encoding')
      if (!req.headers.range && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
        res.setHeader('Content-Encoding', 'gzip')
        file += '.gz'
      }
    }
  }
  const info = await stat(file)
  if (!info.isFile()) return fail(404)
  const size = info.size,
    range = req.headers.range
  res.setHeader('Content-Type', type)
  res.setHeader('Accept-Ranges', 'bytes')
  let start = 0,
    end = size - 1
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (m) {
      start = m[1] ? +m[1] : Math.max(0, size - Number(m[2]))
      if (m[1] && m[2]) end = Math.min(end, +m[2])
    }
    if (!m || (!m[1] && !m[2]) || start > end) {
      res.setHeader('Content-Range', 'bytes */' + size)
      return fail(416)
    }
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
  }
  res.writeHead(range ? 206 : 200, { 'Content-Length': end - start + 1 })
  if (req.method === 'HEAD' || !size) return res.end()
  const stream = createReadStream(file, { start, end })
  res.on('close', () => stream.destroy())
  stream.on('error', () => res.destroy())
  stream.pipe(res)
}
