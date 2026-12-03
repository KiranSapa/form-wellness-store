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

export type Session = { access_token: string; refresh_token: string; expires_in: number; user: { id: string; email?: string } }

export async function authToken(env: Env, grant: 'password' | 'refresh_token', body: Record<string, string>) {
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
  return response.ok ? ((await response.json()) as { id: string; email?: string }) : null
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
