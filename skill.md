---
name: nextjs-ssr-speed
description: Build a server-rendered, McMaster-Carr-fast storefront in Next.js (App Router, Cache Components) in front of an existing Rust Axum shop API (DC Power Shop API). Use this skill whenever the task mentions Next.js, SSR, server components, use cache, cacheLife, cacheTag, revalidateTag, ISR, prefetching, service workers, critical CSS, next/image, Lighthouse, LCP, CLS, INP, CDN caching, self-hosting Next.js, or making the solar shop storefront fast. Use it even if the user only says "build the website for the backend" or "make it as fast as McMaster-Carr".
---

# Next.js storefront, McMaster-Carr speed

You are an engineer agent. Your job is to build a Next.js storefront that renders on the server, serves from cache, and ships very little JavaScript. The Rust Axum API already exists and stays the source of truth.

Read this whole file before you write code. Work in phases. Measure after every phase. Report numbers, not feelings.

Next.js moves fast. Every API name in this file was checked against the Next.js 16 line. Before you rely on one, open the docs for the exact version in `package.json`. If the docs disagree with this file, the docs win. Write the difference in `docs/ssr/decisions.md`.

---

## 0. Operating rules

- Inspect the repo first. Do not assume a layout. Phase 0 says what to read.
- Small commits. One concern per commit.
- Before you call a phase done, run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.
- Never invent API fields. The OpenAPI file is the contract. If a field is missing, say so and propose a backend change.
- Server Components by default. A file gets `'use client'` only if it is on the allowlist in section 14.
- Every public page must show its full content with JavaScript disabled. Forms must submit. Links must navigate.
- Never add a dependency without writing its compressed size and reason in the PR.
- Never put personal data, tokens or per-user values inside a cached function or a cached page.
- Never call Rust admin endpoints from Next.js. Never hold an admin token in this app.
- Ask the user before you do anything in section 20.
- After each phase, report: what you built, files touched, measured numbers, what comes next.
- If a number misses the budget in section 4, fix it before the next phase.

Definition of done:

- All public pages render complete HTML on the server and work without JavaScript.
- Section 4 budgets pass on a throttled mid-range Android profile.
- Cache behavior matches section 9 and tests prove it.
- The checklist in section 21 is fully ticked.

---

## 1. What makes McMaster-Carr fast

Sources: the DEV Community article "The Surprising Tech Behind McMaster-Carr's Blazing Fast Website Speed" and the Medium article "7 Key Learnings from McMaster-Carr's Website". Both summarize a video review by Wes Bos.

Their stack is old. ASP.NET renders HTML on the server. jQuery and YUI run a small amount of script. The speed comes from discipline, not from new tools.

| Technique they use | What it does | Next.js build |
|---|---|---|
| Server-side rendering | Full HTML arrives ready | Server Components, prerendered at build and on revalidation |
| Hover prefetch | Next page loads while the cursor is over the link | One delegated listener calling `router.prefetch`, section 11 |
| CDN caching | Pages sit near the user | CDN in front of self-hosted Next.js, section 9 |
| Service worker | Repeat visits are instant | Hand-written worker, section 12 |
| Preloaded assets | Font and key image start early | `next/font` or system fonts, `priority` on the LCP image |
| Critical CSS inline | First paint needs no CSS request | Inline CSS option plus a small stylesheet, section 13 |
| Per-page JavaScript | Each page loads only what it needs | Server Components plus a short client allowlist |
| Fixed image sizes, sprites | No layout shift, fewer requests | `width` and `height` on every image, inline SVG sprite |

The Medium article adds the user angle. McMaster buyers are on deadlines. A slow page sends them to the phone. Our buyers are solar installers, shop owners and households in Uganda. Many use mid-range Android phones on mobile data. Speed and stability are the product.

Be honest about the gap. Next.js ships the React and Next runtime on every page, even with zero client components. McMaster ships almost none. You cannot match their script weight. You can match their pattern: cached HTML, tiny page code, stable layout, instant navigation. Section 4 sets budgets that account for the runtime.

---

## 2. Architecture

```
Browser
  -> CDN (East Africa edge, caches HTML and assets)
     -> Next.js (Node, output standalone, Docker)
        -> Rust Axum API (internal network, Postgres, Redis)
```

Rules:

- Next.js renders and caches. Rust owns data, pricing, orders, payments, documents and auth.
- Next.js never talks to Postgres. It only calls the Rust API from server code.
- Put Next.js and the Rust API on the same host or the same region. A cross-continent hop on every cache miss kills the gain.
- The browser talks to Next.js only. Exception: public image URLs and signed document links, which point at the API domain through the CDN.
- Keep one codebase for the web app. Suggested home: `apps/web` in the existing repo, or a sibling repo. Decide in Phase 0.

Self-hosting is the default plan because the API, Postgres and Redis are already self-hosted. If the user picks Vercel, keep everything in this file except section 8 (shared cache handlers) and section 22.

### Suggested layout

```
apps/web/
  app/
    layout.tsx  page.tsx  not-found.tsx  error.tsx  global-error.tsx
    c/[category]/page.tsx
    c/[category]/[...refine]/page.tsx
    p/[slug]/page.tsx
    search/page.tsx
    search/suggest/route.ts
    cart/page.tsx
    checkout/page.tsx
    order/[id]/page.tsx
    order/[id]/status/route.ts
    account/(login, register, orders, documents)
    documents/[kind]/[id]/route.ts
    about/ contact/ delivery/ warranty/ privacy/ terms/ offline/
    internal/revalidate/route.ts
    rum/route.ts
    sitemap.ts  robots.ts  manifest.ts
  components/            server components first
    client/              the only place 'use client' files live
  lib/
    api/                 client.ts, schema.d.ts (generated), errors.ts
    catalog/             data.ts, category.ts, refine.ts, snapshot.ts
    cart/                cookie.ts, actions.ts
    checkout/            actions.ts, validate.ts
    auth/                session.ts, actions.ts
    seo/                 jsonld.ts, metadata.ts
    cdn.ts  hmac.ts  format.ts  env.ts
  public/                sw.js, icons
  proxy.ts               only if needed (section 18)
  next.config.ts
  instrumentation.ts
docs/ssr/decisions.md
```

---

## 3. What the backend gives you

Source of truth: the OpenAPI file in the repo. Title "DC Power Shop API", version 0.2.0. Money is integer UGX. Success bodies use `data`. Lists add `pagination` with `limit`, `offset`, `total`, `has_more`. Errors use `error.code` and `error.message`.

Generate types, never hand-write them:

```
pnpm dlx openapi-typescript ./openapi.json -o apps/web/lib/api/schema.d.ts
```

Add the command to `package.json` as `api:types`. CI fails if the generated file differs from the committed one.

Endpoints Next.js calls from server code:

