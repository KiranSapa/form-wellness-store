import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { performanceProduct } from '../data/catalog'
import type { Category } from '../types'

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

/** Performance — Athlete: the flagship card, largest on the page and carrying the hero product. */
function FeaturedCard({ category, total }: CategoryCardProps) {
  const pouch = performanceProduct.flavours[1].pouch
  return (
    <article className={`category-card ${category.id} is-featured`} id={`category-${category.id}`}>
      <div className="featured-card-copy">
        <span className="category-number">
          {category.number} / {String(total).padStart(2, '0')} · FLAGSHIP COLLECTION
        </span>
        <span className="micro-label">{category.subtitle}</span>
        <h3>
          {category.audience}
          <br />
          <em>{category.name}</em>
        </h3>
        <p>{category.description}</p>
        <Concepts category={category} />
        <a href={category.href} className="button featured-card-cta">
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

/** Men's Wellness and Women's Wellness: concepts in development. */
function CollectionCard({ category, total }: CategoryCardProps) {
  return (
    <article className={`category-card ${category.id}`} id={`category-${category.id}`}>
      <div className="category-art" aria-hidden="true">
        <span className="category-number">
          {category.number} / {String(total).padStart(2, '0')}
        </span>
        <div className="category-shape shape-main" />
        <div className="category-shape shape-small" />
        <div className="category-art-word">{category.artWord}</div>
        <span className="category-art-caption">COMING SOON</span>
      </div>
      <div className="category-info">
        <span className="micro-label">{category.subtitle}</span>
        <h3>
          {category.audience}
          <br />
          {category.name}
        </h3>
        <p>{category.description}</p>
        <Concepts category={category} />
        <small className="category-note">{category.note}</small>
        <a href={category.href} className="round-link" aria-label={category.action}>
          <ArrowUpRight size={18} />
        </a>
      </div>
    </article>
  )
}
