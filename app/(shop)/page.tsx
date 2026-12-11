import { Suspense } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/catalog/category';
import { getAllProducts } from '@/lib/catalog/data';
import { getGalleryView } from '@/lib/gallery/data';
import { ProductCard, ProductCardSkeleton } from '@/components/product-card';
import { ExplodedHero } from '@/components/hero/exploded-hero';
import { CategoryIcon } from '@/components/category-icon';
import { InstallationStory } from '@/components/gallery/story';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

const organization = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'DC Power Uganda',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug',
}).replace(/</g, '\\u003c');
const website = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'DC Power Uganda',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug'}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
}).replace(/</g, '\\u003c');

async function FeaturedProducts() {
  const products = await getAllProducts();
  const featured = products.filter((product) => product.active && product.featured).slice(0, 6);

  console.log('Featured products:', featured);
  return featured.length > 0 ? (
    <section className="section section--muted">
      <div className="site-width">
        <div className="section-heading">
          <div>
            <h2>Featured products</h2>
          </div>
          <Link href="/search" className="text-link">
            View all products <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  ) : null;
}

/** Proof before persuasion: one real installation, only once there is one to show. */
async function InstallationTeaser() {
  const [first] = await getGalleryView('installations').catch(() => []);
  if (!first) return null;
  return (
    <section className="section gallery-teaser" aria-labelledby="teaser-title">
      <div className="site-width section-heading">
        <div>
          <h2 id="teaser-title">Before and after</h2>
          <p>Our own installations: the site, the finished system and the lights on after dark.</p>
        </div>
        <Link href="/gallery" className="text-link">
          See all installations <ArrowRight aria-hidden="true" />
        </Link>
      </div>
      <InstallationStory entry={first} headingLevel={3} compact />
    </section>
  );
}

async function NewestProducts() {
  const products = await getAllProducts();
  const newest = products
    .filter((product) => product.active)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);
  return newest.length > 0 ? (
    <section className="section site-width">
      <div className="section-heading">
        <div>
          <h2>Recently added</h2>
        </div>
        <Link href="/search" className="text-link">
          Explore all products <ArrowRight aria-hidden="true" />
        </Link>
      </div>
      <div className="product-grid">
        {newest.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  ) : null;
}

function HomeProductSectionsFallback() {
  return (
    <section className="section section--muted" aria-label="Loading products" aria-busy="true">
      <div className="site-width">
        <div className="section-heading">
          <div>
            <h2>Products for your project</h2>
          </div>
        </div>
        <div className="product-grid">
          {Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main id="main-content">
      <ExplodedHero />

      <section className="section site-width category-section">
        <div className="section-heading">
          <div>
            <h2>Shop by category</h2>
          </div>
          <Link href="/search" className="text-link">
            Browse the full catalogue <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link
              className="category-tile"
              key={category.slug}
              href={`/c/${category.slug}`}
              prefetch={false}
            >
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
      </section>

      <Suspense fallback={<HomeProductSectionsFallback />}>
        <FeaturedProducts />
      </Suspense>

      <InstallationTeaser />

      <Suspense fallback={<HomeProductSectionsFallback />}>
        <NewestProducts />
      </Suspense>

      <section className="help-band" aria-label="Buying from DC Power">
        <div className="site-width help-band__inner">
          <div className="help-band__item">
            <h2>Delivered across Uganda</h2>
            <p>We confirm the delivery option and cost for your district after you order.</p>
            <Link href="/delivery" className="text-link">
              Delivery information <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="help-band__item">
            <h2>Pay by mobile money</h2>
            <p>MTN Mobile Money or Airtel Money at checkout, or cash on delivery.</p>
          </div>
          <div className="help-band__item">
            <h2>Warranty and support</h2>
            <p>See what each product’s warranty covers and how to reach us if something fails.</p>
            <Link href="/warranty" className="text-link">
              Warranty information <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organization }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: website }} />
    </main>
  );
}
