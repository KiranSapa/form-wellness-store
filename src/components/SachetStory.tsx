import { useEffect, useRef, type CSSProperties } from 'react'
import { formulation } from '../data/productContent'

/** The four active ingredients, with the amounts FORM has published per sachet. */
const ACTIVES = formulation.filter((row) => row.key)

/**
 * "What's in one sachet": a pinned scene below the hero. As the visitor scrolls, one
 * FORM /01 sachet turns to face them while the per-sachet amounts draw in behind it,
 * one row at a time. Scroll progress is written to a single CSS variable (--p) and
 * everything else is worked out in CSS, so React never re-renders while scrolling.
 * Reduced motion shows the finished scene as an ordinary section.
 */
export function SachetStory() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      section.classList.add('is-static')
      section.style.setProperty('--p', '1')
      return
    }
    let frame = 0
    const measure = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1
      section.style.setProperty('--p', progress.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section ref={sectionRef} className="sachet-story" aria-labelledby="sachet-story-title">
      <div className="sachet-sticky">
        <div className="sachet-head">
          <span className="sachet-kicker">FORM /01 · PER SACHET</span>
          <h2 id="sachet-story-title">Four actives. <em>One sachet.</em></h2>
        </div>

        <div className="sachet-stage">
          <dl className="sachet-rows">
            {ACTIVES.map((row, index) => (
              <div key={row.name} className="sachet-row" style={{ '--s': (0.18 + index * 0.13).toFixed(2) } as CSSProperties}>
                <dt>
                  <span className="sachet-row-long">{row.name}</span>
                  <span className="sachet-row-short" aria-hidden="true">{row.key?.name}</span>
                </dt>
                <dd>{row.amount}</dd>
              </div>
            ))}
          </dl>

          <div className="sachet" aria-hidden="true">
            <div className="sachet-face sachet-front">
              <span className="sachet-crimp" />
              <div className="sachet-print">
                <b>FORM</b>
                <span className="sachet-num">/ 01</span>
                <span className="sachet-line">CREATINE<br />+ HYDRATION</span>
                <i className="sachet-rule" />
                <span className="sachet-flavour">CITRUS LIME</span>
              </div>
              <span className="sachet-crimp" />
            </div>
            <div className="sachet-face sachet-back">
              <span className="sachet-crimp" />
              <div className="sachet-print sachet-print--back">
                <span>FORM / 01</span>
                <span>CREATINE + HYDRATION</span>
                <span className="sachet-bars" />
              </div>
              <span className="sachet-crimp" />
            </div>
          </div>
        </div>

        <p className="sachet-foot">Amounts per sachet. Full nutrition panel before launch.</p>
      </div>
    </section>
  )
}
