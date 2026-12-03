export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  const merged = new Headers(headers)
  merged.set('content-type', 'application/json; charset=utf-8')
  if (!merged.has('cache-control')) merged.set('cache-control', 'no-store')
  merged.set('x-content-type-options', 'nosniff')
  return new Response(JSON.stringify(data), { status, headers: merged })
}

export async function readJson(request: Request, maxBytes = 100_000): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new HttpError(415, 'Send JSON.')
  const text = await request.text()
  if (text.length > maxBytes) throw new HttpError(413, 'Request is too large.')
  try {
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'Invalid JSON.')
  }
}

export function getCookie(request: Request, name: string) {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return undefined
}

export async function hmacHex(secret: string, message: string) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Constant-time string comparison for signatures. */
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
