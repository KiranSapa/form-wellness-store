import { useCallback, useMemo } from 'react'
import { FREE_SHIPPING_THRESHOLD, findFlavour, findProduct, variantFor } from '../data/catalog'
import type { CartLine, Flavour, FlavourId, Product, Variant } from '../types'
import { useStoredState } from './useStoredState'

const MAX_QTY = 10

type LineKey = Pick<CartLine, 'productId' | 'flavourId' | 'variantId'>

export type ResolvedLine = CartLine & {
  product: Product
  flavour: Flavour
  variant: Variant
  lineTotal: number
  /** Highest quantity that can be ordered; 0 means sold out */
  max: number
  priceChanged: boolean
}

const sameLine = (a: LineKey, b: LineKey) =>
  a.productId === b.productId && a.flavourId === b.flavourId && a.variantId === b.variantId

const isLines = (value: unknown): value is CartLine[] =>
  Array.isArray(value) &&
  value.every(
    (line) =>
      line &&
      typeof line.productId === 'string' &&
      typeof line.flavourId === 'string' &&
      typeof line.variantId === 'string' &&
      Number.isInteger(line.quantity),
  )

/** Guest cart, saved in this browser. The server re-prices it at checkout. Lines are unique per product + flavour + pack size. */
export function useCart() {
  const [lines, setLines] = useStoredState<CartLine[]>('form.bag.v2', [], isLines)

  const add = useCallback(
    (key: LineKey, quantity = 1) => {
      setLines((current) => {
        const existing = current.find((line) => sameLine(line, key))
        if (existing) {
          return current.map((line) =>
            sameLine(line, key) ? { ...line, quantity: Math.min(MAX_QTY, line.quantity + quantity) } : line,
          )
        }
        const product = findProduct(key.productId)
        const unitPrice = product && variantFor(product, key.flavourId, key.variantId)?.price
        return [...current, { ...key, quantity: Math.min(MAX_QTY, quantity), unitPrice }]
      })
    },
    [setLines],
  )

  const setQuantity = useCallback(
    (key: LineKey, quantity: number) => {
      setLines((current) =>
        quantity <= 0
          ? current.filter((line) => !sameLine(line, key))
          : current.map((line) => (sameLine(line, key) ? { ...line, quantity: Math.min(MAX_QTY, quantity) } : line)),
      )
    },
    [setLines],
  )

  const remove = useCallback(
    (key: LineKey) => setLines((current) => current.filter((line) => !sameLine(line, key))),
    [setLines],
  )

  const clear = useCallback(() => setLines([]), [setLines])

  /** Lines joined with catalogue data; anything no longer in the catalogue is dropped. */
  const resolved = useMemo<ResolvedLine[]>(
    () =>
      lines.flatMap((line) => {
        const product = findProduct(line.productId)
        const flavour = product && findFlavour(product, line.flavourId)
        const variant = product && variantFor(product, line.flavourId, line.variantId)
        if (!product || !flavour || !variant) return []
        const max = Math.min(MAX_QTY, variant.available ?? MAX_QTY)
        const priceChanged = line.unitPrice !== undefined && line.unitPrice !== variant.price
        return [{ ...line, product, flavour, variant, max, priceChanged, lineTotal: variant.price * line.quantity }]
      }),
    [lines],
  )

  const count = useMemo(() => resolved.reduce((sum, line) => sum + line.quantity, 0), [resolved])
  const subtotal = useMemo(() => resolved.reduce((sum, line) => sum + line.lineTotal, 0), [resolved])
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)

  return {
    lines: resolved,
    count,
    subtotal,
    freeShippingRemaining,
    add,
    setQuantity,
    remove,
    clear,
    maxQuantity: MAX_QTY,
  }
}

export type CartApi = ReturnType<typeof useCart>
export type { FlavourId }
