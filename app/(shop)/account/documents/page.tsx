import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { getCustomerToken } from '@/lib/auth/session';
import { Suspense } from 'react';
import { FileText } from 'lucide-react';
import type { components } from '@/lib/api/schema';
import { ugx } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Invoices and receipts',
  robots: { index: false, follow: false },
};
type Document = components['schemas']['Document'];

/** One row per document: what it is, which order, when, how much. The PDF opens in a new tab. */
function DocumentList({
  title,
  kind,
  documents,
  empty,
}: {
  title: string;
  kind: 'invoice' | 'receipt';
  documents: Document[];
  empty: string;
}) {
  return (
    <div className="detail-block">
      <h2>{title}</h2>
      {documents.length ? (
        <ul className="doc-list">
          {documents.map((document) => (
            <li key={document.id} className={document.status === 'void' ? 'is-void' : undefined}>
              <a href={`/documents/${kind}/${document.id}`} target="_blank" rel="noopener">
                <span className="doc-list__number">
                  {document.number}
                  <FileText aria-hidden="true" />
                </span>
                <span className="doc-list__meta">
                  Order {document.order_no} ·{' '}
                  {new Date(document.issued_at).toLocaleDateString('en-UG', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  {document.status === 'void' && ' · Void'}
                </span>
                <span className="doc-list__total">{ugx(document.total_ugx)}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>{empty}</p>
      )}
    </div>
  );
}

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
      <h1>Invoices and receipts</h1>
      <section className="detail-columns">
        <DocumentList
          title="Invoices"
          kind="invoice"
          documents={invoices.data.data}
          empty="No invoices are available for this account yet."
        />
        <DocumentList
          title="Receipts"
          kind="receipt"
          documents={receipts.data.data}
          empty="Receipts appear here once an order is paid."
        />
      </section>
    </main>
  );
}

export default function AccountDocumentsPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page" aria-busy="true">
          <h1>Invoices and receipts</h1>
          <p>Loading your documents…</p>
        </main>
      }
    >
      <AccountDocumentsContent />
    </Suspense>
  );
}
