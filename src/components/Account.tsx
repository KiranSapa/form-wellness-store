import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { ArrowRight } from 'lucide-react'
import { formatPrice } from '../data/catalog'
import { orderHref } from '../hooks/useHashRoute'
import type { AccountApi, User } from '../lib/account'
import { ApiError, api } from '../lib/api'
import type { PublicOrder } from '../lib/orders'
import { EMAIL_PATTERN, normalisePhone } from '../../shared/india'
import { Spinner } from './Spinner'

type View = 'signin' | 'signup' | 'forgot' | 'phone'
type Errors = Partial<Record<'name' | 'email' | 'password' | 'phone' | 'code', string>>
type Providers = { google: boolean; sms: boolean; whatsapp: boolean }
type Channel = 'sms' | 'whatsapp'

const TITLES: Record<View | 'reset', [string, string]> = {
  signin: ['WELCOME', 'BACK.'],
  signup: ['CREATE YOUR', 'ACCOUNT.'],
  forgot: ['RESET YOUR', 'PASSWORD.'],
  reset: ['CHOOSE A NEW', 'PASSWORD.'],
  phone: ['SIGN IN WITH', 'YOUR PHONE.'],
}

function Field({ id, label, error, hint, ...props }: { id: string; label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...props} />
      {error ? <span className="field-error" id={`${id}-error`}>{error}</span> : hint && <span className="field-hint" id={`${id}-hint`}>{hint}</span>}
    </div>
  )
}

