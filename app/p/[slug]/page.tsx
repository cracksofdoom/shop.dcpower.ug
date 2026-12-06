import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getAllProducts, getCategoryProducts, getProductBySlug } from '@/lib/catalog/data';
import { categoryFromLabel, categoryToSlug } from '@/lib/catalog/category';
import { productImage } from '@/lib/catalog/image';
import { discountPercent, stockLabel, ugx } from '@/lib/format';
import { ProductCard } from '@/components/product-card';
import { addToCart } from '@/lib/cart/actions';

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
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: { title: product.name, description: product.summary, type: 'website' },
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
  return (
    <main id="main-content" className="site-width product-detail">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        {categorySlug ? (
          <>
            <Link href={`/c/${categorySlug}`}>{product.category}</Link>
            <span>/</span>
          </>
        ) : null}
        <span>{product.name}</span>
      </nav>
      <div className="product-detail__top">
        <div className="product-visual">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              width={900}
              height={780}
              sizes="(min-width: 900px) 52vw, 100vw"
              priority
              unoptimized
            />
          ) : (
            <span className="image-placeholder" aria-hidden="true">
              DC<span>POWER</span>
            </span>
          )}
        </div>
        <section className="product-info">
          <p className="eyebrow">
            {product.brand} <span aria-hidden="true">·</span> {product.category}
          </p>
          <h1>{product.name}</h1>
          <div className="product-info__meta">
            <span>SKU: {product.sku}</span>
            <span>{stockLabel(product.stock.status)}</span>
          </div>
          <p className="product-info__summary">{product.summary}</p>
          <div className="detail-price">
            {product.price == null ? (
              <strong>Request a quote</strong>
            ) : (
              <strong>{ugx(product.price)}</strong>
            )}
            {product.oldPrice != null &&
              product.price != null &&
              product.oldPrice > product.price && (
                <>
                  <del>{ugx(product.oldPrice)}</del>
                  <span className="detail-discount">
                    Save {discountPercent(product.price, product.oldPrice)}%
                  </span>
                </>
              )}
          </div>
          <p className="product-info__stock stock">
            <i />
            {product.stock.status === 'in_stock' &&
            product.stock.quantity != null &&
            product.stock.quantity <= 5
              ? `Only ${product.stock.quantity} left`
              : stockLabel(product.stock.status)}
          </p>
          {product.price != null ? (
            <div className="buy-panel">
              <form action={addToCart}>
                <input type="hidden" name="productId" value={product.id} />
                <label htmlFor="quantity">Quantity</label>
                <div className="buy-panel__row">
                  <input
                    id="quantity"
                    type="number"
                    name="quantity"
                    min="1"
                    max="99"
                    defaultValue="1"
                    required
                  />
                  <button
                    type="submit"
                    className={product.stock.status === 'out_of_stock' ? 'disabled' : ''}
                    disabled={product.stock.status === 'out_of_stock'}
                  >
                    Add to cart <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <Link href="/contact" className="button primary-button">
              Request product advice <span aria-hidden="true">→</span>
            </Link>
          )}
          <div className="product-info__help">
            <span>Delivery options confirmed after order</span>
            <span>Secure checkout</span>
          </div>
          {product.warranty && <p className="product-info__help">Warranty: {product.warranty}</p>}
        </section>
      </div>
      <div className="detail-columns">
        <div>
          <section className="detail-block">
            <h2>Product details</h2>
            <p>{product.description}</p>
          </section>
          {product.features.length > 0 && (
            <section className="detail-block">
              <h2>Key features</h2>
              <ul>
                {product.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          )}
          {product.specs.length > 0 && (
            <section className="detail-block">
              <h2>Specifications</h2>
              <table className="spec-table">
                <tbody>
                  {product.specs.map(([name, value], i) => (
                    <tr key={`${name}-${i}`}>
                      <th scope="row">{name}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
        <div>
          {(product.installation ?? []).length > 0 && (
            <section className="detail-block">
              <h2>Installation</h2>
              <ul>
                {(product.installation ?? []).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {(product.applications ?? []).length > 0 && (
            <section className="detail-block">
              <h2>Applications</h2>
              <ul>
                {(product.applications ?? []).map((item) => (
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
          <section className="detail-block">
            <h2>Need product advice?</h2>
            <p>
              Our team can help you check compatibility and choose equipment for your installation.
            </p>
            <Link href="/contact" className="text-link">
              Contact us <span aria-hidden="true">→</span>
            </Link>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">KEEP EXPLORING</p>
              <h2>Related products</h2>
            </div>
            <Link href={`/c/${categorySlug}`} className="text-link">
              More in {product.category} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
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
        <main id="main-content" className="site-width product-detail route-fallback">
          <p>Loading product details…</p>
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
