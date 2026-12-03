import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Clock, X } from 'lucide-react'
import { formatPrice } from '../data/catalog'
import type { CartApi } from '../hooks/useCart'
import { CHECKOUT_HREF } from '../hooks/useHashRoute'
import { ApiError, api } from '../lib/api'
import { openRazorpay, takeRememberedOrder, type OrderResponse, type PublicOrder } from '../lib/orders'
import { Spinner } from './Spinner'

const COPY = {
  paid: { icon: Check, label: 'PAYMENT RECEIVED', title: 'THANK YOU.', accent: 'ORDER CONFIRMED.' },
  pending: { icon: Clock, label: 'PAYMENT PENDING', title: 'ALMOST', accent: 'THERE.' },
  failed: { icon: X, label: 'PAYMENT FAILED', title: 'ORDER NOT', accent: 'COMPLETED.' },
} as const

export function OrderStatus({ id, token, cart }: { id: string; token: string; cart: CartApi }) {
  const [data, setData] = useState<OrderResponse | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const status = data?.order.paymentStatus

  const load = useCallback(async () => {
    try {
      setData(await api<OrderResponse>('/orders/lookup', { body: { orderId: id, token } }))
      setError('')
    } catch (problem) {
      setError((problem as ApiError).message)
    }
  }, [id, token])

  useEffect(() => {
    document.title = 'Your order — FORM'
    void load()
    return () => {
      document.title = 'FORM — Wellness engineered for everyday performance'
    }
  }, [load])

  // A webhook may confirm a pending payment shortly after the shopper returns.
  useEffect(() => {
    if (status !== 'pending') return
    let tries = 0
    const timer = window.setInterval(() => {
      if (++tries > 12) window.clearInterval(timer)
      else void load()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [status, load])

  const clear = cart.clear
  useEffect(() => {
    headingRef.current?.focus()
    if (status === 'paid' && takeRememberedOrder(id)) clear()
  }, [status, id, clear])

  const update = (order: PublicOrder) => setData((current) => (current ? { ...current, order } : current))

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setNotice('')
    try {
      await action()
    } catch (problem) {
      setNotice((problem as Error).message)
      setBusy(false)
    }
  }

  const simulate = (outcome: 'success' | 'failure' | 'pending') =>
    run(async () => {
      update((await api<{ order: PublicOrder }>('/payments/mock', { body: { orderId: id, token, outcome } })).order)
      if (outcome === 'pending') setNotice('Left as pending. Unpaid orders expire after 30 minutes.')
      setBusy(false)
    })

  const pay = () =>
    run(async () => {
      await openRazorpay(data!.order, data!.payment, {
        onPaid: (result) =>
          void run(async () => {
            update((await api<{ order: PublicOrder }>('/payments/verify', { body: { orderId: id, token, ...result } })).order)
            setBusy(false)
          }),
        onFailed: (message) => {
          setNotice(`${message} You can try again.`)
          setBusy(false)
        },
        onDismiss: () => setBusy(false),
      })
    })

  if (!data) {
    return (
      <main id="main" className="checkout-page section-pad">
        <div className="checkout-done">
          {error ? (
            <>
              <p className="form-alert" role="alert">{error}</p>
              <button className="button button-dark" onClick={() => void load()}>TRY AGAIN</button>
            </>
          ) : (
            <p role="status"><Spinner label="Loading your order" /> Loading your order…</p>
          )}
        </div>
      </main>
    )
  }

  const { order, payment } = data
  const copy = COPY[order.paymentStatus]

  return (
    <main id="main" className="checkout-page section-pad">
      <div className="checkout-done">
        <span className={`done-icon ${order.paymentStatus === 'paid' ? '' : 'muted'}`}><copy.icon size={26} aria-hidden="true" /></span>
        <span className="micro-label">{copy.label}</span>
        <h1 ref={headingRef} tabIndex={-1}>{copy.title}<br /><em>{copy.accent}</em></h1>
        <p>
          {order.paymentStatus === 'paid' && <>We have received your payment for order <b>{order.number}</b>. Keep this page’s link to check its status.</>}
          {order.paymentStatus === 'pending' && <>Order <b>{order.number}</b> is waiting for payment. If money has left your account, do not pay again — this page updates once it is confirmed.</>}
          {order.paymentStatus === 'failed' && <>Payment for order <b>{order.number}</b> was not completed. Your bag is saved. If money was debited, contact us with the order number.</>}
        </p>

        <ul className="order-lines">
          {order.items.map((item) => (
            <li key={`${item.productName}-${item.flavourName}-${item.packLabel}`}>
              <span>{item.quantity} × {item.productName} · {item.flavourName} · {item.packLabel}</span>
              <b>{formatPrice(item.unitPrice * item.quantity)}</b>
            </li>
          ))}
          {order.discount > 0 && <li><span>Discount</span><b>−{formatPrice(order.discount)}</b></li>}
          <li><span>Delivery</span><b>{order.shipping ? formatPrice(order.shipping) : 'FREE'}</b></li>
          <li className="total"><span>Total (includes {formatPrice(order.tax)} GST)</span><b>{formatPrice(order.total)}</b></li>
        </ul>

        {(notice || error) && <p className="form-alert" role="alert">{notice || error}</p>}

        {order.paymentStatus === 'pending' && payment.mode === 'razorpay' && (
          <button className="button button-lime" onClick={pay} disabled={busy}>
            {busy ? <Spinner label="Opening payment" /> : `PAY ${formatPrice(order.total)}`}
          </button>
        )}
        {order.paymentStatus === 'pending' && payment.mode === 'mock' && (
          <fieldset className="simulator" disabled={busy}>
            <legend className="micro-label">TEST PAYMENT SIMULATOR — NO MONEY MOVES</legend>
            <button className="button button-lime" onClick={() => simulate('success')}>SUCCEED</button>
            <button className="button button-dark" onClick={() => simulate('failure')}>FAIL</button>
            <button className="text-link" onClick={() => simulate('pending')}>LEAVE PENDING</button>
          </fieldset>
        )}
        {order.paymentStatus === 'pending' && <button className="link-button" onClick={() => void load()}>Check status now</button>}
        {order.paymentStatus === 'failed' && <a className="button button-dark" href={CHECKOUT_HREF}>RETURN TO CHECKOUT <ArrowRight size={15} /></a>}
        {order.paymentStatus === 'paid' && <a className="button button-dark" href="#collection">CONTINUE SHOPPING <ArrowRight size={15} /></a>}
      </div>
    </main>
  )
}
