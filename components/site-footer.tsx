import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { CATEGORIES } from '@/lib/catalog/category';
import { galleryCounts } from '@/lib/gallery/data';
import { Logo } from '@/components/logo';

export async function SiteFooter() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');
  const counts = await galleryCounts();
  const hasGallery = Object.values(counts).some((count) => count > 0);
  return (
    <footer className="site-footer">
      <div className="site-width">
        <section className="footer-cta" aria-labelledby="footer-cta-title">
          <div>
            <h2 id="footer-cta-title">Not sure what your setup needs?</h2>
            <p>
              Tell us what you want to power and where. Our solar team will help you choose
              equipment that fits.
            </p>
          </div>
          <div className="footer-cta__actions">
            {whatsapp && (
              <a
                className="button button--ink"
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello DC Power, I need help choosing solar equipment.')}`}
              >
                <MessageCircle aria-hidden="true" className="size-4" /> Chat on WhatsApp
              </a>
            )}
            <Link
              href="/contact"
              className={whatsapp ? 'button button--outline-ink' : 'button button--ink'}
            >
              Talk to our team <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand brand--footer" href="/" aria-label="DC Power Uganda, home">
              <Logo height={52} lazy />
            </Link>
            <p>Practical solar products for reliable power at home, at work and on the move.</p>
          </div>
          <nav aria-labelledby="footer-shop">
            <h2 id="footer-shop">Shop</h2>
            <ul>
              {CATEGORIES.slice(0, 5).map((category) => (
                <li key={category.slug}>
                  <Link href={`/c/${category.slug}`} prefetch={false}>
                    {category.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/search" prefetch={false}>
                  Search all products
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-help">
            <h2 id="footer-help">Help</h2>
            <ul>
              {hasGallery && (
                <li>
                  <Link href="/gallery">Our installations</Link>
                </li>
              )}
              <li>
                <Link href="/delivery">Delivery</Link>
              </li>
              <li>
                <Link href="/warranty">Warranty and support</Link>
              </li>
              <li>
                <Link href="/contact">Contact us</Link>
              </li>
              <li>
                <Link href="/about">About DC Power</Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-account">
            <h2 id="footer-account">Your account</h2>
            <ul>
              <li>
                <Link href="/account/login" prefetch={false}>
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/account/orders" prefetch={false}>
                  Your orders
                </Link>
              </li>
              <li>
                <Link href="/cart" prefetch={false}>
                  Your cart
                </Link>
              </li>
              <li>
                <Link href="/admin" prefetch={false} rel="nofollow">
                  Staff sign in
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>DC Power Uganda · Powering better days.</span>
          <span className="footer-bottom__links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms of sale</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
