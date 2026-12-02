import type { Ingredient, Reference } from '../types'

/**
 * Educational content only. Keep every statement general (what the ingredient is and does
 * in the body) and do not attribute effects to FORM /01 until the formula is verified.
 */
export const ingredients: Ingredient[] = [
  {
    id: 'electrolytes',
    number: '01',
    name: 'Electrolytes',
    role: 'Fluid balance & signalling',
    colour: '#5f7d5c',
    whatItIs:
      'Minerals — mainly sodium, potassium and magnesium — that carry an electrical charge when dissolved in the body’s fluids.',
    whatItDoes: [
      'Help regulate how fluid is distributed inside and outside cells',
      'Carry the electrical signals that nerves and muscles rely on',
      'Are lost in sweat, in amounts that vary widely from person to person',
    ],
    foundIn: ['Salt', 'Bananas', 'Coconut water', 'Leafy greens', 'Nuts & seeds'],
    evidence: {
      level: 3,
      label: 'Well established',
      summary:
        'Their role in the body is core physiology. Sports guidelines mainly suggest replacing sodium during long or hot sessions with heavy sweating.',
    },
  },
  {
    id: 'creatine',
    number: '02',
    name: 'Creatine',
    role: 'Rapid energy recycling',
    colour: '#e2705f',
    whatItIs:
      'A compound the body makes from amino acids and stores mostly in muscle, largely as phosphocreatine (PCr).',
    whatItDoes: [
      'Helps regenerate ATP, the cell’s immediate energy currency',
      'Matters most in short, high-intensity efforts such as sprints and lifting',
      'Supplementing gradually raises the amount stored in muscle',
    ],
    foundIn: ['Red meat', 'Fish', 'Poultry'],
    evidence: {
      level: 3,
      label: 'Extensively studied',
      summary:
        'One of the most researched sports supplements. Studies consistently show it raises muscle creatine, and many report benefits for repeated high-intensity exercise alongside training.',
    },
  },
  {
    id: 'taurine',
    number: '03',
    name: 'Taurine',
    role: 'Cellular balance',
    colour: '#6d3a6c',
    whatItIs:
      'An amino sulfonic acid the body makes itself. It is found in high concentrations in muscle, the heart, the brain and the eyes.',
    whatItDoes: [
      'Helps regulate water and mineral balance within cells',
      'Is involved in how muscle cells handle calcium during contraction',
      'Is used by the liver to form bile salts',
    ],
    foundIn: ['Fish & seafood', 'Meat', 'Dairy'],
    evidence: {
      level: 1,
      label: 'Emerging',
      summary:
        'Early research is limited: one meta-analysis of 10 small studies found a modest improvement in endurance tests. Larger, longer studies are needed.',
    },
  },
]

export const evidenceKey: { level: 1 | 2 | 3; label: string; description: string }[] = [
  { level: 3, label: 'Well established', description: 'Consistent findings across many studies or core physiology' },
  { level: 2, label: 'Growing', description: 'Supportive findings, but fewer or mixed studies' },
  { level: 1, label: 'Emerging', description: 'Early, limited or small studies; more research needed' },
]

export const references: Reference[] = [
  {
    label: 'Electrolytes',
    detail: 'American College of Sports Medicine. Exercise and fluid replacement (position stand). Med Sci Sports Exerc, 2007.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/17277604/',
  },
  {
    label: 'Creatine',
    detail: 'Kreider RB et al. ISSN position stand: safety and efficacy of creatine supplementation. J Int Soc Sports Nutr, 2017.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28615996/',
  },
  {
    label: 'Taurine',
    detail: 'Waldron M et al. Oral taurine dose and endurance exercise performance: a meta-analysis. Sports Med, 2018.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29546641/',
  },
]
