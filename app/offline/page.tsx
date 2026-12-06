import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'You’re offline',
  robots: { index: false, follow: false },
};
export default function OfflinePage() {
  return (
    <main id="main-content" className="site-width search-page">
      <p className="eyebrow">CONNECTION INTERRUPTED</p>
      <h1>You’re offline right now.</h1>
      <p>Reconnect to continue browsing the latest products and availability.</p>
      <Link href="/" className="button primary-button">
        Try the shop again <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
