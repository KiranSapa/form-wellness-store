import type { SiteContent } from '../../shared/content'
import { collectionHref } from '../hooks/useHashRoute'
import type { Category, CategoryId, Flavour, Product, Variant } from '../types'

/**
 * Exactly three shopping categories, each with its own page at #/collections/<slug>.
 * FORM /01 (performance) is the flagship and is listed first; FORM /02 is men's wellness.
 * Names describe intent, not proven effects.
 */
export const categories: Category[] = [
  {
    id: 'athlete',
    slug: 'form-01',
    line: 'FORM /01',
    photo: { src: '/images/athlete-runner', alt: 'Trail runner pouring a FORM /01 Citrus Lime sachet into a soft flask on a coastal path' },
    number: '01',
    audience: 'Performance',
    name: 'Athlete',
    subtitle: 'MADE TO MOVE WITH YOU',
    description:
      'Sports nutrition for the way you train — on the road, under the bar or over the long haul. Starting with FORM /01, creatine and hydration in one daily sachet.',
    artWord: 'MOVE',
    conceptsLabel: 'BUILT FOR',
    concepts: ['Running', 'Gym training', 'Weight lifting', 'Endurance', 'Cross-training', 'Recreational sport'],
    note: 'Per sachet: 3 g creatine, 500 mg taurine, 100 mg magnesium, 450 mg sodium + potassium. Full nutrition panel before launch.',
    action: 'Shop FORM /01',
    href: collectionHref('form-01'),
    featured: true,
  },
  {
    id: 'men',
    slug: 'form-02',
    line: 'FORM /02',
    number: '02',
    audience: "Men's",
    name: 'Wellness',
    subtitle: 'FOUNDATIONS, REFINED',
    description: 'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks.',
    artWord: 'BUILD',
    conceptsLabel: 'FOCUS AREAS',
    concepts: ['Daily vitality formula', 'Energy & wellness support', 'Foundational micronutrients'],
    note:
      'Nutritional support only. We will not promise hormone changes, and will only cite effects backed by published clinical evidence.',
    action: 'Explore FORM /02',
    href: collectionHref('form-02'),
  },
  {
    id: 'women',
    slug: 'womens-wellness',
    number: '03',
    audience: "Women's",
    name: 'Wellness',
    subtitle: 'WELLNESS IN EVERY PHASE',
    description: 'Nutrition for comfort and balance across your cycle, and every day in between.',
    artWord: 'FLOW',
    conceptsLabel: 'IN DEVELOPMENT',
    concepts: ['Period comfort', 'Menstrual wellness', 'Cycle-focused nutrition', 'Daily wellness'],
    note:
      'Supplements, not treatments. Not intended to treat or cure PMS, endometriosis, PCOS or any medical condition — speak to a doctor about symptoms.',
    action: "Explore Women's Wellness",
    href: collectionHref('womens-wellness'),
  },
]

export const categoryLabel = (category: Category) =>
  category.featured ? `${category.audience} — ${category.name}` : `${category.audience} ${category.name}`

/** Collection name for navigation: "FORM /02 — Men's Wellness", or just the audience when there is no line name. */
export const collectionLabel = (category: Category) => {
  if (!category.line) return categoryLabel(category)
  return `${category.line} — ${category.featured ? category.audience : categoryLabel(category)}`
}

/**
 * Prices are indicative placeholders in INR so the shop, cart and checkout can be exercised.
 * Replace them with confirmed prices before launch.
 */
export const PRICE_NOTE = 'Indicative launch price, inclusive of GST — to be confirmed'
// Replaced by server settings in live mode (see applyCatalog).
export let FREE_SHIPPING_THRESHOLD = 999
export const SHIPPING_RATES = { standard: 79, express: 149 }

