# DC Power Uganda storefront

Next.js storefront for the DC Power Shop API. The API remains the source of truth for products, inventory, orders, customer accounts, documents and the gallery.

## Local development

1. Copy `.env.example` to `.env` and set `API_BASE_URL` to the Rust API URL.
2. Set random values for `ORDER_KEY_SECRET` and `REVALIDATE_HMAC_SECRET` before exercising guest checkout or the product revalidation route.
3. Start the app:

```bash
npm install
npm run dev
```

The default API URL is `http://localhost:5000`. Public catalog pages load product data from the API; a working API connection is needed to prerender the storefront during `npm run build`.

## Build and run

```bash
npm run api:types:check
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

`npm run start` runs the generated standalone Node server. Configure `NEXT_PUBLIC_SITE_URL` for canonical links and `NEXT_PUBLIC_WHATSAPP_NUMBER` to show the WhatsApp contact action. The shop/API/image domains and CDN rules should be confirmed before deployment.

## Main routes

- `/` home and featured catalog
- `/c/{category}` categories, with path-based sort and stock refinements
- `/p/{slug}` product details and add to cart
- `/search?q=...` search and `/search/suggest?q=...` suggestions
- `/cart`, `/checkout`, `/order/{id}` guest checkout using cash on delivery
- `/account/*` customer sign-in, orders, invoices and receipts
- `/admin` shop admin: sign in with an API admin account to manage products, publish or hide them, adjust stock with a reason and history, and run order actions (fulfil, cancel, record cash, payments, invoices and receipts)

Environment variable names and defaults are listed in `.env.example`. Deployment and approved business/legal copy are recorded in `docs/ssr/decisions.md`.
