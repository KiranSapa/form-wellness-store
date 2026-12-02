import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CalendarDays, Droplets } from 'lucide-react'
import { Accordion } from './Accordion'
import { Eyebrow } from './Eyebrow'

/* ---------------- Hydration ---------------- */

type Intensity = 'light' | 'moderate' | 'hard'
type Climate = 'temperate' | 'hot'

/** Rough sweat-loss assumptions (ml per hour) — general guidance, individual rates vary widely. */
const SWEAT_RATE: Record<Intensity, number> = { light: 400, moderate: 600, hard: 800 }
const CLIMATE_FACTOR: Record<Climate, number> = { temperate: 1, hot: 1.3 }

function HydrationCalculator() {
  const [weight, setWeight] = useState('70')
  const [minutes, setMinutes] = useState('60')
  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [climate, setClimate] = useState<Climate>('hot')
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ base: number; training: number; per15: number; long: boolean } | null>(null)

  const calculate = (event: FormEvent) => {
    event.preventDefault()
    const kg = Number(weight)
    const mins = Number(minutes)
    if (!Number.isFinite(kg) || kg < 30 || kg > 200) return setError('Enter a body weight between 30 and 200 kg.')
    if (!Number.isFinite(mins) || mins < 0 || mins > 360) return setError('Enter training time between 0 and 360 minutes.')
    setError('')
    const base = kg * 35
    const hourly = SWEAT_RATE[intensity] * CLIMATE_FACTOR[climate]
    const training = (mins / 60) * hourly
    setResult({ base, training, per15: hourly / 4, long: mins >= 60 || climate === 'hot' })
  }

  const litres = (ml: number) => `${(Math.round(ml / 100) / 10).toFixed(1)} L`

  return (
    <article className="tool-card" id="hydration" aria-labelledby="hydration-title">
      <div className="tool-head">
        <Droplets size={22} aria-hidden="true" />
        <h2 id="hydration-title">HYDRATION <em>CALCULATOR.</em></h2>
      </div>
      <p className="tool-intro">A starting point for how much to drink on a training day.</p>
      <form className="tool-form" onSubmit={calculate} noValidate>
        <div className="field">
          <label htmlFor="hyd-weight">Body weight (kg)</label>
          <input id="hyd-weight" type="number" inputMode="decimal" min={30} max={200} value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="hyd-minutes">Training today (minutes)</label>
          <input id="hyd-minutes" type="number" inputMode="numeric" min={0} max={360} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </div>
        <fieldset className="segmented">
          <legend>Intensity</legend>
          {(['light', 'moderate', 'hard'] as Intensity[]).map((item) => (
            <label key={item} className={intensity === item ? 'selected' : ''}>
              <input type="radio" name="intensity" checked={intensity === item} onChange={() => setIntensity(item)} />
              {item[0].toUpperCase() + item.slice(1)}
            </label>
          ))}
        </fieldset>
        <fieldset className="segmented">
          <legend>Conditions</legend>
          {(['temperate', 'hot'] as Climate[]).map((item) => (
            <label key={item} className={climate === item ? 'selected' : ''}>
              <input type="radio" name="climate" checked={climate === item} onChange={() => setClimate(item)} />
              {item === 'hot' ? 'Hot / humid' : 'Mild'}
            </label>
          ))}
        </fieldset>
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="button button-dark" type="submit">CALCULATE</button>
      </form>

      <div className="tool-result" aria-live="polite">
        {result ? (
          <>
            <div className="result-figure"><b>{litres(result.base + result.training)}</b><span>ESTIMATED TOTAL FLUID TODAY</span></div>
            <ul>
              <li><span>Everyday baseline</span><b>{litres(result.base)}</b></li>
              <li><span>Extra for training</span><b>{litres(result.training)}</b></li>
              <li><span>During training</span><b>~{Math.round(result.per15 / 10) * 10} ml / 15 min</b></li>
            </ul>
            {result.long && <p>Long or hot sessions: replacing sodium and other electrolytes as well as water is worth considering.</p>}
          </>
        ) : (
          <p className="result-empty">Enter your details and press calculate.</p>
        )}
        <small>
          Rough estimate based on general guidance (about 35 ml per kg per day, plus 0.4–0.8 L per hour of exercise). Sweat
          rates vary a lot between people. Not medical advice — if you have a heart or kidney condition, ask your doctor.
        </small>
      </div>
    </article>
  )
}

/* ---------------- Period ---------------- */

const DAY = 86_400_000
const toInput = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const fromInput = (value: string) => {
  const [y, m, d] = value.split('-').map(Number)
  return y && m && d ? new Date(y, m - 1, d) : null
}
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
const startOfToday = () => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}
const formatDay = (date: Date) => date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

