import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { categories, categoryLabel, searchProducts, sortOptions, sortProducts, type SortKey } from '../data/catalog'
import type { WishlistApi } from '../hooks/useWishlist'
import type { CategoryId, Product } from '../types'
import type { AddToBag } from './ProductCard'
import { Eyebrow } from './Eyebrow'
import { ProductCard } from './ProductCard'

export type CollectionFilter = 'all' | CategoryId

type CollectionProps = {
  filter: CollectionFilter
  onFilterChange: (filter: CollectionFilter) => void
  query: string
  onQueryChange: (query: string) => void
  sort: SortKey
  onSortChange: (sort: SortKey) => void
  onAdd: AddToBag
  onNotify: (product: Product) => void
  wishlist: WishlistApi
  onToggleWishlist: (product: Product) => void
}

/** Section 8 — Product collection: search, category filter, sort, loading and empty states. */
export function Collection({
  filter,
  onFilterChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
  onAdd,
  onNotify,
  wishlist,
  onToggleWishlist,
}: CollectionProps) {
  const [loading, setLoading] = useState(false)
  const firstRender = useRef(true)

  // Brief loading state whenever the result set changes, mirroring a real catalogue request.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 380)
    return () => window.clearTimeout(timer)
  }, [filter, query, sort])

  const searched = useMemo(() => searchProducts(query), [query])
  const visible = useMemo(
    () => sortProducts(filter === 'all' ? searched : searched.filter((product) => product.category === filter), sort),
    [searched, filter, sort],
  )
  const options: { id: CollectionFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: searched.length },
    ...categories.map((category) => ({
      id: category.id,
      label: categoryLabel(category),
      count: searched.filter((product) => product.category === category.id).length,
    })),
  ]
  const hasRefinement = filter !== 'all' || query.trim() !== ''

  return (
    <section className="collection-section section-pad" id="collection" aria-labelledby="collection-title">
      <div className="section-heading">
        <div>
          <Eyebrow>THE COLLECTION</Eyebrow>
          <h2 id="collection-title">SHOP<br /><em>FORM.</em></h2>
        </div>
        <p>FORM /01 is available to preview now. The rest of the range is in development — join the list to hear first.</p>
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
        <label className="sort-control">
          <span className="micro-label">SORT</span>
          <select value={sort} onChange={(event) => onSortChange(event.target.value as SortKey)}>
            {sortOptions.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="collection-toolbar collection-toolbar--filters">
        <div className="filter-chips" role="group" aria-label="Filter products by category">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`filter-chip ${filter === option.id ? 'active' : ''}`}
              aria-pressed={filter === option.id}
              onClick={() => onFilterChange(option.id)}
            >
              {option.label} <span>{option.count}</span>
            </button>
          ))}
        </div>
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
              saved={wishlist.has(product.id)}
              onToggleWishlist={() => onToggleWishlist(product)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={26} aria-hidden="true" />
          <h3>NOTHING MATCHES{query ? ` “${query.trim()}”` : ''}.</h3>
          <p>Try a different word — a flavour, an ingredient or a collection name.</p>
          {hasRefinement && (
            <button
              type="button"
              className="button button-dark"
              onClick={() => {
                onQueryChange('')
                onFilterChange('all')
              }}
            >
              CLEAR SEARCH AND FILTERS
            </button>
          )}
        </div>
      )}
    </section>
  )
}
