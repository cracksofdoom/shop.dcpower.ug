import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { getCustomerToken } from '@/lib/auth/session';
import { ugx } from '@/lib/format';
import { Suspense } from 'react';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = { title: 'Your orders', robots: { index: false, follow: false } };
async function AccountOrdersContent() {
  const token = await getCustomerToken();
  if (!token) redirect('/account/login');
  const { data, response } = await api.GET('/api/v1/me/orders', {
    params: { query: { limit: 50, offset: 0 } },
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) redirect('/account/login?error=session');
  if (!data) throw new Error(`Order list failed with status ${response.status}`);
  return (
    <main id="main-content" className="site-width search-page">
      <nav className="breadcrumbs">
        <Link href="/account">Account</Link>
        <span>/</span>
        <span>Orders</span>
      </nav>
      <h1>Your orders</h1>
      {data.data.length ? (
        <div className="order-list">
          {data.data.map((order) => (
            <article key={order.id}>
              <div>
                <span className="order-list__number">{order.order_no}</span>
                <p>{new Date(order.created_at).toLocaleDateString('en-UG')}</p>
              </div>
              <div>
                <span className="order-status">{order.status.replaceAll('_', ' ')}</span>
                <strong>{ugx(order.total_ugx)}</strong>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          There are no orders linked to this account yet. Guest orders stay available from the
          browser used at checkout.
          <p>
            <Link href="/search" className="text-link">
              Browse the catalogue <ArrowRight aria-hidden="true" />
            </Link>
          </p>
        </div>
      )}
    </main>
  );
}

export default function AccountOrdersPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Loading orders…</p>
        </main>
      }
    >
      <AccountOrdersContent />
    </Suspense>
  );
}
