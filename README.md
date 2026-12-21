# FORM store

A mobile-first React + TypeScript + Vite foundation for FORM, a premium Indian wellness brand. (Previously working name: KOVA.)

## What's included

- Animated photographic hero (reveal, slow pan/zoom, light sweep, pointer parallax, clickable flavour hotspots, pause control)
- Responsive editorial homepage and design system (mobile, tablet and wide-screen layouts)
- Sticky header with a Shop dropdown, active-section highlighting and a slide-in mobile menu
- Three collections on the home page as clickable previews: FORM /01 (performance), FORM /02 (men's wellness) and Women's Wellness, each with its own page (`#/collections/<slug>`, one shared template)
- Placeholder products in FORM /01 and FORM /02, marked with [brackets] and `placeholder: true` in `src/data/catalog.ts`; replace before launch
- Performance science section (Section 7): ingredient cards for electrolytes, creatine and taurine with animated explainer diagrams, an evidence-strength key, further reading and a disclaimer (content in `src/data/science.ts`)
- Product collection (Section 8): filterable grid with image, name, category, price (shows "Price TBC" until set), flavour selector, rating placeholder, quick add / notify me, and links to product pages
- Product detail pages via hash routes (`#/products/<slug>`), working on static hosting without server rewrites
- Store interactions: header search overlay (live results, loading and empty states), collection search, category filter and sort, wishlist (saved in the browser), pack-size and flavour selection, quantity controls, toasts
- Product detail page for FORM /01: gallery (pouch, sachet close-up, all flavours), 30-serving callout, INR price, pack size, quantity, add to bag, buy now, ingredients and nutrition panels (clearly marked formulation placeholders), benefits, usage placeholder, FAQ accordion, sample reviews (labelled as sample content), shipping info, related products and a sticky mobile add-to-bag bar
- Bag drawer with line prices, subtotal and free-delivery progress; saved in the browser
- Guest checkout (`#/checkout`) and order status pages; see Commerce backend below
- Calculators (`#/tools`): hydration estimate and period/cycle estimate, both run locally and store nothing
- Prices in `src/data/catalog.ts` are indicative placeholders (₹1,499 / ₹2,799 / ₹549) — replace with confirmed prices before launch
- FORM /01 Creatine + Hydration flagship concept section, with per-flavour pouch photography
- Citrus Lime, Watermelon and Wild Berry flavour selector (keyboard-accessible radio group; pouch photo crossfades per flavour; shared with the hero hotspots)
- Demo shopping bag: separate lines per flavour, quantity stepper, remove, clear bag, item count
- Demo newsletter form (validates locally with inline errors; does not send or store email)
- SEO title, description, Open Graph basics and favicon
- Accessible labels, focus trapping in overlays, Escape to close, skip link, focus states and reduced-motion support
- Clear placeholders for unverified product details

## Project structure

```
src/
  App.tsx              Page composition and shared state (cart, toast, overlays)
  types.ts             Shared types (Category, Product, Flavour, CartLine)
  data/catalog.ts      Categories, products (price, status, rating), flavours and nav links
  data/science.ts      Ingredient education copy, evidence levels and references
  hooks/
    useCart.ts         In-memory demo cart (add / set quantity / remove / clear)
    useToast.ts        Single-timer status messages
    useOverlay.ts      Escape, scroll lock, focus trap and focus restore for drawers
    useActiveSection.ts  Highlights the nav link for the section in view
    useHashRoute.ts    Tiny hash router for #/products/<slug>
    useInView.ts       Starts reveal animations when a section scrolls into view
  components/          One file per section or reusable UI piece
  styles.css           Design tokens and all styles
public/favicon.svg
public/images/       Hero photo (960/1600/2400 WebP + JPEG fallback), per-flavour pouch crops, cart thumbnails, OG image
```

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

1. Unzip the project.
2. Open a terminal in the `kova-phase1` folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production-ready static files are created in `dist/`.

## Open in Google AI Studio

1. Open Google AI Studio and enter Build mode.
2. Start a new web application.
3. Import or upload this project if your Build workspace supports project import, or paste the project files into the generated workspace.
4. Ask AI Studio to preserve the existing React + TypeScript + Vite structure and improve Phase 1 without adding backend features yet.
5. Keep the design and interactions working before moving to Phase 2.

AI Studio's exact import and export options can change; if direct ZIP import is unavailable, use the source files as the implementation reference.

## Commerce backend

### Architecture

React + Vite storefront, a Cloudflare Worker API (`worker/`), and Supabase for Postgres, admin sign-in and product images.

Next.js and Tailwind were not adopted: the site already worked on Vite and Cloudflare with its own design system, so moving would have meant a rewrite without adding capability. The Worker supplies what a Next.js server would: server-side validation, secrets and protected routes.

- The browser never talks to the database and holds no Supabase key. RLS is on with no policies; only the Worker's secret key has access.
- Prices, discounts, shipping, GST and stock are calculated in SQL (`supabase/migrations/001_commerce.sql`). Client prices are ignored.
- Checkout reserves stock. Payment deducts it; failure or 30 minutes without payment releases it.
- Admin routes (`/api/admin/*`) verify the session and the `admin_users` role on every request. Sessions are HttpOnly, SameSite=Strict cookies. `staff` can view orders and products, update fulfilment and stock; `admin` can also edit products and coupons and cancel orders.
- Without backend settings the site runs as before: built-in catalogue and a labelled demo checkout.

### Setup

1. Create a Supabase project. In the SQL editor run `supabase/migrations/001_commerce.sql`, then `supabase/seed.sql`. Seeded stock (100 per variant) is a placeholder. Optionally run `supabase/placeholders.sql` to add the FORM /01 and FORM /02 placeholder products, hidden and with no stock, ready to edit in the admin.
2. In Supabase Authentication, add your admin user. Then run:

   ```sql
   insert into admin_users (auth_id, role)
   select id, 'admin' from auth.users where email = 'you@example.com';
   ```

3. Local: copy `.dev.vars.example` to `.dev.vars`, fill it in, then run `npm run build && npm run dev:api` in one terminal and `npm run dev` in another.
4. Production: `npx wrangler secret put SUPABASE_URL` and `npx wrangler secret put SUPABASE_SECRET_KEY`.
5. The dashboard is at `/#/admin`.

### Editing the home page

The **Home page** tab in the dashboard edits the offer bar, hero (text and photo), section headings, collection descriptions, and section order and visibility. Run `supabase/migrations/003_site_content.sql` first. The editable fields are defined in `shared/content.ts`.

### Customer accounts

Shoppers can sign up, sign in, reset a password and see their order history at `/#/account`. Guest checkout stays available.

1. Run `supabase/migrations/002_customer_accounts.sql`.
2. In Supabase Authentication, allow new sign-ups (admin access still requires an `admin_users` row) and keep email confirmation on.
3. Under URL configuration, set the Site URL and add every address you use to the redirect list, such as `https://your-domain/` and `http://localhost:8787/`.
4. Configure custom SMTP before launch: Supabase's built-in email sender is heavily rate limited.

**Google sign-in:** create an OAuth web client in Google Cloud with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, then enable the Google provider in Supabase with its client ID and secret. Add `<your-address>/api/account/google/callback` to Supabase's redirect list for every address you use.

**Phone OTP:** enable the Phone provider in Supabase and connect an SMS provider. Sending to Indian numbers needs DLT registration. Enable CAPTCHA or spend limits with the SMS provider, since OTP endpoints attract abuse.

**WhatsApp codes:** Supabase sends these only through its Twilio or Twilio Verify provider, and Twilio needs a WhatsApp sender. Then set `OTP_CHANNELS` to `whatsapp` (or `sms,whatsapp`) with `npx wrangler secret put OTP_CHANNELS`.

Each button appears only once its provider is enabled.

### Payments

| Setting | Behaviour |
| --- | --- |
| nothing set | Orders cannot be placed |
| `PAYMENT_MODE=mock` | Simulator with success, failure and pending. Anyone can mark their order paid, so never use it on a real store |
| `RAZORPAY_KEY_ID` (`rzp_test_…`), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Razorpay test mode: UPI, cards, netbanking |
| live keys plus `PAYMENTS_LIVE=true` | Real payments |

Razorpay webhook URL: `https://<your-domain>/api/payments/webhook`, events `payment.captured` and `order.paid`. Enable automatic payment capture.

### Before taking real orders

Confirm prices, the GST rate (`store_settings.gst_rate`, 18% by default) and stock. Not yet built: order emails, tax invoices, refunds from the dashboard, saved addresses and server-side carts (tables exist), and cash on delivery. Shipping rates and the low-stock threshold are edited in the `store_settings` table.
