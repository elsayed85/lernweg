const issuer = (import.meta.env.VITE_AUTH_ISSUER || 'https://auth.sayedstack.com').replace(
  /\/$/,
  '',
)
const clientId = import.meta.env.VITE_AUTH_CLIENT_ID || 'lernweg'
const audience = import.meta.env.VITE_AUTH_AUDIENCE || 'https://api.sayedstack.com'
const redirectUri = location.origin + '/auth/callback'

export interface AuthUser {
  sub: string
  name?: string
  login?: string
  picture?: string
  exp?: number
}

function base64url(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function establish(accessToken: string) {
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + accessToken },
  })
  if (!response.ok) throw Error('session')
  return (await response.json()) as AuthUser
}

async function token(body: URLSearchParams) {
  const response = await fetch(issuer + '/token', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  if (!response.ok) return null
  return (await response.json()) as { access_token: string }
}

async function refreshSession() {
  const result = await token(
    new URLSearchParams({ grant_type: 'refresh_token', client_id: clientId }),
  )
  return result ? establish(result.access_token) : null
}

async function callback() {
  const parameters = new URLSearchParams(location.search)
  const expectedState = sessionStorage.getItem('lernweg.oauth.state')
  const verifier = sessionStorage.getItem('lernweg.oauth.verifier')
  if (
    parameters.get('error') ||
    !expectedState ||
    parameters.get('state') !== expectedState ||
    parameters.get('iss') !== issuer ||
    !parameters.get('code') ||
    !verifier
  )
    throw Error('callback')
  const result = await token(
    new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      code: parameters.get('code')!,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  )
  if (!result) throw Error('exchange')
  const user = await establish(result.access_token)
  const destination = sessionStorage.getItem('lernweg.oauth.return') || '#/'
  sessionStorage.removeItem('lernweg.oauth.state')
  sessionStorage.removeItem('lernweg.oauth.verifier')
  sessionStorage.removeItem('lernweg.oauth.return')
  history.replaceState(null, '', '/' + destination)
  return user
}

export async function authenticate(): Promise<AuthUser | null> {
  if (location.pathname === '/auth/callback') return callback()
  const existing = await fetch('/api/auth/session')
  if (existing.ok) {
    const user = (await existing.json()) as AuthUser
    if (!user.exp || user.exp > Date.now() / 1000 + 90) return user
  }
  if ('locks' in navigator)
    return navigator.locks.request('lernweg-auth-refresh', { mode: 'exclusive' }, refreshSession)
  return refreshSession()
}

export function keepSessionAlive() {
  const renew = () => {
    if (document.visibilityState === 'visible') void refreshSession().catch(console.error)
  }
  const timer = window.setInterval(renew, 8 * 60 * 1000)
  document.addEventListener('visibilitychange', renew)
  return () => {
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', renew)
  }
}

export async function signIn() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = base64url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  )
  const state = base64url(crypto.getRandomValues(new Uint8Array(24)))
  sessionStorage.setItem('lernweg.oauth.state', state)
  sessionStorage.setItem('lernweg.oauth.verifier', verifier)
  sessionStorage.setItem('lernweg.oauth.return', location.hash || '#/')
  const parameters = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    scope: 'account',
    resource: audience,
  })
  location.assign(issuer + '/authorize?' + parameters)
}

export async function signOut() {
  await fetch('/api/auth/session', { method: 'DELETE' })
  await fetch(issuer + '/revoke', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId }),
  }).catch(() => undefined)
  location.assign('/')
}
