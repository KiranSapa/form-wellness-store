import { useCallback } from 'react'
import { useStoredState } from './useStoredState'

const isIds = (value: unknown): value is string[] => Array.isArray(value) && value.every((id) => typeof id === 'string')

/** Saved product ids, kept in this browser. */
export function useWishlist() {
  const [ids, setIds] = useStoredState<string[]>('form.wishlist.v1', [], isIds)

  const has = useCallback((id: string) => ids.includes(id), [ids])
  /** Returns true when the product is now saved. */
  const toggle = useCallback(
    (id: string) => {
      const adding = !ids.includes(id)
      setIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
      return adding
    },
    [ids, setIds],
  )
  const remove = useCallback((id: string) => setIds((current) => current.filter((item) => item !== id)), [setIds])

  return { ids, count: ids.length, has, toggle, remove }
}

export type WishlistApi = ReturnType<typeof useWishlist>
