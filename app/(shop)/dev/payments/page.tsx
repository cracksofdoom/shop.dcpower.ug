import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PaymentPanel } from '@/components/payment-panel';
import type { PaymentFlash } from '@/lib/payments/flash';

export const metadata: Metadata = {
  title: 'Payment states (development)',
  robots: { index: false, follow: false },
};

/**
 * Development-only gallery of the order page's payment panel, so the mobile money UI can be
 * reviewed before the customer payment route exists. 404s in production builds.
 */
const base = {
  id: '00000000-0000-4000-8000-000000000000',
  status: 'pending_payment',
  payment_method: 'mtn',
  payment_status: 'pending',
  payment_phone: null as string | null,
  customer_phone: '0772123456',
  total_ugx: 600000,
  provider_transaction_id: null as string | null,
};

const STATES: { title: string; order: typeof base; flash?: PaymentFlash }[] = [
  { title: 'pending: enter the number', order: base },
  {
    title: 'pending + 400 from the pay route',
    order: base,
    flash: { kind: 'invalid_phone', message: 'Enter an MTN or Airtel Uganda number.' },
  },
  { title: 'initiating: confirming', order: { ...base, payment_status: 'initiating' } },
  {
    title: 'processing: check your phone',
    order: {
      ...base,
      payment_method: 'airtel',
      payment_status: 'processing',
      payment_phone: '+256752123456',
    },
  },
  {
    title: 'failed: try again',
    order: { ...base, payment_status: 'failed', payment_phone: '+256772123456' },
  },
  {
    title: '429: too many prompts',
    order: { ...base, payment_status: 'failed' },
    flash: {
      kind: 'rate_limited',
      message: 'Too many payment requests for this order. Please try again in 15 minutes.',
    },
  },
  {
    title: 'confirmed + paid',
    order: {
      ...base,
      status: 'confirmed',
      payment_status: 'paid',
      payment_phone: '+256772123456',
      provider_transaction_id: 'MP-24816-XK',
    },
  },
  { title: 'cancelled', order: { ...base, status: 'cancelled' } },
];

export default function PaymentStatesPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <main id="main-content" className="site-width page-shell">
      <header className="page-title">
        <p className="eyebrow">DEVELOPMENT PREVIEW</p>
        <h1>Mobile money payment states</h1>
        <p>
          How the order page looks at each step. Mapped from the API’s status and payment_status.
          Buttons here post to a placeholder order.
        </p>
      </header>
      <div className="grid gap-8 md:grid-cols-2">
        {STATES.map((state) => (
          <section key={state.title} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-muted-foreground">{state.title}</h2>
            <PaymentPanel order={state.order} flash={state.flash} />
          </section>
        ))}
      </div>
    </main>
  );
}
