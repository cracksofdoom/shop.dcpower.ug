import { Suspense } from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/catalog/category';
import { getAllProducts } from '@/lib/catalog/data';
import { ProductCard } from '@/components/product-card';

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
  const featured = products.filter((product) => product.active && product.featured).slice(0, 4);
  return featured.length > 0 ? (
    <section className="section section--muted">
      <div className="site-width">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CHOSEN FOR YOU</p>
            <h2>Featured products</h2>
          </div>
          <Link href="/search" className="text-link">
            View all products <span aria-hidden="true">→</span>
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
          <p className="eyebrow">FRESH FROM THE CATALOGUE</p>
          <h2>Recently added</h2>
        </div>
        <Link href="/search" className="text-link">
          Explore all products <span aria-hidden="true">→</span>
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
            <p className="eyebrow">DC POWER CATALOGUE</p>
            <h2>Products for your project</h2>
          </div>
        </div>
        <div className="product-grid product-grid--loading" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="product-card product-card--loading" key={index}>
              <div className="product-card__image" />
              <div className="product-card__details">
                <div />
                <div />
                <div />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main id="main-content">
      <section className="hero">
        <div className="site-width hero__content">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">POWER YOUR NEXT MOVE</p>
            <h1>
              Energy that works
              <br />
              <em>for your world.</em>
            </h1>
            <p>
              Explore dependable solar products for homes, businesses and the people building a
              brighter future across Uganda.
            </p>
            <div className="hero__actions">
              <Link href="/search" className="button button--light">
                Shop all products <span aria-hidden="true">→</span>
              </Link>
              <Link href="/contact" className="button button--outline-light">
                Get expert advice
              </Link>
            </div>
            <div className="hero__proof">
              <span>
                <b>01</b> Quality solar equipment
              </span>
              <span>
                <b>02</b> Practical support
              </span>
              <span>
                <b>03</b> Delivery across Uganda
              </span>
            </div>
          </div>
          <div className="hero__graphic" aria-hidden="true">
            <div className="sun" />
            <div className="orbit orbit--one" />
            <div className="orbit orbit--two" />
            <div className="solar-panel">
              <div className="panel-glow" />
              <div className="panel-grid" />
              <div className="panel-leg" />
            </div>
            <div className="hero-stamp">
              <span>DC</span>
              <small>
                POWER
                <br />
                UGANDA
              </small>
            </div>
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div className="site-width trust-strip__inner">
          <span>
            <i>✓</i> Solar and power equipment
          </span>
          <span>
            <i>✓</i> Clear product information
          </span>
          <span>
            <i>✓</i> Support for your project
          </span>
          <span>
            <i>✓</i> Delivery details confirmed after order
          </span>
        </div>
      </section>

      <section className="section site-width category-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND WHAT YOU NEED</p>
            <h2>Shop by category</h2>
          </div>
          <Link href="/search" className="text-link">
            Browse the full catalogue <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((category, index) => (
            <Link
              className="category-tile"
              key={category.slug}
              href={`/c/${category.slug}`}
              prefetch={false}
            >
              <span className="category-tile__number">0{index + 1}</span>
              <span className="category-tile__icon" aria-hidden="true">
                {['◈', '☼', '↟', '✳', '▰', '⌂', '◫', 'ϟ', '⌁'][index]}
              </span>
              <span className="category-tile__label">{category.label}</span>
              <span className="category-tile__arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Suspense fallback={<HomeProductSectionsFallback />}>
        <FeaturedProducts />
      </Suspense>

      <section className="project-band">
        <div className="site-width project-band__inner">
          <div>
            <p className="eyebrow eyebrow--light">BUILT AROUND YOUR NEEDS</p>
            <h2>
              Good power starts with
              <br />
              the right equipment.
            </h2>
            <p>
              From a single light to a complete solar setup, find the components that fit your space
              and your plans.
            </p>
          </div>
          <Link href="/contact" className="button button--light">
            Talk to our team <span aria-hidden="true">→</span>
          </Link>
          <div className="project-band__lines" aria-hidden="true" />
        </div>
      </section>

      <Suspense fallback={<HomeProductSectionsFallback />}>
        <NewestProducts />
      </Suspense>

      <section className="service-section">
        <div className="site-width service-grid">
          <div>
            <span className="service-icon">↗</span>
            <p className="eyebrow">DELIVERY</p>
            <h2>Power, delivered.</h2>
            <p>We help get your order moving, wherever your project is in Uganda.</p>
            <Link href="/delivery" className="text-link">
              Delivery information <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div>
            <span className="service-icon">◇</span>
            <p className="eyebrow">PRODUCT SUPPORT</p>
            <h2>Make a confident choice.</h2>
            <p>Get practical guidance on products, compatibility and your solar setup.</p>
            <Link href="/contact" className="text-link">
              Talk to our team <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div>
            <span className="service-icon">✓</span>
            <p className="eyebrow">AFTER SALES</p>
            <h2>Here when you need us.</h2>
            <p>Read about product warranty and how our support can help.</p>
            <Link href="/warranty" className="text-link">
              Warranty information <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organization }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: website }} />
    </main>
  );
}
