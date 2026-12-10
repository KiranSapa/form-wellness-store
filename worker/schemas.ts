import { z } from 'zod'
import { CONTENT_FIELDS, HIDEABLE, IMAGE_PATTERN, LINK_PATTERN, SECTION_IDS, type SectionId } from '../shared/content'
import { INDIAN_STATES, PIN_PATTERN, normalisePhone } from '../shared/india'

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.').max(60)
const text = (max: number, min = 0) => z.string().trim().min(min).max(max)
const rupees = z.number().int().min(1).max(1_000_000)
const imageUrl = z.string().max(500).regex(/^(https:\/\/|\/images\/)/, 'Images must be https URLs.')

export const items = z
  .array(z.object({ productId: slug, flavourId: slug, variantId: text(30, 1), quantity: z.number().int().min(1).max(10) }))
  .min(1)
  .max(30)

export const quote = z.object({ items, coupon: text(32).default(''), delivery: z.enum(['standard', 'express']) })

export const order = quote.extend({
  expectedTotal: z.number().int().positive(),
  payment: z.enum(['upi', 'card', 'netbanking']),
  name: text(80, 2),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().max(20).transform((value, ctx) => {
    const phone = normalisePhone(value)
    if (!phone) ctx.addIssue({ code: 'custom', message: 'Enter a 10-digit Indian mobile number.' })
    return phone ?? ''
  }),
  address: z.object({
    street: text(200, 6),
    city: text(60, 2),
    state: z.enum(INDIAN_STATES),
    pin: z.string().trim().regex(PIN_PATTERN, 'Enter a 6-digit PIN code.'),
    instructions: text(300).default(''),
  }),
})

export const orderAccess = z.object({ orderId: z.string().uuid(), token: z.string().uuid() })
export const mockPayment = orderAccess.extend({ outcome: z.enum(['success', 'failure', 'pending']) })
export const verifyPayment = orderAccess.extend({
  razorpay_payment_id: text(60, 1),
  razorpay_order_id: text(60, 1),
  razorpay_signature: text(128, 1),
})

export const login = z.object({ email: z.string().email().max(120), password: z.string().min(1).max(200) })
const email = z.string().trim().toLowerCase().email('Enter a valid email address.').max(120)
const password = z.string().min(8, 'Use at least 8 characters.').max(72, 'Use 72 characters or fewer.')
export const signup = z.object({ name: text(80, 2), email, password })
export const recover = z.object({ email })
export const linkSession = z.object({ accessToken: text(4000, 1), refreshToken: text(500, 1) })
const mobile = z.string().max(20).transform((value, ctx) => {
  const phone = normalisePhone(value)
  if (!phone) ctx.addIssue({ code: 'custom', message: 'Enter a 10-digit Indian mobile number.' })
  return `+91${phone ?? ''}`
})
export const sendOtp = z.object({ phone: mobile, channel: z.enum(['sms', 'whatsapp']).default('sms') })
export const verifyOtp = z.object({ phone: mobile, code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code.') })
export const newPassword = z.object({ accessToken: text(4000, 1), password })

export const product = z
  .object({
    id: z.string().uuid().nullable().default(null),
    name: text(80, 2),
    slug,
    descriptor: text(100),
    description: text(2000),
    category: z.enum(['athlete', 'men', 'women']),
    status: z.enum(['available', 'coming-soon']),
    compareAtPrice: rupees.nullable(),
    images: z.array(imageUrl).max(8),
    ingredients: z.array(text(80, 1)).max(40),
    details: z.object({ format: text(80).default(''), body: text(4000).default('') }),
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(10000),
    flavours: z.array(z.object({ slug, name: text(40, 1), colour: z.string().regex(/^#[0-9a-fA-F]{6}$/), image: imageUrl.nullable() })).max(12),
    variants: z
      .array(
        z.object({
          flavour: slug,
          packCode: text(30, 1).regex(/^[\w-]+$/, 'Pack code: letters, numbers and hyphens.'),
          sku: text(60, 1),
          price: rupees,
          active: z.boolean(),
          stock: z.number().int().min(0).max(1_000_000).default(0),
          metadata: z.object({ label: text(60, 1), servings: z.number().int().min(1).max(1000), note: text(100).default(''), mrp: rupees.nullable().default(null) }),
        }),
      )
      .max(60),
  })
  .superRefine((value, ctx) => {
    const unique = (list: string[]) => new Set(list).size === list.length
    if (!unique(value.flavours.map((f) => f.slug))) ctx.addIssue({ code: 'custom', message: 'Flavour slugs must be unique.' })
    if (!unique(value.variants.map((v) => `${v.flavour}/${v.packCode}`))) ctx.addIssue({ code: 'custom', message: 'Each flavour can have a pack code only once.' })
    if (!unique(value.variants.map((v) => v.sku))) ctx.addIssue({ code: 'custom', message: 'SKUs must be unique.' })
  })

export const coupon = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,32}$/, 'Code: 3–32 letters or numbers.'),
    discountType: z.enum(['percent', 'fixed']),
    discountValue: rupees,
    minSubtotal: z.number().int().min(0).max(1_000_000),
    expiresAt: z.string().datetime().nullable(),
    active: z.boolean(),
  })
  .refine((c) => c.discountType !== 'percent' || c.discountValue <= 90, { message: 'Percentage discounts are capped at 90.' })

export const stock = z.object({ stock: z.number().int().min(0).max(1_000_000) })
export const fulfilment = z.object({ status: z.enum(['unfulfilled', 'packed', 'shipped', 'delivered', 'cancelled']) })

const contentText = Object.fromEntries(
  CONTENT_FIELDS.map((field) => {
    let value = z.string().trim().min(1).max(field.max, `${field.label} is too long.`)
    if (field.kind === 'link') value = value.regex(LINK_PATTERN, `${field.label} must start with # or https://`)
    if (field.kind === 'image') value = value.regex(IMAGE_PATTERN, `${field.label} must be an https address.`)
    return [field.key, value.optional()]
  }),
)

/** Unknown keys are rejected, so nothing but the listed fields can reach the page. */
export const siteContent = z.object({
  text: z.strictObject(contentText),
  order: z.array(z.enum(SECTION_IDS)).length(SECTION_IDS.length).refine((list) => new Set(list).size === list.length, 'Each section appears once.'),
  hidden: z.array(z.enum(HIDEABLE as [SectionId, ...SectionId[]])).max(HIDEABLE.length),
})
