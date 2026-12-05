# Route response headers

The running API and production host have not been provided, so origin response headers have not yet been measured with `curl`.

Configured in `next.config.ts`:

- All routes: security headers and a fixed policy compatible with cached pages.
- Cart, checkout, account, and order routes: `Cache-Control: private, no-store`.
- Internal routes: `Cache-Control: no-store`.
- `/sw.js`: `Cache-Control: no-cache` and `Service-Worker-Allowed: /`.
- Static assets: Next.js immutable caching defaults.

Before launch, run the route-class header audit against a production build and record the actual origin and CDN headers here. Public routes must not return `Set-Cookie`.
