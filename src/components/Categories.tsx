import { copy } from '../data/content'
import { categories } from '../data/catalog'
import { CategoryCard } from './CategoryCard'
import { Eyebrow } from './Eyebrow'

export function Categories() {
  return (
    <section className="categories-section section-pad" id="categories" aria-labelledby="categories-title">
      <div className="section-heading">
        <div>
          <Eyebrow>{copy('categories.eyebrow')}</Eyebrow>
          <h2 id="categories-title">{copy('categories.titleTop')}<br /><em>{copy('categories.titleAccent')}</em></h2>
        </div>
        <p>{copy('categories.body')}</p>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} total={categories.length} />
        ))}
      </div>
    </section>
  )
}
