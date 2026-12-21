import { applyContent } from '../data/content'
import { applyCatalog, removePlaceholders, type ApiCatalog } from '../data/catalog'

/**
 * demo        — no backend configured: the built-in catalogue and a local, clearly labelled demo checkout.
 * live        — catalogue, pricing, stock and orders come from the server.
 * unavailable — a backend should exist but did not answer: browsing works, ordering is blocked.
 */
export type StoreMode = 'demo' | 'live' | 'unavailable'
export type PaymentMode = 'razorpay' | 'mock' | 'disabled'

export const store: { mode: StoreMode; payment: PaymentMode } = { mode: 'demo', payment: 'disabled' }

export async function loadStore() {
  await connect()
  // Not in development: vite dev reports "unavailable" whenever the Worker is not running.
  if (store.mode === 'unavailable' && import.meta.env.PROD) removePlaceholders()
}

async function connect() {
  try {
    const response = await fetch('/api/catalog', { signal: AbortSignal.timeout(3000) })
    // A static-only host or `vite dev` without the Worker has no API at all.
    if (response.status === 404) return
    if (!response.headers.get('content-type')?.includes('application/json')) {
      if (!response.ok) store.mode = 'unavailable'
      return
    }
    const data = (await response.json()) as ApiCatalog & { configured?: boolean; paymentMode?: PaymentMode }
    if (!response.ok) store.mode = 'unavailable'
    else if (data.configured) {
      applyCatalog(data)
      applyContent(data.content)
      store.mode = 'live'
      store.payment = data.paymentMode ?? 'disabled'
    }
  } catch {
    // The Vite proxy answers 500 when the Worker is not running; production network errors land here too.
    if (!import.meta.env.DEV) store.mode = 'unavailable'
  }
}
