import { Check } from 'lucide-react'
import { useInView } from '../hooks/useInView'
import type { Ingredient } from '../types'
import { EvidenceMeter } from './EvidenceMeter'
import { IngredientDiagram } from './IngredientDiagram'

export function IngredientCard({ ingredient, index }: { ingredient: Ingredient; index: number }) {
  const { ref, inView } = useInView<HTMLElement>(0.2)
  return (
    <article
      ref={ref}
      className={`ingredient-card reveal ${inView ? 'is-visible' : ''}`}
      style={{ ['--accent' as string]: ingredient.colour, transitionDelay: `${index * 0.12}s` }}
      aria-labelledby={`ingredient-${ingredient.id}`}
    >
      <header className="ingredient-head">
        <span className="ingredient-number">{ingredient.number}</span>
        <div>
          <h3 id={`ingredient-${ingredient.id}`}>{ingredient.name}</h3>
          <span className="ingredient-role">{ingredient.role.toUpperCase()}</span>
        </div>
      </header>
      <div className="ingredient-diagram">
        <IngredientDiagram id={ingredient.id} colour={ingredient.colour} />
      </div>
      <div className="ingredient-body">
        <section>
          <span className="micro-label">WHAT IT IS</span>
          <p>{ingredient.whatItIs}</p>
        </section>
        <section>
          <span className="micro-label">ITS ROLE IN THE BODY</span>
          <ul className="ingredient-points">
            {ingredient.whatItDoes.map((point) => (
              <li key={point}><Check size={13} aria-hidden="true" />{point}</li>
            ))}
          </ul>
        </section>
        <section>
          <span className="micro-label">FOUND NATURALLY IN</span>
          <ul className="ingredient-foods">
            {ingredient.foundIn.map((food) => <li key={food}>{food}</li>)}
          </ul>
        </section>
        <section className="ingredient-evidence">
          <span className="micro-label">RESEARCH BASE</span>
          <EvidenceMeter level={ingredient.evidence.level} label={ingredient.evidence.label} colour={ingredient.colour} />
          <p>{ingredient.evidence.summary}</p>
        </section>
      </div>
    </article>
  )
}
