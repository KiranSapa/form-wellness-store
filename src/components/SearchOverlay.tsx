import { useEffect, useState, type FormEvent } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { categoryLabelById, formatPrice, searchProducts } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import { useOverlay } from '../hooks/useOverlay'
import { ProductImage } from './ProductImage'
import { Spinner } from './Spinner'

type SearchOverlayProps = { open: boolean; onClose: () => void; onSeeAll: (query: string) => void }

const SUGGESTIONS = ['Creatine', 'Watermelon', 'Hydration', "Women's", 'Sachets']

/** Header search: live results after a short debounce, with loading and empty states. */
export function SearchOverlay({ open, onClose, onSeeAll }: SearchOverlayProps) {
  const panelRef = useOverlay<HTMLDivElement>(open, onClose)
  const [query, setQuery] = useState('')
  const [settled, setSettled] = useState('')

  useEffect(() => {
    if (!open) {
      setQuery('')
      setSettled('')
    }
  }, [open])

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(query), 220)
    return () => window.clearTimeout(timer)
  }, [query])

  if (!open) return null

  const searching = query.trim() !== settled.trim()
  const results = settled.trim() ? searchProducts(settled) : []

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    onSeeAll(query.trim())
  }

  return (
    <div className="search-backdrop" onClick={onClose}>
      <div
        ref={panelRef}
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search FORM"
        onClick={(event) => event.stopPropagation()}
      >
        <form className="search-form" onSubmit={submit} role="search">
          <Search size={20} aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input
            id="site-search"
            type="search"
            placeholder="Search FORM"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {searching && <Spinner label="Searching" />}
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close search"><X /></button>
        </form>

        <div className="search-results" aria-live="polite">
          {!settled.trim() ? (
            <div className="search-suggestions">
              <span className="micro-label">POPULAR SEARCHES</span>
              <div>
                {SUGGESTIONS.map((item) => (
                  <button key={item} type="button" className="filter-chip" onClick={() => setQuery(item)}>{item}</button>
                ))}
              </div>
            </div>
          ) : results.length ? (
            <>
              <span className="micro-label">{results.length} {results.length === 1 ? 'RESULT' : 'RESULTS'}</span>
              <ul>
                {results.map((product) => (
                  <li key={product.id}>
                    <a href={productHref(product.slug)} onClick={onClose}>
                      <span className="search-thumb"><ProductImage product={product} sizes="64px" /></span>
                      <span className="search-result-text">
                        <b>{product.name} {product.descriptor}</b>
                        <small>{categoryLabelById(product.category)} · {product.status === 'available' ? formatPrice(product.price) : 'Coming soon'}</small>
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <button type="button" className="text-link" onClick={() => onSeeAll(settled.trim())}>
                SEE ALL IN THE SHOP <ArrowUpRight size={13} />
              </button>
            </>
          ) : (
            <div className="empty-state compact">
              <h3>NO RESULTS FOR “{settled.trim()}”.</h3>
              <p>Try a flavour, an ingredient or a collection name.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
