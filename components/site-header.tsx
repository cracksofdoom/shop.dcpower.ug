import Link from 'next/link';
import { Images } from 'lucide-react';
import { CATEGORIES } from '@/lib/catalog/category';
import { galleryCounts } from '@/lib/gallery/data';
import { Logo } from '@/components/logo';
import { CartBadge } from '@/components/client/cart-badge';
import { RegisterSw } from '@/components/client/register-sw';
import { SearchBox } from '@/components/client/search-box';

/** Shown once the gallery has something in it, so no visitor lands on an empty page. */
async function GalleryAction() {
  const counts = await galleryCounts();
  if (Object.values(counts).every((count) => count === 0)) return null;
  return (
    <Link href="/gallery" className="header-action">
      <Images aria-hidden="true" />
      <span>Gallery</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <>
      <div className="utility-bar">
        <div className="site-width utility-bar__inner">
          <span>Solar power, made practical.</span>
          <span>For homes, businesses and installation projects</span>
        </div>
      </div>
      <RegisterSw />
      <header className="site-header">
        <div className="site-width site-header__main">
          <Link className="brand" href="/" aria-label="DC Power Uganda, home">
            <Logo height={44} />
          </Link>
          <SearchBox />
          <nav className="header-actions" aria-label="Your shop">
            <GalleryAction />
            <Link href="/account" prefetch={false} className="header-action">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M4.5 20c.8-4 3.3-6 7.5-6s6.7 2 7.5 6" />
              </svg>
              <span>Account</span>
            </Link>
            <Link href="/cart" prefetch={false} className="header-action header-action--cart">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M3 4h2l2.3 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L21 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              <span>Cart</span>
              <CartBadge />
            </Link>
          </nav>
        </div>
        <nav className="category-nav" aria-label="Product categories">
          <div className="site-width category-nav__inner">
            {CATEGORIES.map((category) => (
              <Link key={category.slug} href={`/c/${category.slug}`} prefetch={false}>
                {category.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
