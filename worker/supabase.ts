import { secretKey, type Env } from './env'
import { HttpError } from './http'

/** New sb_secret_ keys are not JWTs and go in apikey only; legacy service_role keys also need a bearer token. */
const serviceHeaders = (env: Env): Record<string, string> => {
  const key = secretKey(env)!
  return key.startsWith('sb_') ? { apikey: key } : { apikey: key, authorization: `Bearer ${key}` }
}

/** Calls a SQL function. Errors raised with a "FORM:" prefix are safe to show to people. */
export async function rpc<T>(env: Env, name: string, args: Record<string, unknown> = {}): Promise<T> {
  const response = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { ...serviceHeaders(env), 'content-type': 'application/json' },
    body: JSON.stringify(args),
  })
  const text = await response.text()
  if (!response.ok) {
    let error: { message?: string; code?: string } = {}
    try {
      error = JSON.parse(text)
    } catch {
      /* non-JSON error body */
    }
    if (error.message?.startsWith('FORM:')) throw new HttpError(409, error.message.slice(5))
    if (error.code === '23505') throw new HttpError(409, 'That slug, SKU or code is already in use.')
    if (error.code === '23514') throw new HttpError(400, 'A value is outside the allowed range.')
    console.error('rpc failed', name, response.status, error.code, error.message)
    throw new HttpError(502, 'The store database is unavailable. Try again shortly.')
  }
  return (text ? JSON.parse(text) : null) as T
}

export type AuthUser = { id: string; email?: string; phone?: string; user_metadata?: { name?: string; full_name?: string } }
export type Session = { access_token: string; refresh_token: string; expires_in: number; user: AuthUser }

export async function authToken(env: Env, grant: 'password' | 'refresh_token' | 'pkce', body: Record<string, string>) {
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: secretKey(env)!, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  return response.ok ? ((await response.json()) as Session) : null
}

export async function authUser(env: Env, accessToken: string) {
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: secretKey(env)!, authorization: `Bearer ${accessToken}` },
  })
  return response.ok ? ((await response.json()) as AuthUser) : null
}

export async function uploadImage(env: Env, path: string, body: ArrayBuffer, contentType: string) {
  const response = await fetch(`${env.SUPABASE_URL}/storage/v1/object/product-images/${path}`, {
    method: 'POST',
    headers: { ...serviceHeaders(env), 'content-type': contentType, 'cache-control': 'max-age=31536000' },
    body,
  })
  if (!response.ok) {
    console.error('upload failed', response.status, await response.text())
    throw new HttpError(502, 'Image upload failed. Check the product-images bucket.')
  }
  return `${env.SUPABASE_URL}/storage/v1/object/public/product-images/${path}`
}

/** Turns Supabase Auth failures into messages that do not reveal whether an account exists. */
async function authError(response: Response): Promise<never> {
  const error = (await response.json().catch(() => ({}))) as { error_code?: string; msg?: string }
  if (response.status === 429) throw new HttpError(429, 'Too many emails or attempts. Wait a while and try again.')
  if (error.error_code === 'weak_password') throw new HttpError(400, 'Choose a stronger password.')
  if (error.error_code === 'same_password') throw new HttpError(400, 'Choose a password you have not used before.')
  if (error.error_code === 'otp_expired') throw new HttpError(401, 'That code is wrong or has expired. Request a new one.')
  if (error.error_code === 'phone_provider_disabled' || error.error_code === 'otp_disabled') throw new HttpError(503, 'Phone sign-in is not available right now.')
  if (error.error_code === 'sms_send_failed') throw new HttpError(502, 'We could not send the code. Try again or use another way to sign in.')
  if (error.error_code === 'signup_disabled') throw new HttpError(503, 'New accounts are not open yet. You can still check out as a guest.')
  if (response.status === 401 || response.status === 403) throw new HttpError(401, 'That link has expired. Request a new one.')
  console.error('auth failed', response.status, error.error_code, error.msg)
  throw new HttpError(502, 'Accounts are unavailable right now. Try again shortly.')
}

const authPost = (env: Env, path: string, body: unknown, accessToken?: string, method = 'POST') =>
  fetch(`${env.SUPABASE_URL}/auth/v1/${path}`, {
    method,
    headers: { apikey: secretKey(env)!, 'content-type': 'application/json', ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}) },
    body: JSON.stringify(body),
  })

/** Returns a session, or null when the address must be confirmed by email first. */
export async function authSignUp(env: Env, input: { email: string; password: string; name: string }, redirect: string) {
  const response = await authPost(env, `signup?redirect_to=${encodeURIComponent(redirect)}`, {
    email: input.email,
    password: input.password,
    data: { name: input.name },
  })
  if (!response.ok) {
    const copy = response.clone()
    const error = (await copy.json().catch(() => ({}))) as { error_code?: string }
    if (error.error_code === 'user_already_exists') return null
    return authError(response)
  }
  const data = (await response.json()) as Partial<Session>
  return data.access_token ? (data as Session) : null
}

export async function authRecover(env: Env, email: string, redirect: string) {
  const response = await authPost(env, `recover?redirect_to=${encodeURIComponent(redirect)}`, { email })
  if (!response.ok) await authError(response)
}

export async function authUpdatePassword(env: Env, accessToken: string, password: string) {
  const response = await authPost(env, 'user', { password }, accessToken, 'PUT')
  if (!response.ok) await authError(response)
}

export async function authSignOut(env: Env, accessToken: string) {
  await authPost(env, 'logout?scope=local', {}, accessToken)
}

/** Which optional sign-in methods are switched on in the Supabase project. */
export async function authProviders(env: Env) {
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: secretKey(env)! } })
  const data = response.ok ? ((await response.json()) as { external?: { google?: boolean; phone?: boolean } }) : {}
  return { google: Boolean(data.external?.google), phone: Boolean(data.external?.phone) }
}

export async function authSendOtp(env: Env, phone: string, channel: 'sms' | 'whatsapp') {
  const response = await authPost(env, 'otp', { phone, channel, create_user: true })
  if (!response.ok) await authError(response)
}

export async function authVerifyOtp(env: Env, phone: string, token: string) {
  const response = await authPost(env, 'verify', { type: 'sms', phone, token })
  if (!response.ok) await authError(response)
  return (await response.json()) as Session
}
