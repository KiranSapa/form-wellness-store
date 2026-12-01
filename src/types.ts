export type CategoryId = 'men' | 'women' | 'athlete'

export type Category = {
  id: CategoryId
  number: string
  title: string
  subtitle: string
  description: string
  artWord: string
  action: string
}

export type FlavourId = 'citrus-lime' | 'watermelon' | 'wild-berry'

export type Flavour = {
  id: FlavourId
  name: string
  /** Pack accent colour, taken from the packaging */
  colour: string
  /** Art-directed 4:5 pouch crop, base path without width suffix */
  pouch: string
  thumb: string
  /** Hotspot position on the hero photograph, in % of the image */
  hotspot: { x: number; y: number }
}

export type Product = {
  id: string
  name: string
  descriptor: string
  code: string
  format: string
  ingredients: string[]
  priceLabel: string
  flavours: Flavour[]
}

export type CartLine = {
  productId: string
  flavourId: FlavourId
  quantity: number
}
