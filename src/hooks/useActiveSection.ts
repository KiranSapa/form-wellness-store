import { useEffect, useState } from 'react'

/** Returns the id of the section currently in view, for navigation highlighting. */
export function useActiveSection(ids: string[], resetKey = '') {
  const [active, setActive] = useState('')
  const key = ids.join('|')

  useEffect(() => {
    setActive('')
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    key.split('|').forEach((id) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [key, resetKey])

  return active
}
