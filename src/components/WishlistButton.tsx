import { Heart } from 'lucide-react'

type WishlistButtonProps = { saved: boolean; onToggle: () => void; name: string; className?: string; withLabel?: boolean }

export function WishlistButton({ saved, onToggle, name, className = '', withLabel = false }: WishlistButtonProps) {
  return (
    <button
      type="button"
      className={`wishlist-button ${saved ? 'is-saved' : ''} ${className}`}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onToggle()
      }}
    >
      <Heart size={16} aria-hidden="true" />
      {withLabel && <span>{saved ? 'SAVED' : 'SAVE'}</span>}
    </button>
  )
}
