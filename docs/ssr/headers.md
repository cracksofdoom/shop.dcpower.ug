# Route response headers

Headers were measured against the local production standalone server at `localhost:3101`. This is an origin check only; no CDN is configured in the workspace.

Configured in `next.config.ts`:

- All routes: security headers and a fixed policy compatible with cached pages.
- Cart, checkout, account, and order routes: `Cache-Control: private, no-store`.
- Internal routes: `Cache-Control: no-store`.
- `/sw.js`: `Cache-Control: no-cache` and `Service-Worker-Allowed: /`.
- Static assets: Next.js immutable caching defaults.

Measured route responses:

| Route class | Example | Status | Cache-Control | Set-Cookie |
|---|---|---:|---|---|
| Home | `/` | 200 | `s-maxage=300, stale-while-revalidate=86100` | no |
| Static category | `/c/solar-panels-lighting` | 200 | `public, s-maxage=600, stale-while-revalidate=600` | no |
| Refined category | `/c/solar-panels-lighting/sort-newest` | 200 | `public, s-maxage=600, stale-while-revalidate=600` | no |
| Product | `/p/panel-100` | 200 | `s-maxage=600, stale-while-revalidate=85800` | no |
| Search | `/search?q=panel` | 200 | `private, no-store` | no |
| Cart, checkout, account, order | matching route | 200 | `private, no-store` | no |

The local origin returned a 200 home response in about 90 ms on the first request and about 7.1 KB compressed HTML. These are single-request local measurements, not the Kampala CDN or throttled-phone performance budgets.

Before launch, check the actual CDN headers and test compressed output from Kampala. Public routes must not return `Set-Cookie`.