- `GET /api/v1/products` with `category`, `q`, `limit` (1 to 100), `offset`
- `GET /api/v1/products/slug/{slug}`, `GET /api/v1/products/{id}`
- `GET /api/v1/images/{id}` raw image bytes
- `POST /api/v1/orders` with required header `Idempotency-Key` (UUID). Guests allowed. A customer JWT links the order to the account
- `GET /api/v1/orders/{id}` with required header `X-Order-Key`, the same UUID used as the idempotency key
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`
- `GET /api/v1/me/orders`, `/me/orders/{id}`, `/me/invoices`, `/me/invoices/{id}/pdf`, `/me/receipts`, `/me/receipts/{id}/pdf`
- `GET /api/v1/documents/{kind}/{id}/pdf?token=` signed PDF link
- `GET /s/{code}` short link redirect, owned by the API

Do not call `/api/v1/admin/*`.

Product shape, the fields that matter:

- `id`, `slug`, `sku`, `name`, `brand`, `summary`, `description`
- `category`: one of nine fixed strings. Solar Panels & Lighting, Solar Lights, Solar Street Lights, Solar Flood Lights, Batteries & Energy Storage, Commercial & Industrial Solar, Complete Solar Systems & Kits, Inverters, Chargers & MPPTs, Monitoring & Communication Accessories
- `price`, `oldPrice`: nullable integers
- `stock.status`: `in_stock`, `out_of_stock`, `pre_order`, with optional `quantity`
- `features`: string list. `specs`: list of two-string pairs
- `images`: string list. `imageId`: nullable UUID
- `warranty`, `support`: nullable. `installation`, `applications`: string lists
- `paymentOptions`: `{name, description, payments, amountPerPayment}`
- `featured`, `active`, `createdAt`, `updatedAt`

Order input: `customer_name`, `customer_email` (nullable), `customer_phone`, `delivery_address`, `payment_method` (`mtn`, `airtel`, `cash_on_delivery`), `items[] {product_id, quantity}`.

Gaps, handled in section 19:

- No categories endpoint. Mirror the enum in TypeScript with a test.
- No sort, brand, price or stock filters on the list endpoint.
- No change signal. Nothing tells Next.js a product changed.
- Mobile money payment start is admin-only.
- No cart endpoint.

### API client

```ts
// lib/api/client.ts
import 'server-only'
import createClient from 'openapi-fetch'
import type { paths } from './schema'

export const api = createClient<paths>({
  baseUrl: process.env.API_BASE_URL, // internal URL, for example http://api:5000
  fetch: (req) => fetch(req, { signal: AbortSignal.timeout(4000) }),
})
```

Rules for the client:

- Import it only from server files. `server-only` enforces that.
- Four second timeout. Retry GET once on network error or 502 to 504. Never retry POST except order creation with the same idempotency key.
- Map `error.code` to typed errors in `lib/api/errors.ts`. Pages call `notFound()` on 404. Anything else throws and hits `error.tsx`.
- Keep the API URL out of client bundles. No `NEXT_PUBLIC_` for it.
- Validate env at boot with a small schema in `lib/env.ts`. Fail fast.

---

## 4. Performance budgets

Next.js carries a runtime floor, so the JavaScript budget is split into framework and app code. In Phase 1, build an empty page and record its first-load JavaScript. That number is the floor. Every later page may add at most the app-code budget on top.

Test profile: Moto G class phone, 4x CPU slowdown, Slow 4G, cold cache. Also test a warm repeat visit.

| Metric | Budget |
|---|---|
| Origin TTFB, cached page | under 50 ms, p95 under 120 ms |
| Origin TTFB, cache miss | under 400 ms |
| Edge TTFB from Kampala, CDN hit | under 120 ms |
| LCP, cold | under 1.5 s. Stretch 1.2 s |
| LCP, repeat visit | under 0.8 s |
| CLS | 0.00 on every template |
| INP | under 150 ms |
| HTML per page, compressed | under 35 KB list pages, under 45 KB product pages |
| JavaScript, framework floor | measure in Phase 1, write it down |
| JavaScript, app code per page, compressed | under 20 KB above the floor |
| CSS, total compressed | under 25 KB |
| Requests before first paint | HTML, CSS, and at most 1 font |
| Lighthouse mobile performance | 90 or higher. Stretch 95 |
| Lighthouse accessibility | 95 or higher |
| Lighthouse SEO and best practices | 100 |

Enforce in CI (section 17). A change that breaks a budget does not merge.

---

## 5. Stack decisions

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 line, App Router. Pin an exact patched version | Cache Components is the stable caching model. Check release notes and use the latest patch because caching fixes ship often |
| Rendering | Server Components, prerendered | Zero client code for static content |
| Caching | `cacheComponents: true`, `'use cache'`, `cacheLife`, `cacheTag` | Explicit, tag-based, fits webhook invalidation |
| Data client | `openapi-fetch` plus `openapi-typescript` | Types come from the Rust contract |
| Styling | CSS Modules plus global CSS variables | Small output, no runtime. Tailwind only if the user asks |
| Forms and mutations | Server Actions on plain `<form>` | Works before hydration |
| Images | `next/image` with `sharp`, WebP | Resizing and srcset built in |
| Fonts | System stack by default, `next/font/local` if a brand font is required | No layout shift |
| Cache sharing | `cacheHandlers` backed by Redis when running more than one instance | Default cache is per process |
| Package manager | pnpm | Fast, strict |
| Tests | Vitest, Playwright, axe, Lighthouse CI | See section 17 |
| Runtime | Node, `output: 'standalone'`, Docker | Self-hosted |
| Not used | Client-side data libraries (SWR, React Query), UI kits, CSS-in-JS runtimes, animation libraries, state managers | They cost script and the app does not need them |

The user's Rust guide and Rust API stay as they are. Do not rewrite backend logic in TypeScript. Prices shown in Next.js come from the API. The API computes order totals.

---

## 6. Next.js config baseline

Starting point. Verify each key against the docs for the pinned version.

```ts
// next.config.ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'standalone',
  cacheComponents: true,
  poweredByHeader: false,
  compress: false, // the proxy or CDN compresses with Brotli. Set true if Next.js serves directly
  reactStrictMode: true,
  generateBuildId: async () => process.env.GIT_SHA ?? 'dev',
  experimental: {
    inlineCss: true, // check the option name and behavior in the docs for your version
  },
  cacheLife: {
    catalog: { stale: 30, revalidate: 300, expire: 86400 },
    pages: { stale: 30, revalidate: 600, expire: 86400 },
    content: { stale: 300, revalidate: 3600, expire: 604800 },
  },
  images: {
    formats: ['image/webp'], // add 'image/avif' only after you measure server CPU and first-hit latency
    deviceSizes: [320, 480, 640, 960, 1280],
    imageSizes: [96, 160, 240],
    qualities: [70, 80],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: 'https', hostname: 'api.example.com', pathname: '/api/v1/images/**' },
    ],
  },
  async headers() {
    return [
      { source: '/sw.js', headers: [
        { key: 'Cache-Control', value: 'no-cache' },
        { key: 'Service-Worker-Allowed', value: '/' },
      ]},
      { source: '/:path*', headers: securityHeaders },
    ]
  },
}

export default config
```

Image fetch gotchas, check them on day one:

- Next.js 16 blocks the image optimizer from fetching private or local IP addresses by default. An internal Docker host name like `api` resolves to a private IP and gets blocked. Serve images from the public API domain through the CDN, so the optimizer fetches a public address. Use the unsafe local-IP flag only if the user accepts the risk and you lock the host in `remotePatterns`.
- The optimizer needs an allowlist of quality values and of remote patterns. A missing entry returns 400.
- Install `sharp` in the Docker image if it is not bundled for your platform.
- Images in `product.images` may be absolute URLs or `/api/v1/images/{id}` paths. Inspect real data in Phase 0 and normalize in one helper, `lib/catalog/image.ts`.

Cache profile notes: `stale` controls how long the client router may reuse a result. `revalidate` is when the server refreshes in the background. `expire` is when the entry is dropped. Tune with the user after Phase 3.

---

## 7. Routes

| Route | Purpose | Rendering |
|---|---|---|
| `/` | Home | Prerendered, tag `catalog` |
| `/c/[category]` | Category, first page | Prerendered, tag `category:{slug}` |
| `/c/[category]/[...refine]` | Pages, sort, filters as path segments | Prerendered on demand, tag `category:{slug}` |
| `/p/[slug]` | Product | Prerendered for all active slugs, tag `product:{slug}` |
| `/search?q=` | Search results | Request-time, reads the in-memory snapshot |
| `/search/suggest?q=` | Typeahead JSON | Route handler, short public cache |
| `/cart` | Cart | Request-time, private |
| `/checkout` | Checkout form | Request-time, private |
| `/order/[id]` | Order status | Request-time, private |
| `/order/[id]/status` | Status poll JSON | Route handler, no-store |
| `/account/*` | Login, register, orders, documents | Request-time, private |
| `/documents/[kind]/[id]` | PDF proxy | Route handler, private |
| `/about`, `/contact`, `/delivery`, `/warranty`, `/privacy`, `/terms` | Static pages | Prerendered, profile `content` |
| `/offline` | Offline page | Prerendered |
| `/internal/revalidate` | Rust webhook | Route handler, HMAC only |
| `/rum` | Metrics beacon | Route handler |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | SEO | Generated |

Why path segments for refinements: query strings make a page read `searchParams`, which pushes it to request-time rendering and out of the CDN cache. Path segments let each combination prerender and cache.

Refine segments, strict allowlist, canonical order:

- `p-2` page number
- `sort-newest`, `sort-price-asc`, `sort-price-desc`, `sort-featured`
- `brand-{brand_slug}`
- `stock-in`

Parse in `lib/catalog/refine.ts`. If the order is not canonical (page, sort, brand, stock), redirect with a permanent redirect to the canonical URL. Unknown segments return `notFound()`. This keeps the cache key space small and closed.

Category slugs: write `lib/catalog/category.ts` with a const table `{ label, slug }` for all nine categories, `slugToCategory()` and `categoryToSlug()`. Example slug for "Inverters, Chargers & MPPTs": `inverters-chargers-mppts`. Add a test that every API category maps both ways.

Inactive product: the API returns 404 on the public endpoint. Return `notFound()` and let the status be 404. If the user wants 410, set it through a route-level check and document it.

`generateStaticParams` for `/p/[slug]` returns every active slug, so product pages prerender at build and refresh by tag. Build-time access to the API is required. In Docker builds, run the API in the build network or set `BUILD_SKIP_STATIC=1` to return only the top 50 slugs and let the rest render on first request. Never let a failed API call at build silently produce an empty site. Fail the build.

---

## 8. Data layer and caching in code

### Cached data functions

All reads of public data go through functions in `lib/catalog/data.ts`. Each carries `'use cache'`, a life profile and tags. Pages call them. Pages never call `fetch` directly.

```ts
// lib/catalog/data.ts
import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { api } from '@/lib/api/client'
import type { Category } from './category'

export async function getProductBySlug(slug: string) {
  'use cache'
  cacheLife('pages')
  cacheTag('products', `product:${slug}`)
  const { data, response } = await api.GET('/api/v1/products/slug/{slug}', {
    params: { path: { slug } },
  })
  if (response.status === 404) return null
  if (!data) throw new Error(`product fetch failed: ${response.status}`)
  return data.data
}

export async function getCategoryProducts(category: Category) {
  'use cache'
  cacheLife('pages')
  cacheTag(`category:${category.slug}`)
  return fetchAll({ category: category.label })
}

export async function getAllProducts() {
  'use cache'
  cacheLife('catalog')
  cacheTag('catalog')
  return fetchAll({})
}

async function fetchAll(query: { category?: string }) {
  const out = []
  for (let offset = 0; ; offset += 100) {
    const { data, response } = await api.GET('/api/v1/products', {
      params: { query: { ...query, limit: 100, offset } },
    })
    if (!data) throw new Error(`product list failed: ${response.status}`)
    out.push(...data.data)
    if (!data.pagination.has_more) return out
  }
}
```

Rules for cached functions:

- Arguments must be serializable and small. Pass slugs and ids, not objects.
- Never read `cookies()`, `headers()` or `searchParams` inside a cached function. Read them in a request-time component and pass plain values in only when the result is safe to share.
- Never return per-user data from a cached function.
- Throw on API failure. A thrown error is not cached. Returning `null` or an empty list on error would cache a broken page.
- Keep tags granular. A product edit must not mark every page stale.

Tag map:

| Tag | Used by |
|---|---|
| `catalog` | Home, sitemap, search snapshot refresh |
| `products` | Any product function. Rarely revalidated alone |
| `product:{slug}` | One product page |
| `category:{slug}` | One category and its refined pages, related products |

### Webhook from Rust

Rust calls Next.js after any change to a product, its stock, its slug, its category or its active flag. Use the outbox pattern in Rust with retries so a failed call is not lost.

Payload:

```json
{ "event": "product.updated", "product": { "id": "...", "slug": "panel-450", "previousSlug": null, "category": "Solar Panels & Lighting", "previousCategory": null } }
```

Handler:

```ts
// app/internal/revalidate/route.ts
import { revalidateTag } from 'next/cache'
import { verifyHmac } from '@/lib/hmac'
import { tagsFor } from '@/lib/catalog/tags'
import { purgeCdn } from '@/lib/cdn'
import { invalidateSnapshot } from '@/lib/catalog/snapshot'

export async function POST(req: Request) {
  const raw = await req.text()
  if (!verifyHmac(req.headers, raw)) return new Response(null, { status: 401 })
  const tags = tagsFor(JSON.parse(raw))
  for (const t of tags) revalidateTag(t, { expire: 0 }) // see note below
  invalidateSnapshot()
  await purgeCdn(tags)
  return new Response(null, { status: 204 })
}
```

Notes:

- `revalidateTag` needs a second argument in Next.js 16. The value `'max'` gives stale-while-revalidate, which serves the old page once and refreshes in the background. For a stock or price change the user wants the new value fast, so the example uses an immediate-expire profile. Confirm the exact form in the docs for your version and write the choice in the decisions file.
- `updateTag` works only inside Server Actions. Use it in the cart or account actions if they change cached data. Webhooks use `revalidateTag`.
- `verifyHmac`: header `X-Signature: v1=<hex hmac-sha256 of timestamp + "." + raw body>`, header `X-Timestamp` within 5 minutes, timing-safe compare, secret from env. Reject anything else.
- Block `/internal/*` from the public internet at the proxy. Allow only the API host.
- `tagsFor` returns `catalog`, `product:{slug}`, `product:{previousSlug}`, `category:{slug}`, and the previous category tag when the category changed.
- Debounce purges by 500 ms. Bulk inventory edits arrive in bursts.

### Safety net

Run a full `revalidateTag('catalog')` and each category tag every 10 minutes from a cron on the Rust side, in case a webhook is lost.

### In-memory snapshot for request-time routes

Search and typeahead run at request time and cannot lean on prerendered HTML. Give them an in-memory index inside the Node process.

- `lib/catalog/snapshot.ts` holds a module-level object `{ at, products, indexes, search }`.
- Build it from `getAllProducts()` the first time it is needed. Serve the old snapshot while a refresh runs in the background. Refresh after 60 seconds, and immediately after the webhook calls `invalidateSnapshot()`.
- Search index: lowercase, strip accents, split on non-alphanumerics. Index `name`, `sku`, `brand`, `category`, `slug`, and key spec values. Tokenize numbers and units both together and apart, so `450w`, `450 w` and `450` all match. Rank: exact SKU, name prefix, token match, brand or category match.
- Use a small hand-written index or `minisearch`. Check its compressed size. It runs on the server only.
- Typeahead returns at most 8 hits.
- With more than one instance, each instance builds its own snapshot. That is fine. The 60 second refresh and the webhook fan-out keep them close.

This module state works on a long-lived Node process. It does not work on serverless platforms. If the user picks Vercel, replace the snapshot with a cached function that returns the search payload and keep typeahead on a short TTL.

### Sharing the cache across instances

The default cache is in process memory and disappears on restart. With two or more instances, each one caches separately and `revalidateTag` on one does not reach the others.

- Run one instance until traffic needs more. This is the simplest path.
- For more, configure `cacheHandlers` (plural, for `'use cache'`) and `cacheHandler` (singular, for ISR and route handler caching) with a Redis-backed handler. They are two settings for two systems. Start from the Next.js Redis example and read `cacheMaxMemorySize`.
- The Rust stack already runs Redis. Use a separate Redis database number and a key prefix.
- Test: revalidate a tag on instance A, request instance B, confirm fresh output.

---

## 9. HTTP caching and the CDN

### Layers

1. Browser router cache and prefetch cache
2. Service worker
3. CDN edge
4. Next.js cache (memory or Redis)
5. Rust API and database

### Target headers

| Class | Cache-Control |
|---|---|
| `/_next/static/*`, fonts | `public, max-age=31536000, immutable` (Next.js sets this) |
| `/_next/image` | long TTL from `minimumCacheTTL` |
| Home, category, product, static pages | `public, s-maxage=600, stale-while-revalidate=600` at the edge. Browser `max-age` at most 30 |
| Search, typeahead | typeahead `public, max-age=30, s-maxage=60`. Search page `private, no-store` or short |
| Cart, checkout, order, account, login | `private, no-store` |
| `/sw.js` | `no-cache` |
| `/internal/*`, `/rum` | `no-store` |

Next.js writes its own `Cache-Control` for prerendered pages and for request-time pages. Do not assume. In Phase 3, build, start, and `curl -I` every route class. Write the real headers in `docs/ssr/headers.md`. Then close the gap with `headers()` in the config where Next.js allows it, and with CDN rules where it does not.

CDN rules:

- Cache HTML by origin `Cache-Control`. Honor `stale-while-revalidate` and `stale-if-error`.
- Bypass the cache when the request has an auth cookie, for private paths only.
- Never `Vary: Cookie` on public pages.
- A public cacheable response must not carry `Set-Cookie`. Check this in tests. Next.js can add cookies if any component touches `cookies()` during render. Keep cookie reads out of public routes.
- Strip tracking query strings from the cache key.
- Purge by URL from `lib/cdn.ts` behind an interface with a no-op default. `affectedUrls(tags)` returns `/p/{slug}`, the category page and its first refined pages, `/`, `/sitemap.xml`.

Compression and protocol:

- Brotli and gzip at the proxy or CDN. HTTP/2 and HTTP/3 there too.
- Keep `compress: false` in Next.js only when a proxy compresses everything. Test with `curl -sI -H "Accept-Encoding: br"`.
- Keep-alive from the proxy to Node. Set `keepAliveTimeout` above the proxy idle timeout.

Personal content on cached pages:

- The header cart count comes from a tiny client island reading a cookie (section 15). The HTML ships with the badge hidden.
- No user name or email in cached HTML. The header link says "Account".
- Prices and stock are public and cached. Checkout recomputes from fresh data.

Partial prerendering is an option: a static shell with a request-time hole for personal parts. Use it only if the user needs server-rendered personal content on public pages. It sends every view to Node for the hole, so it gives up full CDN caching. The default plan avoids it.

---

## 10. Rendering rules

- `app/layout.tsx` is a Server Component. It holds `html`, `body`, the skip link, header, footer, the SVG sprite, and the small client islands from section 14.
- Pages orchestrate. Cached data functions fetch. Components render.
- Wrap anything that reads request data in `Suspense` with a fallback that has the same size as the final content. Cache Components reports an error at build if request-time data is read outside `Suspense`. Fix the structure, never hide the error.
- Use `loading.tsx` only where the fallback matches the layout. A mismatched skeleton causes layout shift.
- To mark a component request-time without reading cookies, use `await connection()` from `next/server`.
- Pass the smallest props to client components. Everything passed is serialized into the HTML and counts against the HTML budget.
- Format on the server: `lib/format.ts` has `ugx(550000)` returning `UGX 550,000`, `stockLabel()`, `discountPercent()`. Null `price` shows "Request a quote" with a WhatsApp link, never `UGX 0`. `oldPrice` shows strike-through and percent off only when `oldPrice > price`.
- JSON-LD uses `JSON.stringify` and then replaces every `<` with `\u003c` before it enters a `script` tag.
- Never use `dangerouslySetInnerHTML` with product text. The only allowed use is JSON-LD built from the rule above.
- Scripts: use `next/script` with `strategy="lazyOnload"` for anything third party. Prefer none.

Streaming: Next.js streams the shell first on request-time routes. Keep the shell small and put slow parts inside `Suspense`.

---

## 11. Prefetch and instant navigation

Next.js `Link` prefetches links as they enter the viewport. On a 24-card grid that fires many requests on mobile data. Use intent-based prefetch instead.

Rules:

- Cards and nav links use `<Link prefetch={false}>`.
- One client component, mounted once in the layout, listens for pointer intent and calls `router.prefetch`.
- Check in the docs how `prefetch={false}` behaves on hover for your version. If it already prefetches on hover, drop the custom listener and keep only the touch handler.

```tsx
// components/client/prefetch-on-intent.tsx
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

const PRIVATE = /^\/(cart|checkout|account|order|search|internal|api|documents)/

export function PrefetchOnIntent() {
  const router = useRouter()
  useEffect(() => {
    const c = (navigator as any).connection
    if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? '')) return
    const seen = new Set<string>()
    let timer = 0
    const pick = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.origin !== location.origin || a.target === '_blank') return null
      if (a.hasAttribute('download') || a.dataset.noPrefetch !== undefined) return null
      if (PRIVATE.test(a.pathname)) return null
      return a.pathname + a.search
    }
    const go = (href: string) => {
      if (seen.has(href)) return
      seen.add(href)
      router.prefetch(href)
    }
    const over = (e: MouseEvent) => {
      const h = pick(e)
      if (!h) return
      clearTimeout(timer)
      timer = window.setTimeout(() => go(h), 65)
    }
    const out = () => clearTimeout(timer)
    const touch = (e: TouchEvent) => {
      const h = pick(e)
      if (h) go(h)
    }
    document.addEventListener('mouseover', over, { passive: true })
    document.addEventListener('mouseout', out, { passive: true })
    document.addEventListener('touchstart', touch, { passive: true })
    return () => {
      document.removeEventListener('mouseover', over)
      document.removeEventListener('mouseout', out)
      document.removeEventListener('touchstart', touch)
    }
  }, [router])
  return null
}
```

Other rules:

- The first row of the home page and the top navigation may use default prefetch. Everything else uses intent.
- Next.js 16 added opt-in partial prefetching, which prefetches a reusable shell. Try it only after Phase 6 measurements, and keep it if it lowers navigation time without raising data use.
- Do not add Speculation Rules. Next.js navigates with its own router. Document prefetch by the browser would fetch HTML the router does not use.
- Cross-document view transitions do not apply to client navigation. React view transitions are experimental. Skip them unless the user asks.
- Verify in DevTools: hover a card, click, and the product page paints with no network wait.

Pagination: a category page prefetches its "next" link when it comes into view, using `IntersectionObserver` inside a small client component. Real anchor links stay in the HTML for crawlers and no-JS users.

---

## 12. Service worker

Goal: instant repeat visits and a usable offline page on unstable mobile data.

Next.js has no built-in worker. Write `public/sw.js` by hand. It is small. Register it from a client island after `load` as `/sw.js?v=<buildId>`. The build ID changes the worker URL, which forces an update and lets the worker version its caches.

Rules:

- Handle only `GET` requests with `request.mode === 'navigate'`, plus `/_next/static/*` and `/_next/image*`.
- Ignore every request that carries an `RSC` header or a `_rsc` query. Those are router data fetches. Caching them breaks navigation.
- Never touch `/internal`, `/rum`, `/search/suggest`, `/cart`, `/checkout`, `/account`, `/order`, `/documents`, or any request with `Authorization`.
- Static assets: cache-first. They are hashed.
- Home, category, static pages: stale-while-revalidate.
- Product pages: network-first with a 1.5 second timeout, then cache. Price and stock stay fresh.
- On activate: delete caches whose name lacks the current build ID.
- Cap the page cache at 60 entries.
- Enable navigation preload.
- Offline fallback is the prerendered `/offline` page, cached on install.

```js
// public/sw.js
const BUILD = new URL(self.location).searchParams.get('v') || 'dev'
const STATIC = 'static-' + BUILD, PAGES = 'pages-' + BUILD
const NEVER = ['/internal', '/rum', '/search/suggest', '/cart', '/checkout', '/account', '/order', '/documents', '/api']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.add('/offline')).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (!k.endsWith(BUILD)) await caches.delete(k)
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
    await self.clients.claim()
  })())
})

async function trim(cache, max) {
  const keys = await cache.keys()
  if (keys.length > max) await cache.delete(keys[0])
}

async function swr(e) {
  const cache = await caches.open(PAGES)
  const hit = await cache.match(e.request)
  const net = (async () => {
    const res = (await e.preloadResponse) || (await fetch(e.request))
    if (res && res.ok) { await cache.put(e.request, res.clone()); await trim(cache, 60) }
    return res
  })()
  if (hit) { e.waitUntil(net.catch(() => {})); return hit }
  try { return await net } catch { return caches.match('/offline') }
}

async function networkFirst(e, ms) {
  const cache = await caches.open(PAGES)
  try {
    const res = await Promise.race([
      (async () => (await e.preloadResponse) || fetch(e.request))(),
      new Promise((_, rej) => setTimeout(rej, ms)),
    ])
    if (res && res.ok) cache.put(e.request, res.clone())
    return res
  } catch {
    return (await cache.match(e.request)) || caches.match('/offline')
  }
}

self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET' || r.headers.has('RSC') || r.headers.has('Authorization')) return
  const u = new URL(r.url)
  if (u.origin !== location.origin || u.searchParams.has('_rsc')) return
  if (NEVER.some((p) => u.pathname.startsWith(p))) return
  if (u.pathname.startsWith('/_next/static/') || u.pathname.startsWith('/_next/image')) {
    e.respondWith(caches.match(r).then((h) => h || fetch(r).then((res) => {
      const copy = res.clone()
      caches.open(STATIC).then((c) => c.put(r, copy))
      return res
    })))
    return
  }
  if (r.mode === 'navigate') e.respondWith(u.pathname.startsWith('/p/') ? networkFirst(e, 1500) : swr(e))
})
```

Risks to test:

- Deployment skew: cached HTML from an old build may point at chunks the server no longer serves. Chunks the worker already stored still load. After each deploy the new worker URL drops old caches. Test an upgrade: deploy twice, reload twice, confirm no console errors.
- Offline: DevTools offline mode shows `/offline`.
- Login and checkout never hit the worker cache.

---

## 13. CSS, fonts, images, icons

### CSS

- Global tokens in `app/globals.css` as custom properties: colors, spacing scale, radius, type scale. Components use CSS Modules.
- Keep total CSS under 25 KB compressed. Check with the build output and Lighthouse.
- Inline critical CSS with the `inlineCss` option if it behaves in your version. Test it: view source on a production build and confirm style tags in `head`, no render-blocking stylesheet for the first paint, no flash.
- If inlining is not available or bloats HTML, keep one small stylesheet and make sure it is cached with an immutable header.
- No CSS-in-JS runtime. No global reset libraries. Write a 1 KB reset.

### Fonts

- Default: system stack. Zero requests, zero shift.

```css
font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

- If the brand needs a font: `next/font/local`, one family, WOFF2, Latin subset, at most two weights or one variable file. Next.js adds fallback metrics so the swap does not move text. Preload only the main weight.

### Images

- Always `next/image` with explicit `width` and `height` or `fill` inside a box with `aspect-ratio`.
- Always set `sizes`. A grid card might be `(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw`.
- The LCP image gets `priority` (or `fetchPriority="high"` per the current prop) and no lazy loading. Only one per page.
- Below-the-fold images keep default lazy loading.
- `alt` text on every image. Product name plus angle when known.
- Hero or banner images: avoid. Text-first is faster and allowed.
- The API returns raw uploads up to 5 MiB. `next/image` resizes them, but the first request per size is slow and costs CPU. Warm the cache for the top products after deploy with a small script that requests the common widths.
- Open Graph images use the largest allowed width and the product image. Do not generate dynamic OG images. They cost CPU.

### Icons

- One inline SVG sprite in the layout. Use `<svg><use href="#i-cart"/></svg>`. No icon packages.

### Design guidance

- Density and clarity over decoration. Industrial catalog feel: strong grid, clear price and stock, small clean type, strong contrast.
- One accent color. Visible focus rings.
- Avoid gradient heroes, glass blur, stock illustration and generic template layouts. The client wants a site that does not look machine made.
- If scroll animation is required, use CSS only with `animation-timeline: view()` under `@supports`. Never animate the LCP element or layout properties. Respect `prefers-reduced-motion`.
- Mobile first. Tap targets at least 44 px. On product pages the buy box sits near the top on small screens.

---

## 14. JavaScript and client components

Allowlist of `'use client'` files. Anything else needs user approval.

| Component | Job | Budget |
|---|---|---|
| `PrefetchOnIntent` | Section 11 | 0.7 KB |
| `CartBadge` | Reads the cart cookie, shows the count | 0.5 KB |
| `RegisterSw` | Registers the worker after load | 0.3 KB |
| `RumReporter` | Sends LCP, CLS, INP, TTFB with `sendBeacon` | 1 KB |
| `AddToCartForm` | Pending state and badge update after the action | 1 KB |
| `Gallery` | Thumbnail swap, zoom | 3 KB |
| `SearchBox` | Typeahead | 3 KB |
| `FilterDrawer` | Mobile filters | 2 KB |
| `CheckoutForm` | Phone format, payment method toggle, double-submit guard | 3 KB |
| `PaymentPoller` | Status polling | 1 KB |
| `MobileNav` | Menu toggle | 1 KB |

Rules:

- Do not import large libraries into client files. Banned without approval: moment, lodash (full), any UI kit, any animation library, any icon package, any state manager, any form library.
- Use dynamic imports (`next/dynamic`) for `Gallery` zoom and `FilterDrawer`, so they load on interaction.
- Everything works without JavaScript first:
  - Filters and sorts are links.
  - Add to cart is a form calling a Server Action. It works before hydration.
  - Search is a GET form to `/search`.
- Typeahead: debounce 80 ms, abort the previous request with `AbortController`, cache by prefix in a `Map`, keyboard support, ARIA combobox roles.
- Keep long tasks under 50 ms. Use `requestIdleCallback` for non-urgent work.
- Do not load analytics tags. Use the RUM beacon.
- Run `@next/bundle-analyzer` in Phase 1 and after every phase. Write the top five client chunks in the phase report.
- Consider the React Compiler only after measurement. It trims re-render cost but adds build time.

---

## 15. Page by page

### Home

- Header, search bar, category grid of nine, featured row, new arrivals, brand strip, delivery and warranty facts, contact strip.
- Data from `getAllProducts()` only. Featured and newest are filtered in code.
- Text-first hero, or one image sized and prioritized as the LCP element.

### Category

- H1, breadcrumb, count, sort links, filter links (brand, stock), grid, pagination.
- 24 products per page. Pagination links are real anchors. Add `rel="prev"` and `rel="next"` through metadata links.
- Sort and filter are done in code over `getCategoryProducts()`. Cheap for a catalog this size.
- Canonical points to the clean URL. Refined pages with more than one active refinement get `robots: noindex, follow`.
- Empty result: clear message, link to clear filters, nearest categories.

### Product

- Gallery, title, brand, SKU, price block with old price and percent off, stock badge, quantity, Add to cart, Order on WhatsApp, delivery and warranty line, payment options table when present, summary, features, specs table, installation, applications, related products from `getCategoryProducts()`.
- Sticky buy bar on small screens.
- JSON-LD `Product` with `Offer`. `priceCurrency` UGX. `availability`: `in_stock` to `https://schema.org/InStock`, `out_of_stock` to `OutOfStock`, `pre_order` to `PreOrder`. When `price` is null, omit `offers`.
- `BreadcrumbList` JSON-LD.
- `generateMetadata` calls the same cached function as the page. The cache dedupes the call.

### Search

- `searchParams` makes it request-time. That is fine. It reads the snapshot in memory.
- `noindex, follow`. Empty query redirects to `/`.
- No results: suggest categories.

### Cart

- Cookie `cart` holds `product_id:qty` pairs, URL-safe, capped at 30 lines to stay under cookie limits. Not HttpOnly, because `CartBadge` reads it.
- The cookie is untrusted input. The server reads ids and quantities only, loads names, images and prices from cached data, clamps quantity to 1 through 99, drops unknown or inactive items with a clear message.
- Server Actions `addToCart`, `updateQty`, `removeItem` set the cookie and redirect back. They work without JavaScript.
- The cart page is request-time and `private, no-store`.

### Checkout

- Fields mirror `OrderInput`.
- Phone: accept `07XXXXXXXX`, `+2567XXXXXXXX`, `2567XXXXXXXX`. Normalize on the server. Match the backend's own validation.
- The idempotency key is a UUID generated at request time on the server in a request-time component, or on the client inside the form on mount. Never inside a cached component. A cached page would hand the same key to every visitor, and the API would merge strangers' orders.
- The Server Action `placeOrder` validates, re-prices from fresh data, calls `POST /api/v1/orders` with the key, then stores the key in a signed, HttpOnly cookie scoped to `/order/{id}` and redirects with 303 to `/order/{id}`.
- Disable the submit button after the first click. The key makes retries safe.
- Server Actions check `Origin` against `Host`. If a proxy changes the host, set `serverActions.allowedOrigins`.

### Order status

- Request-time. Reads the key cookie and calls `GET /api/v1/orders/{id}` with `X-Order-Key`, or uses the customer JWT when signed in.
- Shows order number, items, total, payment status, address, links to invoice and receipt when present.
- Pending mobile money payment: `PaymentPoller` calls `/order/{id}/status` every 3 seconds with backoff up to 15 seconds, for at most 5 minutes.
- Missing key cookie: show a contact message. Never leak order data.

### Account

- Register, login, logout through Server Actions. The JWT goes into an `HttpOnly`, `Secure`, `SameSite=Lax` cookie with `maxAge` equal to `expiresIn`.
- `lib/auth/session.ts` reads the cookie in request-time code only. On a 401 from the API, clear the cookie and redirect to login.
- Orders, invoices and receipts pages are request-time. PDF links go through `/documents/[kind]/[id]`, a route handler that adds the Bearer token and streams the PDF with `Cache-Control: private, no-store`.

### Contact and WhatsApp

- Contact form posts to a Server Action. If the backend has no contact endpoint, ask the user (section 20).
- WhatsApp links use `https://wa.me/<number>?text=` with product name, SKU, quantity and page URL, URL-encoded. The number comes from env. The floating button is a plain link.

### Error pages

- `not-found.tsx`, `error.tsx`, `global-error.tsx`, `/offline`. Light, with a search box and category links.

---

## 16. SEO, accessibility, observability

### SEO

- Use the Metadata API. Unique title and description per page. Title under 60 characters, description under 160. Canonical on every page. Open Graph and Twitter tags.
- `app/sitemap.ts`: products with `lastmod` from `updatedAt`, categories, static pages. Use `generateSitemaps` to split above 40,000 URLs.
- `app/robots.ts`: disallow `/cart`, `/checkout`, `/account`, `/order`, `/search`, `/internal`, `/rum`, `/documents`. Link the sitemap.
- JSON-LD: `Organization` and `WebSite` with `SearchAction` on home, `Product`, `BreadcrumbList`.
- Semantic HTML: one H1, ordered headings, landmarks, lists, tables for specs.
- `lang="en"` on `html`. Locale `en_UG` in Open Graph.

### Accessibility

- Skip link, logical focus order, visible focus, labels on every field, `aria-live="polite"` for cart updates, `aria-current` on pagination, AA contrast, text resizes to 200 percent, nothing that works only on hover.

### Observability

- `instrumentation.ts` with OpenTelemetry. Spans for each API call with route and status.
- RUM: `RumReporter` uses `useReportWebVitals` or `PerformanceObserver` and posts LCP, CLS, INP, TTFB with `sendBeacon` to `/rum`. The handler stores aggregates by route class and connection type. No IPs, no personal data.
- Logs: structured JSON. Log slow renders over 300 ms and every API call over 500 ms.
- Metrics to expose: cache hit ratio at the CDN, revalidation count, snapshot age, API latency histogram, 4xx and 5xx counts.

---

## 17. Testing and CI

- Unit (Vitest): `ugx`, stock labels, category slug round trip, refine parser (canonical order, unknown segments), cart cookie parser (garbage, huge quantities, 1000 items), phone normalizer, HMAC verify, tag mapping, search ranking, JSON-LD output.
- Integration: run Next.js against a fixture API (a Rust container with seed data, or a mock server). Assert on HTML, status and headers.
- Route class header tests: every class from section 9 returns the headers written in `docs/ssr/headers.md`.
- Public routes carry no `Set-Cookie`.
- Private routes carry `no-store`.
- Webhook: a valid signature revalidates the page. A bad signature gets 401. A replayed old timestamp gets 401.
- Idempotency: two submits with the same key create one order.
- No-JS suite (Playwright with JavaScript disabled): home, category, product, add to cart, cart, checkout form, order page.
- Accessibility: `axe` through Playwright on every template.
- Bundle budgets: after `pnpm build`, a script reads the first-load JavaScript per route and fails above floor plus the app-code budget.
- Lighthouse CI on home, one category, one product, search, cart. Starting config, tune after the Phase 1 baseline:

```json
{
  "ci": {
    "collect": { "numberOfRuns": 3, "settings": { "preset": "desktop", "formFactor": "mobile", "throttlingMethod": "simulate" } },
    "assert": { "assertions": {
      "categories:performance": ["error", { "minScore": 0.9 }],
      "categories:accessibility": ["error", { "minScore": 0.95 }],
      "categories:seo": ["error", { "minScore": 1 }],
      "largest-contentful-paint": ["error", { "maxNumericValue": 1500 }],
      "cumulative-layout-shift": ["error", { "maxNumericValue": 0.01 }],
      "total-blocking-time": ["error", { "maxNumericValue": 200 }]
    } }
  }
}
```

- Load test with `oha` or `k6`. Targets on a small VPS: cached HTML above 1,500 requests per second per instance, request-time search above 300 requests per second, zero errors.
- Hand checks:

```
curl -s -o /dev/null -w "ttfb=%{time_starttransfer} total=%{time_total} size=%{size_download}\n" https://host/c/solar-lights
curl -sI -H "Accept-Encoding: br" https://host/p/panel-450 | grep -iE "cache-control|etag|content-encoding|vary|age|x-nextjs"
curl -sI https://host/p/panel-450 | grep -i set-cookie   # must print nothing
```

---

## 18. Security

- Headers through `headers()` in the config: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` with unused features off, `Cross-Origin-Opener-Policy: same-origin`, HSTS once HTTPS is stable.
- CSP, the Next.js tradeoff: a nonce-based CSP forces every page into request-time rendering, which disables prerendering and CDN caching of HTML, and the docs say it conflicts with partial prerendering. A cached storefront cannot use nonces. Default plan:
  - Set a fixed CSP in the config for all routes: `default-src 'self'`, `img-src 'self' data:`, `style-src 'self' 'unsafe-inline'`, `script-src 'self' 'unsafe-inline'`, `connect-src 'self'`, `font-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`.
  - Accept `'unsafe-inline'` for scripts because Next.js emits inline bootstrap data. React escapes output and the site renders no user HTML, which limits the risk.
  - Stretch goal: nonce CSP on private routes only, through `proxy.ts` with a matcher for `/checkout`, `/account`, `/order`. Ship it only if hydration works in tests and the public routes stay untouched. In Next.js 16, `proxy.ts` replaces the old `middleware.ts`.
  - Experimental hash-based CSP through subresource integrity exists but is limited to the webpack build. Do not adopt it unless the user accepts leaving Turbopack.
- Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` for auth and order keys. The `cart` cookie is the only one JavaScript reads. It holds no secret.
- CSRF: Server Actions are POST only and compare `Origin` to `Host`. Keep it on. Add `allowedOrigins` only if a proxy needs it.
- Rate limit login, register, checkout, search, typeahead and `/rum` at the proxy or CDN, and again in app code for login and checkout.
- Validate every input on the server with a schema. Cap lengths. Reject control characters.
- The webhook route: HMAC, timestamp window, secret rotation plan, IP allowlist at the proxy.
- Never log tokens, full phone numbers or addresses.
- Environment: only `NEXT_PUBLIC_` variables reach the browser. Keep the list tiny (site URL, WhatsApp number).
- Run `pnpm audit` and a dependency check in CI. Keep Next.js on the latest patched release.

---

## 19. Backend changes to propose

List these to the user. Build them in Rust only after approval.

1. Webhook emitter: after product, stock, slug, category or active changes, POST the payload from section 8 to every Next.js instance, with HMAC, retries and an outbox table.
2. Product list filters and sort: `sort`, `brand`, `min_price`, `max_price`, `in_stock`, plus `featured`. Next.js can filter in code today, so this is an improvement, not a blocker.
3. `GET /api/v1/categories` with counts and `GET /api/v1/brands`.
4. `Cache-Control` and `ETag` on public product and image responses.
5. Customer-facing mobile money payment start and status (see section 20).
6. A contact message endpoint if none exists.
7. A public, CDN-friendly image host name for the optimizer, if the API sits on a private address.

---

## 20. Open questions

Ask in one message. Do not guess.

- Payment start: only admin endpoints start MTN and Airtel payments (`/admin/orders/{id}/payment/initiate`). Next.js must not use an admin token. Does order creation already start the payment? If not, which customer-facing endpoint should Next.js call? Blocks Phase 7.
- Hosting: self-hosted Node behind a CDN, or Vercel? If Vercel, which region serves Kampala best, and where does the Rust API run?
- CDN: which provider, which edge serves Kampala, and is purge by URL available on the plan?
- Location of the Next.js app: `apps/web` in the Rust repo, or a new repo?
- Domains: shop domain, API domain, image host. Is `dcsolar.ug` the target?
- Styling: CSS Modules (default), or Tailwind?
- Brand font: system stack or a specific font file?
- WhatsApp number and message format.
- Delivery, warranty, about and contact copy, business hours.
- Low-stock threshold for "Only N left". Default 5.
- Category navigation: flat list of nine (default) or a grouped menu? Four categories overlap by theme.
- Redis: may Next.js use the existing Redis for the shared cache handler?
- Version pin: which Next.js 16 patch to use, after checking the release notes for caching fixes.

---

## 21. Phases and acceptance checks

### Phase 0: Discovery

- Read `package.json`, the existing frontend if any, the OpenAPI file, the Rust `Makefile`, Docker files, `.env.example`, CI config.
- Pull real sample data: products, `images` and `imageId` values, null prices, spec shapes.
- Check the Next.js docs for every API in this file at the pinned version.
- Write `docs/ssr/decisions.md`: hosting, topology, versions, differences from this file, open questions.
- Done when: the user has answered or accepted defaults.

### Phase 1: Skeleton and baseline

- Create the app, layout, tokens, header, footer, sprite, home with API data. Docker standalone build and a compose file with the API.
- Generate API types. Add CI.
- Record the empty-page JavaScript floor and write it in the decisions file.
- Done when: home renders on the server, works without JS, CLS 0, lint and tests pass.

### Phase 2: Catalog pages

- Category enum, refine parser, category, product and static pages, `generateStaticParams`, cached data functions with tags, 404 handling.
- Done when: pages prerender, tags appear on entries, refine redirects work, tests pass.

### Phase 3: Caching and invalidation

- `cacheLife` profiles, webhook route with HMAC, tag mapping, CDN purge interface, header audit in `docs/ssr/headers.md`, header tests. Rust webhook emitter if approved.
- Redis `cacheHandlers` and `cacheHandler` if more than one instance.
- Done when: an edit in the API shows on the page within 5 seconds, headers match section 9, no `Set-Cookie` on public pages.

### Phase 4: Images, CSS, fonts

- `next/image` config, sizes, LCP priority, sprite, critical CSS path, font choice.
- Done when: LCP image under 60 KB at mobile width, CLS 0, CSS under budget, product grid under 400 KB cold.

### Phase 5: Search

- Snapshot, index, `/search`, `/search/suggest`, `SearchBox`.
- Done when: SKU and name hits rank first, typeahead answers under 50 ms server time, snapshot refresh works.

### Phase 6: Prefetch and service worker

- `PrefetchOnIntent`, `Link` rules, worker, offline page, registration.
- Done when: hover then click shows no network wait, repeat LCP under 0.8 s, offline shows the offline page, upgrade test passes.

### Phase 7: Cart, checkout, orders, account

- Cookie cart, Server Actions, checkout with idempotency, order status polling, auth cookies, account pages, document proxy, WhatsApp links.
- Blocked until the payment question is answered.
- Done when: guest and signed-in checkout work with JS off, double submit makes one order, private pages are `no-store`.

### Phase 8: SEO and accessibility

- Metadata, JSON-LD, sitemap, robots, canonical rules, axe passes.
- Done when: Lighthouse SEO 100, accessibility 95 or higher, rich results test passes for a product.

### Phase 9: Security

- Headers, CSP, cookie flags, rate limits, schema validation, audit.
- Done when: no console CSP violations, cached pages carry no cookies, webhook tests pass.

### Phase 10: Observability and CI budgets

- OpenTelemetry, RUM, bundle budget script, Lighthouse CI, load test script.
- Done when: CI fails on a budget miss and RUM shows p75 LCP, CLS and INP by route class.

### Phase 11: Deploy

- Multi-stage Dockerfile, non-root user, health check, memory limits, `HOSTNAME=0.0.0.0`. Compose or Kubernetes with Next.js, API, Postgres, Redis, and a proxy that terminates TLS and compresses with Brotli.
- CDN rules from section 9. Webhook secret and IP allowlist. Image cache warm script.
- Done when: edge TTFB from Kampala is under 120 ms on a hit, and section 4 budgets pass on the live URL.

### Final checklist

- [ ] All public pages render complete HTML with JavaScript disabled
- [ ] Section 4 budgets pass on the throttled mobile profile
- [ ] Real headers per route class are documented and tested
- [ ] No `Set-Cookie` on any public cached response
- [ ] Every cached function throws on API failure and carries tags
- [ ] Webhook revalidation works end to end and is HMAC protected
- [ ] Idempotency keys never come from a cached component
- [ ] Every image has dimensions, `sizes` and `alt`
- [ ] Prefetch is intent-based and skips private routes
- [ ] The service worker ignores RSC, auth and private routes
- [ ] Client component list matches the allowlist and its budgets
- [ ] Sitemap, robots and JSON-LD validate
- [ ] RUM and Lighthouse CI report on every deploy
- [ ] `docs/ssr/decisions.md` and `docs/ssr/headers.md` are current

---

## 22. Common mistakes to avoid

- Reading `cookies()`, `headers()` or `searchParams` in a public page. It pulls the route out of the cache.
- Calling `fetch` in page files instead of a cached data function.
- Returning `null` or `[]` on API errors inside a cached function. The error gets cached.
- Generating idempotency keys inside cached components.
- Using query strings for pagination and sort on cached category pages.
- Using a nonce CSP on the whole site, which kills prerendering.
- Letting the service worker cache RSC fetches.
- Default viewport prefetch on a 24-card grid.
- Skipping `sizes` on `next/image`. The browser then downloads the largest candidate.
- Lazy loading the LCP image.
- Marking components `'use client'` out of habit. Push the boundary down to the smallest island.
- Passing whole product objects into client components.
- Adding a client data library to fetch what the server already has.
- Pointing the image optimizer at a private host and getting blocked requests.
- Running several instances on the default in-memory cache and wondering why edits appear on one of them.
- Trusting prices from the cart cookie.
- Ignoring the measured JavaScript floor and then blaming the page code.
- Judging speed on a laptop instead of the throttled phone profile.

---

## 23. Reference

- DEV Community, "The Surprising Tech Behind McMaster-Carr's Blazing Fast Website Speed": https://dev.to/svsharma/the-surprising-tech-behind-mcmaster-carrs-blazing-fast-website-speed-bfc
- Medium, "7 Key Learnings from McMaster-Carr's Website": https://medium.com/design-bootcamp/7-key-learnings-from-mcmaster-carrs-website-how-speed-and-stability-drive-great-ux-e290f7e59a5d
- Next.js docs to open before you code: Cache Components, `use cache`, `cacheLife`, `cacheTag`, `revalidateTag`, `updateTag`, `cacheHandlers`, `cacheHandler`, Content Security Policy, Image component, `proxy`, Link prefetching, self-hosting, `output: standalone`.
- The Reddit templating thread from the earlier Rust plan no longer applies. Next.js uses JSX, which the compiler type-checks.
