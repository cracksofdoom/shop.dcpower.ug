# Storefront decisions

## Current implementation

- The existing root Next.js app is the storefront; it is not being moved to `apps/web`.
- Next.js is pinned at the repository's existing `16.5.0`. Cache Components and Partial Prefetching were already enabled and the installed 16.5 docs confirm both are top-level configuration options.
- Hosting details are undecided. The app is configured for standalone Node output, with `API_BASE_URL` and the image proxy configurable. The self-hosted Node topology is the skill default until deployment is chosen.
- The shop URL defaults to `https://shop.dcpower.ug`; set `NEXT_PUBLIC_SITE_URL` if that changes.
- Checkout currently offers cash on delivery only. The user confirmed this while customer mobile-money payment initiation is not exposed by the public API.
- Styling uses the installed CSS pipeline with system fonts and one global stylesheet; no new styling runtime was added. Next 16.5 documents `experimental.inlineCss`, but notes it duplicates styles in initial HTML and RSC payloads and favors atomic CSS. This app uses a shared catalog stylesheet, so inlining is disabled to preserve independent browser caching and keep HTML lean.
- The OpenAPI contract is generated into `lib/api/schema.d.ts`. The API client uses `openapi-fetch`, imported only from server code. Its browser bundle size is zero by design; the package's unminified CJS runtime gzips to 4.5 KB and is only used for server-side API calls.
- Next 16.5 documentation says `prefetch={false}` disables viewport prefetch but still prefetches on hover. Catalog and navigation links use that setting, so the skill's additional hover prefetch listener is unnecessary; touch navigations remain regular anchors that the browser handles.
- Product image UUIDs are proxied through `/shop-image/{id}`. External image URLs from product data are rendered unoptimized because the live image host is not yet known.
- Cache profiles follow the skill defaults. Public catalog reads are tagged. Customer data and order reads are request-time and private.

## Open items

- Confirm the production API and image hostnames and the CDN/edge configuration before deployment. `API_BASE_URL` defaults to `http://localhost:5000` for local development.
- Provide the WhatsApp number and approved delivery, warranty, contact, and business-hours copy. The current pages use generic explanations and the contact page hides the WhatsApp action until configured.
- The OpenAPI contract has no public contact-message endpoint. The contact page therefore links to configuration-based WhatsApp only and does not claim to submit a message.
- With `output: 'standalone'`, `next start` starts with an unsupported-mode warning. The `start` script uses `.next/standalone/server.js`, as required by the standalone deployment output.
- Set a unique `ORDER_KEY_SECRET` in production before guest checkout is enabled.
- Product updates cannot invalidate the cache immediately until the Rust API sends a signed revalidation webhook. The endpoint and CDN purge provider still need production configuration.
- Live API sample data was not available in the repository, and no API URL was supplied. Image URL normalization is based only on the contract's `images` and `imageId` fields.
