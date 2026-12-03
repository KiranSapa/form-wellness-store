import { ZodError } from 'zod'
import { accountRoutes } from './account'
import { adminRoutes } from './admin'
import { isConfigured, type Env } from './env'
import { HttpError, json } from './http'
import { storeRoutes } from './store'
import { rpc } from './supabase'

const LIMITED = ['/api/admin/login', '/api/account/login', '/api/account/signup', '/api/account/recover', '/api/account/otp', '/api/account/otp/verify', '/api/orders', '/api/quote']

async function handleApi(request: Request, env: Env, path: string) {
  const mutating = request.method !== 'GET' && request.method !== 'HEAD'
  if (mutating && path !== '/api/payments/webhook') {
    // CSRF defence in addition to SameSite=Strict cookies.
    const origin = request.headers.get('origin')
    if (origin && new URL(origin).host !== new URL(request.url).host) throw new HttpError(403, 'Cross-site request refused.')
  }
  if (mutating && env.LIMITER && LIMITED.includes(path)) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'local'
    const { success } = await env.LIMITER.limit({ key: `${path}:${ip}` })
    if (!success) throw new HttpError(429, 'Too many attempts. Wait a minute and try again.')
  }
  if (path.startsWith('/api/account/')) return accountRoutes(request, env, path)
  if (path.startsWith('/api/admin/')) return adminRoutes(request, env, path)
  const response = await storeRoutes(request, env, path)
  if (response) return response
  throw new HttpError(404, 'Not found.')
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    try {
      return await handleApi(request, env, url.pathname)
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status)
      if (error instanceof ZodError) {
        const issue = error.issues[0]
        return json({ error: issue.message, field: issue.path.join('.') }, 400)
      }
      console.error(error)
      return json({ error: 'Something went wrong. Please try again.' }, 500)
    }
  },

  async scheduled(_event: unknown, env: Env) {
    if (isConfigured(env)) await rpc(env, 'release_expired_orders', { p_minutes: 30 })
  },
}
