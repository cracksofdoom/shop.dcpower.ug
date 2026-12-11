import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'Privacy information for the DC Power Uganda online shop.',
};
export default function PrivacyPage() {
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Privacy</span>
      </nav>
      <h1>Your information and your orders.</h1>
      <p className="info-lead">
        Information entered during checkout is used to process and deliver your order. Order
        information is sent to the shop API to fulfill the request.
      </p>
      <section className="detail-block">
        <h2>Cookies</h2>
        <p>
          This site stores the contents of your cart in a browser cookie so your selection remains
          available as you navigate the shop. Order access cookies are protected and scoped to the
          order page.
        </p>
        <h2>Questions</h2>
        <p>
          For privacy questions,{' '}
          <Link href="/contact" className="text-link">
            contact our team <ArrowRight aria-hidden="true" />
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
