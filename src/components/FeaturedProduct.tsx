import { copy } from '../data/content'
import { ArrowUpRight, Plus } from 'lucide-react'
import { flavourImage, flavourSrcSet, formatPrice, variantFor, PRICE_NOTE } from '../data/catalog'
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
  const variant = variantFor(product, flavour.id, product.variants[0].id) ?? { ...product.variants[0], available: 0 }
  const soldOut = variant.available === 0

  return (
    <section className="featured-section" id="performance" aria-labelledby="performance-title">
      <div className="featured-art-wrap">
        <div className="pouch-stage" role="img" aria-label={`${product.name} ${product.descriptor}, ${flavour.name} pouch and sachet`}>
          {product.flavours.map((item) => (
            <img
              key={item.id}
              className={`pouch-photo ${item.id === flavour.id ? 'is-active' : ''}`}
              src={flavourImage(item, 880)}
              srcSet={flavourSrcSet(item)}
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
        <Eyebrow>{copy('featured.eyebrow')}</Eyebrow>
        <div className="product-number">{product.code}</div>
        <h2 id="performance-title">{copy('featured.titleTop')}<br /><em>{copy('featured.titleAccent')}</em></h2>
        <p className="featured-intro">
          {copy('featured.body') ||
            `Introducing ${product.name} ${product.descriptor} — a daily-use product concept bringing electrolytes, creatine and taurine together in one convenient sachet.`}
        </p>
        <ul className="ingredient-tags" aria-label="Key ingredients">
          {product.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}
        </ul>
        <FlavourSelector flavours={product.flavours} value={flavour.id} onChange={onFlavourChange} />
        <div className="product-meta"><span>{product.format}</span><span>{formatPrice(variant.price)}</span></div>
        <button
          className="button button-dark add-button"
          disabled={soldOut}
          onClick={() => onAdd({ productId: product.id, flavourId: flavour.id, variantId: variant.id })}
        >
          {soldOut ? `${flavour.name.toUpperCase()} IS SOLD OUT` : `ADD ${flavour.name.toUpperCase()} TO BAG`} <Plus size={16} />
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
