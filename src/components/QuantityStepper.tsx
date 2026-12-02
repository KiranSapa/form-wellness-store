import { Minus, Plus } from 'lucide-react'

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  max: number
  /** Allow going to 0 (cart lines remove themselves at 0) */
  min?: number
  label: string
  size?: 'small' | 'large'
}

export function QuantityStepper({ value, onChange, max, min = 1, label, size = 'small' }: QuantityStepperProps) {
  return (
    <div className={`qty-stepper ${size === 'large' ? 'large' : ''}`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={min === 0 && value === 1 ? `Remove — ${label}` : `Decrease — ${label}`}
      >
        <Minus size={size === 'large' ? 14 : 13} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase — ${label}`}>
        <Plus size={size === 'large' ? 14 : 13} />
      </button>
    </div>
  )
}
