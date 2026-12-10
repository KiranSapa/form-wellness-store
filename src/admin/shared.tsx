import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ApiError, api } from '../lib/api'

export type Role = 'admin' | 'staff'
export type AdminVariant = { id: string; flavour: string; packCode: string; sku: string; price: number; active: boolean; stock: number; reserved: number; metadata: { label: string; servings: number; note?: string; mrp?: number | null } }
export type AdminProduct = {
  id: string | null; name: string; slug: string; descriptor: string; description: string; category: 'athlete' | 'men' | 'women'
  status: 'available' | 'coming-soon'; price: number | null; compareAtPrice: number | null; images: string[]; ingredients: string[]
  details: { format?: string; body?: string }; active: boolean; sortOrder: number
  flavours: { slug: string; name: string; colour: string; image: string | null }[]; variants: AdminVariant[]
}
export type AdminOrder = {
  id: string; number: string; email: string; phone: string; customerName: string
  address: { street: string; city: string; state: string; pin: string; instructions?: string }
  deliveryMethod: string; paymentMethod: string; subtotal: number; discount: number; shipping: number; tax: number; total: number
  coupon: string | null; paymentStatus: 'pending' | 'paid' | 'failed'; fulfilmentStatus: string; gatewayOrderId: string | null; gatewayPaymentId: string | null
  needsReview: boolean; createdAt: string
  items: { productName: string; flavourName: string; packLabel: string; sku: string; unitPrice: number; quantity: number }[]
}
export type StockRow = { variantId: string; productName: string; flavourName: string; packLabel: string; sku: string; stock: number; reserved: number; active: boolean }
export type Coupon = { code: string; discountType: 'percent' | 'fixed'; discountValue: number; minSubtotal: number; expiresAt: string | null; active: boolean }

export const date = (value: string) => new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

/** Signals the shell to show the login form again. */
export const SESSION_ENDED = 'form-admin-signed-out'

export async function adminApi<T>(path: string, options?: Parameters<typeof api>[1]) {
  try {
    return await api<T>(`/admin${path}`, options)
  } catch (error) {
    if ((error as ApiError).status === 401) window.dispatchEvent(new Event(SESSION_ENDED))
    throw error
  }
}

export function useAdminData<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    setError('')
    try {
      setData(await adminApi<T>(path))
    } catch (problem) {
      setError((problem as Error).message)
    }
  }, [path])
  useEffect(() => {
    setData(null)
    void reload()
  }, [reload])
  return { data, error, reload }
}

/** Runs a mutation with a busy flag and a readable outcome message. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)
  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      setMessage({ text: success, error: false })
      return true
    } catch (problem) {
      const error = problem as ApiError
      setMessage({ text: error.field ? `${error.field}: ${error.message}` : error.message, error: true })
      return false
    } finally {
      setBusy(false)
    }
  }
  const feedback = message && <p className={message.error ? 'form-alert' : 'adm-success'} role={message.error ? 'alert' : 'status'}>{message.text}</p>
  return { busy, run, feedback }
}

export function Loadable<T>({ state, children }: { state: { data: T | null; error: string; reload: () => void }; children: (data: T) => ReactNode }) {
  if (state.error) return <p className="form-alert" role="alert">{state.error} <button className="link-button" onClick={() => state.reload()}>Try again</button></p>
  if (state.data === null) return <p role="status">Loading…</p>
  return <>{children(state.data)}</>
}

export const Badge = ({ value }: { value: string }) => <span className={`adm-badge is-${value}`}>{value}</span>
