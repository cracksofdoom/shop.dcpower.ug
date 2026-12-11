import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Warranty and support',
  description: 'Product warranty and support information for DC Power Uganda.',
};
export default function WarrantyPage() {
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Warranty</span>
      </nav>
      <h1>Support that starts with the product.</h1>
      <p className="info-lead">
        Warranty coverage is product-specific. Where available, the product page lists the warranty
        provided for that item.
      </p>
      <section className="detail-block">
        <h2>Before you order</h2>
        <p>
          Review the product specifications and warranty information on its page. If you need help
          understanding compatibility or warranty terms, contact our team before placing your order.
        </p>
        <Link href="/contact" className="text-link">
          Ask us a question <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
