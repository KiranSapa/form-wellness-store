import type { Env } from './env'
import { getCookie } from './http'
import { authToken, authUser, type AuthUser, type Session } from './supabase'

type CookieJar = { access: string; refresh: string; path: string; maxAge: number }

/** Separate cookies, so a shopper session and an admin session never stand in for each other. */
export const ADMIN: CookieJar = { access: 'form_admin', refresh: 'form_admin_refresh', path: '/api/admin', maxAge: 60 * 60 * 12 }
export const CUSTOMER: CookieJar = { access: 'form_user', refresh: 'form_user_refresh', path: '/api', maxAge: 60 * 60 * 24 * 30 }

function cookies(request: Request, jar: CookieJar, access: string, refresh: string, accessAge: number, refreshAge: number) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  const base = `; Path=${jar.path}; HttpOnly; SameSite=Strict${secure}`
  const headers = new Headers()
  headers.append('set-cookie', `${jar.access}=${access}; Max-Age=${accessAge}${base}`)
  headers.append('set-cookie', `${jar.refresh}=${refresh}; Max-Age=${refreshAge}${base}`)
  return headers
}

export const sessionCookies = (request: Request, jar: CookieJar, session: Session) =>
  cookies(request, jar, session.access_token, session.refresh_token, session.expires_in, jar.maxAge)

export const clearCookies = (request: Request, jar: CookieJar) => cookies(request, jar, '', '', 0, 0)

/** Resolves the signed-in user, refreshing an expired access token. headers must be sent with the response. */
export async function readSession(request: Request, env: Env, jar: CookieJar): Promise<{ user: AuthUser | null; headers: Headers }> {
  const access = getCookie(request, jar.access)
  const user = access ? await authUser(env, access) : null
  if (user) return { user, headers: new Headers() }
  const refresh = getCookie(request, jar.refresh)
  const session = refresh ? await authToken(env, 'refresh_token', { refresh_token: refresh }) : null
  if (session) return { user: session.user, headers: sessionCookies(request, jar, session) }
  // Drop cookies that no longer work.
  return { user: null, headers: access || refresh ? clearCookies(request, jar) : new Headers() }
}
