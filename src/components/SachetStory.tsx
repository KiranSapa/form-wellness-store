import { useEffect, useRef, type CSSProperties } from 'react'
import { performanceProduct } from '../data/catalog'
import { formulation } from '../data/productContent'

/** The four active ingredients, with the amounts FORM has published per sachet. */
const ACTIVES = formulation.filter((row) => row.key)

/**
 * The three sachets are cut from one photo (public/images/sachets-three.webp, 1080 × 1350).
 * Each tile is a 300 × 860 window onto it; x is where that window starts.
 */
const PHOTO = { src: '/images/sachets-three.webp', width: 1080, height: 1350 }
const TILE = { width: 300, height: 860, top: 180 }
const SACHETS = [
  { x: 80, tilt: -16, alt: 'Citrus Lime' },
  { x: 383, tilt: 4, alt: 'Watermelon' },
  { x: 685, tilt: 18, alt: 'Wild Berry' },
]

/** How much of the remaining distance the scene catches up each frame: a short ease, not a lag. */
const FOLLOW = 0.14

/**
 * "Three flavours. One formula.": a pinned scene below the hero. As the visitor scrolls,
 * the three FORM /01 sachets rise into line, then the per-sachet amounts draw in on either
 * side of them, one row at a time.
 *
 * Scroll progress is eased towards the real position every frame and written to one CSS
 * variable (--p); everything else is worked out in CSS on transform and opacity only, so
 * wheel steps glide instead of jumping and React never re-renders while scrolling.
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
    let target = 0
    let current = -1
    let frame = 0

    const read = () => {
      const rect = section.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      target = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1
    }
    const tick = () => {
      // First frame (or a jump such as an anchor link far away): land straight on the target.
      const far = current < 0 || Math.abs(target - current) > 0.35
      current = far ? target : current + (target - current) * FOLLOW
      if (Math.abs(target - current) < 0.0005) current = target
      section.style.setProperty('--p', current.toFixed(4))
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }
    const onScroll = () => {
      read()
      if (!frame) frame = requestAnimationFrame(tick)
    }

    onScroll()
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
          <span className="sachet-kicker">FORM /01 · SINGLE-SERVE STICKS</span>
          <h2 id="sachet-story-title">Three flavours. <em>One formula.</em></h2>
          <span className="sachet-dashes" aria-hidden="true">
            {performanceProduct.flavours.map((flavour) => (
              <i key={flavour.id} style={{ background: flavour.colour }} />
            ))}
          </span>
        </div>

        <div className="sachet-stage">
          <div className="sachet-group" role="img" aria-label="FORM /01 sachets in Citrus Lime, Watermelon and Wild Berry">
            {SACHETS.map((sachet, index) => (
              <div
                key={sachet.alt}
                className="sachet-tile"
                style={{ '--a': (0.04 + index * 0.09).toFixed(2), '--tilt': `${sachet.tilt}deg` } as CSSProperties}
              >
                <img
                  src={PHOTO.src}
                  width={PHOTO.width}
                  height={PHOTO.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: `${(PHOTO.width / TILE.width) * 100}%`,
                    left: `${(-sachet.x / TILE.width) * 100}%`,
                    top: `${(-TILE.top / TILE.height) * 100}%`,
                  }}
                />
              </div>
            ))}
          </div>

          <dl className="sachet-rows" aria-label="Active ingredients per sachet">
            {ACTIVES.map((row, index) => (
              <div key={row.name} className="sachet-row" style={{ '--s': (0.4 + index * 0.1).toFixed(2) } as CSSProperties}>
                <dt>
                  <span className="sachet-row-long">{row.name}</span>
                  <span className="sachet-row-short" aria-hidden="true">{row.key?.name}</span>
                </dt>
                <dd>{row.amount}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="sachet-foot">Amounts per sachet, the same in every flavour. Full nutrition panel before launch.</p>
      </div>
    </section>
  )
}
