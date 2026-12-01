import { categories } from '../data/catalog'
import { CategoryCard } from './CategoryCard'
import { Eyebrow } from './Eyebrow'

export function Categories() {
  return (
    <section className="categories-section section-pad" id="categories" aria-labelledby="categories-title">
      <div className="section-heading">
        <div>
          <Eyebrow>FIND YOUR EVERYDAY</Eyebrow>
          <h2 id="categories-title">WELLNESS IS<br /><em>PERSONAL.</em></h2>
        </div>
        <p>Different needs. One considered standard. Explore the FORM collections.</p>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} total={categories.length} />
        ))}
      </div>
    </section>
  )
}
