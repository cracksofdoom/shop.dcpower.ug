import type { Metadata } from 'next';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { getCustomerToken } from '@/lib/auth/session';
import { logout } from '@/lib/auth/actions';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Your account',
  robots: { index: false, follow: false },
};
async function AccountContent() {
  const token = await getCustomerToken();
  if (!token)
    return (
      <main id="main-content" className="site-width search-page">
        <p className="eyebrow">CUSTOMER ACCOUNT</p>
        <h1>Your orders, in one place.</h1>
        <p>Sign in to view orders linked to your account, or continue shopping as a guest.</p>
        <div className="account-actions">
          <Link href="/account/login" className="button primary-button">
            Sign in <span aria-hidden="true">→</span>
          </Link>
          <Link href="/account/register" className="button button--outline">
            Create an account
          </Link>
        </div>
      </main>
    );
  const { data, response } = await api.GET('/api/v1/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!data || response.status === 401)
    return (
      <main id="main-content" className="site-width search-page">
        <p className="eyebrow">CUSTOMER ACCOUNT</p>
        <h1>Sign in again</h1>
        <p>Your session has expired.</p>
        <Link href="/account/login" className="text-link">
          Sign in <span aria-hidden="true">→</span>
        </Link>
      </main>
    );
  return (
    <main id="main-content" className="site-width search-page">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Welcome back.</h1>
      <p>{data.data.email}</p>
      <div className="account-actions">
        <Link href="/account/orders" className="button primary-button">
          View your orders <span aria-hidden="true">→</span>
        </Link>
        <form action={logout}>
          <button className="button button--outline" type="submit">
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Loading account…</p>
        </main>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
