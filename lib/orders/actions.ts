'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { parseCart } from '@/lib/cart/cookie';
import { sealOrderKey } from './key';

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
  const normalizedPhone = phone.replace(/[\s()-]/g, '').replace(/^\+?256/, '0');
  if (
    customerName.length < 2 ||
    customerName.length > 120 ||
    address.length < 5 ||
    address.length > 500 ||
    /[\u0000-\u001f\u007f]/.test(customerName + address) ||
    !/^07\d{8}$/.test(normalizedPhone) ||
    (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))
  )
    redirect('/checkout?error=details');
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
        payment_method: 'cash_on_delivery',
        items: Object.entries(items).map(([product_id, quantity]) => ({ product_id, quantity })),
      },
    });
  } catch {
    redirect('/checkout?error=unavailable');
  }
  const { data, response } = result;
  if (!data) {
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
  redirect(`/order/${order.id}`);
}
