import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { formatPrice, performanceProduct } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'

/** Home page, mobile only (hidden by CSS above 680px): appears after the hero, hides near the footer. */
export function MobileStickyCta() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const footer = document.getElementById('footer')
        const nearFooter = footer ? footer.getBoundingClientRect().top < window.innerHeight : false
        setVisible(window.scrollY > window.innerHeight * 0.9 && !nearFooter)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
    }
  }, [])

  return (
    <div className={`mobile-sticky-cta ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>
      <span>
        <b>{performanceProduct.name}</b>
        <small>{performanceProduct.descriptor} · from {formatPrice(performanceProduct.price)}</small>
      </span>
      <a className="button button-lime" href={productHref(performanceProduct.slug)} tabIndex={visible ? 0 : -1}>
        SHOP NOW <ArrowUpRight size={14} />
      </a>
    </div>
  )
}
