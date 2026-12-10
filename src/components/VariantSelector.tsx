import { useId, useRef, type KeyboardEvent } from 'react'
import { discountPercent, formatPrice } from '../data/catalog'
import type { Variant } from '../types'

type VariantSelectorProps = { variants: Variant[]; value: string; onChange: (id: string) => void }

/** Pack-size picker: an accessible radio group with arrow-key support. */
export function VariantSelector({ variants, value, onChange }: VariantSelectorProps) {
  const labelId = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    if (!forward && !back) return
    event.preventDefault()
    const next = (index + (forward ? 1 : -1) + variants.length) % variants.length
    onChange(variants[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div className="variant-block">
      <span className="micro-label" id={labelId}>PACK SIZE</span>
      <div className="variant-options" role="radiogroup" aria-labelledby={labelId}>
        {variants.map((variant, index) => {
          const selected = variant.id === value
          return (
            <button
              key={variant.id}
              ref={(element) => {
                refs.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              className={`variant-option ${selected ? 'selected' : ''}`}
              onClick={() => onChange(variant.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <b>{variant.servings}</b>
              <span className="variant-label">SERVINGS</span>
              <span className="variant-price">{formatPrice(variant.price)}</span>
              {variant.mrp && variant.mrp > variant.price && discountPercent(variant.price, variant.mrp) >= 1 && (
                <mark className="discount-badge">{discountPercent(variant.price, variant.mrp)}% OFF</mark>
              )}
              {variant.note && <small>{variant.note}</small>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
