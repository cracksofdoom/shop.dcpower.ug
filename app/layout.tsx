import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = {
  title: {
    default: 'DC Power Uganda | Solar Energy & Power Equipment',
    template: '%s | DC Power Uganda',
  },
  description:
    'Shop solar panels, batteries, inverters, solar lights and power equipment in Uganda. Practical products and support for homes and businesses.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'),
  openGraph: { type: 'website', locale: 'en_UG', siteName: 'DC Power Uganda' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
