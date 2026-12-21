import { copy, sectionVisible } from '../data/content'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useInView } from '../hooks/useInView'
import { searchProducts, sortProducts } from '../data/catalog'
import type { WishlistApi } from '../hooks/useWishlist'
import type { Product } from '../types'
import type { AddToBag } from './ProductCard'
import { Eyebrow } from './Eyebrow'
import { ProductCard } from './ProductCard'

type CollectionProps = {
  query: string
  onQueryChange: (query: string) => void
  onAdd: AddToBag
  onNotify: (product: Product) => void
  wishlist: WishlistApi
  onToggleWishlist: (product: Product) => void
}

/**
 * Section 8 — The shop. Only products you can buy today are listed here; the coming-soon
 * range lives in the collections section above, so the grid isn't padded with "notify me" cards.
 */
export function Collection({
  query,
  onQueryChange,
  onAdd,
  onNotify,
  wishlist,
  onToggleWishlist,
}: CollectionProps) {
  const [loading, setLoading] = useState(false)
  const firstRender = useRef(true)
  const { ref: sectionRef, inView } = useInView<HTMLElement>(0.05)

  // Brief loading state whenever the result set changes, mirroring a real catalogue request.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 380)
    return () => window.clearTimeout(timer)
  }, [query])

  const visible = useMemo(
    () => sortProducts(searchProducts(query).filter((product) => product.status === 'available'), 'featured'),
    [query],
  )
  const hasRefinement = query.trim() !== ''

  return (
    <section ref={sectionRef} className={`collection-section section-pad ${inView ? '' : 'is-waiting'}`} id="collection" aria-labelledby="collection-title">
      <div className="section-heading">
        <div>
          <Eyebrow>{copy('collection.eyebrow')}</Eyebrow>
          <h2 id="collection-title">{copy('collection.titleTop')}<br /><em>{copy('collection.titleAccent')}</em></h2>
        </div>
        <p>
          {copy('collection.body')}
          {sectionVisible('categories') && <> <a href="#categories">See the collections</a>.</>}
        </p>
      </div>

      <div className="collection-toolbar">
        <div className="collection-search">
          <Search size={15} aria-hidden="true" />
          <label htmlFor="collection-search" className="sr-only">Search products</label>
          <input
            id="collection-search"
            type="search"
            placeholder="Search products, ingredients, flavours"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query && (
            <button type="button" className="icon-button" onClick={() => onQueryChange('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="collection-toolbar collection-toolbar--filters">
        <span className="collection-count" aria-live="polite">
          {loading ? 'LOADING…' : `${visible.length} ${visible.length === 1 ? 'PRODUCT' : 'PRODUCTS'}`}
        </span>
      </div>

      {loading ? (
        <div className="product-grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: Math.max(1, Math.min(3, visible.length || 3)) }, (_, index) => (
            <div className="product-skeleton" key={index} aria-hidden="true">
              <span className="skeleton-media" />
              <span className="skeleton-line" />
              <span className="skeleton-line short" />
            </div>
          ))}
        </div>
      ) : visible.length ? (
        <div className="product-grid">
          {visible.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={onAdd}
              onNotify={onNotify}
              quickAdd={false}
              saved={wishlist.has(product.id)}
              onToggleWishlist={() => onToggleWishlist(product)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={26} aria-hidden="true" />
          <h3>NOTHING MATCHES{query ? ` “${query.trim()}”` : ''}.</h3>
          <p>Try a flavour or an ingredient. Products still in development are listed in the collections.</p>
          {hasRefinement && (
            <button
              type="button"
              className="button button-dark"
              onClick={() => {
                onQueryChange('')
              }}
            >
              CLEAR SEARCH
            </button>
          )}
        </div>
      )}
    </section>
  )
}
