import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact DC Power',
  description: 'Contact DC Power Uganda for help choosing solar and power equipment.',
};
export default function ContactPage() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');
  return (
    <main id="main-content" className="site-width info-page">
      <nav className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Contact</span>
      </nav>
      <h1>Let’s find the right power solution.</h1>
      <p className="info-lead">
        Need help choosing equipment or checking product compatibility? Get in touch with the DC
        Power team.
      </p>
      <section className="contact-options">
        <div className="detail-block">
          <h2>Product advice</h2>
          <p>
            Share what you are powering and where you are installing it, and our team can help you
            narrow down the catalogue.
          </p>
          {number ? (
            <a
              className="button"
              href={`https://wa.me/${number}?text=${encodeURIComponent('Hello DC Power, I need help choosing a solar product.')}`}
            >
              Chat on WhatsApp <ArrowUpRight aria-hidden="true" />
            </a>
          ) : (
            <p className="contact-config-note">Contact details will appear here once configured.</p>
          )}
        </div>
        <div className="detail-block">
          <h2>Already have an order?</h2>
          <p>
            Keep your order number and delivery phone number handy when contacting us about an
            order.
          </p>
          <Link href="/account" className="text-link">
            Visit your account <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
