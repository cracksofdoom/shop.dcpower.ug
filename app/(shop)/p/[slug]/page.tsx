import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getAllProducts, getCategoryProducts, getProductBySlug } from '@/lib/catalog/data';
import { categoryFromLabel, categoryToSlug } from '@/lib/catalog/category';
import { productImage } from '@/lib/catalog/image';
import { ArrowRight, Check, ChevronRight, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { LOW_STOCK, discountPercent, stockLabel, ugx } from '@/lib/format';
import { ProductArt } from '@/components/product-art';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ProductCard } from '@/components/product-card';
import { addToCart } from '@/lib/cart/actions';
import { SHARE_BASE, SHARE_IMAGE } from '@/lib/share';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getAllProducts())
    .filter((product) => product.active)
    .map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };
  const image = productImage(product);
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: {
      ...SHARE_BASE,
      type: 'website',
      title: product.name,
      description: product.summary,
      images: image ? [{ url: image, alt: product.name }] : [SHARE_IMAGE],
    },
  };
}

async function ProductContent({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();
  const categorySlug = categoryToSlug(product.category);
  const category = categoryFromLabel(product.category);
  const related = category
    ? (await getCategoryProducts(category)).filter((item) => item.id !== product.id).slice(0, 4)
    : [];
  const image = productImage(product);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.summary,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand },
    image: image ? [image] : undefined,
    ...(product.price !== null
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'UGX',
            price: product.price,
            availability:
              product.stock.status === 'in_stock'
                ? 'https://schema.org/InStock'
                : product.stock.status === 'pre_order'
                  ? 'https://schema.org/PreOrder'
                  : 'https://schema.org/OutOfStock',
            url: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'}/p/${product.slug}`,
          },
        }
      : {}),
  };
  const jsonLd = JSON.stringify(schema).replace(/</g, '\\u003c');
  const breadcrumbJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug',
      },
      ...(categorySlug
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: product.category,
              item: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'}/c/${categorySlug}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: categorySlug ? 3 : 2,
        name: product.name,
        item: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'}/p/${product.slug}`,
      },
    ],
  }).replace(/</g, '\\u003c');
  const status = product.stock.status;
  const quantity = product.stock.quantity;
  const lowStock =
    status === 'in_stock' && quantity != null && quantity > 0 && quantity <= LOW_STOCK;
  const onSale =
    product.price != null && product.oldPrice != null && product.oldPrice > product.price;
  const canBuy = product.price != null && status !== 'out_of_stock';
  const stockText = lowStock ? `Only ${quantity} left` : stockLabel(status);
  const installation = product.installation ?? [];
  const applications = product.applications ?? [];
  const showSummary =
    Boolean(product.summary) &&
    product.summary.trim().toLowerCase() !== product.name.trim().toLowerCase();
  return (
    <main id="main-content" className="site-width product-detail">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <ChevronRight aria-hidden="true" />
        {categorySlug ? (
          <>
            <Link href={`/c/${categorySlug}`}>{product.category}</Link>
            <ChevronRight aria-hidden="true" />
          </>
        ) : null}
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
        <div className="relative lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-b from-muted to-secondary ring-1 ring-foreground/[0.06]">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                width={900}
                height={675}
                sizes="(min-width: 1024px) 52vw, 100vw"
                priority
                unoptimized
                className="size-full object-contain mix-blend-multiply"
              />
            ) : (
              <ProductArt category={product.category} size="lg" />
            )}
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
              {product.featured && (
                <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                  Featured
                </span>
              )}
              {onSale && (
                <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">
                  Save {discountPercent(product.price!, product.oldPrice!)}%
                </span>
              )}
            </div>
          </div>
        </div>

        <section className="flex min-w-0 flex-col gap-6" aria-labelledby="product-title">
          <div className="flex flex-col gap-3">
            <h1
              id="product-title"
              className="text-[clamp(1.75rem,3.4vw,2.6rem)] leading-[1.08] font-bold tracking-[-0.03em] text-balance"
            >
              {product.name}
            </h1>
            <p className="text-[15px] text-muted-foreground">
              {product.brand}
              {categorySlug ? (
                <>
                  {' · '}
                  <Link
                    href={`/c/${categorySlug}`}
                    className="underline decoration-foreground/25 underline-offset-[3px] hover:text-foreground hover:decoration-current"
                  >
                    {product.category}
                  </Link>
                </>
              ) : (
                ` · ${product.category}`
              )}
            </p>
            {showSummary && (
              <p className="max-w-[60ch] text-[17px] leading-relaxed text-muted-foreground">
                {product.summary}
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-card p-5 ring-1 ring-foreground/[0.07] shadow-[0_24px_48px_-32px_rgb(11_30_51/0.4)] sm:p-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <strong className="text-[clamp(1.6rem,3vw,2.1rem)] font-bold tracking-[-0.03em] tabular-nums">
                {product.price == null ? 'Request a quote' : ugx(product.price)}
              </strong>
              {onSale && (
                <del className="text-base text-muted-foreground tabular-nums">
                  {ugx(product.oldPrice!)}
                </del>
              )}
            </div>
            <p className="mt-2 flex items-center gap-2 text-sm font-medium">
              <i
                aria-hidden="true"
                className={cn(
                  'size-2 rounded-full',
                  lowStock || status === 'pre_order'
                    ? 'bg-warning'
                    : status === 'in_stock'
                      ? 'bg-success'
                      : 'bg-muted-foreground/50',
                )}
              />
              {stockText}
              <span className="text-muted-foreground">· SKU {product.sku}</span>
            </p>

            {product.price != null ? (
              <form action={addToCart} id="buy" className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input type="hidden" name="productId" value={product.id} />
                <label className="sr-only" htmlFor="quantity">
                  Quantity
                </label>
                <input
                  id="quantity"
                  type="number"
                  name="quantity"
                  min="1"
                  max="99"
                  defaultValue="1"
                  required
                  disabled={!canBuy}
                  inputMode="numeric"
                  className="quantity-input h-12 w-full rounded-full bg-muted px-5 text-center text-base font-semibold tabular-nums ring-1 ring-foreground/[0.08] outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-24"
                />
                <button type="submit" className="button button--large flex-1" disabled={!canBuy}>
                  <ShoppingBag aria-hidden="true" />
                  {canBuy ? 'Add to cart' : 'Out of stock'}
                </button>
              </form>
            ) : (
              <Link href="/contact" className="button button--large mt-5 w-full">
                Request product advice <ArrowRight aria-hidden="true" />
              </Link>
            )}

            <ul className="mt-5 grid gap-3 border-t border-border pt-5 text-sm text-muted-foreground sm:grid-cols-2">
              <li className="flex items-start gap-2.5">
                <Truck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                Delivery options confirmed after you order
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                {product.warranty ? `Warranty: ${product.warranty}` : 'Secure checkout'}
              </li>
            </ul>
          </div>

          {product.specs.length > 0 && (
            <section aria-labelledby="specs-title">
              <h2 id="specs-title" className="mb-3 text-lg font-semibold tracking-[-0.015em]">
                Specifications
              </h2>
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {product.specs.map(([name, value], i) => (
                  <div key={`${name}-${i}`} className="rounded-2xl bg-muted px-4 py-3">
                    <dt className="text-[13px] font-medium text-muted-foreground">
                      {name}
                    </dt>
                    <dd className="mt-1 text-[15px] font-semibold tracking-[-0.01em] break-words">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </section>
      </div>

      <div className="detail-columns">
        <div className="flex flex-col gap-4">
          <section className="detail-block">
            <h2>Product details</h2>
            <p className="whitespace-pre-line">{product.description}</p>
          </section>
          {product.features.length > 0 && (
            <section className="detail-block">
              <h2>Key features</h2>
              <ul className="check-list">
                {product.features.map((feature) => (
                  <li key={feature}>
                    <Check aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="flex flex-col gap-4">
          {installation.length > 0 && (
            <section className="detail-block">
              <h2>Installation</h2>
              <ol className="step-list">
                {installation.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </section>
          )}
          {applications.length > 0 && (
            <section className="detail-block">
              <h2>Applications</h2>
              <ul className="chip-list">
                {applications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {product.paymentOptions.length > 0 && (
            <section className="detail-block">
              <h2>Payment options</h2>
              <table className="spec-table">
                <tbody>
                  {product.paymentOptions.map((option) => (
                    <tr key={option.name}>
                      <th scope="row">{option.name}</th>
                      <td>{option.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          <section className="detail-block detail-block--accent">
            <h2>Need product advice?</h2>
            <p>
              Our team can help you check compatibility and choose equipment for your installation.
            </p>
            <Link href="/contact" className="text-link">
              Talk to our team <ArrowRight aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div>
              <h2>Related products</h2>
            </div>
            <Link href={`/c/${categorySlug}`} className="text-link">
              More in {product.category} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {product.price != null && (
        <div className="buy-bar" role="region" aria-label="Quick buy">
          <div className="min-w-0">
            <p className="truncate text-[13px] text-muted-foreground">{product.name}</p>
            <p className="text-base font-bold tracking-[-0.02em] tabular-nums">
              {ugx(product.price)}
            </p>
          </div>
          {canBuy ? (
            <form action={addToCart}>
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="quantity" value="1" />
              <button type="submit" className="button">
                <ShoppingBag aria-hidden="true" /> Add to cart
              </button>
            </form>
          ) : (
            <span className="button button--quiet" aria-disabled="true">
              Out of stock
            </span>
          )}
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd }} />
    </main>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width product-detail" aria-busy="true">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
            <Skeleton className="aspect-[4/3] rounded-3xl" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-56 rounded-3xl" />
            </div>
          </div>
          <span className="sr-only">Loading product details…</span>
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
