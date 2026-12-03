import { ArrowUpRight, Plus } from 'lucide-react'
import { formatPrice, PRICE_NOTE } from '../data/catalog'
import { productHref } from '../hooks/useHashRoute'
import type { FlavourId, Product } from '../types'
import { Eyebrow } from './Eyebrow'
import { FlavourSelector } from './FlavourSelector'
import type { AddToBag } from './ProductCard'

type FeaturedProductProps = {
  product: Product
  flavourId: FlavourId
  onFlavourChange: (id: FlavourId) => void
  onAdd: AddToBag
}

export function FeaturedProduct({ product, flavourId, onFlavourChange, onAdd }: FeaturedProductProps) {
  const flavour = product.flavours.find((item) => item.id === flavourId) ?? product.flavours[0]
  const variant = product.variants[0]

  return (
    <section className="featured-section" id="performance" aria-labelledby="performance-title">
      <div className="featured-art-wrap">
        <div className="pouch-stage" role="img" aria-label={`${product.name} ${product.descriptor}, ${flavour.name} pouch and sachet`}>
          {product.flavours.map((item) => (
            <img
              key={item.id}
              className={`pouch-photo ${item.id === flavour.id ? 'is-active' : ''}`}
              src={`${item.pouch}-880.webp`}
              srcSet={`${item.pouch}-560.webp 560w, ${item.pouch}-880.webp 880w`}
              sizes="(max-width: 900px) 100vw, 53vw"
              width={880}
              height={1100}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
          <span className="art-caption">CONCEPT RENDER · PACKAGING PREVIEW</span>
          <span className="pouch-flavour" style={{ ['--spot' as string]: flavour.colour }}>
            <i aria-hidden="true" />{flavour.name.toUpperCase()}
          </span>
        </div>
      </div>
      <div className="featured-copy">
        <Eyebrow>THE PERFORMANCE COLLECTION</Eyebrow>
        <div className="product-number">{product.code}</div>
        <h2 id="performance-title">ONE SACHET.<br /><em>EVERY TRAINING DAY.</em></h2>
        <p className="featured-intro">
          Introducing {product.name} {product.descriptor} — a daily-use product concept bringing electrolytes,
          creatine and taurine together in one convenient sachet.
        </p>
        <ul className="ingredient-tags" aria-label="Key ingredients">
          {product.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
        </ul>
        <FlavourSelector flavours={product.flavours} value={flavour.id} onChange={onFlavourChange} />
        <div className="product-meta"><span>{product.format}</span><span>{formatPrice(variant.price)}</span></div>
        <button
          className="button button-dark add-button"
          onClick={() => onAdd({ productId: product.id, flavourId: flavour.id, variantId: variant.id })}
        >
          ADD {flavour.name.toUpperCase()} TO BAG <Plus size={16} />
        </button>
        <a className="text-link featured-details-link" href={productHref(product.slug)}>
          FULL PRODUCT DETAILS <ArrowUpRight size={13} />
        </a>
        <p className="placeholder-note">
          Concept preview. {PRICE_NOTE}. Final formulation, nutrition information and product claims are pending
          verification and approval.
        </p>
      </div>
    </section>
  )
}
