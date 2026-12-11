# Storefront decisions

## Current implementation

- The existing root Next.js app is the storefront; it is not being moved to `apps/web`.
- Next.js is pinned at the repository's existing `16.5.0`. Cache Components and Partial Prefetching were already enabled and the installed 16.5 docs confirm both are top-level configuration options.
- Hosting details are undecided. The app is configured for standalone Node output, with `API_BASE_URL` and the image proxy configurable. The self-hosted Node topology is the skill default until deployment is chosen.
- The shop URL defaults to `https://shop.dcpower.ug`; set `NEXT_PUBLIC_SITE_URL` if that changes.
- Checkout offers cash on delivery and, behind `MOBILE_MONEY_CHECKOUT`, mobile money. The customer sees one "Mobile money" choice. The API needs `mtn` or `airtel`, and also re-derives the network from the number actually charged, so the checkout action sends the network of the paying number. That number is the optional "number to pay from" field, or the contact phone if it's blank. The action checks the number with the same rules as the API's `payment::normalize_phone` (MTN 0760–0789, 031x, 039x; Airtel 0700–0705, 075x) before it creates the order, so it never creates an order it can't charge. Then it calls `POST /api/v1/orders/{id}/payment` with `X-Order-Key` (the checkout idempotency UUID) and no `Idempotency-Key`; public order routes are exempt from the idempotency middleware.
- All API calls run on the Next.js server (the API has no CORS headers). The order key stays in an httpOnly cookie scoped to `/order/{id}` and never reaches the URL or browser JavaScript.
- The order page maps `status`/`payment_status` to one panel: pending shows the number form; initiating shows "Confirming…"; processing shows "Check your phone" with a retry; failed lets the customer try again; paid shows the confirmation; cancelled says so. While initiating or processing, it re-reads the order every 3–10 seconds for 3 minutes, pausing while the tab is hidden. Pay-route errors (400/409/429/503) carry customer-facing messages. They travel in a 20-second httpOnly cookie scoped to the order, not the URL, so a crafted link can't show arbitrary text. A 429 disables the form. A 5xx or network error never resends; the page just re-reads the order. `/dev/payments` previews every state in development and 404s in production.
- The API returns `payment_phone` on order details (`OrderDetail` flattens `Order`), but the OpenAPI `OrderDetail` schema doesn't list it yet. The admin order page reads it through a widened type until the schema is fixed.
- Styling was originally one global stylesheet with system fonts. At the owner's request it now uses Tailwind CSS v4 and shadcn/ui (base-nova style, Base UI primitives, lucide icons). Tailwind runs through `@tailwindcss/turbopack` in `turbopack.rules`, as the installed 16.5 docs describe, not PostCSS. Storefront component styles live in `app/globals.css` inside `@layer base` and `@layer components`, so Tailwind utilities and shadcn components always win. Public pages use plain elements and class helpers rather than Base UI components, so they ship no extra client JS and work without JavaScript. Next 16.5 documents `experimental.inlineCss`, but notes it duplicates styles in initial HTML and RSC payloads and favors atomic CSS. This app uses a shared catalog stylesheet, so inlining is disabled to preserve independent browser caching and keep HTML lean.
- The OpenAPI contract is generated into `lib/api/schema.d.ts`. The API client uses `openapi-fetch`, imported only from server code. Its browser bundle size is zero by design; the package's unminified CJS runtime gzips to 4.5 KB and is only used for server-side API calls.
- Next 16.5 documentation says `prefetch={false}` disables viewport prefetch but still prefetches on hover. Catalog and navigation links use that setting, so the skill's additional hover prefetch listener is unnecessary; touch navigations remain regular anchors that the browser handles.
- Product image UUIDs are proxied through `/shop-image/{id}`. External image URLs from product data are rendered unoptimized because the live image host is not yet known.
- Cache profiles follow the skill defaults. Public catalog reads are tagged. Customer data and order reads are request-time and private.

- Admin console (`/admin`). This deviates from the skill's "never call admin endpoints from the storefront" rule, at the owner's request. Each person signs in with their own API admin account. The bearer token lives in an httpOnly, `SameSite=Strict`, `Secure` (in production) cookie scoped to `path=/admin`. It is read only in request-time code and server actions, never in a `'use cache'` function. `/admin` is `noindex`, `Cache-Control: private, no-store`, disallowed in robots.txt and excluded from the service worker. Every page and server action re-checks the session, and a 401 sends the person back to sign in.
- Admin writes send a fresh `Idempotency-Key`. Keys are minted at render and rotated on the client after each successful action, so two deliberate stock adjustments in a row are not de-duplicated. Product saves call `updateTag` for the tags from `lib/catalog/tags.ts`, so the storefront reflects edits immediately without waiting for the webhook.
- Stock quantity is set only when a product is created. After that it changes only through inventory adjustments (with a reason), so the movement history stays complete.
- Client components added beyond the skill's allowlist: the exploded-view hero stage (springs, drag, momentum; disabled under reduced motion), the admin forms and nav, and `error.tsx` / `global-error.tsx` (required to be client components). In 16.5 error boundaries receive `retry`, not `reset`.
- Unit tests use Vitest 4 (`npm test`). Vitest 5 requires `@types/node` 22 or later, and the project is on 20.

### Brand and sharing

