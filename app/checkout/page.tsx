import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { getAllProducts } from '@/lib/catalog/data';
import { parseCart } from '@/lib/cart/cookie';
import { ugx } from '@/lib/format';
import { placeOrder } from '@/lib/orders/actions';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ error?: string }> };

async function CheckoutContent({ searchParams }: Props) {
  await connection();
  const jar = await cookies();
  const cart = parseCart(jar.get('cart')?.value);
  if (!Object.keys(cart).length) redirect('/cart');
  const products = await getAllProducts();
  const items = Object.entries(cart)
    .map(([id, quantity]) => ({
      product: products.find((product) => product.id === id && product.active),
      quantity,
    }))
    .filter((item): item is { product: NonNullable<typeof item.product>; quantity: number } =>
      Boolean(item.product),
    );
  if (!items.length) redirect('/cart');
  const total = items.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0);
  const hasQuoteItem = items.some((item) => item.product.price == null);
  const { error } = await searchParams;
  const savedKey = jar.get('checkout-key')?.value;
  const idempotencyKey = savedKey && /^[0-9a-f-]{36}$/i.test(savedKey) ? savedKey : randomUUID();
  return (
    <main id="main-content" className="site-width checkout-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/cart">Cart</Link>
        <span>/</span>
        <span>Checkout</span>
      </nav>
      <p className="eyebrow">SECURE CHECKOUT</p>
      <h1>Delivery details</h1>
      <p>Place your order with cash on delivery. We’ll confirm delivery details with you.</p>
      {error && (
        <p className="form-error" role="alert">
          We couldn’t place that order. Check your details and try again. Your cart is still saved.
        </p>
      )}
      <div className="checkout-layout">
        <form action={placeOrder} className="checkout-form">
          <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
          <fieldset>
            <legend>Your details</legend>
            <div className="form-grid">
              <label>
                Full name
                <input
                  name="customer_name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={120}
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  name="customer_phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="07XX XXX XXX"
                  required
                />
              </label>
              <label className="form-span">
                Email address <span>(optional)</span>
                <input name="customer_email" type="email" autoComplete="email" maxLength={180} />
              </label>
              <label className="form-span">
                Delivery address
                <input
                  name="delivery_address"
                  autoComplete="street-address"
                  minLength={5}
                  maxLength={500}
                  placeholder="District, town and directions"
                  required
                />
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <label className="payment-choice">
              <input type="radio" name="payment_method_display" checked readOnly />
              <span>
                <strong>Cash on delivery</strong>
                <small>Pay when your order arrives</small>
              </span>
            </label>
          </fieldset>
          <button className="primary-button checkout-submit" type="submit">
            Place order{hasQuoteItem ? '' : ` · ${ugx(total)}`} <span aria-hidden="true">→</span>
          </button>
          <p className="checkout-note">
            {hasQuoteItem
              ? 'Our team will confirm quoted product pricing with you.'
              : 'Your final total may be confirmed by our team. Delivery cost is confirmed separately.'}
          </p>
        </form>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          {items.map(({ product, quantity }) => (
            <div className="checkout-summary__item" key={product.id}>
              <span>
                {product.name} <b>× {quantity}</b>
              </span>
              <strong>{product.price == null ? 'Quote' : ugx(product.price * quantity)}</strong>
            </div>
          ))}
          <div className="checkout-summary__total">
            <span>{hasQuoteItem ? 'Estimated subtotal + quote' : 'Estimated total'}</span>
            <strong>
              {hasQuoteItem
                ? total > 0
                  ? `${ugx(total)} + quote`
                  : 'To be confirmed'
                : ugx(total)}
            </strong>
          </div>
          <p>Delivery cost is confirmed with you after the order is received.</p>
          <Link href="/cart" className="text-link">
            Edit cart <span aria-hidden="true">→</span>
          </Link>
        </aside>
      </div>
    </main>
  );
}

export default function CheckoutPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width checkout-page">
          <p>Loading checkout…</p>
        </main>
      }
    >
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}
