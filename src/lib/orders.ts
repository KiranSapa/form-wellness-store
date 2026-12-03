export type Quote = {
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  coupon: string | null
  couponError: string | null
}

export type PublicOrder = {
  id: string
  number: string
  email: string
  subtotal: number
  discount: number
  shipping: number
  tax: number
  total: number
  paymentMethod: 'upi' | 'card' | 'netbanking'
  paymentStatus: 'pending' | 'paid' | 'failed'
  fulfilmentStatus: string
  items: { productName: string; flavourName: string; packLabel: string; unitPrice: number; quantity: number }[]
}

export type PaymentSession = {
  mode: 'razorpay' | 'mock' | 'disabled'
  keyId?: string
  gatewayOrderId?: string
  amount?: number
  prefill?: { name: string; email: string; contact: string }
}

export type OrderResponse = { order: PublicOrder; token?: string; payment: PaymentSession }

const KEY = 'form.pendingOrder'

/** Remembers which order this bag became, so the bag is emptied only once that order is paid. */
export function rememberOrder(id: string) {
  try {
    window.localStorage.setItem(KEY, id)
  } catch {
    /* storage unavailable */
  }
}

export function takeRememberedOrder(id: string) {
  try {
    if (window.localStorage.getItem(KEY) !== id) return false
    window.localStorage.removeItem(KEY)
    return true
  } catch {
    return false
  }
}

type RazorpayResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
type RazorpayInstance = { open: () => void; on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void }
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance
  }
}

function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error('The payment window could not be loaded. Check your connection and try again.'))
    }
    document.body.appendChild(script)
  })
}

export async function openRazorpay(
  order: PublicOrder,
  session: PaymentSession,
  handlers: { onPaid: (result: RazorpayResult) => void; onFailed: (message: string) => void; onDismiss: () => void },
) {
  await loadRazorpay()
  const checkout = new window.Razorpay!({
    key: session.keyId,
    order_id: session.gatewayOrderId,
    amount: session.amount,
    currency: 'INR',
    name: 'FORM',
    description: `Order ${order.number}`,
    prefill: { ...session.prefill, method: order.paymentMethod },
    handler: handlers.onPaid,
    modal: { ondismiss: handlers.onDismiss },
  })
  checkout.on('payment.failed', (response) => handlers.onFailed(response.error?.description ?? 'The payment did not go through.'))
  checkout.open()
}
