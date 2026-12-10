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
import { NetworkHint } from '@/components/client/network-hint';
import { mobileMoneyEnabled } from '@/lib/payments/mobile-money';
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronRight,
  CircleAlert,
  KeyRound,
  Lock,
  PackageCheck,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

const ERRORS: Record<string, string> = {
  details: 'Check your name, phone number (07XX XXX XXX) and delivery address.',
  payment: 'That payment option isn’t available right now. Choose another to continue.',
  payment_phone_default:
    'Your phone number can’t receive mobile money prompts. Enter an MTN or Airtel number to pay from, or choose cash on delivery.',
  payment_phone:
    'That number can’t receive mobile money prompts. Enter an MTN or Airtel Uganda number, for example 0772 123 456.',
  momo_unavailable:
    'Mobile money isn’t available right now. Choose cash on delivery to place your order — your cart is saved.',
  unavailable: 'Our order system is busy. Your cart is saved — please try again in a moment.',
};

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
  const mobileEnabled = mobileMoneyEnabled();
  const savedKey = jar.get('checkout-key')?.value;
  const idempotencyKey = savedKey && /^[0-9a-f-]{36}$/i.test(savedKey) ? savedKey : randomUUID();
  return (
    <main id="main-content" className="site-width checkout-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <ChevronRight aria-hidden="true" />
        <Link href="/cart">Cart</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">Checkout</span>
      </nav>
      <p className="eyebrow">SECURE CHECKOUT</p>
      <h1>Delivery details</h1>
      <p>
        {mobileEnabled
          ? 'Pay now with mobile money or pay cash when your order arrives.'
          : 'Place your order with cash on delivery. We’ll confirm delivery details with you.'}
      </p>
      {error && (
        <p className="form-error" role="alert">
          <CircleAlert aria-hidden="true" />
          {ERRORS[error] ??
            'We couldn’t place that order. Check your details and try again. Your cart is still saved.'}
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
          <fieldset className="payment-fieldset">
            <legend>Payment</legend>
            <div className="payment-options" role="radiogroup" aria-label="Payment method">
              {mobileEnabled && (
                <div className="payment-group">
                  <p className="payment-group__label" id="pay-now-label">
                    Pay now with mobile money
                    {!hasQuoteItem && <span className="payment-tag">Fastest</span>}
                  </p>
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="payment_method"
                      value="mobile_money"
                      disabled={hasQuoteItem}
                      aria-describedby={hasQuoteItem ? 'momo-quote-note' : undefined}
                    />
                    <span className="network-stack" aria-hidden="true">
                      <span className="network-mark network-mark--mtn">MTN</span>
                      <span className="network-mark network-mark--airtel">airtel</span>
                    </span>
                    <span className="payment-option__text">
                      <strong>Mobile money</strong>
                      <small>MTN Mobile Money or Airtel Money · approve with your PIN</small>
                    </span>
                    <span className="payment-option__check" aria-hidden="true">
                      <Check />
                    </span>
                  </label>
                  {hasQuoteItem && (
                    <p className="payment-note" id="momo-quote-note">
                      Mobile money opens once our team confirms the quoted prices. You can choose
                      cash on delivery now.
                    </p>
                  )}
                </div>
              )}
              <div className="payment-group">
                {mobileEnabled && <p className="payment-group__label">Or pay when it arrives</p>}
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment_method"
                    value="cash_on_delivery"
                    defaultChecked
                  />
                  <span className="network-mark network-mark--cash" aria-hidden="true">
                    <Banknote />
                  </span>
                  <span className="payment-option__text">
                    <strong>Cash on delivery</strong>
                    <small>Pay the driver when your order arrives</small>
                  </span>
                  <span className="payment-option__check" aria-hidden="true">
                    <Check />
                  </span>
                </label>
              </div>
            </div>

            {mobileEnabled && !hasQuoteItem && (
              <div className="momo-details">
                <label>
                  <span className="momo-details__label">
                    Number to pay from <small>Optional</small>
                  </span>
                  <input
                    name="payment_phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="Same as your phone number"
                    aria-describedby="momo-phone-hint"
                  />
                  <small id="momo-phone-hint" className="momo-details__hint">
                    Leave blank to use your phone number above. MTN or Airtel only.
                  </small>
                </label>
                <NetworkHint />
                <ol className="momo-steps" aria-label="How mobile money works">
                  <li>
                    <Smartphone aria-hidden="true" />
                    <span>
                      <strong>Place your order</strong>
                      We send a payment request to your phone.
                    </span>
                  </li>
                  <li>
                    <KeyRound aria-hidden="true" />
                    <span>
                      <strong>Enter your PIN</strong>
                      Approve the {ugx(total)} prompt to pay.
                    </span>
                  </li>
                  <li>
                    <PackageCheck aria-hidden="true" />
                    <span>
                      <strong>We confirm instantly</strong>
                      Your order moves straight to delivery.
                    </span>
                  </li>
                </ol>
              </div>
            )}
          </fieldset>
          <button className="button button--large checkout-submit" type="submit">
            <span className="submit-label submit-label--cash">
              Place order{hasQuoteItem ? '' : ` · ${ugx(total)}`} <ArrowRight aria-hidden="true" />
            </span>
            <span className="submit-label submit-label--momo">
              <Lock aria-hidden="true" /> Pay {ugx(total)} with mobile money
            </span>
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
          {mobileEnabled && (
            <p className="checkout-summary__secure">
              <ShieldCheck aria-hidden="true" /> Mobile money payments are approved on your own
              phone. We never see your PIN.
            </p>
          )}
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
