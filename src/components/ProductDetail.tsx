import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Bell, Check, Package, Plus, RotateCcw, Star, Truck } from 'lucide-react'
import {
  categoryLabelById,
  findProductBySlug,
  formatPrice,
  hasFlagshipFormula,
  mrpFor,
  PRICE_NOTE,
  products,
  flavourImage,
  variantFor,
  FREE_SHIPPING_THRESHOLD,
} from '../data/catalog'
import { benefits, faqs, formulation, nutritionRows, sampleReviews, shippingInfo, usageSteps } from '../data/productContent'
import { CHECKOUT_HREF, navigate } from '../hooks/useHashRoute'
import type { WishlistApi } from '../hooks/useWishlist'
import type { FlavourId, Product } from '../types'
import { Accordion } from './Accordion'
import { FlavourSelector } from './FlavourSelector'
import { ProductCard, type AddToBag } from './ProductCard'
import { ProductImage } from './ProductImage'
import { QuantityStepper } from './QuantityStepper'
import { Rating } from './Rating'
import { Spinner } from './Spinner'
import { MrpSaving } from './MrpSaving'
import { VariantSelector } from './VariantSelector'
import { WishlistButton } from './WishlistButton'

type ProductDetailProps = {
  slug: string
  initialFlavour?: FlavourId
  onAdd: AddToBag
  onNotify: (product: Product) => void
  wishlist: WishlistApi
  onToggleWishlist: (product: Product) => void
}

const MAX_QTY = 10
type View = 'pouch' | 'sachet' | 'scene'

