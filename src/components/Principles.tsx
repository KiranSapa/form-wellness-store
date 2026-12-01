import { FlaskConical, ShieldCheck, Zap, type LucideIcon } from 'lucide-react'
import { Eyebrow } from './Eyebrow'

const principles: { icon: LucideIcon; label: string; title: [string, string]; body: string }[] = [
  { icon: FlaskConical, label: '01 / FORMULATION', title: ['THOUGHTFUL', 'BY NATURE.'], body: 'Product development guided by purpose, clarity and a respect for the details.' },
  { icon: ShieldCheck, label: '02 / TRANSPARENCY', title: ['KNOW WHAT', 'GOES IN.'], body: 'Clear product information is the foundation of a more informed choice.' },
  { icon: Zap, label: '03 / EVERYDAY', title: ['MADE FOR', 'REAL LIFE.'], body: 'Considered wellness designed to fit into the routines you already live.' },
]

export function Principles() {
  return (
    <section className="principles-section" id="principles" aria-label="Our commitments">
      <div className="principles-heading">
        <Eyebrow>OUR COMMITMENTS</Eyebrow>
        <span className="micro-label">THE DETAILS MATTER</span>
      </div>
      <div className="principles-grid">
        {principles.map(({ icon: Icon, label, title, body }) => (
          <article key={label}>
            <div className="principle-icon" aria-hidden="true"><Icon /></div>
            <span>{label}</span>
            <h3>{title[0]}<br />{title[1]}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
