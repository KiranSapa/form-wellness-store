import { isConfigured, type Env } from './env'
import { HttpError, getCookie, json, readJson } from './http'
import * as schema from './schemas'
import { authToken, authUser, rpc, uploadImage, type Session } from './supabase'

type Role = 'admin' | 'staff'
type Admin = { id: string; email: string; role: Role }

const ACCESS = 'form_admin'
const REFRESH = 'form_admin_refresh'

function cookies(request: Request, access: string, refresh: string, accessAge: number, refreshAge: number) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  const base = `; Path=/api/admin; HttpOnly; SameSite=Strict${secure}`
  const headers = new Headers()
  headers.append('set-cookie', `${ACCESS}=${access}; Max-Age=${accessAge}${base}`)
  headers.append('set-cookie', `${REFRESH}=${refresh}; Max-Age=${refreshAge}${base}`)
  return headers
}

const sessionCookies = (request: Request, session: Session) =>
  cookies(request, session.access_token, session.refresh_token, session.expires_in, 60 * 60 * 12)

async function roleFor(env: Env, userId: string) {
  return rpc<Role | null>(env, 'admin_role', { p_uid: userId })
}

/** Every admin request is authenticated with Supabase and authorised against admin_users. */
async function authenticate(request: Request, env: Env): Promise<{ admin: Admin; headers: Headers }> {
  let headers = new Headers()
  const access = getCookie(request, ACCESS)
  let user = access ? await authUser(env, access) : null
  if (!user) {
    const refresh = getCookie(request, REFRESH)
    const session = refresh ? await authToken(env, 'refresh_token', { refresh_token: refresh }) : null
    if (session) {
      user = session.user
      headers = sessionCookies(request, session)
    }
  }
  if (!user) throw new HttpError(401, 'Sign in to continue.')
  const role = await roleFor(env, user.id)
  if (!role) throw new HttpError(403, 'This account does not have admin access.')
  return { admin: { id: user.id, email: user.email ?? '', role }, headers }
}

const requireAdmin = (admin: Admin) => {
  if (admin.role !== 'admin') throw new HttpError(403, 'Your role cannot make this change.')
}

function imageType(bytes: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to))
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ['image/jpeg', 'jpg']
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return ['image/png', 'png']
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return ['image/webp', 'webp']
  if (ascii(4, 12) === 'ftypavif') return ['image/avif', 'avif']
  return null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const id = (value: string) => {
  if (!UUID.test(value)) throw new HttpError(404, 'Not found.')
  return value
}

export async function adminRoutes(request: Request, env: Env, path: string): Promise<Response> {
  if (!isConfigured(env)) throw new HttpError(503, 'The store backend is not configured yet.')
  const method = request.method
  const parts = path.replace('/api/admin/', '').split('/')
  const [resource, key, action] = parts

  if (resource === 'login' && method === 'POST') {
    const input = schema.login.parse(await readJson(request))
    const session = await authToken(env, 'password', input)
    const role = session && (await roleFor(env, session.user.id))
    // One message for both cases, so this cannot be used to discover accounts.
    if (!session || !role) throw new HttpError(401, 'Email or password is incorrect, or the account is not an admin.')
    return json({ email: session.user.email, role }, 200, sessionCookies(request, session))
  }
  if (resource === 'logout' && method === 'POST') return json({ ok: true }, 200, cookies(request, '', '', 0, 0))

  const { admin, headers } = await authenticate(request, env)
  const ok = (data: unknown, status = 200) => json(data, status, headers)

  if (resource === 'me' && method === 'GET') return ok({ email: admin.email, role: admin.role })
  if (resource === 'overview' && method === 'GET') {
    const days = Number(new URL(request.url).searchParams.get('days'))
    return ok(await rpc(env, 'admin_overview', { p_days: [7, 30, 90].includes(days) ? days : 30 }))
  }

  if (resource === 'products') {
    if (method === 'GET' && !key) return ok(await rpc(env, 'admin_products'))
    requireAdmin(admin)
    if (method === 'POST' && !key) return ok(await rpc(env, 'admin_save_product', { p: schema.product.parse(await readJson(request)) }))
    if (method === 'DELETE' && key) {
      await rpc(env, 'admin_delete_product', { p_id: id(key) })
      return ok({ ok: true })
    }
  }

  if (resource === 'uploads' && method === 'POST') {
    requireAdmin(admin)
    if (Number(request.headers.get('content-length') ?? 0) > 5_000_000) throw new HttpError(413, 'Images must be under 5 MB.')
    const body = await request.arrayBuffer()
    if (body.byteLength > 5_000_000) throw new HttpError(413, 'Images must be under 5 MB.')
    const type = imageType(new Uint8Array(body.slice(0, 16)))
    if (!type) throw new HttpError(415, 'Upload a JPEG, PNG, WebP or AVIF image.')
    return ok({ url: await uploadImage(env, `${crypto.randomUUID()}.${type[1]}`, body, type[0]) }, 201)
  }

  if (resource === 'inventory') {
    if (method === 'GET' && !key) return ok(await rpc(env, 'admin_inventory'))
    if (method === 'PUT' && key) {
      const input = schema.stock.parse(await readJson(request))
      await rpc(env, 'admin_set_stock', { p_variant: id(key), p_stock: input.stock })
      return ok({ ok: true })
    }
  }

  if (resource === 'orders') {
    if (method === 'GET' && !key) {
      const query = new URL(request.url).searchParams
      const status = query.get('payment')
      const page = Math.max(0, Math.trunc(Number(query.get('page')) || 0))
      return ok(await rpc(env, 'admin_orders', { p_payment: ['pending', 'paid', 'failed'].includes(status ?? '') ? status : null, p_limit: 25, p_offset: page * 25 }))
    }
    if (method === 'GET' && key) {
      const order = await rpc(env, 'admin_order', { p_id: id(key) })
      if (!order) throw new HttpError(404, 'Order not found.')
      return ok(order)
    }
    if (method === 'PUT' && key && action === 'fulfilment') {
      const input = schema.fulfilment.parse(await readJson(request))
      if (input.status === 'cancelled') requireAdmin(admin)
      return ok(await rpc(env, 'admin_set_fulfilment', { p_id: id(key), p_status: input.status }))
    }
  }

  if (resource === 'coupons') {
    requireAdmin(admin)
    if (method === 'GET') return ok(await rpc(env, 'admin_coupons'))
    if (method === 'POST') {
      await rpc(env, 'admin_save_coupon', { p: schema.coupon.parse(await readJson(request)) })
      return ok({ ok: true })
    }
    if (method === 'DELETE' && key) {
      await rpc(env, 'admin_delete_coupon', { p_code: decodeURIComponent(key) })
      return ok({ ok: true })
    }
  }

  throw new HttpError(404, 'Not found.')
}
