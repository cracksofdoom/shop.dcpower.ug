import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { CATEGORIES } from '@/lib/catalog/category';
import { getAllProducts } from '@/lib/catalog/data';
import { ProductCard } from '@/components/product-card';
import { CategoryIcon } from '@/components/category-icon';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Search products',
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ q?: string }> };

async function SearchResults({ searchParams }: Props) {
  const { q = '' } = await searchParams;
  const query = q.trim().toLocaleLowerCase('en-UG');
  if (!query) redirect('/');
  const products = await getAllProducts();
  const results = query
    ? products
        .filter(
          (product) =>
            product.active &&
            [
              product.name,
              product.sku,
              product.brand,
              product.category,
              product.slug,
              product.summary,
            ]
              .join(' ')
              .toLocaleLowerCase('en-UG')
              .includes(query),
        )
        .slice(0, 100)
    : [];
  return (
    <main id="main-content" className="site-width search-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Search</span>
      </nav>
      <h1>{query ? `Search results for “${q}”` : 'Find the right equipment'}</h1>
      <p>
        {query
          ? `${results.length} matching products`
          : 'Search by product name, brand or SKU, or browse a category below.'}
      </p>
      {!query ? (
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link className="category-tile" key={category.slug} href={`/c/${category.slug}`}>
              <span className="category-tile__icon" aria-hidden="true">
                <CategoryIcon category={category.label} strokeWidth={1.5} />
              </span>
              <span className="category-tile__label">{category.label}</span>
              <span className="category-tile__arrow" aria-hidden="true">
                <ArrowUpRight strokeWidth={2} />
              </span>
            </Link>
          ))}
        </div>
      ) : results.length ? (
        <div className="product-grid">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          No products matched that search. Try a brand, SKU or a different product name.
        </div>
      )}
    </main>
  );
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Searching products…</p>
        </main>
      }
    >
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
