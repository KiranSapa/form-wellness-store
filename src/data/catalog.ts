import type { Category, CategoryId, Product } from '../types'

/**
 * Exactly three shopping categories. Performance is the flagship and is listed first.
 * Men's and women's products are concepts in development: names describe intent, not proven effects.
 */
export const categories: Category[] = [
  {
    id: 'athlete',
    number: '01',
    audience: 'Performance',
    name: 'Athlete',
    subtitle: 'MADE TO MOVE WITH YOU',
    description:
      'Sports nutrition for the way you train — on the road, under the bar or over the long haul. Starting with FORM /01, creatine and hydration in one daily sachet.',
    artWord: 'MOVE',
    conceptsLabel: 'BUILT FOR',
    concepts: ['Running', 'Gym training', 'Weight lifting', 'Endurance', 'Cross-training', 'Recreational sport'],
    note: 'Formula, dosage and nutrition panel will be published before launch.',
    action: 'Shop FORM /01',
    href: '#performance',
    featured: true,
  },
  {
    id: 'men',
    number: '02',
    audience: "Men's",
    name: 'Wellness',
    subtitle: 'FOUNDATIONS, REFINED',
    description: 'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks.',
    artWord: 'BUILD',
    conceptsLabel: 'IN DEVELOPMENT',
    concepts: ['Testosterone-support formula*', 'Daily vitality', 'Energy & wellness support'],
    note:
      '*Nutritional support only. We will not promise hormone changes, and will only cite effects backed by published clinical evidence.',
    action: "Get notified about Men's Wellness",
    href: '#newsletter',
  },
  {
    id: 'women',
    number: '03',
    audience: "Women's",
    name: 'Wellness',
    subtitle: 'WELLNESS IN EVERY PHASE',
    description: 'Thoughtful nutrition for comfort and balance across your cycle, and every day in between.',
    artWord: 'FLOW',
    conceptsLabel: 'IN DEVELOPMENT',
    concepts: ['Period comfort', 'Menstrual wellness', 'Cycle-focused nutrition', 'Daily wellness'],
    note:
      'Supplements, not treatments. Not intended to treat or cure PMS, endometriosis, PCOS or any medical condition — speak to a doctor about symptoms.',
    action: "Get notified about Women's Wellness",
    href: '#newsletter',
  },
]

export const categoryLabel = (category: Category) =>
  category.featured ? `${category.audience} — ${category.name}` : `${category.audience} ${category.name}`

/**
 * Prices are indicative placeholders in INR so the shop, cart and checkout can be exercised.
 * Replace them with confirmed prices before launch.
 */
export const PRICE_NOTE = 'Indicative launch price, inclusive of GST — to be confirmed'
export const FREE_SHIPPING_THRESHOLD = 999
export const SHIPPING_RATES = { standard: 79, express: 149 } as const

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

export const products: Product[] = [
  performanceProduct,
  samplerProduct,
  comingSoon('form-02', 'FORM / 002', 'FORM /02', 'Vitality', 'men',
    'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks. Formula in development.',
    ['men', 'energy', 'vitality', 'daily']),
  comingSoon('form-04', 'FORM / 004', 'FORM /04', 'Daily Energy', 'men',
    'A daily wellness formula built around steady energy for busy weeks. Formula in development.',
    ['men', 'energy', 'wellness', 'daily']),
  comingSoon('form-03', 'FORM / 003', 'FORM /03', 'Cycle Care', 'women',
    'Thoughtful nutrition for comfort and balance across your cycle, and every day in between. Formula in development.',
    ['women', 'period', 'cycle', 'menstrual', 'comfort']),
  comingSoon('form-05', 'FORM / 005', 'FORM /05', 'Daily Wellness', 'women',
    'Everyday nutrition with women’s needs at the centre. Formula in development.',
    ['women', 'daily', 'wellness', 'nutrition']),
]

export function findProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug)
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

/** Where a collection link should land: the shop if it has products on sale, otherwise the Collections section. */
export const categoryShopHref = (id: CategoryId) =>
  products.some((product) => product.category === id && product.status === 'available') ? '#collection' : '#categories'

export const navLinks = [
  { href: '#collection', label: 'Shop' },
  { href: '#philosophy', label: 'Our approach' },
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