- The brand colour is the logo's blue (`--brand #036bb3`) and the accent is its sun yellow (`--sun #fdc62f`). Both replace the earlier green. Tokens live in the `:root` block of `app/globals.css`.
- The owner's `logo.jpeg` is a transparent PNG despite its extension. `components/logo.tsx` serves cropped 2:1 WebP copies from `public/brand/`: `logo-176.webp` and `logo-264.webp`, used for 1x to 3x screens.
- `og.png` is the same image. It is flattened onto white as `app/opengraph-image.png` (499×500). The image is square, so link previews use Twitter's `summary` card rather than `summary_large_image`.
- `app/favicon.ico` is served unchanged. The supplied `favicon.svg` is not used, because it is a black one-colour trace that disappears on dark browser tabs and is unreadable at 16 px.
- In 16.5, a page that sets its own `openGraph` replaces the root's whole `openGraph` object, which drops the image from `app/opengraph-image.png`. Such pages pass an image explicitly: the product or cover image, or else `SHARE_IMAGE` from `lib/share.ts`.

### Gallery

- Routes:
  - `/gallery` shows installations as Before, Installed and After dark frames, each with its kit list.
  - `/gallery/[view]` shows products, videos and other media.
  - `/gallery/[view]/[slug]` is one entry's page.
  - `/gallery/installations` redirects permanently to `/gallery` through `redirects()` in `next.config.ts`. A `redirect()` inside a Suspense boundary would stream a 200 with a meta refresh instead.
- Unknown views and slugs render the not-found UI with a 200 status and `noindex`. This is 16.5's documented streaming behaviour.
- Data:
  - The data comes from `GET /api/v1/gallery`, through the typed API client. The contract is in `docs/api/gallery.md`.
  - The shop keeps the API's order: featured first, then the most recently finished.
  - A failed read throws, so an outage never caches an empty gallery over a full one.
  - In development only, a gallery with nothing published shows drawn samples marked "Sample", with a note that points to the admin screen. Production never shows samples.
  - Reads use `cacheLife('content')` with the tag `gallery`. Admin saves call `updateTag('gallery')`.
- The header and footer Gallery links and the home page's "Before and after" section appear only once the gallery has entries, so the live site never links to an empty gallery.
- Story frames:
  - Two or more photos tagged before, installed or after dark make the story on their own.
  - With fewer, untagged photos fill it to three, so a tagged photo is never dropped. Frames run in the order the work happened: before, photos from the job, installed, after dark.
  - The first story's frames, and the first tile on the other views, load eagerly; the first one has `fetchPriority="high"`. That frame is the page's LCP image, and Next.js 16 replaces `priority` with `loading="eager"`.
  - Most staff photos are portrait phone shots in landscape frames, so crops anchor 20% from the top. That keeps heads, wall-mounted equipment and the tops of poles in view.
- The service worker loads gallery pages network-first, as it does product pages. Gallery pages show live kit prices and staff edits, and with stale-while-revalidate, the first visit after a save showed the old page.
- Each story's kit list, which shows live prices, renders inside Suspense. It reads `getAllProducts`, whose `catalog` cache life of 30 s stale keeps it out of the static shell. Read outside Suspense, it raised the `instant-shell-url-data` insight, which mentions only params and search params even though no URL data was involved.
- "Add this kit to cart" posts to `addKitToCart`. That action reads at most 20 kit lines and caps the cart at 30 lines and 99 of any one item.
- Video:
  - YouTube posters are plain links to youtube.com, so they work without JavaScript. With JavaScript, a click swaps in a `youtube-nocookie.com` iframe. The CSP allows that site in `frame-src`.
  - `components/client/youtube-player.tsx` joins the client-component allowlist.
- Admin photos:
  - The browser shrinks each photo to at most 1600 px (WebP, with JPEG as the fallback).
  - Each photo uploads on its own through a server action to `POST /api/v1/images`, which keeps every request under the default 1 MB Server Action body limit. That limit was not raised.
  - Saving sends only image ids. Before it saves, the action checks the web address against the admin list, so a taken one shows on its field and names the entry that uses it.

## Open items

- Confirm the production API and image hostnames and the CDN/edge configuration before deployment. `API_BASE_URL` defaults to `http://localhost:5000` for local development.
- Provide the WhatsApp number and approved delivery, warranty, contact, and business-hours copy. The current pages use generic explanations and the contact page hides the WhatsApp action until configured.
- The OpenAPI contract has no public contact-message endpoint. The contact page therefore links to configuration-based WhatsApp only and does not claim to submit a message.
- With `output: 'standalone'`, `next start` starts with an unsupported-mode warning. The `start` script uses `.next/standalone/server.js`, as required by the standalone deployment output.
- Set a unique `ORDER_KEY_SECRET` in production before guest checkout is enabled.
- Product updates cannot invalidate the cache immediately until the Rust API sends a signed revalidation webhook. The endpoint and CDN purge provider still need production configuration.
- Live API sample data was not available in the repository, and no API URL was supplied. Image URL normalization is based only on the contract's `images` and `imageId` fields.
- The API's `openapi.json`, regenerated with the gallery routes, lost some payment definitions: `payment_phone` on `Order`, `PayOrderInput`, and the payment route's 200 response and customer-token option. The generator script does not define them, but the API still behaves as they describe. The shop's `openapi.json` keeps them. Until the generator is fixed, copy only the gallery parts from a newer API spec.
- The gallery needs real material:
  - For each installation, three photos taken from the same spot: before, installed and after dark.
  - Product and team photos, and YouTube links for any videos.
  - Each customer's permission to show their property. Name only the town or district, never the customer.
