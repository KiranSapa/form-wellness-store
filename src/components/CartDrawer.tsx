import { ArrowUpRight, ShoppingBag, X } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '../data/catalog'
import type { CartApi } from '../hooks/useCart'
import { CHECKOUT_HREF, productHref } from '../hooks/useHashRoute'
import { useOverlay } from '../hooks/useOverlay'
import { QuantityStepper } from './QuantityStepper'

type CartDrawerProps = { open: boolean; onClose: () => void; cart: CartApi }

export function CartDrawer({ open, onClose, cart }: CartDrawerProps) {
  const panelRef = useOverlay<HTMLElement>(open, onClose)
  if (!open) return null
  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <div className="cart-backdrop" onClick={onClose}>
      <aside
        ref={panelRef}
        className="cart-drawer"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <div className="cart-head">
          <h2 id="cart-title">YOUR BAG <span>({cart.count})</span></h2>
          <button className="icon-button" onClick={onClose} aria-label="Close bag"><X /></button>
        </div>

        {cart.lines.length > 0 ? (
          <>
            <div className="shipping-progress" aria-live="polite">
              <span>
                {cart.freeShippingRemaining > 0
                  ? <>Add <b>{formatPrice(cart.freeShippingRemaining)}</b> more for free delivery</>
                  : <>You’ve unlocked <b>free delivery</b></>}
              </span>
              <span className="progress-track" aria-hidden="true"><i style={{ width: `${progress}%` }} /></span>
            </div>
            <ul className="cart-lines">
              {cart.lines.map((line) => {
                const label = `${line.product.name}, ${line.flavour.name}, ${line.variant.label}`
                const key = { productId: line.productId, flavourId: line.flavourId, variantId: line.variantId }
                return (
                  <li className="cart-line" key={`${line.productId}-${line.flavourId}-${line.variantId}`}>
                    <img className="cart-thumb" src={line.flavour.thumb} width={150} height={200} alt="" loading="lazy" />
                    <div className="cart-line-info">
                      <a href={productHref(line.product.slug)} onClick={onClose}><b>{line.product.name.toUpperCase()}</b></a>
                      <span><i className="flavour-dot" style={{ background: line.flavour.colour }} aria-hidden="true" /> {line.flavour.name} · {line.variant.label}</span>
                      <QuantityStepper
                        value={line.quantity}
                        min={0}
                        max={cart.maxQuantity}
                        onChange={(quantity) => cart.setQuantity(key, quantity)}
                        label={`Quantity for ${label}`}
                      />
                      <small>{formatPrice(line.variant.price)} each</small>
                    </div>
                    <div className="cart-line-end">
                      <b className="cart-line-total">{formatPrice(line.lineTotal)}</b>
                      <button className="icon-button remove-button" onClick={() => cart.remove(key)} aria-label={`Remove ${label}`}>
                        <X size={17} />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="cart-summary">
              <div><span>ITEMS</span><span>{cart.count}</span></div>
              <div><span>SUBTOTAL</span><span>{formatPrice(cart.subtotal)}</span></div>
              <div><span>DELIVERY</span><span>{cart.freeShippingRemaining > 0 ? 'CALCULATED AT CHECKOUT' : 'FREE'}</span></div>
              <a className="button button-dark" href={CHECKOUT_HREF} onClick={onClose}>
                CHECKOUT — {formatPrice(cart.subtotal)} <ArrowUpRight size={15} />
              </a>
              <button className="text-link clear-bag" onClick={cart.clear}>CLEAR BAG</button>
            </div>
          </>
        ) : (
          <div className="empty-bag">
            <ShoppingBag size={30} />
            <h3>YOUR BAG IS EMPTY.</h3>
            <p>Explore the FORM collection and find your next everyday ritual.</p>
            <a className="button button-dark" href="#collection" onClick={onClose}>
              CONTINUE EXPLORING <ArrowUpRight size={15} />
            </a>
          </div>
        )}
        <div className="cart-disclaimer" id="cart-disclaimer">
          DEMO STORE — PRICES ARE INDICATIVE AND NO PAYMENT IS TAKEN.
        </div>
      </aside>
    </div>
  )
}
