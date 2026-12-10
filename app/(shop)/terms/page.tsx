import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of sale',
  description: 'Terms for placing an order through the DC Power Uganda online shop.',
};
export default function TermsPage() {
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Terms</span>
      </nav>
      <p className="eyebrow">TERMS OF SALE</p>
      <h1>Ordering from DC Power.</h1>
      <p className="info-lead">
        Product availability and prices are displayed in the catalogue and may be confirmed by our
        team when reviewing an order.
      </p>
      <section className="detail-block">
        <h2>Orders and delivery</h2>
        <p>
          Submitting an order sends your selected products and delivery details to the shop for
          processing. Delivery arrangements and any applicable delivery charges are confirmed with
          you after the order is received.
        </p>
        <h2>Product information</h2>
        <p>
          Specifications, stock and warranty details are listed on each product page. Contact our
          team if you need help before placing an order.
        </p>
        <Link href="/contact" className="text-link">
          Contact us <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
