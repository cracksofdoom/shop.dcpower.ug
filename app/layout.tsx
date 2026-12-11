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

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
