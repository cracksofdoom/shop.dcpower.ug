import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, slugToCategory } from '@/lib/catalog/category';
import { getCategoryProducts } from '@/lib/catalog/data';
import { brandSlug } from '@/lib/catalog/refine';
import { Suspense } from 'react';
import { ProductCard, ProductCardSkeleton } from '@/components/product-card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight } from 'lucide-react';

type Props = { params: Promise<{ category: string }> };
const PER_PAGE = 24;

export async function generateStaticParams() {
  return CATEGORIES.map(({ slug }) => ({ category: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const category = slugToCategory(slug);
  return category
    ? {
        title: category.label,
        description: category.description,
        alternates: { canonical: `/c/${slug}` },
      }
    : { title: 'Category not found' };
}

async function CategoryContent({ params }: Props) {
  const { category: slug } = await params;
  const category = slugToCategory(slug);
  if (!category) notFound();
  const products = (await getCategoryProducts(category)).filter((product) => product.active);
  const sorted = [...products].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt),
  );
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  );
  const pages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  return (
    <main id="main-content">
      <section className="page-intro">
        <div className="site-width">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>{category.label}</span>
          </nav>
          <h1>{category.label}</h1>
          <p>{category.description}</p>
        </div>
      </section>
      <div className="site-width catalog-layout">
        <aside className="catalog-sidebar">
          <h2>Categories</h2>
          {CATEGORIES.map((item) => (
            <Link
              key={item.slug}
              href={`/c/${item.slug}`}
              aria-current={item.slug === slug ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          {brands.length > 0 && (
            <>
              <h2 className="sidebar-heading">Brands</h2>
              {brands.map((brand) => (
                <Link key={brand} href={`/c/${slug}/brand-${brandSlug(brand)}`}>
                  {brand}
                </Link>
              ))}
            </>
          )}
        </aside>
        <section aria-label={`${category.label} products`}>
          <div className="catalog-toolbar">
            <span>
              <strong>{sorted.length}</strong> products
            </span>
            <div className="sort-links" aria-label="Sort and filter products">
              <span>Sort:</span>
              <Link href={`/c/${slug}/sort-newest`}>Newest</Link>
              <Link href={`/c/${slug}/sort-price-asc`}>Lowest price</Link>
              <Link href={`/c/${slug}/sort-price-desc`}>Highest price</Link>
              <Link href={`/c/${slug}/stock-in`}>In stock</Link>
            </div>
          </div>
          {sorted.length ? (
            <div className="product-grid">
              {sorted.slice(0, PER_PAGE).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No products are listed in this category yet. Browse another category to keep
              exploring.
            </div>
          )}
          {pages > 1 && (
            <nav className="pagination" aria-label="Product pages">
              <span>Page 1 of {pages}</span>
              <Link href={`/c/${slug}/p-2`} rel="next">
                Next <ArrowRight aria-hidden="true" />
              </Link>
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" aria-busy="true">
          <section className="page-intro">
            <div className="site-width">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="mt-6 h-12 w-2/3 max-w-xl" />
              <Skeleton className="mt-4 h-5 w-1/2 max-w-md" />
            </div>
          </section>
          <div className="site-width catalog-layout">
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-9 rounded-xl" />
              ))}
            </div>
            <div className="product-grid">
              {Array.from({ length: 6 }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
          <span className="sr-only">Loading products…</span>
        </main>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