function AuthForm({ account }: { account: AccountApi }) {
  const [view, setView] = useState<View>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [failure, setFailure] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  /** Seconds until another code may be requested */
  const [wait, setWait] = useState(0)
  const [providers, setProviders] = useState<Providers>({ google: false, sms: false, whatsapp: false })
  const [channel, setChannel] = useState<Channel>('sms')
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Optional methods only appear once they are enabled; email sign-in works either way.
    api<Providers>('/account/providers').then(setProviders, () => undefined)
  }, [])

  useEffect(() => {
    if (!wait) return
    const timer = window.setTimeout(() => setWait((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  useEffect(() => {
    if (codeSent) document.getElementById('account-code')?.focus()
  }, [codeSent])

  const sendCode = async () => {
    await api('/account/otp', { body: { phone, channel } })
    setCodeSent(true)
    setCode('')
    setWait(60)
    setNotice(`We sent a 6-digit code ${channel === 'whatsapp' ? 'on WhatsApp' : 'by text'} to +91 ${normalisePhone(phone)}.`)
  }

  const resend = () => {
    setFailure('')
    sendCode().catch((problem: ApiError) => setFailure(problem.message))
  }

  const mode = account.recoveryToken ? 'reset' : view

  useEffect(() => headingRef.current?.focus(), [mode])

  const change = (next: View) => {
    setView(next)
    setErrors({})
    setFailure('')
    setNotice('')
    setPassword('')
    setCode('')
    setCodeSent(false)
    account.clearLinkError()
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const found: Errors = {}
    if (mode === 'signup' && name.trim().length < 2) found.name = 'Enter your name.'
    if (mode === 'phone' && !normalisePhone(phone)) found.phone = 'Enter a 10-digit Indian mobile number.'
    if (mode === 'phone' && codeSent && !/^\d{6}$/.test(code)) found.code = 'Enter the 6-digit code.'
    if (mode !== 'reset' && mode !== 'phone' && !EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address.'
    if ((mode === 'signup' || mode === 'reset') && password.length < 8) found.password = 'Use at least 8 characters.'
    if (mode === 'signin' && !password) found.password = 'Enter your password.'
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return document.getElementById(`account-${first}`)?.focus()

    setBusy(true)
    setFailure('')
    setNotice('')
    try {
      if (mode === 'phone') {
        if (!codeSent) await sendCode()
        else account.setUser((await api<{ user: User }>('/account/otp/verify', { body: { phone, code } })).user)
      } else if (mode === 'signin') {
        account.setUser((await api<{ user: User }>('/account/login', { body: { email: email.trim(), password } })).user)
      } else if (mode === 'signup') {
        const result = await api<{ user: User | null }>('/account/signup', { body: { name: name.trim(), email: email.trim(), password } })
        if (result.user) account.setUser(result.user)
        else {
          change('signin')
          setNotice(`Check ${email.trim()} for a confirmation link, then sign in. If you already have an account, sign in or reset your password.`)
        }
      } else if (mode === 'forgot') {
        await api('/account/recover', { body: { email: email.trim() } })
        setNotice('If an account exists for that address, a reset link is on its way.')
      } else {
        await api('/account/password', { body: { accessToken: account.recoveryToken, password } })
        account.finishRecovery()
        change('signin')
        setNotice('Password updated. Sign in with your new password.')
      }
    } catch (problem) {
      setFailure((problem as ApiError).message)
    } finally {
      setBusy(false)
    }
  }

  const usePhone = (next: Channel) => {
    setChannel(next)
    change('phone')
  }

  const [title, accent] = mode === 'phone' && channel === 'whatsapp' ? ['SIGN IN WITH', 'WHATSAPP.'] : TITLES[mode]
  const action = { signin: 'SIGN IN', signup: 'CREATE ACCOUNT', forgot: 'SEND RESET LINK', reset: 'SAVE PASSWORD', phone: codeSent ? 'VERIFY AND SIGN IN' : 'SEND CODE' }[mode]

  return (
    <div className="account-panel">
      <h1 ref={headingRef} tabIndex={-1} className="checkout-title">{title} <em>{accent}</em></h1>
      {account.linkError && <p className="form-alert" role="alert">{account.linkError}</p>}
      {notice && <p className="form-note" role="status">{notice}</p>}
      <form onSubmit={submit} noValidate>
        {mode === 'signup' && <Field id="account-name" label="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />}
        {mode !== 'reset' && mode !== 'phone' && <Field id="account-email" label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />}
        {mode === 'phone' && (
          <>
            <Field id="account-phone" label={channel === 'whatsapp' ? 'WhatsApp number' : 'Mobile number'} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" value={phone} readOnly={codeSent} onChange={(e) => setPhone(e.target.value)} error={errors.phone} hint={channel === 'whatsapp' ? 'Indian mobile numbers registered on WhatsApp.' : 'Indian mobile numbers only. Standard SMS rates may apply.'} />
            {codeSent && <Field id="account-code" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} error={errors.code} />}
          </>
        )}
        {mode !== 'forgot' && mode !== 'phone' && (
          <>
            <Field
              id="account-password"
              label={mode === 'reset' ? 'New password' : 'Password'}
              type={show ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              hint={mode === 'signin' ? undefined : 'At least 8 characters.'}
            />
            <label className="account-show"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
          </>
        )}
        {failure && <p className="form-alert" role="alert">{failure}</p>}
        <button className="button button-dark" type="submit" disabled={busy}>
          {busy ? <Spinner label="Please wait" /> : <>{action} <ArrowRight size={15} /></>}
        </button>
      </form>
      {(mode === 'signin' || mode === 'signup') && (providers.google || providers.whatsapp || providers.sms) && (
        <div className="account-providers">
          <span className="account-or">or</span>
          {/* A full page navigation: Google sign-in cannot run inside fetch. */}
          {providers.google && <a className="button button-outline" href="/api/account/google">CONTINUE WITH GOOGLE</a>}
          {providers.whatsapp && <button type="button" className="button button-outline" onClick={() => usePhone('whatsapp')}>CONTINUE WITH WHATSAPP</button>}
          {providers.sms && <button type="button" className="button button-outline" onClick={() => usePhone('sms')}>CONTINUE WITH SMS CODE</button>}
        </div>
      )}
      {mode !== 'reset' && (
        <div className="account-switch">
          {mode === 'phone' && codeSent && <button type="button" className="link-button" disabled={wait > 0} onClick={resend}>{wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}</button>}
          {mode === 'phone' && codeSent && <button type="button" className="link-button" onClick={() => change('phone')}>Change number</button>}
          {mode === 'signin' && <button type="button" className="link-button" onClick={() => change('forgot')}>Forgot password?</button>}
          {mode === 'signin' && <button type="button" className="link-button" onClick={() => change('signup')}>New here? Create an account</button>}
          {mode !== 'signin' && <button type="button" className="link-button" onClick={() => change('signin')}>Back to sign in</button>}
          <a href="#collection">Continue as a guest</a>
        </div>
      )}
    </div>
  )
}

type HistoryOrder = PublicOrder & { accessToken: string; createdAt: string }

function Profile({ user, account }: { user: User; account: AccountApi }) {
  const [orders, setOrders] = useState<HistoryOrder[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [signingOut, setSigningOut] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => headingRef.current?.focus(), [])
  useEffect(() => {
    setError('')
    api<HistoryOrder[]>('/account/orders').then(setOrders, (problem: ApiError) => {
      if (problem.status === 401) account.setUser(null)
      else setError(problem.message)
    })
  }, [attempt, account.setUser])

  return (
    <div className="account-panel is-wide">
      <h1 ref={headingRef} tabIndex={-1} className="checkout-title">YOUR <em>ACCOUNT.</em></h1>
      <p>{user.name && <><b>{user.name}</b><br /></>}{user.email || user.phone}</p>
      <h2 className="micro-label">ORDER HISTORY</h2>
      {error ? (
        <p className="form-alert" role="alert">{error} <button className="link-button" onClick={() => setAttempt((n) => n + 1)}>Try again</button></p>
      ) : orders === null ? (
        <p role="status">Loading your orders…</p>
      ) : orders.length === 0 ? (
        <p>No orders yet. Orders you place while signed in appear here. <a className="text-link" href="#collection">BROWSE THE COLLECTION</a></p>
      ) : (
        <ul className="order-lines">
          {orders.map((order) => (
            <li key={order.id}>
              <span>
                <a href={orderHref(order.id, order.accessToken)}><b>{order.number}</b></a><br />
                {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · payment {order.paymentStatus}
                {order.paymentStatus === 'paid' && ` · ${order.fulfilmentStatus}`}
              </span>
              <b>{formatPrice(order.total)}</b>
            </li>
          ))}
        </ul>
      )}
      <button
        className="button button-dark"
        disabled={signingOut}
        onClick={() => {
          setSigningOut(true)
          account.signOut().catch((problem: Error) => {
            setError(problem.message)
            setSigningOut(false)
          })
        }}
      >
        SIGN OUT
      </button>
    </div>
  )
}

export function Account({ account }: { account: AccountApi }) {
  useEffect(() => {
    document.title = 'Your account — FORM'
    return () => {
      document.title = 'FORM — Wellness engineered for everyday performance'
    }
  }, [])

  return (
    <main id="main" className="checkout-page section-pad">
      {!account.available ? (
        <div className="checkout-done">
          <h1>ACCOUNTS<br /><em>UNAVAILABLE.</em></h1>
          <p>Sign-in is not available right now. You can keep browsing.</p>
          <a className="button button-dark" href="#collection">BROWSE THE COLLECTION</a>
        </div>
      ) : account.user === undefined ? (
        <p role="status">Checking your session…</p>
      ) : account.user && !account.recoveryToken ? (
        <Profile user={account.user} account={account} />
      ) : (
        <AuthForm account={account} />
      )}
    </main>
  )
}
