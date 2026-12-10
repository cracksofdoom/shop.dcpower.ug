import { describe, expect, it } from 'vitest';
import {
  formatUgPhone,
  networkFor,
  normalizeUgPhone,
  paymentLabel,
  paymentStage,
} from '@/lib/payments/methods';

describe('normalizeUgPhone (mirrors the API)', () => {
  it.each([
    ['0772123456', '0772123456'],
    ['+256772123456', '0772123456'],
    ['256 772 123 456', '0772123456'],
    ['00256772123456', '0772123456'],
    ['2560772123456', '0772123456'],
    ['772-123-456', '0772123456'],
    ['0312 123456', '0312123456'],
  ])('%s -> %s', (input, expected) => {
    expect(normalizeUgPhone(input)).toBe(expected);
  });
  it('rejects letters, short numbers and other countries', () => {
    expect(normalizeUgPhone('0772abc456')).toBeNull();
    expect(normalizeUgPhone('07721')).toBeNull();
    expect(normalizeUgPhone('+254712345678')).toBeNull();
  });
});

describe('networkFor (mirrors payment::normalize_phone)', () => {
  it.each([
    ['0760123456', 'mtn'],
    ['0789123456', 'mtn'],
    ['0312123456', 'mtn'],
    ['0392123456', 'mtn'],
    ['0700123456', 'airtel'],
    ['0705123456', 'airtel'],
    ['0752123456', 'airtel'],
  ])('%s is %s', (phone, network) => {
    expect(networkFor(phone)).toBe(network);
  });
  it.each(['0706123456', '0741123456', '0790123456', '0412123456'])(
    '%s cannot be charged',
    (phone) => {
      expect(networkFor(phone)).toBeNull();
    },
  );
});

describe('paymentStage (API status table)', () => {
  const order = (status: string, payment_status: string, payment_method = 'mtn') => ({
    status,
    payment_status,
    payment_method,
  });
  it.each([
    [order('pending_payment', 'pending'), 'not_started'],
    [order('pending_payment', 'initiating'), 'confirming'],
    [order('pending_payment', 'processing'), 'waiting'],
    [order('pending_payment', 'failed'), 'failed'],
    [order('confirmed', 'paid'), 'paid'],
    [order('confirmed', 'not_required', 'cash_on_delivery'), 'not_required'],
    [order('cancelled', 'failed'), 'cancelled'],
  ])('%o -> %s', (input, stage) => {
    expect(paymentStage(input)).toBe(stage);
  });
});

describe('labels', () => {
  it('names networks and formats numbers for people', () => {
    expect(paymentLabel('airtel')).toBe('Airtel Money');
    expect(formatUgPhone('+256772123456')).toBe('0772 123 456');
  });
});
