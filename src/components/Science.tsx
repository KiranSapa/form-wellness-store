import { ArrowUpRight, Info } from 'lucide-react'
import { evidenceKey, ingredients, references } from '../data/science'
import { useInView } from '../hooks/useInView'
import { EvidenceMeter } from './EvidenceMeter'
import { Eyebrow } from './Eyebrow'
import { IngredientCard } from './IngredientCard'

/** Section 7 — Performance science. General education; no product-specific claims. */
export function Science() {
  const { ref: mapRef, inView: mapInView } = useInView<HTMLOListElement>(0.4)

  return (
    <section className="science-section section-pad" id="science" aria-labelledby="science-title">
      <div className="section-heading">
        <div>
          <Eyebrow>PERFORMANCE SCIENCE</Eyebrow>
          <h2 id="science-title">WHAT’S INSIDE,<br /><em>EXPLAINED.</em></h2>
        </div>
        <p>
          Three ingredients, explained plainly: what they are, what they do in the body, and how strong the
          research really is.
        </p>
      </div>

      <ol ref={mapRef} className={`science-map ${mapInView ? 'is-visible' : ''}`} aria-label="Ingredients at a glance">
        {ingredients.map((ingredient) => (
          <li key={ingredient.id} style={{ ['--accent' as string]: ingredient.colour }}>
            <span className="map-dot" aria-hidden="true" />
            <span className="map-number">{ingredient.number}</span>
            <b>{ingredient.name}</b>
            <span>{ingredient.role}</span>
          </li>
        ))}
      </ol>

      <div className="ingredient-grid">
        {ingredients.map((ingredient, index) => (
          <IngredientCard key={ingredient.id} ingredient={ingredient} index={index} />
        ))}
      </div>

      <div className="science-footer">
        <div className="evidence-key">
          <span className="micro-label">HOW TO READ THE RESEARCH BASE</span>
          <ul>
            {evidenceKey.map((item) => (
              <li key={item.level}>
                <EvidenceMeter level={item.level} label={item.label} />
                <span>{item.description}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="science-refs">
          <span className="micro-label">FURTHER READING</span>
          <ul>
            {references.map((reference) => (
              <li key={reference.url}>
                <a href={reference.url} target="_blank" rel="noreferrer">
                  <b>{reference.label}</b>
                  <span>{reference.detail}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="science-disclaimer">
        <Info size={14} aria-hidden="true" />
        <span>
          General education, not medical advice. This section describes the ingredients, not the effects of FORM /01;
          amounts per serving will be published with the verified formulation. Speak to a doctor before using
          supplements if you are pregnant or breastfeeding, have a kidney or heart condition, or take medication.
        </span>
      </p>
    </section>
  )
}
