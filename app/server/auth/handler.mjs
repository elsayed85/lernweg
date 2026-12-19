export function authHandler(sessions) {
  return async (req, res) => {
    const fail = (status) => res.writeHead(status).end()
    if (req.url !== '/api/auth/session') return fail(404)
    if (req.method === 'GET') {
      const user = sessions.read(req)
      if (!user) return fail(401)
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(user))
    }
    if (req.method === 'POST') {
      const user = await sessions.exchange(req)
      if (!user) return fail(401)
      sessions.set(res, user)
      return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(user))
    }
    if (req.method === 'DELETE') {
      sessions.clear(res)
      return res.writeHead(204).end()
    }
    return fail(405)
  }
}
