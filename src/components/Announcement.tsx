import { copy, sectionVisible } from '../data/content'
import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, formatPrice, performanceProduct, products } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'

type Offer = { text: string; short: string; href: string }

/**
 * Offers use the indicative prices in the catalogue, so they stay in step with the shop.
 * `short` is shown on phones, where the full line would be cut off.
 */
const buildOffers = () => {
  const sampler = products.find((product) => product.id === 'form-01-sachets')
  const packs = performanceProduct.variants
  const bigPack = packs.find((variant) => variant.id === '60')
  const smallPack = packs.find((variant) => variant.id === '30')
  const saving = bigPack && smallPack ? smallPack.price * 2 - bigPack.price : 0
  const custom: Offer[] = [1, 2, 3].flatMap((n) => {
    const text = copy(`offer.${n}.text`)
    return text ? [{ text, short: text, href: copy(`offer.${n}.link`) || '#collection' }] : []
  })
  if (custom.length) return custom
  return [
    {
      text: `FREE DELIVERY ON ORDERS OVER ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
      short: `FREE DELIVERY OVER ${formatPrice(FREE_SHIPPING_THRESHOLD)}`,
      href: '#collection',
    },
    bigPack && saving > 0 && {
      text: `SAVE ${formatPrice(saving)} ON THE ${bigPack.servings}-SERVING PACK`,
      short: `SAVE ${formatPrice(saving)} ON ${bigPack.servings} SERVINGS`,
      href: productHref(performanceProduct.slug),
    },
    sampler && sampler.price !== null && {
      text: `TRY FORM /01 — 10 SACHETS FOR ${formatPrice(sampler.price)}`,
      short: `10 SACHETS FOR ${formatPrice(sampler.price)}`,
      href: productHref(sampler.slug),
    },
    sectionVisible('science') && { text: 'EVERY INGREDIENT EXPLAINED — SEE WHAT’S INSIDE', short: 'SEE WHAT’S INSIDE', href: '#science' },
  ].filter((offer): offer is Offer => Boolean(offer))
}

const ROTATE_MS = 3800

export function Announcement() {
  // Built at render time so server prices are used once the catalogue has loaded.
  const [offers] = useState(buildOffers)
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (hovered || reduced) return
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % offers.length), ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [hovered, reduced, offers.length])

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
          {offers.map((_, i) => <i key={i} className={i === index ? 'active' : ''} />)}
        </span>
      </div>
      <span className="announcement-right">
        {copy('offer.note')} <span className="tiny-dot" /> MADE FOR EVERY DAY
      </span>
    </div>
  )
}
