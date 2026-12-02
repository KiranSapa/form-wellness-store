import type { EvidenceLevel } from '../types'

export function EvidenceMeter({ level, label, colour }: { level: EvidenceLevel; label: string; colour?: string }) {
  return (
    <span className="evidence-meter" role="img" aria-label={`Research base: ${label} (${level} of 3)`}>
      {[1, 2, 3].map((step) => (
        <i key={step} className={step <= level ? 'on' : ''} style={step <= level && colour ? { background: colour } : undefined} />
      ))}
      <b>{label.toUpperCase()}</b>
    </span>
  )
}
