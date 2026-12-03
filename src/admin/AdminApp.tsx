import { useEffect, useState, type FormEvent } from 'react'
import { ApiError } from '../lib/api'
import { Coupons } from './Coupons'
import { HomePage } from './HomePage'
import { Inventory } from './Inventory'
import { Orders } from './Orders'
import { Overview } from './Overview'
import { Products } from './Products'
import { SESSION_ENDED, adminApi, type Role } from './shared'
import './admin.css'

type Me = { email: string; role: Role }

function Login({ onSignedIn }: { onSignedIn: (me: Me) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSignedIn(await adminApi<Me>('/login', { body: { email, password } }))
    } catch (problem) {
      setError((problem as ApiError).message)
      setBusy(false)
    }
  }
  return (
    <main id="main" className="adm-login">
      <form onSubmit={submit}>
        <h1>FORM admin</h1>
        <div className="field"><label htmlFor="admin-email">Email</label><input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field"><label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p className="form-alert" role="alert">{error}</p>}
        <button className="button button-dark" disabled={busy}>{busy ? 'SIGNING IN…' : 'SIGN IN'}</button>
        <a href="#home">Back to the store</a>
      </form>
    </main>
  )
}

/**
 * The route only renders what the server allows: every piece of data comes from /api/admin,
 * which authenticates and checks the role on each request. Hiding buttons here is convenience only.
 */
export default function AdminApp({ section, id }: { section: string; id: string }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined)

  useEffect(() => {
    document.title = 'Admin — FORM'
    adminApi<Me>('/me').then(setMe, () => setMe(null))
    const signedOut = () => setMe(null)
    window.addEventListener(SESSION_ENDED, signedOut)
    return () => {
      window.removeEventListener(SESSION_ENDED, signedOut)
      document.title = 'FORM — Wellness engineered for everyday performance'
    }
  }, [])

  if (me === undefined) return <p className="adm-login" role="status">Checking your session…</p>
  if (me === null) return <Login onSignedIn={setMe} />

  const tabs = [['overview', 'Overview'], ['orders', 'Orders'], ['products', 'Products'], ['inventory', 'Inventory'], ...(me.role === 'admin' ? [['coupons', 'Coupons'], ['home', 'Home page']] : [])]
  const current = tabs.some(([key]) => key === section) ? section : 'overview'

  return (
    <div className="adm">
      <a className="skip-link" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <header className="adm-bar">
        <b>FORM admin</b>
        <nav aria-label="Admin">{tabs.map(([key, label]) => <a key={key} href={`#/admin/${key}`} aria-current={current === key ? 'page' : undefined}>{label}</a>)}</nav>
        <span className="adm-user">
          {me.email} ({me.role}) <a href="#home">View store</a>
          <button className="link-button" onClick={() => adminApi('/logout', { method: 'POST' }).finally(() => setMe(null))}>Sign out</button>
        </span>
      </header>
      <main id="main" tabIndex={-1} className="adm-main">
        {current === 'overview' && <Overview />}
        {current === 'orders' && <Orders key={id} id={id} role={me.role} />}
        {current === 'products' && <Products key={id} id={id} role={me.role} />}
        {current === 'inventory' && <Inventory />}
        {current === 'coupons' && <Coupons />}
        {current === 'home' && <HomePage />}
      </main>
    </div>
  )
}