function PeriodCalculator() {
  const [today] = useState(startOfToday)
  const [lastStart, setLastStart] = useState(toInput(addDays(today, -10)))
  const [cycle, setCycle] = useState('28')
  const [length, setLength] = useState('5')
  const [submitted, setSubmitted] = useState(false)

  const validation = useMemo(() => {
    const start = fromInput(lastStart)
    const cycleDays = Number(cycle)
    const periodDays = Number(length)
    if (!start) return { error: 'Choose the first day of your last period.' }
    if (start > today) return { error: 'That date is in the future.' }
    if ((today.getTime() - start.getTime()) / DAY > 365) return { error: 'Choose a date within the last year.' }
    if (!Number.isInteger(cycleDays) || cycleDays < 21 || cycleDays > 45) return { error: 'Cycle length should be 21–45 days.' }
    if (!Number.isInteger(periodDays) || periodDays < 2 || periodDays > 10) return { error: 'Period length should be 2–10 days.' }
    return { start, cycleDays, periodDays }
  }, [lastStart, cycle, length, today])

  const result = useMemo(() => {
    if (!('start' in validation) || !validation.start) return null
    const { start, cycleDays, periodDays } = validation as { start: Date; cycleDays: number; periodDays: number }
    const elapsed = Math.floor((today.getTime() - start.getTime()) / DAY)
    const cyclesPassed = Math.floor(elapsed / cycleDays)
    const currentStart = addDays(start, cyclesPassed * cycleDays)
    const cycleDay = elapsed - cyclesPassed * cycleDays + 1
    const upcoming = [1, 2, 3].map((n) => {
      const begin = addDays(currentStart, n * cycleDays)
      return { begin, end: addDays(begin, periodDays - 1) }
    })
    const ovulation = addDays(upcoming[0].begin, -14)
    return {
      cycleDay,
      upcoming,
      fertileStart: addDays(ovulation, -5),
      fertileEnd: addDays(ovulation, 1),
      daysUntil: Math.round((upcoming[0].begin.getTime() - today.getTime()) / DAY),
    }
  }, [validation, today])

  const error = submitted && 'error' in validation ? validation.error : ''

  return (
    <article className="tool-card rose" id="period" aria-labelledby="period-title">
      <div className="tool-head">
        <CalendarDays size={22} aria-hidden="true" />
        <h2 id="period-title">PERIOD <em>CALCULATOR.</em></h2>
      </div>
      <p className="tool-intro">Estimate your next periods from your last start date and usual cycle length.</p>
      <form
        className="tool-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(true)
        }}
      >
        <div className="field">
          <label htmlFor="period-start">First day of your last period</label>
          <input id="period-start" type="date" max={toInput(today)} value={lastStart} onChange={(e) => setLastStart(e.target.value)} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="period-cycle">Cycle length (days)</label>
            <input id="period-cycle" type="number" inputMode="numeric" min={21} max={45} value={cycle} onChange={(e) => setCycle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="period-length">Period length (days)</label>
            <input id="period-length" type="number" inputMode="numeric" min={2} max={10} value={length} onChange={(e) => setLength(e.target.value)} />
          </div>
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="button button-dark" type="submit">CALCULATE</button>
      </form>

      <div className="tool-result" aria-live="polite">
        {submitted && result && !error ? (
          <>
            <div className="result-figure">
              <b>{result.daysUntil === 0 ? 'Today' : `${result.daysUntil} day${result.daysUntil === 1 ? '' : 's'}`}</b>
              <span>UNTIL YOUR NEXT PERIOD (ESTIMATE) · TODAY IS CYCLE DAY {result.cycleDay}</span>
            </div>
            <ul>
              {result.upcoming.map((item, index) => (
                <li key={index}><span>{index === 0 ? 'Next period' : `Then`}</span><b>{formatDay(item.begin)} – {formatDay(item.end)}</b></li>
              ))}
              <li><span>Estimated fertile window</span><b>{formatDay(result.fertileStart)} – {formatDay(result.fertileEnd)}</b></li>
            </ul>
          </>
        ) : (
          <p className="result-empty">Enter your dates and press calculate.</p>
        )}
        <small>
          Estimates assume a regular cycle and ovulation about 14 days before your next period. Not a method of contraception
          and not medical advice. Nothing you enter leaves this page or is saved.
        </small>
      </div>
    </article>
  )
}

const toolFaqs = [
  {
    question: 'Is my information stored?',
    answer: 'No. Both calculators run entirely in your browser. Nothing is sent to FORM or saved.',
  },
  {
    question: 'How accurate is the hydration estimate?',
    answer:
      'It is a general starting point. Weighing yourself before and after training is a better guide to your own sweat loss.',
  },
  {
    question: 'My cycle is irregular — will the period calculator work?',
    answer:
      'Predictions are less reliable for irregular cycles. If your cycle often changes by more than a week, or you have concerns, speak to a doctor or gynaecologist.',
  },
]

export function Tools() {
  useEffect(() => {
    document.title = 'Calculators — FORM'
    return () => {
      document.title = 'FORM — Wellness engineered for everyday performance'
    }
  }, [])

  return (
    <main id="main" className="tools-page section-pad">
      <div className="section-heading">
        <div>
          <Eyebrow>FORM TOOLS</Eyebrow>
          <h1 className="tools-title">KNOW YOUR<br /><em>NUMBERS.</em></h1>
        </div>
        <p>Two quick calculators for training days and your cycle. Private by design — nothing is saved.</p>
      </div>
      <div className="tools-grid">
        <HydrationCalculator />
        <PeriodCalculator />
      </div>
      <section className="pdp-section pdp-faq" aria-labelledby="tools-faq">
        <h2 className="pdp-heading" id="tools-faq">GOOD TO <em>KNOW.</em></h2>
        <Accordion items={toolFaqs} />
      </section>
    </main>
  )
}
