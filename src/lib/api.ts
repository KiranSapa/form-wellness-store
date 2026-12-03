export class ApiError extends Error {
  status: number
  field?: string
  constructor(status: number, message: string, field?: string) {
    super(message)
    this.status = status
    this.field = field
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; file?: Blob; signal?: AbortSignal } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? (options.body || options.file ? 'POST' : 'GET'),
      headers: options.file ? { 'content-type': options.file.type || 'application/octet-stream' } : options.body ? { 'content-type': 'application/json' } : undefined,
      body: options.file ?? (options.body ? JSON.stringify(options.body) : undefined),
      signal: options.signal ?? AbortSignal.timeout(options.file ? 60_000 : 15_000),
      credentials: 'same-origin',
    })
  } catch {
    throw new ApiError(0, 'Could not reach the store. Check your connection and try again.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) throw new ApiError(response.status, data?.error ?? 'Something went wrong. Please try again.', data?.field)
  return data as T
}
