import Link from 'next/link';
import { Ban, CircleAlert, CircleCheck, LoaderCircle, Smartphone, Wallet } from 'lucide-react';
import { PaymentWatcher } from '@/components/client/payment-watcher';
import { requestPayment } from '@/lib/orders/actions';
import { ugx } from '@/lib/format';
import type { PaymentFlash } from '@/lib/payments/flash';
import {
  PAYMENT_LABELS,
  formatUgPhone,
  networkFor,
  paymentStage,
  type PaymentStage,
} from '@/lib/payments/methods';

type Order = {
  id: string;
  status: string;
  payment_method: string;
  payment_status: string;
  payment_phone?: string | null;
  provider_transaction_id?: string | null;
  customer_phone: string;
  total_ugx: number;
};

const NOT_FOUND = 'We couldn’t find this order on this device. Use the browser you ordered with.';

function PayForm({ order, label, disabled }: { order: Order; label: string; disabled?: boolean }) {
  const suggested = order.payment_phone ?? order.customer_phone;
  const network = networkFor(suggested);
  return (
    <form action={requestPayment}>
      <input type="hidden" name="orderId" value={order.id} />
      <label>
        <span className="pay-panel__label">
          MTN or Airtel number
          {network && (
            <span className={`network-chip network-chip--${network}`}>
              {PAYMENT_LABELS[network]}
            </span>
          )}
        </span>
        <input
          type="tel"
          name="payment_phone"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={formatUgPhone(suggested)}
          placeholder="0772 123 456"
          aria-describedby={`pay-hint-${order.id}`}
          required
          disabled={disabled}
        />
        <small id={`pay-hint-${order.id}`} className="pay-panel__hint">
          We detect the network from the number. It can be different from your contact number.
        </small>
      </label>
      <button type="submit" className="button button--large" disabled={disabled}>
        <Smartphone aria-hidden="true" /> {label}
      </button>
    </form>
  );
}

function Head({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pay-panel__head">
      <span className="pay-panel__icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <h2 id="pay-title">{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}

/** Payment status for an order, shown on the order page. Re-rendered while it settles. */
export function PaymentPanel({ order, flash }: { order: Order; flash?: PaymentFlash }) {
  const stage: PaymentStage = paymentStage(order);
  if (stage === 'not_required') return null;
  const charged = order.payment_phone ?? order.customer_phone;
  const network = networkFor(charged);
  const amount = (
    <div className="pay-panel__amount">
      <span>{stage === 'paid' ? 'Amount paid' : 'Amount to pay'}</span>
      <strong>{ugx(order.total_ugx)}</strong>
    </div>
  );
  const message =
    flash?.kind === 'not_found'
      ? NOT_FOUND
      : flash?.kind === 'uncertain'
        ? 'We couldn’t confirm whether the request reached your phone. We’re checking — please don’t pay twice.'
        : flash?.message;
  const notice = message ? (
    <p className="pay-panel__notice" role="alert">
      {message}
      {flash?.kind === 'unavailable' && (
        <>
          {' '}
          <Link href="/contact">Ask our team about paying cash on delivery</Link>.
        </>
      )}
    </p>
  ) : null;
  const limited = flash?.kind === 'rate_limited';

  if (stage === 'paid')
    return (
      <section className="pay-panel pay-panel--paid" aria-labelledby="pay-title">
        <Head icon={<CircleCheck />} title="Payment received">
          Thank you. Your order is confirmed and moving to delivery.
        </Head>
        {amount}
        <p className="pay-panel__meta">
          <span>
            Paid with {network ? PAYMENT_LABELS[network] : 'mobile money'}
            {order.payment_phone && <> from {formatUgPhone(order.payment_phone)}</>}
          </span>
          {order.provider_transaction_id && (
            <span>
              Transaction <code>{order.provider_transaction_id}</code>
            </span>
          )}
        </p>
      </section>
    );

  if (stage === 'cancelled')
    return (
      <section className="pay-panel pay-panel--failed" aria-labelledby="pay-title">
        <Head icon={<Ban />} title="This order was cancelled">
          No payment is needed. Contact us if you think this is a mistake.
        </Head>
      </section>
    );

  if (stage === 'confirming')
    return (
      <section className="pay-panel pay-panel--pending" aria-labelledby="pay-title">
        <Head icon={<LoaderCircle className="pay-panel__spin" />} title="Confirming your payment…">
          We’re sending the request to {network ? PAYMENT_LABELS[network] : 'your network'}. This
          only takes a moment.
        </Head>
        {amount}
        <PaymentWatcher label="Contacting your network…" />
      </section>
    );

  if (stage === 'waiting')
    return (
      <section className="pay-panel pay-panel--pending" aria-labelledby="pay-title">
        <Head icon={<Smartphone />} title="Check your phone">
          Enter your {network ? PAYMENT_LABELS[network] : 'mobile money'} PIN on{' '}
          <strong>{formatUgPhone(charged)}</strong> to approve the payment.
        </Head>
        {notice}
        {amount}
        <PaymentWatcher />
        <details>
          <summary>Didn’t get the prompt, or it expired?</summary>
          <PayForm order={order} label="Try again" disabled={limited} />
        </details>
      </section>
    );

  const failed = stage === 'failed';
  return (
    <section
      className={`pay-panel ${failed ? 'pay-panel--failed' : ''}`}
      aria-labelledby="pay-title"
    >
      <Head
        icon={failed ? <CircleAlert /> : <Wallet />}
        title={failed ? 'Payment failed or was declined' : 'Pay with mobile money'}
      >
        {failed
          ? 'No money was taken. Check the number and try again.'
          : 'We’ll send a payment request to your phone. Approve it with your PIN.'}
      </Head>
      {notice}
      {amount}
      <PayForm order={order} label={`Pay ${ugx(order.total_ugx)}`} disabled={limited} />
    </section>
  );
}
