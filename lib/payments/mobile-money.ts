import 'server-only';
import { api } from '@/lib/api/client';

/**
 * Customer-initiated mobile money: POST /api/v1/orders/{id}/payment with the number to charge.
 * The API detects the network from the number, sends the MarzPay prompt and reports the result
 * through the order's payment_status (updated by the MarzPay callback).
 */
export type PayResult =
  | { kind: 'sent' }
  | { kind: 'paid' }
  /** 400 invalid number, 409 conflict, 429 rate limited, 503 unavailable: message is customer-safe. */
  | { kind: 'invalid_phone' | 'conflict' | 'rate_limited' | 'unavailable'; message: string }
  | { kind: 'not_found' }
  /** 5xx or network: the prompt may have gone out. Never resend; re-read the order instead. */
  | { kind: 'uncertain' };

/** Off unless MOBILE_MONEY_CHECKOUT=on; defaults to on in development. */
export function mobileMoneyEnabled(): boolean {
  const flag = process.env.MOBILE_MONEY_CHECKOUT;
  if (flag) return flag === 'on';
  return process.env.NODE_ENV !== 'production';
}

const FALLBACK: Record<'invalid_phone' | 'conflict' | 'rate_limited' | 'unavailable', string> = {
  invalid_phone: 'Enter an MTN or Airtel Uganda number, for example 0772 123 456.',
  conflict: 'A payment for this order is already in progress. Check your phone.',
  rate_limited: 'Too many payment requests for this order. Please try again in 15 minutes.',
  unavailable: 'Mobile money isn’t available right now. Please try again shortly.',
};

export async function payOrder(input: {
  orderId: string;
  orderKey: string;
  phone: string;
}): Promise<PayResult> {
  let result;
  try {
    result = await api.POST('/api/v1/orders/{id}/payment', {
      params: { path: { id: input.orderId }, header: { 'X-Order-Key': input.orderKey } },
      body: { phone_number: input.phone },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return { kind: 'uncertain' };
  }
  const { response, error } = result;
  if (response.status === 202) return { kind: 'sent' };
  if (response.ok) return { kind: 'paid' };
  const kind =
    response.status === 400 || response.status === 422
      ? 'invalid_phone'
      : response.status === 409
        ? 'conflict'
        : response.status === 429
          ? 'rate_limited'
          : response.status === 503
            ? 'unavailable'
            : response.status === 404
              ? 'not_found'
              : 'uncertain';
  if (kind === 'not_found' || kind === 'uncertain') return { kind };
  const message = (error as { error?: { message?: unknown } } | undefined)?.error?.message;
  return {
    kind,
    message: typeof message === 'string' && message.length <= 240 ? message : FALLBACK[kind],
  };
}
