import type { Category, Product } from '../types'

export const categories: Category[] = [
  {
    id: 'men',
    number: '01',
    title: "Men's\nWellness",
    subtitle: 'FOUNDATIONS, REFINED',
    description: 'Everyday nutritional support designed around the demands of modern life.',
    artWord: 'BUILD',
    action: 'Explore men',
  },
  {
    id: 'women',
    number: '02',
    title: "Women's\nWellness",
    subtitle: 'WELLNESS IN EVERY PHASE',
    description: 'Thoughtful daily support, with women’s needs kept at the centre.',
    artWord: 'FLOW',
    action: 'Explore women',
  },
  {
    id: 'athlete',
    number: '03',
    title: 'Athlete\nPerformance',
    subtitle: 'MADE TO MOVE WITH YOU',
    description: 'A considered approach to hydration, training and recovery routines.',
    artWord: 'MOVE',
    action: 'Explore performance',
  },
]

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
