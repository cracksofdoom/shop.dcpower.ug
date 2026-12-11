import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Delivery information',
  description: 'Information about arranging delivery for DC Power Uganda orders.',
};
export default function DeliveryPage() {
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Delivery</span>
      </nav>
      <h1>Delivery for your project.</h1>
      <p className="info-lead">
        Delivery options and costs depend on the products in your order and where they need to go.
        Our team confirms the arrangements after checkout.
      </p>
      <section className="detail-block">
        <h2>What happens next?</h2>
        <ol>
          <li>Place your order with your delivery address and phone number.</li>
          <li>Our team reviews the order and contacts you to confirm delivery details.</li>
          <li>For cash on delivery orders, payment is collected when your order arrives.</li>
        </ol>
        <p>
          Need to check a delivery location before ordering?{' '}
          <Link href="/contact" className="text-link">
            Contact our team <ArrowRight aria-hidden="true" />
          </Link>
        </p>
      </section>
    </main>
  );
}
