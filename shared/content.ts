/**
 * Everything on the landing page that the admin can change. The storefront, the server validation
 * and the editor are all driven by this list. Only values that differ from the default are stored.
 */
export type ContentKind = 'text' | 'long' | 'image' | 'link'
export type ContentField = { key: string; label: string; kind: ContentKind; max: number; fallback: string; hint?: string }
export type ContentGroup = { title: string; fields: ContentField[] }

const text = (key: string, label: string, fallback: string, max = 80, hint?: string): ContentField => ({ key, label, kind: 'text', max, fallback, hint })
const long = (key: string, label: string, fallback: string, max = 400, hint?: string): ContentField => ({ key, label, kind: 'long', max, fallback, hint })
const image = (key: string, label: string, hint: string): ContentField => ({ key, label, kind: 'image', max: 500, fallback: '', hint })
const link = (key: string, label: string): ContentField => ({ key, label, kind: 'link', max: 300, fallback: '', hint: 'A page anchor such as #collection, or an https:// address.' })

/** Eyebrow, two-line heading and paragraph shared by most sections. */
const heading = (id: string, eyebrow: string, top: string, accent: string, body: string) => [
  text(`${id}.eyebrow`, 'Small label', eyebrow),
  text(`${id}.titleTop`, 'Heading, first line', top, 30),
  text(`${id}.titleAccent`, 'Heading, second line', accent, 30),
  long(`${id}.body`, 'Paragraph', body),
]

const offer = (n: number) => [
  text(`offer.${n}.text`, `Offer ${n}`, '', 60),
  link(`offer.${n}.link`, `Offer ${n} link`),
]

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    title: 'Offer bar',
    fields: [
      ...offer(1), ...offer(2), ...offer(3),
      text('offer.note', 'Right-hand note', 'DESIGNED IN INDIA', 40),
    ],
  },
  {
    title: 'Hero',
    fields: [
      text('hero.eyebrow', 'Small label', 'CREATINE + HYDRATION, IN ONE SACHET'),
      text('hero.titleTop', 'Heading, first line', 'STAY IN', 20),
      text('hero.titleAccent', 'Heading, second line', 'FORM.', 20),
      long('hero.body', 'Paragraph', 'FORM /01 puts creatine, electrolytes, taurine and magnesium in one single-serve sachet. Three flavours, 30 servings a pouch, and every ingredient explained.'),
      text('hero.primaryLabel', 'Main button', 'DISCOVER FORM /01', 30),
      text('hero.secondaryLabel', 'Second link', "WHAT'S INSIDE", 30),
      text('hero.footnote', 'Note under the image', 'SCIENCE-LED WELLNESS', 40),
      image('hero.image', 'Main photo', 'Wide image, about 2400 × 1000. Flavour hotspots are hidden on a custom photo.'),
      text('hero.imageAlt', 'Photo description (for screen readers)', 'FORM products', 160),
    ],
  },
  {
    title: 'Featured product',
    fields: [
      text('featured.eyebrow', 'Small label', 'THE PERFORMANCE COLLECTION'),
      text('featured.titleTop', 'Heading, first line', 'ONE SACHET.', 30),
      text('featured.titleAccent', 'Heading, second line', 'EVERY TRAINING DAY.', 30),
      long('featured.body', 'Paragraph', '', 400, 'Leave blank to describe the featured product automatically.'),
    ],
  },
  { title: 'Science', fields: heading('science', 'PERFORMANCE SCIENCE', 'WHAT’S INSIDE,', 'EXPLAINED.', 'Three ingredients, explained plainly: what they are, what they do in the body, and how strong the research really is.') },
  { title: 'Collections', fields: heading('categories', 'THE COLLECTIONS', 'WELLNESS IS', 'PERSONAL.', "Three collections, one standard: every ingredient explained. Performance is first; Men's and Women's Wellness are in development.") },
  {
    title: 'Collection cards',
    fields: [
      long('card.athlete.description', 'Athlete description', 'Sports nutrition for the way you train — on the road, under the bar or over the long haul. Starting with FORM /01, creatine and hydration in one daily sachet.', 300),
      long('card.men.description', "Men's description", 'Everyday nutrition designed to support energy and overall wellbeing through demanding weeks.', 300),
      long('card.women.description', "Women's description", 'Nutrition for comfort and balance across your cycle, and every day in between.', 300),
    ],
  },
  { title: 'Shop', fields: heading('collection', 'THE COLLECTION', 'SHOP', 'FORM.', "Two ways to start with FORM /01: the 30-serving pouch, or a 10-sachet pack to try it first. Men's and Women's Wellness are in development.") },
  { title: 'Newsletter', fields: heading('newsletter', 'STAY IN THE KNOW', 'GOOD THINGS', 'ARE IN MOTION.', "Launch news, early access to new formulas and the research we're reading.") },
]

export const CONTENT_FIELDS = CONTENT_GROUPS.flatMap((group) => group.fields)

export const SECTION_IDS = ['featured', 'science', 'categories', 'collection', 'newsletter'] as const
export type SectionId = (typeof SECTION_IDS)[number]
export const SECTION_LABELS: Record<SectionId, string> = { featured: 'Featured product', science: 'Science', categories: 'Collections', collection: 'Shop', newsletter: 'Newsletter' }
/** The featured product and the shop are where buying happens, so they cannot be hidden. */
export const HIDEABLE: SectionId[] = ['science', 'categories', 'newsletter']

export type SiteContent = { text: Record<string, string>; order: SectionId[]; hidden: SectionId[] }
export const DEFAULT_CONTENT: SiteContent = { text: {}, order: [...SECTION_IDS], hidden: [] }

export const LINK_PATTERN = /^(#[\w/-]*|https:\/\/[^\s]+)$/
export const IMAGE_PATTERN = /^https:\/\/[^\s]+$/

/** Tolerates missing or outdated stored data: unknown sections are dropped, new ones appended. */
export function normaliseContent(stored: Partial<SiteContent> | null | undefined): SiteContent {
  const known = (list: unknown) => (Array.isArray(list) ? list.filter((id): id is SectionId => SECTION_IDS.includes(id as SectionId)) : [])
  const order = [...new Set(known(stored?.order))]
  return {
    text: stored?.text ?? {},
    order: [...order, ...SECTION_IDS.filter((id) => !order.includes(id))],
    hidden: known(stored?.hidden).filter((id) => HIDEABLE.includes(id)),
  }
}
