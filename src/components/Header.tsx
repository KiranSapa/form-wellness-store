import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, ShoppingBag } from 'lucide-react'
import { categories, categoryLabel } from '../data/catalog'
import { Wordmark } from './Wordmark'

type HeaderProps = {
  cartCount: number
  activeSection: string
  onOpenMenu: () => void
  onOpenCart: () => void
}

export function Header({ cartCount, activeSection, onOpenMenu, onOpenCart }: HeaderProps) {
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
            className={`nav-trigger ${activeSection === 'categories' ? 'active' : ''}`}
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
                <a key={category.id} href={`#category-${category.id}`} onClick={() => setShopOpen(false)}>
                  <span>{category.number}</span>
                  {categoryLabel(category)}
                  <ArrowUpRight size={14} />
                </a>
              ))}
              <a href="#performance" className="dropdown-feature" onClick={() => setShopOpen(false)}>
                <span>NEW</span>FORM /01 — Creatine + Hydration<ArrowUpRight size={14} />
              </a>
            </div>
          )}
        </div>
        <a href="#philosophy" aria-current={current('philosophy')}>OUR APPROACH</a>
        <a href="#performance" aria-current={current('performance')}>FORM /01</a>
        <a href="#footer" aria-current={current('footer')}>CONTACT</a>
      </nav>
      <div className="header-actions">
        <a className="account-link" href="#footer">ACCOUNT</a>
        <button className="bag-button" onClick={onOpenCart} aria-label={`Open shopping bag, ${cartCount} items`}>
          <ShoppingBag size={18} />
          <span>BAG</span>
          <i key={cartCount} className={cartCount ? 'bump' : ''}>{cartCount}</i>
        </button>
      </div>
    </header>
  )
}
