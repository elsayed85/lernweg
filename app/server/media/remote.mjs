import { runRenderer } from './previews.mjs'
import { spawn } from 'node:child_process'
import { randomBytes, randomInt } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import http from 'node:http'
import { setTimeout as delay } from 'node:timers/promises'

// Only the development process opens SSH. Production mounts this release directly.
const release = '2026-12-18-7db8257fa0c1'
export async function connectCourse() {
  const { LERNWEG_SSH_HOST: host, LERNWEG_SSH_KEY: key } = process.env
  if (!host || host.startsWith('-'))
    throw Error('Set LERNWEG_SSH_HOST in .env to access the remote course.')
  const directory = mkdtempSync('/tmp/lernweg-')
  const socketPath = directory + '/origin'
  const port = randomInt(20000, 50000)
  const password = randomBytes(32).toString('hex')
  // rclone only listens on VPS loopback, with a per-session password sent over stdin.
  const command = `
 set -eu
 cd "$HOME/lernweg-data/releases/${release}"
 test -s content/practice.json
 read -r RCLONE_PASS
 export RCLONE_USER=study RCLONE_PASS
 rclone serve http . --config /dev/null --addr 127.0.0.1:${port} --vfs-cache-mode off &
 pid=$!
 trap 'kill "$pid" 2>/dev/null || true' EXIT
 read -r stop || true
 `
  const ssh = spawn(
    'ssh',
    [
      '-M',
      '-S',
      directory + '/control',
      '-C',
      '-q',
      '-T',
      '-o',
      'BatchMode=yes',
      '-o',
      'StrictHostKeyChecking=yes',
      '-o',
      'ExitOnForwardFailure=yes',
      '-o',
      'ConnectTimeout=10',
      '-o',
      'ServerAliveInterval=20',
      '-o',
      'ServerAliveCountMax=2',
      ...(key ? ['-i', key] : []),
      '-L',
      socketPath + ':127.0.0.1:' + port,
      host,
      command,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const options = { socketPath, auth: 'study:' + password, agent: false }
  ssh.stdin.on('error', () => {})
  ssh.stdin.write(password + '\n')
  let closed = false
  function close() {
    if (closed) return
    closed = true
    ssh.stdin.end()
    rmSync(directory, { recursive: true, force: true })
  }
  process.once('exit', close)
  ssh.on('error', close)
  ssh.on('exit', () => {
    if (!closed) console.error('Course connection closed. Restart the app to reconnect.')
    close()
  })
  for (let i = 0; i < 40 && !closed; i++) {
    await delay(350)
    const ready = await new Promise((done) => {
      const req = http.request(
        { ...options, path: '/content/practice.json', method: 'HEAD' },
        (res) => {
          res.resume()
          done(res.statusCode === 200)
        },
      )
      req.setTimeout(2000, () => req.destroy())
      req.on('error', () => done(false))
      req.end()
    })
    if (ready)
      return {
        options,
        close,
        renderPage(id, page) {
          return runRenderer('ssh', [
            '-T',
            '-S',
            directory + '/control',
            '-o',
            'ProxyCommand=false',
            '-o',
            'BatchMode=yes',
            host,
            `cd "$HOME/lernweg-data/releases/${release}" && PYTHONPATH="$HOME/.cache/lernweg/pdf-5.15.2-13.0.0" python3 -B - ${id} ${page}`,
          ])
        },
      }
  }
  close()
  throw Error('VPS course unavailable. Check SSH and the release directory.')
}

export function proxyCourse(req, res, path, origin) {
  const headers = req.headers.range ? { Range: req.headers.range } : {}
  const upstream = http.request(
    { ...origin.options, path, method: req.method, headers },
    (response) => {
      for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges']) {
        if (response.headers[h]) res.setHeader(h, response.headers[h])
      }
      response.on('error', () => res.destroy())
      res.writeHead(response.statusCode)
      response.pipe(res)
    },
  )
  upstream.setTimeout(60000, () => upstream.destroy())
  upstream.on('error', () => {
    if (res.headersSent) return res.destroy()
    res.writeHead(503).end('Course storage unavailable. Restart the local server.')
  })
  res.on('close', () => upstream.destroy())
  upstream.end()
}
