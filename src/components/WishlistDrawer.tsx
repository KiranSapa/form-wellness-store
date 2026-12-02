import { ArrowUpRight, Heart, Plus, X } from 'lucide-react'
import { findProduct, formatPrice } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import { useOverlay } from '../hooks/useOverlay'
import type { WishlistApi } from '../hooks/useWishlist'
import type { Product } from '../types'
import type { AddToBag } from './ProductCard'
import { ProductImage } from './ProductImage'

type WishlistDrawerProps = {
  open: boolean
  onClose: () => void
  wishlist: WishlistApi
  onAdd: AddToBag
  onNotify: (product: Product) => void
}

export function WishlistDrawer({ open, onClose, wishlist, onAdd, onNotify }: WishlistDrawerProps) {
  const panelRef = useOverlay<HTMLElement>(open, onClose)
  if (!open) return null
  const items = wishlist.ids.map(findProduct).filter((product): product is Product => Boolean(product))

  return (
    <div className="cart-backdrop" onClick={onClose}>
      <aside
        ref={panelRef}
        className="cart-drawer"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-title"
      >
        <div className="cart-head">
          <h2 id="wishlist-title">WISHLIST <span>({items.length})</span></h2>
          <button className="icon-button" onClick={onClose} aria-label="Close wishlist"><X /></button>
        </div>
        {items.length ? (
          <ul className="cart-lines">
            {items.map((product) => {
              const available = product.status === 'available' && product.flavours[0] && product.variants[0]
              return (
                <li className="cart-line" key={product.id}>
                  <a className="cart-thumb-link" href={productHref(product.slug)} onClick={onClose} tabIndex={-1} aria-hidden="true">
                    <span className="cart-thumb"><ProductImage product={product} sizes="80px" /></span>
                  </a>
                  <div className="cart-line-info">
                    <a href={productHref(product.slug)} onClick={onClose}><b>{product.name.toUpperCase()}</b></a>
                    <span>{product.descriptor}</span>
                    <small>{available ? formatPrice(product.price) : 'Coming soon'}</small>
                    {available ? (
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => onAdd({ productId: product.id, flavourId: product.flavours[0].id, variantId: product.variants[0].id })}
                      >
                        ADD {product.flavours[0].name.toUpperCase()} TO BAG <Plus size={12} />
                      </button>
                    ) : (
                      <button type="button" className="text-link" onClick={() => { onClose(); onNotify(product) }}>
                        NOTIFY ME <ArrowUpRight size={12} />
                      </button>
                    )}
                  </div>
                  <button className="icon-button remove-button" onClick={() => wishlist.remove(product.id)} aria-label={`Remove ${product.name} from wishlist`}>
                    <X size={17} />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="empty-bag">
            <Heart size={30} />
            <h3>NOTHING SAVED YET.</h3>
            <p>Tap the heart on any product to keep it here for later.</p>
            <a className="button button-dark" href="#collection" onClick={onClose}>BROWSE THE COLLECTION <ArrowUpRight size={15} /></a>
          </div>
        )}
        <div className="cart-disclaimer">SAVED IN THIS BROWSER ONLY.</div>
      </aside>
    </div>
  )
}