/** Flagship concept product. Formula and claims are intentionally unverified placeholders. */
export const performanceProduct: Product = {
  id: 'form-01',
  slug: 'form-01',
  name: 'FORM /01',
  descriptor: 'Creatine + Hydration',
  code: 'FORM / 001',
  category: 'athlete',
  status: 'available',
  summary: 'Creatine and hydration in one daily sachet. Concept formulation pending verification.',
  format: '30 SINGLE-SERVE SACHETS',
  ingredients: ['ELECTROLYTES', 'CREATINE', 'TAURINE'],
  price: 1499,
  variants: [
    { id: '30', label: '30 servings', servings: 30, price: 1499, note: '1 pouch · 30 sachets' },
    { id: '60', label: '60 servings', servings: 60, price: 2799, note: '2 pouches · save ₹199' },
  ],
  keywords: ['creatine', 'electrolytes', 'hydration', 'taurine', 'running', 'gym', 'sachet', 'sports'],
  priceLabel: 'PRICE TO BE CONFIRMED',
  rating: { average: null, count: 0 },
  flavours: [
    {
      id: 'citrus-lime',
      name: 'Citrus Lime',
      colour: '#5f7d5c',
      pouch: '/images/pouch-citrus-lime',
      thumb: '/images/thumb-citrus-lime.webp',
      hotspot: { x: 23.5, y: 65.4 },
    },
    {
      id: 'watermelon',
      name: 'Watermelon',
      colour: '#e2705f',
      pouch: '/images/pouch-watermelon',
      thumb: '/images/thumb-watermelon.webp',
      hotspot: { x: 49.5, y: 67.6 },
    },
    {
      id: 'wild-berry',
      name: 'Wild Berry',
      colour: '#6d3a6c',
      pouch: '/images/pouch-wild-berry',
      thumb: '/images/thumb-wild-berry.webp',
      hotspot: { x: 79, y: 67.6 },
    },
  ],
}

/** Smaller pack of the same concept formula, for trying flavours. */
const samplerProduct: Product = {
  ...performanceProduct,
  id: 'form-01-sachets',
  slug: 'form-01-sachets',
  name: 'FORM /01 Sachets',
  descriptor: 'Creatine + Hydration, 10-pack',
  code: 'FORM / 001-S',
  summary: 'Ten single-serve sachets of FORM /01 — an easy way to try a flavour. Concept formulation pending verification.',
  format: '10 SINGLE-SERVE SACHETS',
  price: 549,
  variants: [{ id: '10', label: '10 servings', servings: 10, price: 549, note: '10 sachets' }],
  keywords: [...(performanceProduct.keywords ?? []), 'sampler', 'trial', 'travel'],
}

/**
 * Planned products shown as "in development" placeholders. Names are working titles:
 * edit or remove them before launch. No formula, price or claims are implied.
 */
const comingSoon = (
  id: string,
  code: string,
  name: string,
  descriptor: string,
  category: CategoryId,
  summary: string,
  keywords: string[],
): Product => ({
  id,
  slug: id,
  name,
  descriptor,
  code,
  category,
  status: 'coming-soon',
  summary,
  format: 'FORMAT TO BE CONFIRMED',
  ingredients: [],
  price: null,
  variants: [],
  keywords,
  priceLabel: 'PRICE TO BE CONFIRMED',
  rating: { average: null, count: 0 },
  flavours: [],
})

export const PLACEHOLDER_IMAGE = '/images/placeholder-product.svg'

const placeholderFlavour = (id: string, name: string, colour: string): Flavour => ({
  id, name, colour, pouch: '', thumb: PLACEHOLDER_IMAGE, image: PLACEHOLDER_IMAGE, hotspot: { x: 50, y: 50 },
})

/**
 * PLACEHOLDER PRODUCTS: same shape, packs and price pattern as FORM /01. Everything in [brackets],
 * plus the prices, flavours and image, is a stand-in. To finish one: replace those values, give it a
 * real id/slug, and remove `placeholder: true`. Live store equivalent: supabase/placeholders.sql.
 */
const placeholderProduct = (line: 'FORM /01' | 'FORM /02', letter: 'A' | 'B' | 'C', category: CategoryId): Product => {
  const lineSlug = line === 'FORM /01' ? 'form-01' : 'form-02'
  const id = `${lineSlug}-placeholder-${letter.toLowerCase()}`
  return {
    id,
    slug: id,
    name: `${line} [Product ${letter}]`,
    descriptor: '[Short descriptor]',
    code: `${line.replace('/', '/ 0')}-${letter}`,
    category,
    status: 'available',
    summary: '[Placeholder description: one or two sentences on what this product is and who it is for.]',
    format: '[30 SINGLE-SERVE SACHETS]',
    ingredients: ['[INGREDIENT 1]', '[INGREDIENT 2]', '[INGREDIENT 3]'],
    price: 1499,
    variants: [
      { id: '30', label: '30 servings', servings: 30, price: 1499, note: '[1 pouch · 30 sachets]' },
      { id: '60', label: '60 servings', servings: 60, price: 2799, note: '[2 pouches · 60 sachets]' },
    ],
    keywords: ['placeholder'],
    priceLabel: 'PRICE TO BE CONFIRMED',
    rating: { average: null, count: 0 },
    flavours: [placeholderFlavour('flavour-1', '[Flavour 1]', '#8a8d80'), placeholderFlavour('flavour-2', '[Flavour 2]', '#b9ab95')],
    placeholder: true,
  }
}

