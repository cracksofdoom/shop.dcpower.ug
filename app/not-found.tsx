import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { CATEGORIES } from '@/lib/catalog/category';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="site-width search-page">
        <p className="eyebrow">404 · NOT FOUND</p>
        <h1>We can’t find that page.</h1>
        <p>It may have moved, or the link may be out of date. Try one of our categories.</p>
        <div className="account-actions">
          <Link href="/" className="button">
            Go to the shop <span aria-hidden="true">→</span>
          </Link>
          <Link href="/search" className="text-link">
            Search products
          </Link>
        </div>
        <ul className="error-categories">
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link href={`/c/${category.slug}`} prefetch={false}>
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
