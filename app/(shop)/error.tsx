'use client';

import Link from 'next/link';

export default function ShopError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main id="main-content" className="site-width search-page">
      <p className="eyebrow">SOMETHING WENT WRONG</p>
      <h1>This page didn’t load.</h1>
      <p>The catalogue may be briefly unavailable. Try again, or search for a product.</p>
      <div className="account-actions">
        <button type="button" className="button" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/search" className="text-link">
          Search products
        </Link>
      </div>
    </main>
  );
}
