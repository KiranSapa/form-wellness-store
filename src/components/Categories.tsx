import { categories } from '../data/catalog'
import { CategoryCard } from './CategoryCard'
import { Eyebrow } from './Eyebrow'

export function Categories() {
  return (
    <section className="categories-section section-pad" id="categories" aria-labelledby="categories-title">
      <div className="section-heading">
        <div>
          <Eyebrow>THE COLLECTIONS</Eyebrow>
          <h2 id="categories-title">WELLNESS IS<br /><em>PERSONAL.</em></h2>
        </div>
        <p>Three collections, one standard: every ingredient explained. Performance is first; Men's and Women's Wellness are in development.</p>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} total={categories.length} />
        ))}
      </div>
    </section>
  )
}
