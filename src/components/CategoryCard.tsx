import { ArrowUpRight } from 'lucide-react'
import type { Category } from '../types'

export function CategoryCard({ category, total }: { category: Category; total: number }) {
  const [first, second] = category.title.split('\n')
  return (
    <article className={`category-card ${category.id}`} id={`category-${category.id}`}>
      <div className="category-art" aria-hidden="true">
        <span className="category-number">{category.number} / {String(total).padStart(2, '0')}</span>
        <div className="category-shape shape-main" />
        <div className="category-shape shape-small" />
        <div className="category-art-word">{category.artWord}</div>
        <span className="category-art-caption">FORM / COLLECTION</span>
      </div>
      <div className="category-info">
        <span className="micro-label">{category.subtitle}</span>
        <h3>{first}<br />{second}</h3>
        <p>{category.description}</p>
        <a href="#performance" className="round-link" aria-label={`${category.action} — view FORM /01`}>
          <ArrowUpRight size={18} />
        </a>
      </div>
    </article>
  )
}
