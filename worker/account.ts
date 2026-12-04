import { isConfigured, otpChannels, type Env } from './env'
import { finishGoogle, startGoogle } from './google'
import { HttpError, getCookie, json, readJson } from './http'
import * as schema from './schemas'
import { CUSTOMER, clearCookies, readSession, sessionCookies } from './session'
import { authProviders, authRecover, authSendOtp, authSignOut, authSignUp, authToken, authUpdatePassword, authUser, authVerifyOtp, rpc, type AuthUser } from './supabase'

const profile = (user: AuthUser) => ({
  email: user.email ?? '',
  phone: user.phone ? `+${user.phone.replace(/^\+/, '')}` : '',
  name: user.user_metadata?.name ?? user.user_metadata?.full_name ?? '',
})

/** Email links return here. Supabase only honours addresses on the project's redirect allow list. */
const returnUrl = (request: Request) => `${request.headers.get('origin') ?? new URL(request.url).origin}/`

export async function accountRoutes(request: Request, env: Env, path: string): Promise<Response> {
  if (!isConfigured(env)) throw new HttpError(503, 'Accounts are not available yet.')
  const action = path.replace('/api/account/', '')
  const method = request.method

  if (method === 'GET' && action === 'providers') {
    const { google, phone } = await authProviders(env)
    const channels = phone ? otpChannels(env) : []
    return json({ google, sms: channels.includes('sms'), whatsapp: channels.includes('whatsapp') })
  }
  if (method === 'GET' && action === 'google') return startGoogle(request, env)
  if (method === 'GET' && action === 'google/callback') return finishGoogle(request, env)

  if (method === 'GET' && (action === 'me' || action === 'orders')) {
    const { user, headers } = await readSession(request, env, CUSTOMER)
    if (action === 'me') return json({ user: user ? profile(user) : null }, 200, headers)
    if (!user) return json({ error: 'Sign in to see your orders.' }, 401, headers)
    const orders = await rpc<Record<string, unknown>[]>(env, 'customer_orders', { p_uid: user.id })
    // The access token lets the owner open the order page; internal identifiers stay on the server.
    return json(orders.map(({ userId: _u, guestRef: _g, gatewayOrderId: _o, gatewayPaymentId: _p, needsReview: _r, ...order }) => order), 200, headers)
  }

  if (method !== 'POST') throw new HttpError(405, 'Method not allowed.')

  if (action === 'login') {
    const session = await authToken(env, 'password', schema.login.parse(await readJson(request)))
    if (!session) throw new HttpError(401, 'Email or password is incorrect, or the email is not confirmed yet.')
    return json({ user: profile(session.user) }, 200, sessionCookies(request, CUSTOMER, session))
  }

  if (action === 'otp') {
    const { phone, channel } = schema.sendOtp.parse(await readJson(request))
    if (!otpChannels(env).includes(channel)) throw new HttpError(400, 'That sign-in method is not available.')
    // Also limit per number, so rotating addresses cannot be used to flood one phone with texts.
    if (env.LIMITER && !(await env.LIMITER.limit({ key: `otp:${phone}` })).success) throw new HttpError(429, 'Too many codes requested. Wait a minute.')
    await authSendOtp(env, phone, channel)
    return json({ ok: true })
  }

  if (action === 'otp/verify') {
    const input = schema.verifyOtp.parse(await readJson(request))
    const session = await authVerifyOtp(env, input.phone, input.code)
    return json({ user: profile(session.user) }, 200, sessionCookies(request, CUSTOMER, session))
  }

  if (action === 'signup') {
    const input = schema.signup.parse(await readJson(request))
    const session = await authSignUp(env, input, returnUrl(request))
    // With email confirmation on there is no session yet. The reply is the same for existing accounts.
    if (!session) return json({ user: null, confirm: true })
    return json({ user: profile(session.user), confirm: false }, 201, sessionCookies(request, CUSTOMER, session))
  }

  if (action === 'logout') {
    const access = getCookie(request, CUSTOMER.access)
    if (access) await authSignOut(env, access)
    return json({ ok: true }, 200, clearCookies(request, CUSTOMER))
  }

  if (action === 'recover') {
    const { email } = schema.recover.parse(await readJson(request))
    await authRecover(env, email, returnUrl(request))
    return json({ ok: true })
  }

  // Exchanges the tokens from a confirmation email link for cookies.
  if (action === 'session') {
    const input = schema.linkSession.parse(await readJson(request))
    const user = await authUser(env, input.accessToken)
    const session = user && (await authToken(env, 'refresh_token', { refresh_token: input.refreshToken }))
    if (!user || !session || session.user.id !== user.id) throw new HttpError(401, 'That link has expired. Sign in instead.')
    return json({ user: profile(session.user) }, 200, sessionCookies(request, CUSTOMER, session))
  }

  // Requires the token from a password reset email, which a signed-in cookie alone cannot supply.
  if (action === 'password') {
    const input = schema.newPassword.parse(await readJson(request))
    await authUpdatePassword(env, input.accessToken, input.password)
    return json({ ok: true }, 200, clearCookies(request, CUSTOMER))
  }

  throw new HttpError(404, 'Not found.')
}
