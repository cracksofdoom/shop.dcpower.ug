import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

function signature(orderId: string, key: string): string {
  const secret = process.env.ORDER_KEY_SECRET;
  if (!secret) throw new Error('ORDER_KEY_SECRET must be configured before checkout is enabled');
  return createHmac('sha256', secret).update(`${orderId}.${key}`).digest('hex');
}

export function sealOrderKey(orderId: string, key: string): string {
  return `${key}.${signature(orderId, key)}`;
}

export function openOrderKey(orderId: string, sealed: string | undefined): string | null {
  if (!sealed) return null;
  const [key, supplied] = sealed.split('.');
  if (!key || !supplied || !/^[0-9a-f-]{36}$/i.test(key)) return null;
  const expected = signature(orderId, key);
  const left = Buffer.from(supplied, 'hex');
  const right = Buffer.from(expected, 'hex');
  return left.length === right.length && timingSafeEqual(left, right) ? key : null;
}
