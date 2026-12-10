'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { parseCart } from '@/lib/cart/cookie';
import { networkFor, normalizeUgPhone } from '@/lib/payments/methods';
import { mobileMoneyEnabled, payOrder } from '@/lib/payments/mobile-money';
import { setPaymentFlash } from '@/lib/payments/flash';
import { openOrderKey, sealOrderKey } from './key';

export async function placeOrder(formData: FormData) {
  const jar = await cookies();
  const items = parseCart(jar.get('cart')?.value);
  if (!Object.keys(items).length) redirect('/cart');
  const idempotencyKey = String(formData.get('idempotencyKey') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey)) redirect('/checkout?error=invalid');
  const customerName = String(formData.get('customer_name') ?? '').trim();
  const customerEmail = String(formData.get('customer_email') ?? '').trim();
  const phone = String(formData.get('customer_phone') ?? '').trim();
  const address = String(formData.get('delivery_address') ?? '').trim();
  const normalizedPhone = normalizeUgPhone(phone) ?? '';
  // Checkout offers "mobile money" as one choice; the API wants the network, which it also
  // re-derives from the number actually charged. Validate that number before creating the order.
  const choice = String(formData.get('payment_method') ?? 'cash_on_delivery');
  if (choice !== 'cash_on_delivery' && choice !== 'mobile_money')
    redirect('/checkout?error=payment');
  const mobile = choice === 'mobile_money';
  if (mobile && !mobileMoneyEnabled()) redirect('/checkout?error=payment');
  if (
    customerName.length < 2 ||
    customerName.length > 120 ||
    address.length < 5 ||
    address.length > 500 ||
    /[\u0000-\u001f\u007f]/.test(customerName + address) ||
    !normalizedPhone ||
    (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))
  )
    redirect('/checkout?error=details');
  const payerInput = String(formData.get('payment_phone') ?? '').trim();
  const payerPhone = mobile ? normalizeUgPhone(payerInput || phone) : null;
  const network = payerPhone ? networkFor(payerPhone) : null;
  if (mobile && (!payerPhone || !network))
    redirect(`/checkout?error=${payerInput ? 'payment_phone' : 'payment_phone_default'}`);
  const paymentMethod = mobile && network ? network : 'cash_on_delivery';
  const token = jar.get('customer-session')?.value;
  jar.set('checkout-key', idempotencyKey, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 30,
  });
  let result;
  try {
    result = await api.POST('/api/v1/orders', {
      params: { header: { 'Idempotency-Key': idempotencyKey } },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: {
        customer_name: customerName,
        ...(customerEmail ? { customer_email: customerEmail } : {}),
        customer_phone: normalizedPhone,
        delivery_address: address,
        payment_method: paymentMethod,
        items: Object.entries(items).map(([product_id, quantity]) => ({ product_id, quantity })),
      },
    });
  } catch {
    redirect('/checkout?error=unavailable');
  }
  const { data, response, error } = result;
  if (!data) {
    // The API refuses mobile money orders (503) while the provider isn't configured. That's not
    // an outage: steer the customer to cash on delivery with a fresh key for the new attempt.
    if (mobile && response.status === 503) {
      jar.delete('checkout-key');
      const code = (error as { error?: { code?: string } } | undefined)?.error?.code;
      redirect(
        `/checkout?error=${code === 'service_unavailable' ? 'momo_unavailable' : 'unavailable'}`,
      );
    }
    if (response.status < 500) jar.delete('checkout-key');
    redirect(`/checkout?error=${response.status >= 500 ? 'unavailable' : 'order'}`);
  }
  const order = data.data;
  jar.set(`order-${order.id}`, sealOrderKey(order.id, idempotencyKey), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: `/order/${order.id}`,
    maxAge: 60 * 60 * 24 * 30,
  });
  jar.delete('checkout-key');
  jar.delete('cart');
  if (mobile && payerPhone) {
    const paid = await payOrder({ orderId: order.id, orderKey: idempotencyKey, phone: payerPhone });
    if (paid.kind !== 'sent' && paid.kind !== 'paid') await setPaymentFlash(order.id, paid);
  }
  redirect(`/order/${order.id}`);
}

/**
 * Sends (or re-sends) the mobile money prompt from the order page. The order cookie is scoped
 * to /order/{id}, and this action is posted from that page, so the browser sends it.
 */
export async function requestPayment(formData: FormData) {
  const orderId = String(formData.get('orderId') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) redirect('/');
  const back = `/order/${orderId}`;
  const jar = await cookies();
  const orderKey = openOrderKey(orderId, jar.get(`order-${orderId}`)?.value);
  if (!orderKey) redirect(back);
  const raw = String(formData.get('payment_phone') ?? '').trim();
  const phone = normalizeUgPhone(raw);
  if (!phone || !networkFor(phone)) {
    await setPaymentFlash(orderId, {
      kind: 'invalid_phone',
      message: 'Enter an MTN or Airtel Uganda number, for example 0772 123 456.',
    });
    redirect(back);
  }
  const result = await payOrder({ orderId, orderKey, phone });
  if (result.kind !== 'sent' && result.kind !== 'paid') await setPaymentFlash(orderId, result);
  redirect(back);
}
