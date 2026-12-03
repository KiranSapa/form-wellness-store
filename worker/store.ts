import { isConfigured, paymentMode, type Env } from './env'
import { HttpError, json, readJson } from './http'
import { createRazorpayOrder, fetchRazorpayPayment, validCheckoutSignature, validWebhookSignature } from './payments'
import * as schema from './schemas'
import { CUSTOMER, readSession } from './session'
import { rpc } from './supabase'

export type Order = {
  id: string
  accessToken: string
  number: string
  total: number
  email: string
  phone: string
  customerName: string
  paymentStatus: 'pending' | 'paid' | 'failed'
  gatewayOrderId: string | null
  [key: string]: unknown
}

/** What a guest holding the order link may see. Internal identifiers stay on the server. */
function publicOrder(order: Order) {
  const { accessToken: _token, userId: _user, guestRef: _guest, gatewayPaymentId: _payment, needsReview: _review, ...rest } = order
  return rest
}

function paymentSession(env: Env, order: Order) {
  const mode = paymentMode(env)
  if (mode !== 'razorpay' || !order.gatewayOrderId) return { mode }
  return {
    mode,
    keyId: env.RAZORPAY_KEY_ID,
    gatewayOrderId: order.gatewayOrderId,
    amount: order.total * 100,
    prefill: { name: order.customerName, email: order.email, contact: `+91${order.phone}` },
  }
}

async function loadOrder(env: Env, orderId: string, token: string) {
  const order = await rpc<Order | null>(env, 'get_order', { p_id: orderId, p_token: token })
  if (!order) throw new HttpError(404, 'Order not found.')
  return order
}

export async function storeRoutes(request: Request, env: Env, path: string): Promise<Response | null> {
  const method = request.method

  if (path === '/api/catalog' && method === 'GET') {
    if (!isConfigured(env)) return json({ configured: false })
    const catalog = await rpc<object>(env, 'get_catalog')
    return json({ configured: true, paymentMode: paymentMode(env), ...catalog })
  }

  // Signed by Razorpay, so it is exempt from the browser origin check.
  if (path === '/api/payments/webhook' && method === 'POST') {
    const body = await request.text()
    if (!(await validWebhookSignature(env, body, request.headers.get('x-razorpay-signature') ?? ''))) {
      throw new HttpError(401, 'Invalid signature.')
    }
    const event = JSON.parse(body) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string; amount: number } } } }
    const payment = event.payload?.payment?.entity
    if (payment && (event.event === 'payment.captured' || event.event === 'order.paid')) {
      const order = await rpc<Order | null>(env, 'find_order_by_gateway', { p_gateway: payment.order_id })
      if (order && payment.amount === order.total * 100) await rpc(env, 'mark_order_paid', { p_id: order.id, p_payment: payment.id })
      else console.error('webhook did not match an order', payment.order_id)
    }
    // "payment.failed" is not terminal: the shopper can retry until the reservation expires.
    return json({ ok: true })
  }

  if (!['/api/quote', '/api/orders', '/api/orders/lookup', '/api/payments/verify', '/api/payments/mock'].includes(path)) return null
  if (method !== 'POST') throw new HttpError(405, 'Method not allowed.')
  if (!isConfigured(env)) throw new HttpError(503, 'The store backend is not configured yet.')

  if (path === '/api/quote') {
    const input = schema.quote.parse(await readJson(request))
    return json(await rpc(env, 'quote_order', { p_items: input.items, p_coupon: input.coupon, p_delivery: input.delivery }))
  }

  if (path === '/api/orders') {
    if (paymentMode(env) === 'disabled') throw new HttpError(503, 'Online payment is not available yet. Nothing was ordered.')
    const input = schema.order.parse(await readJson(request))
    // Guest checkout stays open; a valid shopper session also files the order under that account.
    const session = await readSession(request, env, CUSTOMER)
    let order = await rpc<Order>(env, 'create_order', { p: input })
    if (session.user) {
      // The order already exists, so a failure here must not hide it from the shopper.
      await rpc(env, 'link_order_user', { p_order: order.id, p_uid: session.user.id }).catch((error) => console.error('order not linked', order.id, error))
    }
    if (paymentMode(env) === 'razorpay') {
      try {
        const gateway = await createRazorpayOrder(env, order.total, order.number)
        await rpc(env, 'set_gateway_order', { p_id: order.id, p_gateway: gateway })
        order = { ...order, gatewayOrderId: gateway }
      } catch (error) {
        await rpc(env, 'mark_order_failed', { p_id: order.id })
        throw error
      }
    }
    return json({ order: publicOrder(order), token: order.accessToken, payment: paymentSession(env, order) }, 201, session.headers)
  }

  if (path === '/api/orders/lookup') {
    const input = schema.orderAccess.parse(await readJson(request))
    const order = await loadOrder(env, input.orderId, input.token)
    return json({ order: publicOrder(order), payment: paymentSession(env, order) })
  }

  if (path === '/api/payments/verify') {
    if (paymentMode(env) !== 'razorpay') throw new HttpError(404, 'Not found.')
    const input = schema.verifyPayment.parse(await readJson(request))
    let order = await loadOrder(env, input.orderId, input.token)
    if (
      order.gatewayOrderId !== input.razorpay_order_id ||
      !(await validCheckoutSignature(env, input.razorpay_order_id, input.razorpay_payment_id, input.razorpay_signature))
    ) {
      throw new HttpError(400, 'Payment could not be verified.')
    }
    // Only captured money marks an order paid; anything else stays pending until the webhook confirms it.
    const payment = await fetchRazorpayPayment(env, input.razorpay_payment_id)
    if (payment?.status === 'captured' && payment.order_id === order.gatewayOrderId && payment.amount === order.total * 100) {
      order = await rpc<Order>(env, 'mark_order_paid', { p_id: order.id, p_payment: input.razorpay_payment_id })
    }
    return json({ order: publicOrder(order) })
  }

  // Payment simulator: only exists when explicitly enabled and no gateway keys are present.
  if (paymentMode(env) !== 'mock') throw new HttpError(404, 'Not found.')
  const input = schema.mockPayment.parse(await readJson(request))
  let order = await loadOrder(env, input.orderId, input.token)
  if (order.paymentStatus === 'pending') {
    if (input.outcome === 'success') order = await rpc<Order>(env, 'mark_order_paid', { p_id: order.id, p_payment: 'mock' })
    if (input.outcome === 'failure') order = await rpc<Order>(env, 'mark_order_failed', { p_id: order.id })
  }
  return json({ order: publicOrder(order) })
}
