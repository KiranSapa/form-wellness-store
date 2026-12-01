import type { ReactNode } from 'react'

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`eyebrow ${className}`}>
      <span className="eyebrow-line" /> {children}
    </div>
  )
}
