import { ArrowUpRight, ShoppingBag, X } from 'lucide-react'
import { categories, categoryLabel, navLinks } from '../data/catalog'
import { useOverlay } from '../hooks/useOverlay'
import { Wordmark } from './Wordmark'

type MobileMenuProps = {
  open: boolean
  cartCount: number
  onClose: () => void
  onOpenCart: () => void
}

export function MobileMenu({ open, cartCount, onClose, onOpenCart }: MobileMenuProps) {
  const panelRef = useOverlay<HTMLElement>(open, onClose)
  if (!open) return null

  return (
    <div className="mobile-menu-backdrop" onClick={onClose}>
      <nav
        ref={panelRef}
        className="mobile-menu"
        onClick={(event) => event.stopPropagation()}
        aria-label="Mobile navigation"
        role="dialog"
        aria-modal="true"
      >
        <div className="mobile-menu-head">
          <Wordmark />
          <button className="icon-button" onClick={onClose} aria-label="Close navigation"><X /></button>
        </div>
        {navLinks.map((link) => (
          <a key={link.href} onClick={onClose} href={link.href}>
            {link.label === 'Shop' ? 'Shop categories' : link.label} <ArrowUpRight size={18} />
          </a>
        ))}
        <div className="mobile-menu-sub">
          <span className="micro-label">THE COLLECTIONS</span>
          {categories.map((category) => (
            <a key={category.id} onClick={onClose} href={`#category-${category.id}`}>
              <span>{category.number}</span>{categoryLabel(category)}
            </a>
          ))}
        </div>
        <button
          className="button button-dark mobile-menu-bag"
          onClick={() => {
            onClose()
            onOpenCart()
          }}
        >
          VIEW BAG ({cartCount}) <ShoppingBag size={15} />
        </button>
      </nav>
    </div>
  )
}
