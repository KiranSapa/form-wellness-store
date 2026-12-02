import { Star } from 'lucide-react'

/** Rating placeholder: shows outlined stars and "No reviews yet" until real reviews exist. */
export function Rating({ average, count }: { average: number | null; count: number }) {
  const value = average ?? 0
  const label = average === null || count === 0 ? 'No reviews yet' : `${average.toFixed(1)} out of 5, ${count} reviews`
  return (
    <span className="rating" role="img" aria-label={label}>
      <span className="rating-stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <Star key={step} size={12} className={step <= Math.round(value) ? 'filled' : ''} />
        ))}
      </span>
      <span className="rating-text" aria-hidden="true">{count === 0 ? 'No reviews yet' : `(${count})`}</span>
    </span>
  )
}
