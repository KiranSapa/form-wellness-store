import { CONTENT_FIELDS, DEFAULT_CONTENT, normaliseContent, type SectionId, type SiteContent } from '../../shared/content'
import { categories } from './catalog'

const fallbacks = Object.fromEntries(CONTENT_FIELDS.map((field) => [field.key, field.fallback]))

// Replaced once, before the first render, when the server has saved content.
let current: SiteContent = DEFAULT_CONTENT

/** The saved value for a landing page field, or its built-in default. */
export const copy = (key: string) => current.text[key] || fallbacks[key] || ''
export const sectionOrder = () => current.order.filter((id) => !current.hidden.includes(id))
export const sectionVisible = (id: SectionId) => !current.hidden.includes(id)
/** False for navigation links that would point at a hidden section. */
export const linkVisible = (href: string) => !current.hidden.some((id) => href === `#${id}`)

export function applyContent(stored: Partial<SiteContent> | undefined) {
  current = normaliseContent(stored)
  for (const category of categories) category.description = copy(`card.${category.id}.description`) || category.description
}
