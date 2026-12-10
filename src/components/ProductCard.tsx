import { useState } from 'react'
import { ArrowUpRight, Bell, Check, Plus } from 'lucide-react'
import { categoryLabelById, formatPrice, mrpFor, variantFor } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import type { FlavourId, Product } from '../types'
import { FlavourSelector } from './FlavourSelector'
import { MrpSaving } from './MrpSaving'
import { ProductImage } from './ProductImage'
import { Rating } from './Rating'
import { WishlistButton } from './WishlistButton'

export type AddToBag = (line: { productId: string; flavourId: FlavourId; variantId: string }, quantity?: number) => void

type ProductCardProps = {
  product: Product
  onAdd: AddToBag
  onNotify: (product: Product) => void
  saved: boolean
  onToggleWishlist: () => void
  /** false: the card links to the product page instead of adding straight to the bag. */
  quickAdd?: boolean
}

export function ProductCard({ product, onAdd, onNotify, saved, onToggleWishlist, quickAdd: allowQuickAdd = true }: ProductCardProps) {
  const [flavourId, setFlavourId] = useState<FlavourId | undefined>(product.flavours[0]?.id)
  const [added, setAdded] = useState(false)
  const flavour = product.flavours.find((item) => item.id === flavourId)
  const variant = flavour ? variantFor(product, flavour.id, product.variants[0]?.id ?? '') : undefined
  const soldOut = variant?.available === 0
  const available = product.status === 'available' && flavour && variant
  const href = productHref(product.slug)
  const fullName = `${product.name} ${product.descriptor}`

  const quickAdd = () => {
    if (!available || soldOut || !flavourId) return
    onAdd({ productId: product.id, flavourId, variantId: variant.id })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article className={`product-card ${product.status}`} aria-labelledby={`product-${product.id}`}>
      <div className="product-card-media-wrap">
        <a className="product-card-media" href={href} tabIndex={-1} aria-hidden="true">
          <ProductImage product={product} flavour={flavour} sizes="(max-width: 560px) 92vw, (max-width: 1100px) 46vw, 30vw" />
          <span className={`product-badge ${product.status}`}>{product.status === 'available' ? 'NEW' : 'COMING SOON'}</span>
          <span className="product-card-view">VIEW DETAILS <ArrowUpRight size={13} /></span>
        </a>
        <WishlistButton saved={saved} onToggle={onToggleWishlist} name={fullName} className="on-media" />
      </div>
      <div className="product-card-body">
        <span className="micro-label product-category">{categoryLabelById(product.category).toUpperCase()}</span>
        <h3 id={`product-${product.id}`}>
          <a href={href}>
            {product.name} <span>{product.descriptor}</span>
          </a>
        </h3>
        <Rating average={product.rating.average} count={product.rating.count} />
        <div className="product-card-price">
          <b>{product.variants.length > 1 ? `From ${formatPrice(product.price)}` : formatPrice(product.price)}</b>
          {product.price !== null && product.variants[0] && (
            <MrpSaving price={product.price} mrp={mrpFor(product, { ...product.variants[0], price: product.price })} />
          )}
          <span>{available ? `${variant.servings} servings` : 'in development'}</span>
        </div>
        {product.flavours.length > 0 && flavourId ? (
          <FlavourSelector flavours={product.flavours} value={flavourId} onChange={setFlavourId} compact label="FLAVOUR" />
        ) : (
          <p className="product-card-summary">{product.summary}</p>
        )}
        <div className="product-card-actions">
          {available && !allowQuickAdd ? (
            <a className="button button-dark quick-add" href={href}>
              VIEW PRODUCT <ArrowUpRight size={15} />
              <span className="sr-only">{fullName}</span>
            </a>
          ) : available ? (
            <button className={`button button-dark quick-add ${added ? 'is-added' : ''}`} onClick={quickAdd} disabled={soldOut}>
              {soldOut ? 'SOLD OUT' : added ? <>ADDED <Check size={15} /></> : <>QUICK ADD <Plus size={15} /></>}
              <span className="sr-only">{flavour && variant ? `${product.name}, ${flavour.name}, ${variant.label}` : product.name}</span>
            </button>
          ) : (
            <button className="button quick-add notify" onClick={() => onNotify(product)}>
              NOTIFY ME <Bell size={14} />
              <span className="sr-only">about {fullName}</span>
            </button>
          )}
          {allowQuickAdd && (
            <a className="text-link" href={href}>
              DETAILS <ArrowUpRight size={13} />
              <span className="sr-only">for {fullName}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
