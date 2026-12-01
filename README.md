# FORM — Phase 1 starter

A mobile-first React + TypeScript + Vite foundation for FORM, a premium Indian wellness brand. (Previously working name: KOVA.)

## What's included

- Animated photographic hero (reveal, slow pan/zoom, light sweep, pointer parallax, clickable flavour hotspots, pause control)
- Responsive editorial homepage and design system (mobile, tablet and wide-screen layouts)
- Sticky header with a Shop dropdown, active-section highlighting and a slide-in mobile menu
- Exactly three shopping category entry points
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
  data/catalog.ts      Categories, flagship product, flavours and nav links
  hooks/
    useCart.ts         In-memory demo cart (add / set quantity / remove / clear)
    useToast.ts        Single-timer status messages
    useOverlay.ts      Escape, scroll lock, focus trap and focus restore for drawers
    useActiveSection.ts  Highlights the nav link for the section in view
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

## Phase 1 scope and honest limitations

This is a frontend-only foundation. It is not connected to Supabase, does not persist carts across devices, does not process orders, and does not accept payments. The cart and newsletter interactions are local demo behavior.

The packaging imagery in `public/images/` is a generated concept render, not a photograph of manufactured goods. Replace it with real product photography before launch, and do not reuse on-pack claims (such as "zero sugar") on the site until they are verified. The wordmark uses ™ rather than ® until the FORM mark is registered. Product price, formula, ingredient quantities, nutrition information, certifications and claims are intentionally not invented.

## Planned next phases

- Phase 2: product catalogue, category browsing, product details and cart persistence
- Phase 3: Supabase schema, authentication, customer data and Row Level Security
- Phase 4: checkout and Razorpay test-mode architecture
- Phase 5: client-side hydration and menstrual cycle calculators
- Phase 6: protected admin dashboard
- Phase 7: testing, compliance review and deployment

## Environment variables

No environment variables are required for Phase 1. `.env.example` contains commented Supabase placeholders for a later phase. Never put Supabase service-role keys or Razorpay secret keys in frontend environment variables.