export function ProductDetail({ slug, initialFlavour, onAdd, onNotify, wishlist, onToggleWishlist }: ProductDetailProps) {
  const product = findProductBySlug(slug)
  const [flavourId, setFlavourId] = useState<FlavourId | undefined>(
    product?.flavours.find((flavour) => flavour.id === initialFlavour)?.id ?? product?.flavours[0]?.id,
  )
  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState<View>('pouch')
  const [status, setStatus] = useState<'idle' | 'adding' | 'added'>('idle')
  const [buyBoxVisible, setBuyBoxVisible] = useState(true)
  const buyRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const previous = document.title
    if (product) document.title = `${product.name} ${product.descriptor} — FORM`
    return () => {
      document.title = previous
    }
  }, [product])

  // Sticky mobile bar appears once the main buy box scrolls out of view.
  useEffect(() => {
    const element = buyRef.current
    if (!element || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => setBuyBoxVisible(entry.isIntersecting || entry.boundingClientRect.top > 0))
    observer.observe(element)
    return () => observer.disconnect()
  }, [product])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  if (!product) {
    return (
      <main id="main" className="product-page section-pad">
        <div className="product-missing">
          <span className="micro-label">404</span>
          <h1>PRODUCT<br /><em>NOT FOUND.</em></h1>
          <a className="button button-dark" href="#collection">BACK TO THE COLLECTION <ArrowUpRight size={15} /></a>
        </div>
      </main>
    )
  }

  const flavour = product.flavours.find((item) => item.id === flavourId)
  const variant = flavour ? variantFor(product, flavour.id, variantId) : undefined
  const soldOut = variant?.available === 0
  const maxQuantity = Math.max(1, Math.min(MAX_QTY, variant?.available ?? MAX_QTY))
  const packs = product.variants
    .map((item) => (flavour && variantFor(product, flavour.id, item.id)) || item)
    .map((item) => ({ ...item, mrp: mrpFor(product, item) }))
  const isFlagshipFormula = hasFlagshipFormula(product.slug)
  const available = product.status === 'available' && flavour && variant
  const related = [
    ...products.filter((item) => item.id !== product.id && item.category === product.category),
    ...products.filter((item) => item.id !== product.id && item.category !== product.category),
  ].slice(0, 3)
  const saved = wishlist.has(product.id)
  const fullName = `${product.name} ${product.descriptor}`
  const total = variant ? variant.price * quantity : null

  const add = (thenCheckout = false) => {
    if (!available || soldOut || !flavourId || status === 'adding') return
    if (thenCheckout) {
      onAdd({ productId: product.id, flavourId, variantId }, Math.min(quantity, maxQuantity))
      navigate(CHECKOUT_HREF)
      return
    }
    setStatus('adding')
    timer.current = window.setTimeout(() => {
      onAdd({ productId: product.id, flavourId, variantId }, Math.min(quantity, maxQuantity))
      setStatus('added')
      timer.current = window.setTimeout(() => setStatus('idle'), 1600)
    }, 450)
  }

  const addLabel =
    soldOut ? (
      'SOLD OUT'
    ) : status === 'adding' ? (
      <>ADDING <Spinner label="Adding to bag" /></>
    ) : status === 'added' ? (
      <>ADDED TO BAG <Check size={16} /></>
    ) : (
      <>ADD TO BAG — {formatPrice(total)} <Plus size={16} /></>
    )

  return (
    <main id="main" className={`product-page section-pad ${available ? 'has-sticky-bar' : ''}`}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#home">Home</a>
        <span aria-hidden="true">/</span>
        <a href="#collection">Shop</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-layout">
        <div className="product-gallery">
          <div className={`product-gallery-main view-${view}`}>
            {view === 'scene' ? (
              <img
                className="gallery-scene"
                src="/images/hero-1600.webp"
                width={1600}
                height={667}
                alt="FORM /01 pouches and sachets in all three flavours on sunlit stone (concept render)"
              />
            ) : (
              <ProductImage product={product} flavour={flavour} sizes="(max-width: 900px) 92vw, 46vw" eager />
            )}
            <span className={`product-badge ${product.status}`}>{product.status === 'available' ? 'NEW' : 'COMING SOON'}</span>
            {product.status === 'available' && variant && (
              <span className="servings-badge" aria-hidden="true">
                <b>{variant.servings}</b>SERVINGS
              </span>
            )}
            <WishlistButton saved={saved} onToggle={() => onToggleWishlist(product)} name={fullName} className="on-media" />
          </div>
          {product.flavours.length > 0 && (
            <div className="product-thumbs" role="group" aria-label="Product images">
              {(isFlagshipFormula ? (['pouch', 'sachet', 'scene'] as View[]) : (['pouch'] as View[])).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`thumb-${item} ${view === item ? 'active' : ''}`}
                  aria-pressed={view === item}
                  onClick={() => setView(item)}
                >
                  {item === 'scene' ? (
                    <img src="/images/hero-960.webp" alt="" loading="lazy" />
                  ) : (
                    <img src={flavourImage(flavour ?? product.flavours[0], 560)} alt="" loading="lazy" />
                  )}
                  <span>{item === 'pouch' ? 'Pouch' : item === 'sachet' ? 'Sachet' : 'All flavours'}</span>
                </button>
              ))}
            </div>
          )}
          <span className="art-caption-static">CONCEPT RENDER · PACKAGING PREVIEW</span>
        </div>

        <div className="product-info">
          <a className="back-link" href="#collection"><ArrowLeft size={14} /> BACK TO THE COLLECTION</a>
          <span className="micro-label">{categoryLabelById(product.category).toUpperCase()} · {product.code}</span>
          <h1>{product.name}<br /><em>{product.descriptor}.</em></h1>
          <Rating average={product.rating.average} count={product.rating.count} />

          {available && variant ? (
            <>
              <div className="servings-callout">
                <b>{variant.servings}</b>
                <span>SERVINGS<br /><small>{variant.note}</small></span>
              </div>
              <div className="product-info-price">
                <b>{formatPrice(variant.price)}</b>
                <MrpSaving price={variant.price} mrp={mrpFor(product, variant)} />
                <span>{formatPrice(Math.round(variant.price / variant.servings))} PER SERVING</span>
              </div>
              <small className="price-note">{PRICE_NOTE}</small>
            </>
          ) : (
            <div className="product-info-price"><b>Price TBC</b><span>IN DEVELOPMENT</span></div>
          )}
          <p className="product-info-summary">{product.summary}</p>

          {product.flavours.length > 0 && flavourId && (
            <FlavourSelector
              flavours={product.flavours}
              value={flavourId}
              onChange={(id) => {
                setFlavourId(id)
                if (view === 'scene') setView('pouch')
              }}
            />
          )}
          {product.variants.length > 1 && <VariantSelector variants={packs} value={variantId} onChange={setVariantId} />}

          <div className="product-buy-box" ref={buyRef}>
            {available ? (
              <>
                <div className="product-buy">
                  <QuantityStepper value={Math.min(quantity, maxQuantity)} onChange={setQuantity} max={maxQuantity} label="Quantity" size="large" />
                  <button className={`button button-dark add-button ${status !== 'idle' ? 'is-busy' : ''}`} onClick={() => add()} disabled={soldOut} aria-live="polite">
                    {addLabel}
                  </button>
                </div>
                <button className="button button-lime buy-now" onClick={() => add(true)} disabled={soldOut}>
                  BUY NOW <ArrowUpRight size={16} />
                </button>
              </>
            ) : (
              <button className="button button-dark add-button" onClick={() => onNotify(product)}>
                NOTIFY ME WHEN IT LAUNCHES <Bell size={15} />
              </button>
            )}
            <WishlistButton saved={saved} onToggle={() => onToggleWishlist(product)} name={fullName} withLabel className="inline" />
          </div>

          <ul className="product-assurances">
            <li><Truck size={16} aria-hidden="true" /> Free delivery over {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
            <li><RotateCcw size={16} aria-hidden="true" /> 7-day returns on unopened packs</li>
            <li><Package size={16} aria-hidden="true" /> {product.format.toLowerCase()}</li>
          </ul>
          <p className="placeholder-note">
            Concept preview. Final formulation, nutrition information, pricing and product claims are pending
            verification and approval.
          </p>
        </div>
      </div>

      {product.body && <section className="pdp-section" aria-label="Product details"><h2 className="pdp-heading">PRODUCT <em>DETAILS.</em></h2><p className="product-body">{product.body}</p></section>}

      {!isFlagshipFormula && product.ingredients.length > 0 && (
        <section className="pdp-section" aria-label="Ingredients">
          <h2 className="pdp-heading">WHAT’S <em>INSIDE.</em></h2>
          <ul className="ingredient-tags">{product.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}

      {product.status === 'available' && isFlagshipFormula ? (
        <>
          <section className="pdp-section pdp-benefits" aria-labelledby="benefits-title">
            <h2 id="benefits-title" className="pdp-heading">WHY <em>FORM /01.</em></h2>
            <div className="benefit-grid">
              {benefits.map((benefit, index) => (
                <article key={benefit.title}>
                  <span className="micro-label">0{index + 1}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.body}</p>
                </article>
              ))}
            </div>
            <p className="placeholder-note">Ingredient information is general. Product-specific claims will be reviewed before launch.</p>
          </section>

          <section className="pdp-section pdp-split" aria-label="Ingredients and nutrition">
            <div>
              <h2 className="pdp-heading" id="ingredients-title">WHAT’S <em>INSIDE.</em></h2>
              <span className="placeholder-flag">PER SACHET · FLAVOURING AMOUNT TO BE CONFIRMED</span>
              <table className="spec-table" aria-labelledby="ingredients-title">
                <thead>
                  <tr><th scope="col">Ingredient</th><th scope="col">Purpose</th><th scope="col">Per serving</th></tr>
                </thead>
                <tbody>
                  {formulation.map((row) => (
                    <tr key={row.name}><th scope="row">{row.name}</th><td>{row.role}</td><td className={row.amount === 'TBC' ? 'tbc' : 'amount'}>{row.amount}</td></tr>
                  ))}
                </tbody>
              </table>
              <a className="text-link" href="#science">LEARN ABOUT THESE INGREDIENTS <ArrowUpRight size={13} /></a>
            </div>
            <div>
              <h2 className="pdp-heading" id="nutrition-title">NUTRITION <em>FACTS.</em></h2>
              <span className="placeholder-flag">PLACEHOLDER PANEL · PENDING LAB VERIFICATION</span>
              <table className="spec-table nutrition" aria-labelledby="nutrition-title">
                <thead>
                  <tr><th scope="col">Typical values</th><th scope="col">Per sachet</th><th scope="col">Per 100 g</th></tr>
                </thead>
                <tbody>
                  {nutritionRows.map((row) => (
                    <tr key={row}><th scope="row">{row}</th><td className="tbc">—</td><td className="tbc">—</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="pdp-section pdp-split" aria-label="How to use and shipping">
            <div>
              <h2 className="pdp-heading">HOW TO <em>USE.</em></h2>
              <span className="placeholder-flag">USAGE PLACEHOLDER</span>
              <ol className="usage-steps">
                {usageSteps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p className="placeholder-note">Do not exceed the recommended daily intake once published. Food supplements are not a substitute for a varied diet.</p>
            </div>
            <div>
              <h2 className="pdp-heading">SHIPPING &amp; <em>RETURNS.</em></h2>
              <ul className="shipping-list">
                {shippingInfo().map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          </section>

          <section className="pdp-section pdp-reviews" aria-labelledby="reviews-title">
            <div className="pdp-reviews-head">
              <h2 className="pdp-heading" id="reviews-title">REVIEWS &amp; <em>TESTIMONIALS.</em></h2>
              <span className="sample-flag">SAMPLE CONTENT — NOT REAL CUSTOMER REVIEWS</span>
            </div>
            <div className="review-grid">
              {sampleReviews.map((review) => (
                <article className="review-card" key={review.name}>
                  <span className="review-stars" role="img" aria-label={`Sample rating ${review.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((step) => (
                      <Star key={step} size={13} aria-hidden="true" className={step <= review.rating ? 'filled' : ''} />
                    ))}
                  </span>
                  <h3>{review.title}</h3>
                  <p>{review.body}</p>
                  <footer><b>{review.name}</b> · {review.context}</footer>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : null}

      <section className="pdp-section pdp-faq" aria-labelledby="faq-title">
        <h2 className="pdp-heading" id="faq-title">QUESTIONS, <em>ANSWERED.</em></h2>
        <Accordion items={faqs} defaultOpen={0} />
      </section>

      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title" className="micro-label">YOU MIGHT ALSO LIKE</h2>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onAdd={onAdd}
                onNotify={onNotify}
                saved={wishlist.has(item.id)}
                onToggleWishlist={() => onToggleWishlist(item)}
              />
            ))}
          </div>
        </section>
      )}

      {available && variant && (
        <div className={`sticky-buy-bar ${buyBoxVisible ? '' : 'is-visible'}`} aria-hidden={buyBoxVisible}>
          <span className="sticky-buy-info">
            <b>{product.name} · {flavour.name}</b>
            <small>{variant.servings} servings · {formatPrice(total)}</small>
          </span>
          <button className="button button-dark" onClick={() => add()} tabIndex={buyBoxVisible ? -1 : 0} disabled={soldOut || status === 'adding'}>
            {soldOut ? 'SOLD OUT' : status === 'adding' ? <Spinner label="Adding to bag" /> : status === 'added' ? <>ADDED <Check size={15} /></> : <>ADD TO BAG <Plus size={15} /></>}
          </button>
        </div>
      )}
    </main>
  )
}
