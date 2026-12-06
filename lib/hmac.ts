import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyHmac(headers: Headers, raw: string): boolean {
  const timestamp = headers.get('X-Timestamp');
  const supplied = headers.get('X-Signature');
  const secret = process.env.REVALIDATE_HMAC_SECRET;
  if (!timestamp || !supplied || !secret || !/^\d{10,13}$/.test(timestamp)) return false;
  const seconds = Number(timestamp.length === 13 ? Number(timestamp) / 1000 : timestamp);
  if (!Number.isFinite(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300) return false;
  const match = /^v1=([0-9a-f]{64})$/i.exec(supplied);
  if (!match) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest();
  const actual = Buffer.from(match[1], 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
