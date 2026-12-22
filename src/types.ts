export type CategoryId = 'men' | 'women' | 'athlete'

export type Category = {
  id: CategoryId
  /** URL segment used by the collection page route: #/collections/<slug> */
  slug: string
  /** Product line name, e.g. "FORM /02". Absent when the collection has no line name yet. */
  line?: string
  /** Collection page banner photo; served as <src>-720.webp and <src>-1200.webp. */
  photo?: { src: string; alt: string }
  number: string
  /** Who the collection is for, e.g. "Men" */
  audience: string
  /** Collection name, e.g. "Vitality" */
  name: string
  subtitle: string
  description: string
  artWord: string
  /** Product concepts in development (or, for Performance, the disciplines it serves) */
  conceptsLabel: string
  concepts: string[]
  /** Plain-language claims boundary shown on the card */
  note: string
  action: string
  href: string
  /** The flagship collection gets the largest card and the hero product */
  featured?: boolean
}

/** Flavour slug, e.g. "citrus-lime" */
export type FlavourId = string

export type Flavour = {
  id: FlavourId
  name: string
  /** Pack accent colour, taken from the packaging */
  colour: string
  /** Art-directed 4:5 pouch crop, base path without width suffix */
  pouch: string
  thumb: string
  /** Uploaded photo URL; used instead of the art-directed pouch crops when set */
  image?: string
  /** Hotspot position on the hero photograph, in % of the image */
  hotspot: { x: number; y: number }
}

export type ProductStatus = 'available' | 'coming-soon'

export type Variant = {
  id: string
  label: string
  servings: number
  /** Price in INR (indicative until confirmed) */
  price: number
  note?: string
  /** Maximum retail price (MRP) in INR, when set. The discount is worked out from it. */
  mrp?: number
  /** Server price and stock per flavour slug. Absent in demo mode. */
  skus?: Record<string, { price: number; available: number }>
}

export type Product = {
  id: string
  /** URL segment used by the product detail route: #/products/<slug> */
  slug: string
  name: string
  descriptor: string
  code: string
  category: CategoryId
  status: ProductStatus
  summary: string
  format: string
  /** Long product details written in the admin dashboard */
  body?: string
  compareAtPrice?: number | null
  ingredients: string[]
  /** Lowest price in INR ("from" price). null = not yet confirmed (shown as "Price TBC"). */
  price: number | null
  /** Pack sizes. Empty for products in development. */
  variants: Variant[]
  /** Short search keywords (not shown) */
  keywords?: string[]
  priceLabel: string
  /** Rating placeholder until real reviews exist. */
  rating: { average: number | null; count: number }
  flavours: Flavour[]
  /** Built-in stand-in waiting for real details. Never shown when the live store is unreachable. */
  placeholder?: boolean
}

export type EvidenceLevel = 1 | 2 | 3

export type Ingredient = {
  id: 'electrolytes' | 'creatine' | 'taurine'
  number: string
  name: string
  role: string
  colour: string
  whatItIs: string
  whatItDoes: string[]
  foundIn: string[]
  evidence: { level: EvidenceLevel; label: string; summary: string }
}

export type Reference = { label: string; detail: string; url: string }

export type CartLine = {
  productId: string
  flavourId: FlavourId
  variantId: string
  quantity: number
  /** Price when the item was added, used to tell the shopper if it changed */
  unitPrice?: number
}
