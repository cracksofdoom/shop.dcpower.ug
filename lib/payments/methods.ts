/**
 * Payment methods, phone rules and the customer-facing payment states.
 * Pure: shared by checkout, the order page, the admin and tests.
 * Phone rules mirror the API's `payment::normalize_phone`; the server still decides.
 */
export type PaymentMethod = 'mtn' | 'airtel' | 'cash_on_delivery';
export type MobileNetwork = Exclude<PaymentMethod, 'cash_on_delivery'>;

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  mtn: 'MTN Mobile Money',
  airtel: 'Airtel Money',
  cash_on_delivery: 'Cash on delivery',
};

export function paymentLabel(method: string): string {
  return PAYMENT_LABELS[method as PaymentMethod] ?? method.replaceAll('_', ' ');
}

export function isMobileMoney(method: string): method is MobileNetwork {
  return method === 'mtn' || method === 'airtel';
}

/**
 * Accepts 0772123456, +256772123456, 256 772 123 456, 00256…, 772-123-456.
 * Returns the local form 0XXXXXXXXX, or null.
 */
export function normalizeUgPhone(value: string): string | null {
  if (value.length > 24 || /[^\d+\s()-]/.test(value)) return null;
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('2560')) digits = '256' + digits.slice(4);
  else if (digits.startsWith('0')) digits = '256' + digits.slice(1);
  else if (/^(7|31|39)/.test(digits)) digits = '256' + digits;
  return /^256\d{9}$/.test(digits) ? '0' + digits.slice(3) : null;
}

/** Network for an MTN or Airtel Uganda number; null for anything mobile money can't charge. */
export function networkFor(phone: string): MobileNetwork | null {
  const local = normalizeUgPhone(phone);
  if (!local) return null;
  const prefix = Number(local.slice(1, 4));
  if (
    (prefix >= 760 && prefix <= 789) ||
    (prefix >= 310 && prefix <= 319) ||
    (prefix >= 390 && prefix <= 399)
  )
    return 'mtn';
  if ((prefix >= 700 && prefix <= 705) || (prefix >= 750 && prefix <= 759)) return 'airtel';
  return null;
}

/** 0772123456 -> 0772 123 456, for display. */
export function formatUgPhone(phone: string): string {
  const local = normalizeUgPhone(phone);
  return local ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}` : phone;
}

export type PaymentStage =
  | 'not_required' // cash on delivery
  | 'not_started' // pending: show the number form
  | 'confirming' // initiating: handing the request to MarzPay
  | 'waiting' // processing: prompt on the customer's phone
  | 'failed'
  | 'paid'
  | 'cancelled';

/** The API's order/payment status pair, mapped to what the customer sees. */
export function paymentStage(order: {
  status: string;
  payment_method: string;
  payment_status: string;
}): PaymentStage {
  if (order.payment_status === 'paid') return 'paid';
  if (order.status === 'cancelled') return 'cancelled';
  if (order.payment_status === 'not_required' || !isMobileMoney(order.payment_method))
    return 'not_required';
  if (order.payment_status === 'initiating') return 'confirming';
  if (order.payment_status === 'processing') return 'waiting';
  if (order.payment_status === 'failed') return 'failed';
  return 'not_started';
}

/** Stages where the page should keep re-reading the order. */
export const SETTLING: readonly PaymentStage[] = ['confirming', 'waiting'];