export const products: Product[] = [
  performanceProduct,
  samplerProduct,
  placeholderProduct('FORM /01', 'A', 'athlete'),
  placeholderProduct('FORM /01', 'B', 'athlete'),
  placeholderProduct('FORM /01', 'C', 'athlete'),
  comingSoon('form-02', 'FORM / 002', 'FORM /02', 'Vitality', 'men',
    'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks. Formula in development.',
    ['men', 'energy', 'vitality', 'daily']),
  comingSoon('form-04', 'FORM / 004', 'FORM /04', 'Daily Energy', 'men',
    'A daily wellness formula built around steady energy for busy weeks. Formula in development.',
    ['men', 'energy', 'wellness', 'daily']),
  placeholderProduct('FORM /02', 'A', 'men'),
  placeholderProduct('FORM /02', 'B', 'men'),
  placeholderProduct('FORM /02', 'C', 'men'),
  comingSoon('form-03', 'FORM / 003', 'FORM /03', 'Cycle Care', 'women',
    'Nutrition for comfort and balance across your cycle, and every day in between. Formula in development.',
    ['women', 'period', 'cycle', 'menstrual', 'comfort']),
  comingSoon('form-05', 'FORM / 005', 'FORM /05', 'Daily Wellness', 'women',
    'Everyday nutrition with women’s needs at the centre. Formula in development.',
    ['women', 'daily', 'wellness', 'nutrition']),
]

export function findProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug)
}

export const findCategoryBySlug = (slug: string) => categories.find((category) => category.slug === slug)
export const productsIn = (id: CategoryId) => products.filter((product) => product.category === id)

/** Products made to the published FORM /01 formula. Other FORM /01 products must not inherit its facts or photos. */
export const hasFlagshipFormula = (slug: string) => slug === performanceProduct.slug || slug === samplerProduct.slug

/** The live store did not answer: never show shoppers stand-in products. */
export function removePlaceholders() {
  products.splice(0, products.length, ...products.filter((product) => !product.placeholder))
}

export function categoryLabelById(id: CategoryId) {
  const category = categories.find((item) => item.id === id)
  return category ? categoryLabel(category) : id
}

export function formatPrice(price: number | null) {
  if (price === null) return 'Price TBC'
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)
}

export function findVariant(product: Product, variantId: string) {
  return product.variants.find((variant) => variant.id === variantId)
}

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

export const sortOptions: { id: SortKey; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'name', label: 'Name: A–Z' },
]

/** Products without a confirmed price always sort after priced ones. */
export function sortProducts(list: Product[], sort: SortKey) {
  const copy = [...list]
  const priced = (product: Product, fallback: number) => product.price ?? fallback
  if (sort === 'price-asc') copy.sort((a, b) => priced(a, Infinity) - priced(b, Infinity))
  if (sort === 'price-desc') copy.sort((a, b) => priced(b, -Infinity) - priced(a, -Infinity))
  if (sort === 'name') copy.sort((a, b) => `${a.name} ${a.descriptor}`.localeCompare(`${b.name} ${b.descriptor}`))
  return copy
}

