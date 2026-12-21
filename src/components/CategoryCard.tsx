import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { formatPrice, performanceProduct, productsIn } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import { useInView } from '../hooks/useInView'
import type { Category } from '../types'
import { ProductImage } from './ProductImage'

type CategoryCardProps = { category: Category; total: number }

export function CategoryCard({ category, total }: CategoryCardProps) {
  return category.featured ? <FeaturedCard category={category} total={total} /> : <CollectionCard category={category} total={total} />
}

function Concepts({ category }: { category: Category }) {
  return (
    <div className="category-concepts">
      <span className="micro-label">{category.conceptsLabel}</span>
      <ul>
        {category.concepts.map((concept) => (
          <li key={concept}>{concept}</li>
        ))}
      </ul>
    </div>
  )
}

/** Swipeable strip of what is inside the collection; each item opens its product. */
function CollectionPreview({ category }: { category: Category }) {
  const items = productsIn(category.id)
  if (!items.length) return null
  return (
    <div className="category-preview">
      <span className="micro-label">IN THIS COLLECTION · {items.length}</span>
      <ul>
        {items.map((product) => (
          <li key={product.id}>
            <a href={productHref(product.slug)}>
              <span className="search-thumb"><ProductImage product={product} sizes="56px" /></span>
              <span>
                <b>{product.name}</b>
                <small>{product.descriptor}</small>
                <small>{product.status === 'available' ? formatPrice(product.price) : 'Coming soon'}</small>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** FORM /01 — Performance: the flagship card, largest on the page and carrying the hero product. */
function FeaturedCard({ category, total }: CategoryCardProps) {
  const pouch = '/images/pouch-watermelon'
  const { ref, inView } = useInView<HTMLElement>(0.12)
  return (
    <article ref={ref} className={`category-card ${category.id} is-featured reveal ${inView ? 'is-visible' : ''}`} id={`category-${category.id}`}>
      <div className="featured-card-copy">
        <span className="category-number">
          {category.number} / {String(total).padStart(2, '0')} · FLAGSHIP COLLECTION
        </span>
        <span className="micro-label">{category.subtitle}</span>
        <h3>
          {category.line ?? category.audience}
          <br />
          <em>{category.line ? category.audience : category.name}</em>
        </h3>
        <p>{category.description}</p>
        <Concepts category={category} />
        <CollectionPreview category={category} />
        <a href={category.href} className="button featured-card-cta category-card-link">
          {category.action.toUpperCase()} <ArrowRight size={16} />
        </a>
        <small className="category-note">{category.note}</small>
      </div>
      <div className="featured-card-art">
        <img
          src={`${pouch}-880.webp`}
          srcSet={`${pouch}-560.webp 560w, ${pouch}-880.webp 880w`}
          sizes="(max-width: 680px) 80vw, 30vw"
          width={880}
          height={1100}
          alt={`${performanceProduct.name} ${performanceProduct.descriptor} pouch (concept render)`}
          loading="lazy"
        />
        <span className="featured-card-tag">
          <b>{performanceProduct.name}</b> {performanceProduct.descriptor}
        </span>
      </div>
    </article>
  )
}

/** FORM /02 — Men's Wellness, and Women's Wellness. */
function CollectionCard({ category, total }: CategoryCardProps) {
  const { ref, inView } = useInView<HTMLElement>(0.12)
  const onSale = productsIn(category.id).some((product) => product.status === 'available')
  return (
    <article ref={ref} className={`category-card ${category.id} reveal ${inView ? 'is-visible' : ''}`} id={`category-${category.id}`}>
      <div className="category-art" aria-hidden="true">
        <span className="category-number">
          {category.number} / {String(total).padStart(2, '0')}
        </span>
        <div className="category-shape shape-main" />
        <div className="category-shape shape-small" />
        <div className="category-art-word">{category.artWord}</div>
        <span className="category-art-caption">{onSale ? 'SHOP NOW' : 'COMING SOON'}</span>
      </div>
      <div className="category-info">
        <span className="micro-label">{category.subtitle}</span>
        <h3>
          <a href={category.href} className="category-card-link">
            {category.line ?? category.audience}
            <br />
            {category.line ? `${category.audience} ${category.name}` : category.name}
          </a>
        </h3>
        <p>{category.description}</p>
        <Concepts category={category} />
        <CollectionPreview category={category} />
        <small className="category-note">{category.note}</small>
        <span className="round-link" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </article>
  )
}
