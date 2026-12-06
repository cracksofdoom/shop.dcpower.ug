import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content" className="site-width search-page">
      <p className="eyebrow">404 · NOT FOUND</p>
      <h1>We can’t find that page.</h1>
      <p>It may have moved, or the link may be out of date.</p>
      <div className="account-actions">
        <Link href="/" className="button primary-button">
          Go to the shop <span aria-hidden="true">→</span>
        </Link>
        <Link href="/search" className="text-link">
          Search products
        </Link>
      </div>
    </main>
  );
}
