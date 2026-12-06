'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';

async function saveSession(formData: FormData, mode: 'login' | 'register') {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') ?? '');
  const phone = String(formData.get('phone') ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128)
    redirect(`/account/${mode}?error=details`);
  const { data } =
    mode === 'login'
      ? await api.POST('/api/v1/auth/login', { body: { email, password } })
      : await api.POST('/api/v1/auth/register', {
          body: { email, password, ...(phone ? { phone } : {}) },
        });
  if (!data) redirect(`/account/${mode}?error=credentials`);
  const session = data.data;
  const jar = await cookies();
  jar.set('customer-session', session.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: session.expiresIn,
  });
  redirect('/account/orders');
}

export async function login(formData: FormData) {
  await saveSession(formData, 'login');
}
export async function register(formData: FormData) {
  await saveSession(formData, 'register');
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get('customer-session')?.value;
  if (token)
    await api.POST('/api/v1/auth/logout', { headers: { Authorization: `Bearer ${token}` } });
  jar.delete('customer-session');
  redirect('/account');
}
