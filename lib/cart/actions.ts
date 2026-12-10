'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isProductId, parseCart, serializeCart } from './cookie';

const cookieOptions = {
  httpOnly: false,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
};

async function save(items: Record<string, number>) {
  const jar = await cookies();
  jar.delete('checkout-key');
  const value = serializeCart(items);
  if (value) jar.set('cart', value, cookieOptions);
  else jar.delete('cart');
  revalidatePath('/cart');
  revalidatePath('/');
}

export async function addToCart(formData: FormData) {
  const id = String(formData.get('productId') ?? '');
  if (!isProductId(id)) redirect('/cart');
  const quantity = Math.max(1, Math.min(99, Number(formData.get('quantity') ?? 1) || 1));
  const jar = await cookies();
  const items = parseCart(jar.get('cart')?.value);
  if (items[id] !== undefined || Object.keys(items).length < 30)
    items[id] = Math.min(99, (items[id] ?? 0) + quantity);
  await save(items);
  redirect('/cart?added=1');
}

/** "Shop this system" on the gallery: every kit row arrives as `item=productId:quantity`. */
export async function addKitToCart(formData: FormData) {
  const jar = await cookies();
  const items = parseCart(jar.get('cart')?.value);
  for (const value of formData.getAll('item').slice(0, 20)) {
    const [id = '', quantityText = ''] = String(value).split(':');
    if (!isProductId(id)) continue;
    const quantity = Math.max(1, Math.min(99, Number.parseInt(quantityText, 10) || 1));
    if (items[id] === undefined && Object.keys(items).length >= 30) continue;
    items[id] = Math.min(99, (items[id] ?? 0) + quantity);
  }
  await save(items);
  redirect('/cart?added=1');
}

export async function updateCartQuantity(formData: FormData) {
  const id = String(formData.get('productId') ?? '');
  if (!isProductId(id)) redirect('/cart');
  const quantity = Number(formData.get('quantity'));
  const jar = await cookies();
  const items = parseCart(jar.get('cart')?.value);
  if (items[id] !== undefined && Number.isFinite(quantity))
    items[id] = Math.max(1, Math.min(99, Math.trunc(quantity)));
  await save(items);
  redirect('/cart');
}

export async function removeFromCart(formData: FormData) {
  const id = String(formData.get('productId') ?? '');
  if (!isProductId(id)) redirect('/cart');
  const jar = await cookies();
  const items = parseCart(jar.get('cart')?.value);
  delete items[id];
  await save(items);
  redirect('/cart');
}
