import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Pause, Play, Plus } from 'lucide-react'
import { useParallax } from '../hooks/useParallax'
import type { Flavour, FlavourId } from '../types'
import { Eyebrow } from './Eyebrow'

type HeroProps = {
  flavours: Flavour[]
  onPickFlavour: (id: FlavourId) => void
}

export function Hero({ flavours, onPickFlavour }: HeroProps) {
  const [paused, setPaused] = useState(false)
  const frameRef = useParallax<HTMLDivElement>(!paused)

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <Eyebrow>WELLNESS, WITH INTENTION</Eyebrow>
        <h1 id="hero-title">STAY IN<br /><em>FORM.</em></h1>
        <div className="hero-side">
          <p className="hero-description">
            Introducing FORM /01 — creatine, hydration, taurine and magnesium in one considered daily ritual.
            Thoughtfully made for the way you live, move and perform.
          </p>
          <div className="hero-ctas">
            <a className="button button-dark" href="#performance">DISCOVER FORM /01 <ArrowUpRight size={16} /></a>
            <a className="text-link" href="#philosophy">OUR PHILOSOPHY <ArrowDownRight size={15} /></a>
          </div>
        </div>
      </div>

      <div className={`hero-frame ${paused ? 'is-paused' : ''}`} ref={frameRef}>
        <div className="hero-stage">
          <div className="hero-zoom">
            <picture>
              <source
                type="image/webp"
                srcSet="/images/hero-960.webp 960w, /images/hero-1600.webp 1600w, /images/hero-2400.webp 2400w"
                sizes="(max-width: 680px) 240vw, (max-width: 900px) 92vw, 960px"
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
            {flavours.map((flavour, index) => (
              <button
                key={flavour.id}
                type="button"
                className="hotspot"
                style={{
                  left: `${flavour.hotspot.x}%`,
                  top: `${flavour.hotspot.y}%`,
                  ['--spot' as string]: flavour.colour,
                  animationDelay: `${1.2 + index * 0.15}s`,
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
        <div className="hero-light" aria-hidden="true" />
        <button
          type="button"
          className="motion-toggle"
          onClick={() => setPaused((value) => !value)}
          aria-pressed={paused}
          aria-label={paused ? 'Play hero animation' : 'Pause hero animation'}
        >
          {paused ? <Play size={10} /> : <Pause size={10} />}
          {paused ? 'PLAY MOTION' : 'PAUSE MOTION'}
        </button>
        <div className="hero-visual-label" aria-hidden="true">
          <span>FORM /01 — CREATINE + HYDRATION</span>
          <span>CONCEPT RENDER</span>
        </div>
      </div>

      <div className="hero-bottom-note">
        <span>SCIENCE-LED WELLNESS</span>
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
