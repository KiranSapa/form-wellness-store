import { linkVisible } from '../data/content'
import { ArrowUpRight, Heart, Search, ShoppingBag, User, X } from 'lucide-react'
import { categories, categoryLabel, categoryShopHref, navLinks } from '../data/catalog'
import { useOverlay } from '../hooks/useOverlay'
import { Wordmark } from './Wordmark'

type MobileMenuProps = {
  open: boolean
  cartCount: number
  onClose: () => void
  onOpenCart: () => void
  onOpenSearch: () => void
  onOpenWishlist: () => void
  wishlistCount: number
  showAccount: boolean
  signedIn: boolean
}

export function MobileMenu({
  open,
  cartCount,
  onClose,
  onOpenCart,
  onOpenSearch,
  onOpenWishlist,
  wishlistCount,
  showAccount,
  signedIn,
}: MobileMenuProps) {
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
        <button
          type="button"
          className="mobile-search-trigger"
          onClick={() => {
            onClose()
            onOpenSearch()
          }}
        >
          <Search size={16} aria-hidden="true" /> Search products
        </button>
        {navLinks.filter((link) => linkVisible(link.href)).map((link) => (
          <a
            key={link.href}
            onClick={onClose}
            href={link.href}
          >
            {link.label === 'Shop' ? 'Shop all products' : link.label} <ArrowUpRight size={18} />
          </a>
        ))}
        <div className="mobile-menu-sub">
          <span className="micro-label">THE COLLECTIONS</span>
          {categories.map((category) => (
            <a
              key={category.id}
              onClick={onClose}
              href={categoryShopHref(category.id)}
            >
              <span>{category.number}</span>{categoryLabel(category)}
            </a>
          ))}
        </div>
        {showAccount && (
          <a className="text-link mobile-menu-wishlist" href="#/account" onClick={onClose}>
            <User size={14} aria-hidden="true" /> {signedIn ? 'YOUR ACCOUNT' : 'SIGN IN'}
          </a>
        )}
        <button
          type="button"
          className="text-link mobile-menu-wishlist"
          onClick={() => {
            onClose()
            onOpenWishlist()
          }}
        >
          <Heart size={14} aria-hidden="true" /> WISHLIST ({wishlistCount})
        </button>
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
