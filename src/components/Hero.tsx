import { copy, sectionVisible } from '../data/content'
import { flavourImage, flavourSrcSet, performanceProduct } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Plus } from 'lucide-react'
import { keyAmounts } from '../data/productContent'
import { useParallax } from '../hooks/useParallax'
import type { Flavour, FlavourId } from '../types'
import { Eyebrow } from './Eyebrow'

type HeroProps = {
  flavours: Flavour[]
  onPickFlavour: (id: FlavourId) => void
  onShopFlavour: (id: FlavourId) => void
}

/** Taste notes only — no product claims. */
const FLAVOUR_NOTES: Record<FlavourId, string> = {
  'citrus-lime': 'Sharp, zesty and clean.',
  watermelon: 'Light, juicy and easy to drink.',
  'wild-berry': 'Deep, dark and fruity.',
}

const AUTOPLAY_MS = 6500
/** Scroll distance (px) over which the inset card grows to full width. */
const EXPAND_PX = 380

type SlideState = { index: number; prev: number; dir: 1 | -1 }

export function Hero({ flavours, onPickFlavour, onShopFlavour }: HeroProps) {
  const [paused, setPaused] = useState(false)
  const [{ index, prev, dir }, setSlide] = useState<SlideState>({ index: 0, prev: -1, dir: 1 })
  const [holding, setHolding] = useState(false)
  /** Autoplay runs one lap (back to the first slide) and stops; any manual navigation also ends it. */
  const [autoDone, setAutoDone] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const frameRef = useParallax<HTMLDivElement>(!paused && index === 0)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const swipeStart = useRef<number | null>(null)
  const total = flavours.length + 1

  const trackRef = useRef<HTMLDivElement>(null)

  // Scroll-linked expand: the image starts as an inset card and grows to full width,
  // while the photo inside settles from a slight zoom. Styles are written straight to the
  // elements (no motion components), so this only costs Motion's small scroll tracker.
  const { scrollY } = useScroll()
  const applyExpand = useCallback(
    (y: number) => {
      const frame = frameRef.current
      const track = trackRef.current
      if (!frame || !track) return
      if (reduced) {
        frame.style.scale = track.style.scale = frame.style.borderRadius = ''
        return
      }
      const p = Math.min(1, Math.max(0, y / EXPAND_PX))
      frame.style.scale = String(0.9 + 0.1 * p)
      frame.style.borderRadius = `${18 * (1 - p)}px`
      track.style.scale = String(1.08 - 0.08 * p)
    },
    [frameRef, reduced],
  )
  useMotionValueEvent(scrollY, 'change', applyExpand)
  useEffect(() => applyExpand(scrollY.get()), [applyExpand, scrollY])

  /** Wipe direction follows the requested step (wrapping forward still wipes forward). */
  const go = useCallback(
    (next: number) =>
      setSlide((current) => {
        const target = ((next % total) + total) % total
        if (target === current.index) return current
        return { index: target, prev: current.index, dir: next > current.index ? 1 : -1 }
      }),
    [total],
  )

  // Autoplay: one lap only. Holds while paused, hovered/focused, or when reduced motion is preferred.
  useEffect(() => {
    if (autoDone || paused || holding || reduced) return
    const timer = window.setTimeout(() => {
      go(index + 1)
      if (index === total - 1) setAutoDone(true)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, autoDone, paused, holding, reduced, go, total])

  /** Navigation chosen by the visitor: go there and stop autoplay for good. */
  const goManual = (next: number) => {
    setAutoDone(true)
    go(next)
  }

  // Off-screen slides are inert, so their links and hotspots can't be tabbed to.
  useEffect(() => {
    slideRefs.current.forEach((slide, i) => {
      if (slide) (slide as HTMLElement & { inert: boolean }).inert = i !== index
    })
  }, [index])

  const slideState = (i: number) => (i === index ? 'is-active' : i === prev ? 'is-leaving' : '')

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') swipeStart.current = event.clientX
  }
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return
    const delta = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(delta) > 45) goManual(index + (delta < 0 ? 1 : -1))
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <Eyebrow>{copy('hero.eyebrow')}</Eyebrow>
        <h1 id="hero-title">{copy('hero.titleTop')}<br /><em>{copy('hero.titleAccent')}</em></h1>
        <div className="hero-side">
          <p className="hero-description">{copy('hero.body')}</p>
          <div className="hero-ctas">
            <a className="button button-dark" href={productHref(performanceProduct.slug)}>{copy('hero.primaryLabel')} <ArrowUpRight size={16} /></a>
            {sectionVisible('science') && <a className="text-link" href="#science">{copy('hero.secondaryLabel')} <ArrowDownRight size={15} /></a>}
          </div>
        </div>
      </div>

      <div
        className={`hero-frame ${paused ? 'is-paused' : ''}`}
        ref={frameRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="FORM /01 highlights"
        onMouseEnter={() => setHolding(true)}
        onMouseLeave={() => setHolding(false)}
        onFocus={() => setHolding(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) setHolding(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') goManual(index + 1)
          if (event.key === 'ArrowLeft') goManual(index - 1)
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        <div
          ref={trackRef}
          className={`hero-track ${prev >= 0 ? 'has-moved' : ''}`}
          data-dir={dir === 1 ? 'next' : 'prev'}
          aria-live={paused || holding ? 'polite' : 'off'}
        >
          <div
            className={`hero-slide hero-slide--scene ${slideState(0)}`}
            ref={(element) => {
              slideRefs.current[0] = element
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`1 of ${total}: all three flavours`}
          >
            <div className="hero-stage">
              <div className="hero-zoom">
                {copy('hero.image') ? (
                  <img className="hero-photo" src={copy('hero.image')} width={2720} height={1133} alt={copy('hero.imageAlt')} {...{ fetchpriority: 'high' }} decoding="async" />
                ) : (
                  <picture>
                    <source
                      type="image/webp"
                      srcSet="/images/hero-960.webp 960w, /images/hero-1600.webp 1600w, /images/hero-2400.webp 2400w"
                      sizes="(max-width: 680px) 240vw, 92vw"
                    />
                    <img
                      className="hero-photo"
                      src="/images/hero-1600.jpg"
                      width={2720}
                      height={1133}
                      alt="FORM /01 Creatine + Hydration pouches and single-serve sachets in Citrus Lime, Watermelon and Wild Berry, on sunlit stone"
                      {...{ fetchpriority: 'high' }}
                      decoding="async"
                    />
                  </picture>
                )}
                {!copy('hero.image') && flavours.map((flavour, index) => (
                  <button
                    key={flavour.id}
                    type="button"
                    className="hotspot"
                    style={{
                      left: `${flavour.hotspot.x}%`,
                      top: `${flavour.hotspot.y}%`,
                      ['--spot' as string]: flavour.colour,
                      animationDelay: `${1.2 + index * 0.15}s`,
                      // Rings start once all three dots are in, one dot after another.
                      ['--pulse-delay' as string]: `${2.2 + index * 0.45}s`,
                    }}
                    onClick={() => onPickFlavour(flavour.id)}
                    aria-label={`Choose ${flavour.name} and view FORM /01`}
                  >
                    <span className="hotspot-dot" aria-hidden="true"><Plus size={12} /></span>
                    <span className="hotspot-label" aria-hidden="true">{flavour.name.toUpperCase()}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="hero-visual-label" aria-hidden="true">
              <span>FORM /01 — CREATINE + HYDRATION</span>
              <span>CONCEPT RENDER</span>
            </div>
          </div>
          {flavours.map((flavour, i) => (
            <div
              key={flavour.id}
              className={`hero-slide hero-slide--flavour ${slideState(i + 1)}`}
              style={{ ['--spot' as string]: flavour.colour }}
              ref={(element) => {
                slideRefs.current[i + 1] = element
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 2} of ${total}: ${flavour.name}`}
            >
              <div className="flavour-slide-copy">
                <span className="micro-label">FLAVOUR {String(i + 1).padStart(2, '0')} / {String(flavours.length).padStart(2, '0')}</span>
                <h2>{flavour.name}</h2>
                <p>{FLAVOUR_NOTES[flavour.id]} FORM /01 Creatine + Hydration, 30 single-serve sachets.</p>
                <dl className="flavour-amounts" aria-label="Per serving">
                  {keyAmounts.map((item) => (
                    <div key={item.name}>
                      <dt>{item.label ? <abbr title={item.label}>{item.name}</abbr> : item.name}</dt>
                      <dd>{item.amount}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="button button-dark" onClick={() => onShopFlavour(flavour.id)}>
                  SHOP {flavour.name.toUpperCase()} <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="flavour-slide-media">
                <img
                  src={flavourImage(flavour, 880)}
                  srcSet={flavourSrcSet(flavour)}
                  sizes="(max-width: 680px) 100vw, 50vw"
                  width={880}
                  height={1100}
                  alt={`FORM /01 ${flavour.name} pouch and sachet (concept render)`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="motion-toggle"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={paused ? 'Play carousel and motion' : 'Pause carousel and motion'}
        >
          {paused ? <Play size={10} /> : <Pause size={10} />}
          {paused ? 'PLAY' : 'PAUSE'}
        </button>
        <div className="carousel-controls">
          <button type="button" className="carousel-arrow" onClick={() => goManual(index - 1)} aria-label="Previous slide">
            <ChevronLeft size={18} />
          </button>
          <div className="carousel-dots" role="group" aria-label="Choose slide">
            {Array.from({ length: total }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`carousel-dot ${i === index ? 'active' : ''}`}
                aria-label={i === 0 ? 'Slide 1: all flavours' : `Slide ${i + 1}: ${flavours[i - 1].name}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => goManual(i)}
              >
                {i === index && !autoDone && !paused && !holding && !reduced && <i key={index} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />}
              </button>
            ))}
          </div>
          <button type="button" className="carousel-arrow" onClick={() => goManual(index + 1)} aria-label="Next slide">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="hero-bottom-note">
        <span>{copy('hero.footnote')}</span>
        <span className="hero-flavour-list">
          {flavours.map((flavour) => (
            <i key={flavour.id} style={{ background: flavour.colour }} aria-hidden="true" />
          ))}
          {flavours.length} FLAVOURS
        </span>
      </div>
    </section>
  )
}
