import { copy } from '../data/content'
import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check } from 'lucide-react'
import { Eyebrow } from './Eyebrow'
import { Spinner } from './Spinner'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Demo-only form: validates locally, never sends or stores the address. */
export function Newsletter() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setSubmitting(true)
    window.setTimeout(() => {
      setSubmitting(false)
      setSubscribed(true)
      setEmail('')
    }, 700)
  }

  return (
    <section className="newsletter-section" id="newsletter" aria-labelledby="newsletter-title">
      <div>
        <Eyebrow>{copy('newsletter.eyebrow')}</Eyebrow>
        <h2 id="newsletter-title">{copy('newsletter.titleTop')}<br /><em>{copy('newsletter.titleAccent')}</em></h2>
        <p>{copy('newsletter.body')}</p>
      </div>
      <form className="newsletter-form" onSubmit={subscribe} noValidate>
        <label htmlFor="newsletter-email">YOUR EMAIL ADDRESS</label>
        <div className={`newsletter-input-wrap ${error ? 'has-error' : ''}`}>
          <input
            id="newsletter-email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            aria-invalid={Boolean(error)}
            aria-describedby="newsletter-help"
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
              if (subscribed) setSubscribed(false)
            }}
          />
          <button type="submit" aria-label="Subscribe" disabled={submitting}>
            {submitting ? <Spinner label="Subscribing" /> : subscribed ? <Check /> : <ArrowUpRight />}
          </button>
        </div>
        <span id="newsletter-help" className={`form-footnote ${error ? 'error' : ''}`} role="status">
          {error ||
            (subscribed
              ? 'Thanks — you are on the demo list.'
              : 'By subscribing, you agree to receive FORM updates. Demo only; no data is sent.')}
        </span>
      </form>
    </section>
  )
}
