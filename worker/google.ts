import type { Env } from './env'
import { getCookie } from './http'
import { CUSTOMER, sessionCookies } from './session'
import { authToken } from './supabase'

const VERIFIER = 'form_pkce'

const base64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Lax, not Strict: the browser must send this when Google and Supabase redirect back. */
const verifierCookie = (request: Request, value: string, maxAge: number) =>
  `${VERIFIER}=${value}; Max-Age=${maxAge}; Path=/api/account; HttpOnly; SameSite=Lax${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`

function redirect(location: string, cookies: string[]) {
  const headers = new Headers({ location, 'cache-control': 'no-store' })
  for (const cookie of cookies) headers.append('set-cookie', cookie)
  return new Response(null, { status: 302, headers })
}

/** Step 1: send the shopper to Google with a PKCE challenge. */
export async function startGoogle(request: Request, env: Env) {
  const url = new URL(request.url)
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
  const target = new URL(`${env.SUPABASE_URL}/auth/v1/authorize`)
  // The dev server forwards the browser's Host, so this is the address the shopper is using.
  target.search = new URLSearchParams({
    provider: 'google',
    redirect_to: `${url.origin}/api/account/google/callback`,
    code_challenge: challenge,
    code_challenge_method: 's256',
  }).toString()
  return redirect(target.toString(), [verifierCookie(request, verifier, 600)])
}

/** Step 2: swap the one-time code for a session. Tokens never reach the page. */
export async function finishGoogle(request: Request, env: Env) {
  const code = new URL(request.url).searchParams.get('code')
  const verifier = getCookie(request, VERIFIER)
  const clear = verifierCookie(request, '', 0)
  const session = code && verifier ? await authToken(env, 'pkce', { auth_code: code, code_verifier: verifier }) : null
  if (!session) {
    const message = new URLSearchParams({ error: 'google', error_description: 'Google sign-in did not complete. Please try again.' })
    return redirect(`/#${message}`, [clear])
  }
  return redirect('/#/account', [clear, ...sessionCookies(request, CUSTOMER, session).getSetCookie()])
}
