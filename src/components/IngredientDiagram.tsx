import type { Ingredient } from '../types'

/** Simplified, decorative explainer diagrams. Not to scale; motion starts when the card is in view. */
export function IngredientDiagram({ id, colour }: { id: Ingredient['id']; colour: string }) {
  if (id === 'electrolytes') return <ElectrolytesDiagram colour={colour} />
  if (id === 'creatine') return <CreatineDiagram colour={colour} />
  return <TaurineDiagram colour={colour} />
}

function ElectrolytesDiagram({ colour }: { colour: string }) {
  const ions = [
    { x: 70, label: 'Na⁺', delay: '0s' },
    { x: 145, label: 'K⁺', delay: '-1.4s' },
    { x: 220, label: 'Mg²⁺', delay: '-2.6s' },
  ]
  return (
    <svg className="diagram diagram-electrolytes" viewBox="0 0 320 180" aria-hidden="true">
      <text x="16" y="24" className="diagram-caption">OUTSIDE THE CELL</text>
      <text x="16" y="168" className="diagram-caption">INSIDE THE CELL</text>
      <g className="membrane">
        <path d="M0 80 Q20 74 40 80 T80 80 T120 80 T160 80 T200 80 T240 80 T280 80 T320 80" />
        <path d="M0 100 Q20 94 40 100 T80 100 T120 100 T160 100 T200 100 T240 100 T280 100 T320 100" />
      </g>
      <path className="signal" d="M0 90 L320 90" stroke={colour} />
      {ions.map((ion) => (
        <g key={ion.label} className="ion" style={{ animationDelay: ion.delay }}>
          <circle cx={ion.x} cy={52} r={17} fill={colour} />
          <text x={ion.x} y={57} textAnchor="middle" className="ion-label">{ion.label}</text>
        </g>
      ))}
    </svg>
  )
}

function CreatineDiagram({ colour }: { colour: string }) {
  return (
    <svg className="diagram diagram-creatine" viewBox="0 0 320 180" aria-hidden="true">
      <g className="cycle">
        <circle cx="170" cy="90" r="52" className="cycle-ring" />
        <path d="M170 38 a52 52 0 0 1 52 52" className="cycle-arc" stroke={colour} />
        <path d="M170 142 a52 52 0 0 1 -52 -52" className="cycle-arc" stroke={colour} />
        <path d="M218 82 l4 10 l8 -8" className="cycle-head" stroke={colour} />
        <path d="M122 98 l-4 -10 l-8 8" className="cycle-head" stroke={colour} />
      </g>
      <g className="node node-top">
        <rect x="146" y="24" width="48" height="26" rx="13" />
        <text x="170" y="41" textAnchor="middle">ATP</text>
      </g>
      <g className="node node-bottom">
        <rect x="146" y="130" width="48" height="26" rx="13" />
        <text x="170" y="147" textAnchor="middle">ADP</text>
      </g>
      <g className="pcr">
        <rect x="18" y="77" width="56" height="26" rx="13" fill={colour} />
        <text x="46" y="94" textAnchor="middle" className="pcr-label">PCr</text>
        <path d="M76 90 H112" className="feed" stroke={colour} />
        <circle cx="0" cy="0" r="3.5" fill={colour} className="phosphate" />
      </g>
      <text x="242" y="72" className="diagram-caption diagram-caption-tight">ENERGY</text>
      <text x="242" y="86" className="diagram-caption diagram-caption-tight">FOR SHORT,</text>
      <text x="242" y="100" className="diagram-caption diagram-caption-tight">INTENSE</text>
      <text x="242" y="114" className="diagram-caption diagram-caption-tight">EFFORTS</text>
    </svg>
  )
}

function TaurineDiagram({ colour }: { colour: string }) {
  return (
    <svg className="diagram diagram-taurine" viewBox="0 0 320 180" aria-hidden="true">
      <g className="molecule">
        <path className="bond" d="M70 104 L118 76 L166 104 L214 76" />
        <path className="bond" d="M214 76 L250 58 M214 76 L250 94 M218 70 L254 52" />
        <text x="44" y="110" className="atom">H₂N</text>
        <circle cx="214" cy="76" r="15" fill={colour} className="atom-s" />
        <text x="214" y="81" textAnchor="middle" className="atom-s-label">S</text>
        <text x="256" y="54" className="atom">O</text>
        <text x="256" y="100" className="atom">OH</text>
        <text x="262" y="44" className="atom small">O</text>
      </g>
      <text x="44" y="146" className="diagram-caption">C₂H₇NO₃S</text>
      <text x="44" y="162" className="diagram-caption">2-AMINOETHANESULFONIC ACID</text>
      <text x="44" y="30" className="diagram-caption">SIMPLIFIED STRUCTURE</text>
    </svg>
  )
}
