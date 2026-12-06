import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { getCustomerToken } from '@/lib/auth/session';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Invoices and receipts',
  robots: { index: false, follow: false },
};
async function AccountDocumentsContent() {
  const token = await getCustomerToken();
  if (!token) redirect('/account/login');
  const headers = { Authorization: `Bearer ${token}` };
  const [invoices, receipts] = await Promise.all([
    api.GET('/api/v1/me/invoices', { params: { query: { limit: 50, offset: 0 } }, headers }),
    api.GET('/api/v1/me/receipts', { params: { query: { limit: 50, offset: 0 } }, headers }),
  ]);
  if (!invoices.data || !receipts.data) throw new Error('Unable to load customer documents');
  return (
    <main id="main-content" className="site-width search-page">
      <nav className="breadcrumbs">
        <Link href="/account">Account</Link>
        <span>/</span>
        <span>Documents</span>
      </nav>
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Invoices and receipts</h1>
      <section className="detail-columns">
        <div>
          <div className="detail-block">
            <h2>Invoices</h2>
            {invoices.data.data.length ? (
              invoices.data.data.map((document) => (
                <p key={document.id}>
                  <Link className="text-link" href={`/documents/invoice/${document.id}`}>
                    {document.number} · {document.order_no} <span aria-hidden="true">↗</span>
                  </Link>
                </p>
              ))
            ) : (
              <p>No invoices are available for this account yet.</p>
            )}
          </div>
        </div>
        <div>
          <div className="detail-block">
            <h2>Receipts</h2>
            {receipts.data.data.length ? (
              receipts.data.data.map((document) => (
                <p key={document.id}>
                  <Link className="text-link" href={`/documents/receipt/${document.id}`}>
                    {document.number} · {document.order_no} <span aria-hidden="true">↗</span>
                  </Link>
                </p>
              ))
            ) : (
              <p>No receipts are available for this account yet.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AccountDocumentsPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Loading documents…</p>
        </main>
      }
    >
      <AccountDocumentsContent />
    </Suspense>
  );
}
