import { useEffect, useRef } from 'react'

/**
 * Writes pointer position (-1..1) to --mx / --my on the target element.
 * Only active for fine pointers, when motion is allowed and `enabled` is true.
 */
export function useParallax<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const reset = () => {
      element.style.setProperty('--mx', '0')
      element.style.setProperty('--my', '0')
    }
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!enabled || !fine || reduced) {
      reset()
      return
    }

    // Only react while the pointer is over the image itself.
    const area = element
    let frame = 0
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1
        element.style.setProperty('--mx', Math.max(-1, Math.min(1, x)).toFixed(3))
        element.style.setProperty('--my', Math.max(-1, Math.min(1, y)).toFixed(3))
      })
    }
    area.addEventListener('pointermove', onMove as EventListener)
    area.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(frame)
      area.removeEventListener('pointermove', onMove as EventListener)
      area.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [enabled])

  return ref
}
