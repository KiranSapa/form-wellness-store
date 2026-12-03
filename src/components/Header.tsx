import { sectionVisible } from '../data/content'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Heart, Menu, Search, ShoppingBag, User, UserCheck } from 'lucide-react'
import { categories, categoryLabel, categoryShopHref } from '../data/catalog'
import { Wordmark } from './Wordmark'

type HeaderProps = {
  cartCount: number
  activeSection: string
  onOpenMenu: () => void
  onOpenCart: () => void
  onOpenSearch: () => void
  onOpenWishlist: () => void
  wishlistCount: number
  page: string
  showAccount: boolean
  signedIn: boolean
}

export function Header({
  cartCount,
  activeSection,
  onOpenMenu,
  onOpenCart,
  onOpenSearch,
  onOpenWishlist,
  wishlistCount,
  page,
  showAccount,
  signedIn,
}: HeaderProps) {
  const [shopOpen, setShopOpen] = useState(false)
  const shopRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!shopOpen) return
    const onPointer = (event: MouseEvent) => {
      if (!shopRef.current?.contains(event.target as Node)) setShopOpen(false)
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setShopOpen(false)
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [shopOpen])

  const current = (id: string) => (activeSection === id ? 'page' : undefined)

  return (
    <header className="header">
      <button className="icon-button mobile-menu-button" aria-label="Open navigation" onClick={onOpenMenu}>
        <Menu size={21} />
      </button>
      <Wordmark href="#home" />
      <nav className="desktop-nav" aria-label="Main navigation">
        <div className="shop-menu" ref={shopRef}>
          <button
            className={`nav-trigger ${['categories', 'collection'].includes(activeSection) ? 'active' : ''}`}
            aria-expanded={shopOpen}
            aria-controls="shop-dropdown"
            onClick={() => setShopOpen((open) => !open)}
          >
            SHOP <ChevronDown size={12} className={shopOpen ? 'flip' : ''} />
          </button>
          {shopOpen && (
            <div className="shop-dropdown" id="shop-dropdown">
              <span className="micro-label">THE COLLECTIONS</span>
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={categoryShopHref(category.id)}
                  onClick={() => setShopOpen(false)}
                >
                  <span>{category.number}</span>
                  {categoryLabel(category)}
                  <ArrowUpRight size={14} />
                </a>
              ))}
              <a
                href="#collection"
                onClick={() => setShopOpen(false)}
              >
                <span>ALL</span>Shop all products<ArrowUpRight size={14} />
              </a>
              <a href="#/products/form-01" className="dropdown-feature" onClick={() => setShopOpen(false)}>
                <span>NEW</span>FORM /01 — Creatine + Hydration<ArrowUpRight size={14} />
              </a>
            </div>
          )}
        </div>
        {sectionVisible('science') && <a href="#science" aria-current={current('science')}>SCIENCE</a>}
        <a href="#/tools" aria-current={page === 'tools' ? 'page' : undefined}>CALCULATORS</a>
        <a href="#/products/form-01" aria-current={page === 'product:form-01' ? 'page' : undefined}>FORM /01</a>
      </nav>
      <div className="header-actions">
        <button className="icon-button header-icon" onClick={onOpenSearch} aria-label="Search products">
          <Search size={18} />
        </button>
        <button className="icon-button header-icon wishlist-trigger" onClick={onOpenWishlist} aria-label={`Open wishlist, ${wishlistCount} saved`}>
          <Heart size={18} />
          {wishlistCount > 0 && <i key={wishlistCount} className="bump">{wishlistCount}</i>}
        </button>
        {showAccount && (
          <a className="icon-button header-icon account-link-icon" href="#/account" aria-label={signedIn ? 'Your account, signed in' : 'Sign in'} aria-current={page === 'account' ? 'page' : undefined}>
            {signedIn ? <UserCheck size={18} aria-hidden="true" /> : <User size={18} aria-hidden="true" />}
          </a>
        )}
        <button className="bag-button" onClick={onOpenCart} aria-label={`Open shopping bag, ${cartCount} items`}>
          <ShoppingBag size={18} />
          <span>BAG</span>
          <i key={cartCount} className={cartCount ? 'bump' : ''}>{cartCount}</i>
        </button>
      </div>
    </header>
  )
}
