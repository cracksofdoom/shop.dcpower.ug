import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About DC Power',
  description: 'Learn about DC Power Uganda and our solar and power equipment catalogue.',
};
export default function AboutPage() {
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>About</span>
      </nav>
      <p className="eyebrow">ABOUT DC POWER</p>
      <h1>Power for everyday life and ambitious projects.</h1>
      <p className="info-lead">
        DC Power brings solar and power equipment together in one place, with product information to
        help you choose what fits your needs.
      </p>
      <section className="detail-block">
        <h2>Explore the catalogue</h2>
        <p>
          Browse solar panels and lighting, batteries, inverters, complete systems and accessories.
          Product availability, pricing and specifications are shown on each product page.
        </p>
        <Link href="/search" className="text-link">
          Shop products <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
