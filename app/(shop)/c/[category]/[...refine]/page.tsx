import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { CATEGORIES, slugToCategory } from '@/lib/catalog/category';
import { getCategoryProducts } from '@/lib/catalog/data';
import { parseRefinements } from '@/lib/catalog/refine';
import { brandSlug } from '@/lib/catalog/refine';
import { ProductCard } from '@/components/product-card';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

type Props = { params: Promise<{ category: string; refine: string[] }> };
const PER_PAGE = 24;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug, refine } = await params;
  const category = slugToCategory(slug);
  if (!category) return { title: 'Category not found' };
  return {
    title: category.label,
    description: category.description,
    alternates: { canonical: `/c/${slug}` },
    ...(refine.length > 1 ? { robots: { index: false, follow: true } } : {}),
  };
}

async function CategoryContent({ params }: Props) {
  const { category: slug, refine: refineSegments } = await params;
  const category = slugToCategory(slug);
  if (!category) notFound();
  const filters = parseRefinements(refineSegments);
  if (!filters) notFound();
  const canonical = [...refineSegments].sort(
    (a, b) =>
      (a.startsWith('p-') ? 0 : a.startsWith('sort-') ? 1 : a.startsWith('brand-') ? 2 : 3) -
      (b.startsWith('p-') ? 0 : b.startsWith('sort-') ? 1 : b.startsWith('brand-') ? 2 : 3),
  );
  if (canonical.join('/') !== refineSegments.join('/'))
    permanentRedirect(`/c/${slug}/${canonical.join('/')}`);
  const products = await getCategoryProducts(category);
  const available = products.filter((product) => product.active);
  const sorted = [...available]
    .filter((product) => !filters.brand || brandSlug(product.brand) === filters.brand)
    .sort((a, b) => {
      if (filters.sort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (filters.sort === 'price-asc')
        return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
      if (filters.sort === 'price-desc') return (b.price ?? -1) - (a.price ?? -1);
      return Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt);
    })
    .filter((product) => !filters.stock || product.stock?.status === 'in_stock');
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const page = Math.min(filters.page, totalPages);
  const pageProducts = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const refine = (
    pageNumber: number,
    sort = filters.sort,
    stock = filters.stock,
    brand = filters.brand,
  ) => {
    const segments = [
      ...(pageNumber > 1 ? [`p-${pageNumber}`] : []),
      ...(sort !== 'featured' ? [`sort-${sort}`] : []),
      ...(brand ? [`brand-${brand}`] : []),
      ...(stock ? ['stock-in'] : []),
    ];
    return `/c/${slug}${segments.length ? `/${segments.join('/')}` : ''}`;
  };
  const brands = [...new Set(available.map((product) => product.brand).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b),
  );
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
                <Link
                  key={brand}
                  href={refine(1, filters.sort, filters.stock, brandSlug(brand))}
                  aria-current={filters.brand === brandSlug(brand) ? 'page' : undefined}
                >
                  {brand}
                </Link>
              ))}
              {filters.brand && (
                <Link href={refine(1, filters.sort, filters.stock, '')}>Clear brand filter</Link>
              )}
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
              <Link
                href={refine(1, 'featured')}
                aria-current={filters.sort === 'featured' ? 'page' : undefined}
              >
                Featured
              </Link>
              <Link
                href={refine(1, 'newest')}
                aria-current={filters.sort === 'newest' ? 'page' : undefined}
              >
                Newest
              </Link>
              <Link
                href={refine(1, 'price-asc')}
                aria-current={filters.sort === 'price-asc' ? 'page' : undefined}
              >
                Lowest price
              </Link>
              <Link
                href={refine(1, 'price-desc')}
                aria-current={filters.sort === 'price-desc' ? 'page' : undefined}
              >
                Highest price
              </Link>
              <Link
                href={refine(1, filters.sort, !filters.stock)}
                aria-current={filters.stock ? 'page' : undefined}
              >
                {filters.stock && <Check aria-hidden="true" />}
                In stock
              </Link>
            </div>
          </div>
          {pageProducts.length ? (
            <div className="product-grid">
              {pageProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No products are listed in this category yet. Browse another category to keep
              exploring.
            </div>
          )}
          {totalPages > 1 && (
            <nav className="pagination" aria-label="Product pages">
              {page > 1 && (
                <Link href={refine(page - 1)} rel="prev">
                  <ArrowLeft aria-hidden="true" /> Previous
                </Link>
              )}
              <span>
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link href={refine(page + 1)} rel="next">
                  Next <ArrowRight aria-hidden="true" />
                </Link>
              )}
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
        <main id="main-content">
          <section className="page-intro">
            <div className="site-width">
              <h1>Loading category…</h1>
            </div>
          </section>
        </main>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
