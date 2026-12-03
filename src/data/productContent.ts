import { FREE_SHIPPING_THRESHOLD, SHIPPING_RATES } from './catalog'

/**
 * Product page content for FORM /01.
 * Per-serving amounts below were supplied by FORM. Anything still marked "TBC" stays a placeholder
 * until the manufacturer's specification confirms it; have claims reviewed before launch.
 */
type FormulationRow = {
  name: string
  role: string
  amount: string
  /** Shown in the hero's per-serving row when set (short name, optional full name for the tooltip). */
  key?: { name: string; label?: string }
}

/** Amounts are per serving (one sachet). The single source for the product page table and the hero. */
export const formulation: FormulationRow[] = [
  { name: 'Creatine monohydrate', role: 'Supports the body’s rapid energy recycling', amount: '3 g', key: { name: 'Creatine' } },
  { name: 'Taurine', role: 'Amino sulfonic acid involved in cellular balance', amount: '500 mg', key: { name: 'Taurine' } },
  { name: 'Magnesium', role: 'Electrolyte mineral', amount: '100 mg', key: { name: 'Magnesium' } },
  {
    name: 'Sodium + potassium',
    role: 'Electrolytes lost in sweat; fluid balance (combined amount)',
    amount: '450 mg',
    key: { name: 'Na⁺ + K⁺', label: 'Sodium and potassium' },
  },
  { name: 'Natural flavouring & sweetener', role: 'Flavour (per variant)', amount: 'TBC' },
]

/** Headline amounts for the hero carousel, taken from the table above. */
export const keyAmounts = formulation.flatMap((row) =>
  row.key ? [{ name: row.key.name, label: row.key.label, amount: row.amount }] : [],
)

export const nutritionRows = [
  'Energy (kcal)',
  'Protein (g)',
  'Carbohydrate (g)',
  'of which total sugars (g)',
  'Fat (g)',
  'Sodium (mg)',
  'Potassium (mg)',
  'Magnesium (mg)',
  'Creatine (g)',
  'Taurine (mg)',
]

/** Benefits describe the ingredients in general terms and the format — not proven effects of FORM /01. */
export const benefits = [
  {
    title: 'Creatine, every day',
    body: 'Creatine is one of the most studied sports ingredients. Research links regular intake to repeated high-intensity efforts alongside training.',
  },
  {
    title: 'Electrolytes you sweat out',
    body: 'Sodium, potassium and magnesium are lost in sweat. Replacing them matters most in long or hot sessions.',
  },
  {
    title: 'One sachet, no scoops',
    body: 'Thirty single-serve sachets per pouch. Tear, pour into water, shake — at the gym, the track or your desk.',
  },
  {
    title: 'Three flavours',
    body: 'Citrus Lime, Watermelon and Wild Berry, so the daily habit stays easy to keep.',
  },
]

export const usageSteps = [
  'Empty one sachet into 300–500 ml of cold water. (Placeholder — final directions pending.)',
  'Shake or stir until dissolved.',
  'Take once a day, at a time that suits your routine. (Timing guidance pending verification.)',
]

export const faqs = [
  {
    question: 'What does “concept product” mean?',
    answer:
      'FORM /01 is in development. The packaging is a concept render and the formula, nutrition panel and price are being finalised. This page lets you preview the product and the shopping experience.',
  },
  {
    question: 'How much creatine is in each sachet?',
    answer:
      'Each sachet contains 3 g of creatine, along with 500 mg of taurine, 100 mg of magnesium and 450 mg of sodium and potassium combined. The full nutrition panel will be published once it has been lab-verified.',
  },
  {
    question: 'Who is FORM /01 for?',
    answer:
      'Healthy adults who train — runners, lifters, cross-trainers and anyone keeping active. If you are pregnant, breastfeeding, under 18, have a kidney condition or take medication, speak to a doctor first.',
  },
  {
    question: 'Is it a replacement for food or water?',
    answer: 'No. Supplements are not a substitute for a varied, balanced diet and regular drinking water.',
  },
  {
    question: 'Will it be third-party tested?',
    answer:
      'That is our plan. Testing and certification details will be published here once they are in place — we will not claim them before then.',
  },
]

/** SAMPLE CONTENT — placeholders to show the layout. Not real customers or real reviews. */
export const sampleReviews = [
  {
    name: 'Sample reviewer A',
    context: 'Runner · sample',
    rating: 5,
    title: 'Placeholder review title',
    body: 'This is placeholder text showing how a customer review will appear. Real reviews will be added after launch.',
  },
  {
    name: 'Sample reviewer B',
    context: 'Gym training · sample',
    rating: 4,
    title: 'Placeholder review title',
    body: 'Example review layout only. Ratings, names and text here are not from real people.',
  },
  {
    name: 'Sample reviewer C',
    context: 'Cross-training · sample',
    rating: 5,
    title: 'Placeholder review title',
    body: 'Sample testimonial copy. Verified reviews will replace this once FORM /01 is on sale.',
  },
]

/** A function so server shipping settings are read after the catalogue loads. */
export const shippingInfo = () => [
  `Free standard delivery on orders over ₹${FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')}; otherwise ₹${SHIPPING_RATES.standard}.`,
  `Express delivery: ₹${SHIPPING_RATES.express}.`,
  'Standard delivery in 3–7 working days across India; express in 1–3 working days in metro cities.',
  'Unopened products can be returned within 7 days of delivery.',
  'Planned policy for launch — final terms will be confirmed with our logistics partner.',
]
