import { progressSchema } from '../../shared/contracts/progress.ts'

export function progressHandler(repository) {
  // The gateway verifies the OAuth session. Never trust a client-supplied learner ID.
  return async (req, res, learner) => {
    const fail = (code) => res.writeHead(code).end()
    if (req.url !== '/api/progress') return fail(404)
    try {
      let snapshot
      if (req.method === 'GET') {
        snapshot = await repository.read(learner)
      } else if (req.method === 'PUT') {
        if (req.headers['content-type'] !== 'application/json') return fail(415)
        const match = /^"(\d{1,9})"$/.exec(req.headers['if-match'] ?? '')
        if (!match) return fail(428)
        const buffers = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 8000000) return fail(413)
          buffers.push(chunk)
        }
        let input
        try {
          input = JSON.parse(Buffer.concat(buffers).toString())
        } catch {
          return fail(400)
        }
        const checked = progressSchema.safeParse(input)
        if (!checked.success) return fail(422)
        snapshot = await repository.write(learner, Number(match[1]), checked.data)
        if (!snapshot) return fail(412)
      } else return fail(405)
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, no-store',
      })
      res.end(JSON.stringify(snapshot))
    } catch {
      fail(503)
    }
  }
}
