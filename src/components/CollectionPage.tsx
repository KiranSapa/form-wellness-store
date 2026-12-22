import { useEffect } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { categories, collectionLabel, findCategoryBySlug, productsIn } from '../data/catalog'
import type { WishlistApi } from '../hooks/useWishlist'
import type { Product } from '../types'
import { ProductCard, type AddToBag } from './ProductCard'

type CollectionPageProps = {
  slug: string
  onAdd: AddToBag
  onNotify: (product: Product) => void
  wishlist: WishlistApi
  onToggleWishlist: (product: Product) => void
}

/** One template for every collection (#/collections/<slug>), so FORM /01 and FORM /02 stay one system. */
export function CollectionPage({ slug, onAdd, onNotify, wishlist, onToggleWishlist }: CollectionPageProps) {
  const category = findCategoryBySlug(slug)

  useEffect(() => {
    if (!category) return
    const previous = document.title
    document.title = `${collectionLabel(category)} — FORM`
    return () => {
      document.title = previous
    }
  }, [category])

  if (!category) {
    return (
      <main id="main" className="product-page section-pad">
        <div className="product-missing">
          <span className="micro-label">404</span>
          <h1>COLLECTION<br /><em>NOT FOUND.</em></h1>
          <a className="button button-dark" href="#categories">SEE ALL COLLECTIONS <ArrowUpRight size={15} /></a>
        </div>
      </main>
    )
  }

  const items = productsIn(category.id)
  const [top, accent] = category.line
    ? [category.line, category.featured ? category.audience : `${category.audience} ${category.name}`]
    : [category.audience, category.name]

  return (
    <main id="main" className="product-page collection-page section-pad">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#home">Home</a>
        <span aria-hidden="true">/</span>
        <a href="#categories">Collections</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{category.line ?? collectionLabel(category)}</span>
      </nav>

      <header className={`collection-hero collection-hero--${category.id} ${category.photo ? 'has-photo' : ''}`}>
        <div className="collection-hero-copy">
          <span className="micro-label">{category.subtitle}</span>
          <h1>{top}<br /><em>{accent}</em></h1>
          <p>{category.description}</p>
          <small>{category.note}</small>
        </div>
        {category.photo && (
          <img
            src={`${category.photo.src}-1200.webp`}
            srcSet={`${category.photo.src}-720.webp 720w, ${category.photo.src}-1200.webp 1200w`}
            sizes="(max-width: 900px) 92vw, 45vw"
            width={1200}
            height={1143}
            alt={category.photo.alt}
            fetchPriority="high"
          />
        )}
      </header>

      <div className="collection-toolbar collection-toolbar--filters">
        <span className="collection-count">{items.length} {items.length === 1 ? 'PRODUCT' : 'PRODUCTS'}</span>
      </div>
      {items.length ? (
        <div className="product-grid">
          {items.map((product) => (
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
          <h2>NOTHING HERE YET.</h2>
          <p>Products in this collection are still in development.</p>
          <a className="button button-dark" href="#newsletter">HEAR WHEN IT LAUNCHES <ArrowUpRight size={15} /></a>
        </div>
      )}

      <nav className="collection-more" aria-label="More collections">
        <span className="micro-label">MORE COLLECTIONS</span>
        {categories.filter((item) => item.id !== category.id).map((item) => (
          <a key={item.id} href={item.href}>{collectionLabel(item)} <ArrowUpRight size={20} aria-hidden="true" /></a>
        ))}
      </nav>
    </main>
  )
}
