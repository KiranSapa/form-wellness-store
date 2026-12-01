import { useCallback, useEffect, useRef, useState } from 'react'

/** Single status message with one timer, so rapid actions never clear a newer message early. */
export function useToast(duration = 2600) {
  const [message, setMessage] = useState('')
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback(
    (next: string) => {
      window.clearTimeout(timer.current)
      setMessage(next)
      timer.current = window.setTimeout(() => setMessage(''), duration)
    },
    [duration],
  )

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return { message, show }
}
