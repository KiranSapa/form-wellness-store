import { discountPercent, formatPrice } from '../data/catalog'

/** "MRP ₹1,799" struck through, then the saving as a percentage. Nothing when there is no discount. */
export function MrpSaving({ price, mrp }: { price: number; mrp?: number }) {
  if (!mrp || mrp <= price) return null
  const off = discountPercent(price, mrp)
  return (
    <>
      <s className="compare-price">MRP {formatPrice(mrp)}</s>
      {off >= 1 && <mark className="discount-badge">{off}% OFF</mark>}
    </>
  )
}