export function searchProducts(query: string, list: Product[] = products) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return list
  return list.filter((product) => {
    const haystack = [
      product.name,
      product.descriptor,
      product.summary,
      categoryLabelById(product.category),
      ...product.ingredients,
      ...product.flavours.map((flavour) => flavour.name),
      ...(product.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
}

export const navLinks = [
  { href: '#collection', label: 'Shop' },
  { href: '#science', label: 'Performance science' },
  { href: '#/tools', label: 'Calculators' },
  { href: '#/products/form-01', label: 'FORM /01' },
  { href: '#footer', label: 'Contact' },
] as const

export function findProduct(id: string) {
  return products.find((product) => product.id === id)
}

export function findFlavour(product: Product, flavourId: string) {
  return product.flavours.find((flavour) => flavour.id === flavourId)
}

/** A pack size priced and stocked for one flavour. available is null when stock is not tracked (demo mode). */
/**
 * MRP for a pack: its own, or for the smallest pack the product-level compare-at price
 * (which was always shown against the "From" price). Only returned when it is above the price.
 */
export function mrpFor(product: Product, variant: Pick<Variant, 'id' | 'price' | 'mrp'>) {
  const mrp = variant.mrp ?? (variant.id === product.variants[0]?.id ? product.compareAtPrice ?? undefined : undefined)
  return mrp && mrp > variant.price ? mrp : undefined
}

/** Whole-number discount from MRP, rounded down so the badge never overstates the saving. */
export function discountPercent(price: number, mrp: number) {
  return Math.floor(((mrp - price) / mrp) * 100)
}

export function variantFor(product: Product, flavourId: string, variantId: string) {
  const variant = findVariant(product, variantId)
  if (!variant) return undefined
  if (!variant.skus) return { ...variant, available: null as number | null }
  const sku = variant.skus[flavourId]
  return sku ? { ...variant, price: sku.price, available: sku.available as number | null } : undefined
}

export function flavourImage(flavour: Flavour, width: 560 | 880) {
  return flavour.image ?? `${flavour.pouch}-${width}.webp`
}

export function flavourSrcSet(flavour: Flavour) {
  return flavour.image ? undefined : `${flavour.pouch}-560.webp 560w, ${flavour.pouch}-880.webp 880w`
}

export type ApiProduct = {
  slug: string
  name: string
  descriptor: string
  description: string
  category: CategoryId
  status: Product['status']
  price: number | null
  compareAtPrice: number | null
  images: string[]
  ingredients: string[]
  details: { format?: string; body?: string }
  flavours: { slug: string; name: string; colour: string; image: string | null }[]
  variants: { flavour: string; packCode: string; price: number; available: number; metadata: { label?: string; servings?: number; note?: string; mrp?: number | null } }[]
}

export type ApiCatalog = {
  content?: Partial<SiteContent>
  products: ApiProduct[]
  settings: { standardShipping: number; expressShipping: number; freeShippingThreshold: number }
}

const builtIn = [...products]

function fromApi(item: ApiProduct): Product {
  const local = builtIn.find((product) => product.slug === item.slug)
  const flavours: Flavour[] = item.flavours.map((flavour) => {
    const art = performanceProduct.flavours.find((known) => known.id === flavour.slug)
    // Photos uploaded in the admin win (the flavour's own, then the product's). Without one,
    // the FORM /01 formula falls back to its built-in pouch photography, anything else to a placeholder.
    const ownArt = hasFlagshipFormula(item.slug) ? art : undefined
    const image = flavour.image ?? item.images[0] ?? (ownArt ? undefined : PLACEHOLDER_IMAGE)
    return {
      id: flavour.slug,
      name: flavour.name,
      colour: flavour.colour,
      pouch: ownArt?.pouch ?? '',
      thumb: image ?? ownArt!.thumb,
      image,
      hotspot: ownArt?.hotspot ?? { x: 50, y: 50 },
    }
  })
  const packs = new Map<string, Variant>()
  for (const sku of item.variants) {
    const pack = packs.get(sku.packCode) ?? {
      id: sku.packCode,
      label: sku.metadata.label ?? sku.packCode,
      servings: sku.metadata.servings ?? 1,
      note: sku.metadata.note || undefined,
      mrp: sku.metadata.mrp || undefined,
      price: sku.price,
      skus: {},
    }
    pack.price = Math.min(pack.price, sku.price)
    pack.mrp = Math.max(pack.mrp ?? 0, sku.metadata.mrp ?? 0) || undefined
    pack.skus![sku.flavour] = { price: sku.price, available: sku.available }
    packs.set(sku.packCode, pack)
  }
  return {
    id: item.slug,
    slug: item.slug,
    name: item.name,
    descriptor: item.descriptor,
    code: local?.code ?? item.name.toUpperCase(),
    category: item.category,
    status: packs.size && flavours.length ? item.status : 'coming-soon',
    summary: item.description,
    format: item.details.format || 'FORMAT TO BE CONFIRMED',
    body: item.details.body,
    compareAtPrice: item.compareAtPrice,
    ingredients: item.ingredients,
    price: item.price,
    variants: [...packs.values()].sort((a, b) => a.servings - b.servings),
    keywords: local?.keywords,
    priceLabel: 'PRICE TO BE CONFIRMED',
    rating: { average: null, count: 0 },
    flavours,
  }
}

/** Replaces the built-in catalogue with the server's. Runs once, before the first render. */
export function applyCatalog(data: ApiCatalog) {
  SHIPPING_RATES.standard = data.settings.standardShipping
  SHIPPING_RATES.express = data.settings.expressShipping
  FREE_SHIPPING_THRESHOLD = data.settings.freeShippingThreshold
  const next = data.products.map(fromApi)
  const flagship = next.find((product) => product.slug === performanceProduct.slug && product.status === 'available')
  if (flagship) {
    Object.assign(performanceProduct, flagship)
    next[next.indexOf(next.find((product) => product.slug === flagship.slug)!)] = performanceProduct
  } else {
    // Hidden in the admin: the home page keeps its artwork but nothing can be bought.
    performanceProduct.variants = performanceProduct.variants.map((variant) => ({
      ...variant,
      skus: Object.fromEntries(performanceProduct.flavours.map((flavour) => [flavour.id, { price: variant.price, available: 0 }])),
    }))
  }
  products.splice(0, products.length, ...next)
}
