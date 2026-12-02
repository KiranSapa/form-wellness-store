import type { Category, Product } from '../types'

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
    audience: 'Men',
    name: 'Vitality',
    subtitle: 'FOUNDATIONS, REFINED',
    description: 'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks.',
    artWord: 'BUILD',
    conceptsLabel: 'IN DEVELOPMENT',
    concepts: ['Testosterone-support formula*', 'Daily vitality', 'Energy & wellness support'],
    note:
      '*Nutritional support only. We will not promise hormone changes, and will only cite effects backed by published clinical evidence.',
    action: 'Get notified about Men — Vitality',
    href: '#newsletter',
  },
  {
    id: 'women',
    number: '03',
    audience: 'Women',
    name: 'Cycle Care',
    subtitle: 'WELLNESS IN EVERY PHASE',
    description: 'Thoughtful nutrition for comfort and balance across your cycle, and every day in between.',
    artWord: 'FLOW',
    conceptsLabel: 'IN DEVELOPMENT',
    concepts: ['Period comfort', 'Menstrual wellness', 'Cycle-focused nutrition', 'Daily wellness'],
    note:
      'Supplements, not treatments. Not intended to treat or cure PMS, endometriosis, PCOS or any medical condition — speak to a doctor about symptoms.',
    action: 'Get notified about Women — Cycle Care',
    href: '#newsletter',
  },
]

export const categoryLabel = (category: Category) => `${category.audience} — ${category.name}`

/** Flagship concept product. Price, formula and claims are intentionally unverified placeholders. */
export const performanceProduct: Product = {
  id: 'form-01',
  name: 'FORM /01',
  descriptor: 'Creatine + Hydration',
  code: 'FORM / 001',
  format: '30 SINGLE-SERVE SACHETS',
  ingredients: ['ELECTROLYTES', 'CREATINE', 'TAURINE'],
  priceLabel: 'PRICE TO BE CONFIRMED',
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

export const products: Product[] = [performanceProduct]

export const navLinks = [
  { href: '#categories', label: 'Shop' },
  { href: '#philosophy', label: 'Our approach' },
  { href: '#performance', label: 'FORM /01' },
  { href: '#footer', label: 'Contact' },
] as const

export function findProduct(id: string) {
  return products.find((product) => product.id === id)
}

export function findFlavour(product: Product, flavourId: string) {
  return product.flavours.find((flavour) => flavour.id === flavourId)
}
