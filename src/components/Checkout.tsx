import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Lock, ShoppingBag } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, SHIPPING_RATES, formatPrice } from '../data/catalog'
import type { CartApi } from '../hooks/useCart'
import { productHref } from '../hooks/useHashRoute'
import { QuantityStepper } from './QuantityStepper'
import { Spinner } from './Spinner'

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
]

type Details = { name: string; email: string; phone: string; address: string; city: string; state: string; pin: string }
type Field = keyof Details
type Delivery = 'standard' | 'express'
type Payment = 'upi' | 'card' | 'cod'

const EMPTY: Details = { name: '', email: '', phone: '', address: '', city: '', state: '', pin: '' }

function validate(details: Details) {
  const errors: Partial<Record<Field, string>> = {}
  if (details.name.trim().length < 2) errors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) errors.email = 'Enter a valid email address.'
  if (!/^[6-9]\d{9}$/.test(details.phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '')))
    errors.phone = 'Enter a 10-digit Indian mobile number.'
  if (details.address.trim().length < 6) errors.address = 'Enter your street address.'
  if (details.city.trim().length < 2) errors.city = 'Enter your city.'
  if (!details.state) errors.state = 'Choose your state.'
  if (!/^[1-9]\d{5}$/.test(details.pin.trim())) errors.pin = 'Enter a 6-digit PIN code.'
  return errors
}

const STEPS = ['Details', 'Delivery', 'Payment'] as const

