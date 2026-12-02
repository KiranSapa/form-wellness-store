import { useId, useRef, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import type { Flavour, FlavourId } from '../types'

type FlavourSelectorProps = {
  flavours: Flavour[]
  value: FlavourId
  onChange: (id: FlavourId) => void
  /** Compact swatch layout for product cards */
  compact?: boolean
  label?: string
}

/** Accessible single-choice selector (radio group with arrow-key support). */
export function FlavourSelector({ flavours, value, onChange, compact = false, label = 'CHOOSE YOUR FLAVOUR' }: FlavourSelectorProps) {
  const labelId = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    if (!forward && !back) return
    event.preventDefault()
    const next = (index + (forward ? 1 : -1) + flavours.length) % flavours.length
    onChange(flavours[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div className={`flavour-block ${compact ? 'is-compact' : ''}`}>
      <span className="micro-label" id={labelId}>
        {label} <b className="flavour-current">— {flavours.find((f) => f.id === value)?.name.toUpperCase()}</b>
      </span>
      <div className="flavour-options" role="radiogroup" aria-labelledby={labelId}>
        {flavours.map((flavour, index) => {
          const selected = flavour.id === value
          return (
            <button
              key={flavour.id}
              ref={(element) => {
                refs.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(flavour.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={`flavour-option ${selected ? 'selected' : ''}`}
              title={compact ? flavour.name : undefined}
            >
              <span className="flavour-dot" style={{ background: flavour.colour }} aria-hidden="true" />
              {compact ? <span className="sr-only">{flavour.name}</span> : flavour.name}
              {selected && !compact && <Check size={13} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
