import { useCallback, useMemo, useState } from 'react'
import type { CartLine, FlavourId } from '../types'

const MAX_QTY = 10

/** Demo cart held in memory only. Persistence arrives in Phase 2. */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([])

  const sameLine = (line: CartLine, productId: string, flavourId: FlavourId) =>
    line.productId === productId && line.flavourId === flavourId

  const add = useCallback((productId: string, flavourId: FlavourId, quantity = 1) => {
    setLines((current) => {
      const existing = current.find((line) => sameLine(line, productId, flavourId))
      if (existing) {
        return current.map((line) =>
          sameLine(line, productId, flavourId)
            ? { ...line, quantity: Math.min(MAX_QTY, line.quantity + quantity) }
            : line,
        )
      }
      return [...current, { productId, flavourId, quantity: Math.min(MAX_QTY, quantity) }]
    })
  }, [])

  const setQuantity = useCallback((productId: string, flavourId: FlavourId, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => !sameLine(line, productId, flavourId))
        : current.map((line) =>
            sameLine(line, productId, flavourId) ? { ...line, quantity: Math.min(MAX_QTY, quantity) } : line,
          ),
    )
  }, [])

  const remove = useCallback((productId: string, flavourId: FlavourId) => {
    setLines((current) => current.filter((line) => !sameLine(line, productId, flavourId)))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const count = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines])

  return { lines, count, add, setQuantity, remove, clear, maxQuantity: MAX_QTY }
}

export type CartApi = ReturnType<typeof useCart>