export function Checkout({ cart, onToast }: { cart: CartApi; onToast: (message: string) => void }) {
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState<Details>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [delivery, setDelivery] = useState<Delivery>('standard')
  const [payment, setPayment] = useState<Payment>('upi')
  const [placing, setPlacing] = useState(false)
  const [order, setOrder] = useState<{ id: string; total: number; email: string } | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = 'Checkout — FORM'
    return () => {
      document.title = 'FORM — Wellness engineered for everyday performance'
    }
  }, [])

  useEffect(() => {
    headingRef.current?.focus()
  }, [step, order])

  const shipping = useMemo(() => {
    if (delivery === 'express') return SHIPPING_RATES.express
    return cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATES.standard
  }, [delivery, cart.subtotal])
  const total = cart.subtotal + shipping

  const update = (field: Field, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submitDetails = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(details)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus()
      return
    }
    setStep(1)
  }

  const placeOrder = () => {
    setPlacing(true)
    window.setTimeout(() => {
      const id = `FORM-${Date.now().toString(36).toUpperCase().slice(-6)}`
      setOrder({ id, total, email: details.email.trim() })
      cart.clear()
      setPlacing(false)
      onToast(`Demo order ${id} placed`)
    }, 1400)
  }

  if (order) {
    return (
      <main id="main" className="checkout-page section-pad">
        <div className="checkout-done">
          <span className="done-icon"><Check size={26} /></span>
          <span className="micro-label">DEMO ORDER CONFIRMED</span>
          <h1 ref={headingRef} tabIndex={-1}>THANK YOU.<br /><em>YOU’RE IN FORM.</em></h1>
          <p>
            Order <b>{order.id}</b> for <b>{formatPrice(order.total)}</b> was placed in demo mode. No payment was taken and
            no confirmation email is sent to {order.email}.
          </p>
          <a className="button button-dark" href="#collection">CONTINUE SHOPPING <ArrowRight size={15} /></a>
        </div>
      </main>
    )
  }

  if (!cart.lines.length) {
    return (
      <main id="main" className="checkout-page section-pad">
        <div className="checkout-done">
          <span className="done-icon muted"><ShoppingBag size={24} /></span>
          <h1 ref={headingRef} tabIndex={-1}>YOUR BAG<br /><em>IS EMPTY.</em></h1>
          <p>Add a product to your bag to check out.</p>
          <a className="button button-dark" href="#collection">BROWSE THE COLLECTION <ArrowRight size={15} /></a>
        </div>
      </main>
    )
  }

  const field = (id: Field, label: string, props: Record<string, string> = {}) => (
    <div className={`field ${errors[id] ? 'has-error' : ''} field-${id}`}>
      <label htmlFor={`checkout-${id}`}>{label}</label>
      <input
        id={`checkout-${id}`}
        value={details[id]}
        onChange={(event) => update(id, event.target.value)}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={errors[id] ? `checkout-${id}-error` : undefined}
        {...props}
      />
      {errors[id] && <span className="field-error" id={`checkout-${id}-error`}>{errors[id]}</span>}
    </div>
  )

  return (
    <main id="main" className="checkout-page section-pad">
      <a className="back-link" href="#collection"><ArrowLeft size={14} /> CONTINUE SHOPPING</a>
      <ol className="checkout-steps" aria-label="Checkout progress">
        {STEPS.map((label, index) => (
          <li key={label} className={index === step ? 'current' : index < step ? 'done' : ''} aria-current={index === step ? 'step' : undefined}>
            <span>{index < step ? <Check size={12} /> : index + 1}</span>{label}
          </li>
        ))}
      </ol>

      <div className="checkout-layout">
        <div className="checkout-main">
          {step === 0 && (
            <form onSubmit={submitDetails} noValidate>
              <h1 ref={headingRef} tabIndex={-1} className="checkout-title">CONTACT &amp; <em>ADDRESS.</em></h1>
              <div className="field-grid">
                {field('name', 'Full name', { autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
                {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel-national', inputMode: 'tel', placeholder: '98765 43210' })}
                {field('address', 'Street address', { autoComplete: 'street-address' })}
                {field('city', 'City', { autoComplete: 'address-level2' })}
                <div className={`field ${errors.state ? 'has-error' : ''}`}>
                  <label htmlFor="checkout-state">State</label>
                  <select
                    id="checkout-state"
                    value={details.state}
                    onChange={(event) => update('state', event.target.value)}
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? 'checkout-state-error' : undefined}
                    autoComplete="address-level1"
                  >
                    <option value="">Select state</option>
                    {STATES.map((state) => <option key={state}>{state}</option>)}
                  </select>
                  {errors.state && <span className="field-error" id="checkout-state-error">{errors.state}</span>}
                </div>
                {field('pin', 'PIN code', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: '6' })}
              </div>
              <button className="button button-dark checkout-next" type="submit">CONTINUE TO DELIVERY <ArrowRight size={15} /></button>
            </form>
          )}

          {step === 1 && (
            <div>
              <h1 ref={headingRef} tabIndex={-1} className="checkout-title">DELIVERY <em>METHOD.</em></h1>
              <p className="checkout-address">Delivering to {details.name}, {details.address}, {details.city}, {details.state} {details.pin}. <button type="button" className="link-button" onClick={() => setStep(0)}>Edit</button></p>
              <fieldset className="choice-group">
                <legend className="sr-only">Delivery method</legend>
                <label className={`choice ${delivery === 'standard' ? 'selected' : ''}`}>
                  <input type="radio" name="delivery" checked={delivery === 'standard'} onChange={() => setDelivery('standard')} />
                  <span><b>Standard</b><small>3–7 working days</small></span>
                  <b>{cart.subtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatPrice(SHIPPING_RATES.standard)}</b>
                </label>
                <label className={`choice ${delivery === 'express' ? 'selected' : ''}`}>
                  <input type="radio" name="delivery" checked={delivery === 'express'} onChange={() => setDelivery('express')} />
                  <span><b>Express</b><small>1–3 working days, metro cities</small></span>
                  <b>{formatPrice(SHIPPING_RATES.express)}</b>
                </label>
              </fieldset>
              <div className="checkout-nav">
                <button type="button" className="text-link" onClick={() => setStep(0)}><ArrowLeft size={13} /> BACK</button>
                <button type="button" className="button button-dark" onClick={() => setStep(2)}>CONTINUE TO PAYMENT <ArrowRight size={15} /></button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 ref={headingRef} tabIndex={-1} className="checkout-title">REVIEW &amp; <em>PAY.</em></h1>
              <fieldset className="choice-group">
                <legend className="micro-label">PAYMENT METHOD</legend>
                {([
                  ['upi', 'UPI', 'Google Pay, PhonePe, Paytm and others'],
                  ['card', 'Credit or debit card', 'Visa, Mastercard, RuPay'],
                  ['cod', 'Cash on delivery', 'Availability to be confirmed'],
                ] as [Payment, string, string][]).map(([id, label, hint]) => (
                  <label key={id} className={`choice ${payment === id ? 'selected' : ''}`}>
                    <input type="radio" name="payment" checked={payment === id} onChange={() => setPayment(id)} />
                    <span><b>{label}</b><small>{hint}</small></span>
                  </label>
                ))}
              </fieldset>
              <p className="demo-notice"><Lock size={14} aria-hidden="true" /> Payments are not enabled in this demo. No payment details are collected and nothing is charged.</p>
              <div className="checkout-nav">
                <button type="button" className="text-link" onClick={() => setStep(1)} disabled={placing}><ArrowLeft size={13} /> BACK</button>
                <button type="button" className="button button-lime" onClick={placeOrder} disabled={placing} aria-live="polite">
                  {placing ? <>PLACING ORDER <Spinner label="Placing order" /></> : <>PLACE DEMO ORDER — {formatPrice(total)}</>}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="checkout-summary" aria-label="Order summary">
          <span className="micro-label">ORDER SUMMARY</span>
          <ul>
            {cart.lines.map((line) => {
              const key = { productId: line.productId, flavourId: line.flavourId, variantId: line.variantId }
              return (
                <li key={`${line.productId}-${line.flavourId}-${line.variantId}`}>
                  <img src={line.flavour.thumb} alt="" width={150} height={200} />
                  <span>
                    <a href={productHref(line.product.slug)}><b>{line.product.name}</b></a>
                    <small>{line.flavour.name} · {line.variant.label}</small>
                    {step < 2 ? (
                      <QuantityStepper value={line.quantity} min={0} max={cart.maxQuantity} onChange={(qty) => cart.setQuantity(key, qty)} label={`Quantity for ${line.product.name}, ${line.flavour.name}`} />
                    ) : (
                      <small>Qty {line.quantity}</small>
                    )}
                  </span>
                  <b>{formatPrice(line.lineTotal)}</b>
                </li>
              )
            })}
          </ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div><dt>Delivery</dt><dd>{step === 0 ? (cart.freeShippingRemaining ? 'From ' + formatPrice(SHIPPING_RATES.standard) : 'FREE') : shipping ? formatPrice(shipping) : 'FREE'}</dd></div>
            <div className="total"><dt>Total</dt><dd>{formatPrice(step === 0 ? cart.subtotal + (cart.freeShippingRemaining ? SHIPPING_RATES.standard : 0) : total)}</dd></div>
          </dl>
          <small>Prices are indicative and include GST. Demo checkout — no payment is taken.</small>
        </aside>
      </div>
    </main>
  )
}
