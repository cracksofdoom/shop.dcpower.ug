import type { Metadata } from 'next';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { ProductForm } from '@/components/admin/client/product-form';
import { EMPTY_PRODUCT } from '@/lib/admin/defaults';
import { requireAdmin } from '@/lib/admin/session';

export const metadata: Metadata = { title: 'New product' };

async function NewProduct() {
  await requireAdmin();
  return (
    <AdminPage
      title="New product"
      description="Fill in what a buyer needs to choose with confidence. You can edit everything later."
      back={{ href: '/admin/products', label: 'Products' }}
    >
      <ProductForm defaults={EMPTY_PRODUCT} idempotencyKey={randomUUID()} />
    </AdminPage>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<AdminPageFallback title="New product" />}>
      <NewProduct />
    </Suspense>
  );
}
