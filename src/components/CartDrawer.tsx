import { ArrowUpRight, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { findFlavour, findProduct } from '../data/catalog'
import type { CartApi } from '../hooks/useCart'
import { useOverlay } from '../hooks/useOverlay'

type CartDrawerProps = { open: boolean; onClose: () => void; cart: CartApi }

export function CartDrawer({ open, onClose, cart }: CartDrawerProps) {
  const panelRef = useOverlay<HTMLElement>(open, onClose)
  if (!open) return null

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
            <ul className="cart-lines">
              {cart.lines.map((line) => {
                const product = findProduct(line.productId)
                const flavour = product && findFlavour(product, line.flavourId)
                if (!product || !flavour) return null
                const label = `${product.name}, ${flavour.name}`
                return (
                  <li className="cart-line" key={`${line.productId}-${line.flavourId}`}>
                    <img className="cart-thumb" src={flavour.thumb} width={150} height={200} alt="" loading="lazy" />
                    <div className="cart-line-info">
                      <b>{product.name.toUpperCase()}</b>
                      <span><i className="flavour-dot" style={{ background: flavour.colour }} aria-hidden="true" /> {flavour.name} · Concept product</span>
                      <div className="qty-stepper" role="group" aria-label={`Quantity for ${label}`}>
                        <button
                          onClick={() => cart.setQuantity(line.productId, line.flavourId, line.quantity - 1)}
                          aria-label={`Decrease quantity of ${label}`}
                        ><Minus size={13} /></button>
                        <output aria-live="polite">{line.quantity}</output>
                        <button
                          onClick={() => cart.setQuantity(line.productId, line.flavourId, line.quantity + 1)}
                          disabled={line.quantity >= cart.maxQuantity}
                          aria-label={`Increase quantity of ${label}`}
                        ><Plus size={13} /></button>
                      </div>
                      <small>Price to be confirmed</small>
                    </div>
                    <button
                      className="icon-button remove-button"
                      onClick={() => cart.remove(line.productId, line.flavourId)}
                      aria-label={`Remove ${label}`}
                    ><X size={17} /></button>
                  </li>
                )
              })}
            </ul>
            <div className="cart-summary">
              <div><span>ITEMS</span><span>{cart.count}</span></div>
              <div><span>SUBTOTAL</span><span>TO BE CONFIRMED</span></div>
              <button className="button button-dark" disabled aria-describedby="cart-disclaimer">
                CHECKOUT — COMING SOON <ArrowUpRight size={15} />
              </button>
              <button className="text-link clear-bag" onClick={cart.clear}>CLEAR BAG</button>
            </div>
          </>
        ) : (
          <div className="empty-bag">
            <ShoppingBag size={30} />
            <h3>YOUR BAG IS WAITING.</h3>
            <p>Explore the FORM collection and find your next everyday ritual.</p>
            <a className="button button-dark" href="#performance" onClick={onClose}>
              CONTINUE EXPLORING <ArrowUpRight size={15} />
            </a>
          </div>
        )}
        <div className="cart-disclaimer" id="cart-disclaimer">
          DEMO EXPERIENCE — CHECKOUT AND PAYMENTS ARE NOT YET ENABLED.
        </div>
      </aside>
    </div>
  )
}
