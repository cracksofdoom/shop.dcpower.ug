import 'server-only';
import { cookies } from 'next/headers';
import type { PayResult } from './mobile-money';

/**
 * One-shot payment message for the order page. Server messages are customer-facing, but
 * putting them in the URL would let anyone craft a link showing arbitrary text, so they travel
 * in a short-lived cookie scoped to that order's page instead.
 */
export type PaymentFlash = { kind: PayResult['kind']; message?: string };

const name = (orderId: string) => `pay-flash-${orderId}`;

export async function setPaymentFlash(orderId: string, flash: PaymentFlash) {
  (await cookies()).set(name(orderId), Buffer.from(JSON.stringify(flash)).toString('base64url'), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: `/order/${orderId}`,
    maxAge: 20,
  });
}

export async function readPaymentFlash(orderId: string): Promise<PaymentFlash | undefined> {
  const raw = (await cookies()).get(name(orderId))?.value;
  if (!raw) return undefined;
  try {
    const value = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as PaymentFlash;
    return typeof value?.kind === 'string' ? value : undefined;
  } catch {
    return undefined;
  }
}
