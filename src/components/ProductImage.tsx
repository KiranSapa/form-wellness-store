import { flavourImage, flavourSrcSet } from '../data/catalog'
import type { Flavour, Product } from '../types'

type ProductImageProps = {
  product: Product
  flavour?: Flavour
  sizes: string
  eager?: boolean
}

/** Pouch photography for available products; an abstract placeholder for products in development. */
export function ProductImage({ product, flavour, sizes, eager = false }: ProductImageProps) {
  if (product.flavours.length) {
    return (
      <span className="product-image">
        {product.flavours.map((item) => (
          <img
            key={item.id}
            className={item.id === (flavour ?? product.flavours[0]).id ? 'is-active' : ''}
            src={flavourImage(item, 560)}
            srcSet={flavourSrcSet(item)}
            sizes={sizes}
            width={560}
            height={700}
            alt={item.id === (flavour ?? product.flavours[0]).id ? `${product.name} ${product.descriptor}, ${item.name}` : ''}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        ))}
      </span>
    )
  }
  return (
    <span className={`product-image product-image--concept ${product.category}`} role="img" aria-label={`${product.name} ${product.descriptor} — in development, no image yet`}>
      <span className="concept-shape shape-a" />
      <span className="concept-shape shape-b" />
      <span className="concept-code">{product.name}</span>
      <span className="concept-note">IN DEVELOPMENT</span>
    </span>
  )
}
