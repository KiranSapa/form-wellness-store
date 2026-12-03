import type { Env } from './env'
import { HttpError, hmacHex, safeEqual } from './http'

const auth = (env: Env) => `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`

export async function createRazorpayOrder(env: Env, amountRupees: number, receipt: string) {
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { authorization: auth(env), 'content-type': 'application/json' },
    body: JSON.stringify({ amount: amountRupees * 100, currency: 'INR', receipt }),
  })
  if (!response.ok) {
    console.error('razorpay order failed', response.status, await response.text())
    throw new HttpError(502, 'The payment provider is unavailable. You have not been charged.')
  }
  return ((await response.json()) as { id: string }).id
}

export async function fetchRazorpayPayment(env: Env, paymentId: string) {
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { authorization: auth(env) } })
  return response.ok ? ((await response.json()) as { order_id: string; status: string; amount: number }) : null
}

export async function validCheckoutSignature(env: Env, orderId: string, paymentId: string, signature: string) {
  return safeEqual(await hmacHex(env.RAZORPAY_KEY_SECRET!, `${orderId}|${paymentId}`), signature)
}

export async function validWebhookSignature(env: Env, body: string, signature: string) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return false
  return safeEqual(await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, body), signature)
}
