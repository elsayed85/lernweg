import { createHmac, timingSafeEqual } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'

const encoder = new TextEncoder()
const cookieName = '__Host-lernweg_session'
const encode = (value) => Buffer.from(value).toString('base64url')
const decode = (value) => Buffer.from(value, 'base64url').toString()

function cookie(req, name) {
  const prefix = name + '='
  return (req.headers.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length)
}

export function oauthSessions({ issuer, audience, secret }) {
  if (!issuer || !secret) throw Error('Production requires AUTH_ISSUER and AUTH_SESSION_SECRET.')
  const authority = new URL(issuer)
  const jwks = createRemoteJWKSet(new URL('/jwks.json', authority))
  const sign = (payload) => createHmac('sha256', secret).update(payload).digest('base64url')
  const serialize = (claims) => {
    const body = encode(
      JSON.stringify({
        sub: claims.sub,
        name: claims.name,
        login: claims.login,
        picture: claims.picture,
        exp: claims.exp,
      }),
    )
    return body + '.' + sign(body)
  }
  const read = (req) => {
    const value = cookie(req, cookieName)
    if (!value) return null
    const [body, signature, extra] = value.split('.')
    if (!body || !signature || extra) return null
    const expected = sign(body)
    if (
      signature.length !== expected.length ||
      !timingSafeEqual(encoder.encode(signature), encoder.encode(expected))
    )
      return null
    try {
      const claims = JSON.parse(decode(body))
      if (
        typeof claims.sub !== 'string' ||
        typeof claims.exp !== 'number' ||
        claims.exp <= Math.floor(Date.now() / 1000)
      )
        return null
      return claims
    } catch {
      return null
    }
  }
  const set = (res, claims) => {
    const seconds = Math.max(1, claims.exp - Math.floor(Date.now() / 1000))
    res.setHeader(
      'Set-Cookie',
      `${cookieName}=${serialize(claims)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`,
    )
  }
  const clear = (res) =>
    res.setHeader('Set-Cookie', `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`)
  const exchange = async (req) => {
    const match = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')
    if (!match) return null
    try {
      const { payload } = await jwtVerify(match[1], jwks, {
        issuer: authority.href.replace(/\/$/, ''),
        audience,
        typ: 'at+jwt',
      })
      if (
        typeof payload.sub !== 'string' ||
        typeof payload.exp !== 'number' ||
        typeof payload.scope !== 'string' ||
        !payload.scope.split(' ').includes('account')
      )
        return null
      return payload
    } catch {
      return null
    }
  }
  return { read, set, clear, exchange }
}

export function developmentSessions() {
  const user = { sub: 'development', name: 'Local learner', login: 'local' }
  return {
    read: () => user,
    exchange: async () => user,
    set: () => {},
    clear: () => {},
  }
}
