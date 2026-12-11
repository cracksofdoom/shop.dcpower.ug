import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'DC Power Uganda | Solar Energy & Power Equipment',
    template: '%s | DC Power Uganda',
  },
  description:
    'Shop solar panels, batteries, inverters, solar lights and power equipment in Uganda. Practical products and support for homes and businesses.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'),
  // The share image is app/opengraph-image.png (from og.png): square, so cards use the summary size.
  openGraph: { type: 'website', locale: 'en_UG', siteName: 'DC Power Uganda' },
  twitter: { card: 'summary' },
};

export const viewport: Viewport = { themeColor: '#0b1e33' };

/**
 * Development only. The service worker (public/sw.js) serves /_next/static/ cache-first, which is safe
 * for production's content-hashed chunks. Development chunks keep their names while their code
 * changes, so a worker left from an earlier visit keeps serving old client code and pages fail to
 * hydrate. This removes such a worker and its caches, then reloads once. It is a plain inline script,
 * not next/script, so it runs straight from the HTML even while the worker serves stale chunks.
 */
const RESET_SERVICE_WORKER = `(async () => {
  if (!('serviceWorker' in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  if (registrations.length === 0) return;
  await Promise.all(registrations.map((registration) => registration.unregister()));
  const names = await caches.keys();
  await Promise.all(names.filter((name) => /^(static|pages)-/.test(name)).map((name) => caches.delete(name)));
  location.reload();
})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {process.env.NODE_ENV === 'development' ? (
          <script dangerouslySetInnerHTML={{ __html: RESET_SERVICE_WORKER }} />
        ) : null}
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
