import { useEffect, useState } from 'react'

/**
 * useState that is mirrored to localStorage, so the bag and wishlist survive a reload.
 * Falls back to plain state when storage is unavailable (private mode, quota).
 */
export function useStoredState<T>(key: string, initial: T, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) return initial
      const parsed: unknown = JSON.parse(raw)
      return isValid(parsed) ? parsed : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage unavailable — keep in memory only */
    }
  }, [key, value])

  return [value, setValue] as const
}
