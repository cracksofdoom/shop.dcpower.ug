# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Households first** (confirmed by the owner, 2026-12-10): homeowners in Uganda buying a complete solar system or a few items such as panels, batteries, lights or an inverter. Many are not specialists. They need to know what fits their home, what it costs, whether it is in stock, and whether DC Power can deliver and install it.
- **Secondary buyers:** solar installers and shop owners who know the specs and may buy in volume.
- **Device and network:** most visitors use mid-range Android phones on mobile data that is slow or metered. This comes from the owner's build guide, `skill.md`.
- **Staff:** DC Power staff sign in to the admin console at `/admin` to manage products, stock, orders, payments, invoices and receipts, and the gallery once it exists. They use it on desktop and on phones.

## Product Purpose

The storefront is DC Power Uganda's online shop for solar and power equipment: solar panels and lighting, street and flood lights, batteries, inverters and chargers, complete kits, and commercial gear. Each product shows a clear UGX price and stock status. Products with no price are quote-only.

Customers order for delivery and pay by cash on delivery or by mobile money. Mobile money sends an MTN or Airtel prompt to the customer's phone and is switched on by the `MOBILE_MONEY_CHECKOUT` flag.

Success means a household on a phone quickly finds a system or part that fits, trusts that DC Power will supply it (and install it where needed), and then orders or gets in touch.

## Positioning

- **We install as well as sell.** DC Power's own staff install systems. The gallery proves this with real installations, and each installation links to the products it used.
- **Fast on phones.** Pages work like McMaster-Carr's: rendered on the server, served from cache, and complete with JavaScript off. They stay fast on a phone over mobile data.

## Operating Context

- **Customers:** shop on phones, often on slow mobile data. Every public page renders complete HTML on the server and works without JavaScript: forms submit and links navigate.
- **Checkout:** guest checkout with a sealed order key. Mobile money sends a push prompt to the phone that pays, and the order page checks for the payment result for up to 3 minutes.
- **Documents:** invoices and receipts are PDFs with the logo, made by the API. Customers get them as SMS or email links and can also find them under Account → Documents. Staff issue them from an order in the admin console.
- **Gallery** (decided 2026-12-10): staff manage gallery media from the admin console through new API routes that the storefront specifies. Until those routes exist, the public gallery reads a local list kept in the repository.

## Capabilities and Constraints

- **API.** The Rust DC Power Shop API is the source of truth for products, stock, orders, payments, customers, documents and the gallery. Its contract is `openapi.json`; never invent fields. Categories are a fixed enum in that contract.
- **Image uploads.** Admins upload images through `POST /api/v1/images` (JPEG, PNG or WebP, at most 5 MiB). The storefront serves them through `/shop-image/{id}`. The API has no video or gallery routes yet.
- **Performance budgets** (from `skill.md`):
  - CSS under 25 KB compressed in total.
  - App JavaScript under 20 KB compressed per page, on top of the framework.
  - CLS of 0.
  - Cold LCP under 1.5 s on a Moto G class phone over Slow 4G.
  - Lighthouse accessibility of 95 or more.
  - System fonts by default; at most one self-hosted brand family.
- **Client components.** Only those on the build guide's allowlist, which includes a small `Gallery` component for thumbnails and zoom. Anything more needs the owner's approval.
- **Stack.** Next.js 16.5 App Router with Cache Components. Admin screens use Tailwind v4 and shadcn (base-nova, Base UI). Public pages use plain elements and the global stylesheet.
- **Open decisions:**
  - Where gallery videos are hosted: links to a video platform, or uploaded files.
  - The production API, image and CDN hosts.
  - The WhatsApp number.
  - Final delivery, warranty and business-hours copy.

## Brand Commitments

- **Name:** DC Power (DC Power Uganda). The shop lives at `shop.dcpower.ug`.
- **Logo:** the letters "DC" and "Power" in blue, with a yellow-orange sun rising over a blue solar panel. The file is `../api.dcpower.ug/assets/logo.png` in the API repository, and the API prints it on invoices and receipts.
- **Logo and colours on the website** (owner decision, 2026-12-10): the website carries the logo in the header. The logo's blue is the primary colour, and the sun's yellow-orange is the accent. The earlier green palette is retired. Page layouts stay; every page is re-tuned to the brand.

## Evidence on Hand

- **Logo:** the PNG above.
- **Catalogue:** comes from the API. The local development data has four test solar panels with no photos, and the repository holds no product photography.
- **Missing:**
  - No installation photos, videos, testimonials, customer counts, project lists or case studies exist yet. The owner will supply gallery media.
  - Never fabricate installations, customers, locations, reviews or results.
  - Sample gallery content used in development must be labelled as samples and must not ship to production as real work.
- **Business details:** the API configures DC Power's address, phone, email and TIN for the printed documents. The storefront does not have them yet.

## Product Principles

1. **Speed on a phone over mobile data comes before ornament.** If a detail costs load time on a mid-range Android phone, it has to earn its place.
2. **Show real proof, never claims.** Show real installations by DC Power staff, linked to the exact products used. Show nothing invented.
3. **Price, stock and payment state are always explicit.** A household should never have to guess what something costs, whether it is available, or whether their payment went through.
4. **Use plain language for households first.** Full specs stay one step deeper for trade buyers.
5. **Staff tools favour accuracy and a clear audit trail.** Every stock change carries a reason, writes are safe to retry, and every state is clearly labelled.

## Accessibility & Inclusion

- Meet a Lighthouse accessibility score of 95 or more.
- Make tap targets at least 44 px.
- Keep focus rings visible.
- Respect `prefers-reduced-motion`.
- Keep everything usable with JavaScript off.
