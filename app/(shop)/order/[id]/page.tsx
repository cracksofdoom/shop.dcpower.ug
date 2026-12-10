import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api/client';
import { openOrderKey } from '@/lib/orders/key';
import { ugx } from '@/lib/format';
import { PaymentPanel } from '@/components/payment-panel';
import { paymentLabel, paymentStage } from '@/lib/payments/methods';
import { readPaymentFlash } from '@/lib/payments/flash';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Order status',
  robots: { index: false, follow: false },
};
type Props = { params: Promise<{ id: string }> };

async function OrderContent({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const jar = await cookies();
  const orderKey = openOrderKey(id, jar.get(`order-${id}`)?.value);
  if (!orderKey)
    return (
      <main id="main-content" className="site-width search-page">
        <p className="eyebrow">ORDER DETAILS</p>
        <h1>Order access unavailable</h1>
        <p>Use the same browser you placed the order with, or contact our team for help.</p>
        <Link href="/contact" className="text-link">
          Contact us <span aria-hidden="true">→</span>
        </Link>
      </main>
    );
  const { data, response } = await api.GET('/api/v1/orders/{id}', {
    params: { path: { id }, header: { 'X-Order-Key': orderKey } },
  });
  if (response.status === 404) notFound();
  if (!data) throw new Error(`Order lookup failed with status ${response.status}`);
  const order = data.data;
  const stage = paymentStage(order);
  const awaitingPayment = ['not_started', 'confirming', 'waiting', 'failed'].includes(stage);
  const flash = await readPaymentFlash(order.id);
  return (
    <main id="main-content" className="site-width search-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Order {order.order_no}</span>
      </nav>
      <p className="eyebrow">{awaitingPayment ? 'ONE LAST STEP' : 'ORDER RECEIVED'}</p>
      <h1>
        {awaitingPayment
          ? 'Complete your payment.'
          : `Thank you, ${order.customer_name.split(' ')[0]}.`}
      </h1>
      <p>
        {awaitingPayment
          ? `Order ${order.order_no} is saved. Approve the mobile money request to confirm it.`
          : `Order ${order.order_no} has been placed. We’ll confirm delivery arrangements with you.`}
      </p>
      <div className="order-layout">
        <section className="checkout-summary">
          <h2>Items ordered</h2>
          {order.items.map((item) => (
            <div className="checkout-summary__item" key={item.product_id}>
              <span>
                {item.product_name} <b>× {item.quantity}</b>
              </span>
              <strong>{ugx(item.unit_price_ugx * item.quantity)}</strong>
            </div>
          ))}
          <div className="checkout-summary__total">
            <span>Order total</span>
            <strong>{ugx(order.total_ugx)}</strong>
          </div>
        </section>
        <div className="order-side">
          <PaymentPanel order={order} flash={flash} />
          <aside className="order-details">
            <h2>Delivery details</h2>
            <p>
              {order.customer_name}
              <br />
              {order.customer_phone}
              <br />
              {order.delivery_address}
            </p>
            <h2>Payment</h2>
            <p>{paymentLabel(order.payment_method)}</p>
            <p className="order-status">
              <span className="stock">
                <i />
                {order.status.replaceAll('_', ' ')}
              </span>
            </p>
          </aside>
        </div>
      </div>
      <p>
        <Link href="/search" className="text-link">
          Continue shopping <span aria-hidden="true">→</span>
        </Link>
      </p>
    </main>
  );
}

export default function OrderPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Loading order details…</p>
        </main>
      }
    >
      <OrderContent {...props} />
    </Suspense>
  );
}
