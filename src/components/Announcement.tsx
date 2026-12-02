import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, formatPrice, performanceProduct, products } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'

const sampler = products.find((product) => product.id === 'form-01-sachets')
const bigPack = performanceProduct.variants.find((variant) => variant.id === '60')

type Offer = { text: string; short: string; href: string }

/**
 * Offers use the indicative prices in the catalogue, so they stay in step with the shop.
 * `short` is shown on phones, where the full line would be cut off.
 */
const offers = [
  {
    text: `FREE DELIVERY ON ORDERS OVER ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
    short: `FREE DELIVERY OVER ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
    href: '#collection',
  },
  bigPack && {
    text: `SAVE ₹199 ON THE ${bigPack.servings}-SERVING PACK`,
    short: `SAVE ₹199 ON ${bigPack.servings} SERVINGS`,
    href: productHref(performanceProduct.slug),
  },
  sampler && {
    text: `TRY FORM /01 — 10 SACHETS FOR ${formatPrice(sampler.price)}`,
    short: `10 SACHETS FOR ${formatPrice(sampler.price)}`,
    href: productHref(sampler.slug),
  },
  { text: 'INTRODUCING A MORE INTENTIONAL APPROACH TO WELLNESS', short: 'WELLNESS, WITH INTENTION', href: '#philosophy' },
].filter((offer): offer is Offer => Boolean(offer))

const ROTATE_MS = 3800

export function Announcement() {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (hovered || reduced) return
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % offers.length), ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [hovered, reduced])

  const offer = offers[index]

  return (
    <div className="announcement">
      <div
        className="announcement-offers"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <span className="offer-badge" aria-hidden="true"><i />OFFER</span>
        <a key={offer.text} className="offer-text" href={offer.href}>
          <span className="offer-long">{offer.text}</span>
          <span className="offer-short">{offer.short}</span> <ArrowUpRight size={11} />
        </a>
        <span className="offer-dots" aria-hidden="true">
          {offers.map((item, i) => <i key={item.text} className={i === index ? 'active' : ''} />)}
        </span>
      </div>
      <span className="announcement-right">
        DESIGNED IN INDIA <span className="tiny-dot" /> MADE FOR EVERY DAY
      </span>
    </div>
  )
}
