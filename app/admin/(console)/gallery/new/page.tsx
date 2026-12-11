import type { Metadata } from 'next';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { GalleryForm } from '@/components/admin/client/gallery-form';
import { getAdminProducts } from '@/lib/admin/data';
import { EMPTY_GALLERY_ENTRY, kitOptions } from '@/lib/admin/gallery-defaults';
import { requireAdmin } from '@/lib/admin/session';

export const metadata: Metadata = { title: 'New gallery entry' };

async function NewEntry() {
  const { auth } = await requireAdmin();
  const products = await getAdminProducts(auth);
  return (
    <AdminPage
      title="New gallery entry"
      description="Real work only, with the customer’s permission to show it."
      back={{ href: '/admin/gallery', label: 'Gallery' }}
    >
      <GalleryForm
        defaults={EMPTY_GALLERY_ENTRY}
        products={kitOptions(products)}
        idempotencyKey={randomUUID()}
      />
    </AdminPage>
  );
}

export default function NewGalleryEntryPage() {
  return (
    <Suspense fallback={<AdminPageFallback title="New gallery entry" />}>
      <NewEntry />
    </Suspense>
  );
}
