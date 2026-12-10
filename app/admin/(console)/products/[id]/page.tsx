import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { CircleCheck, ExternalLink } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { ActionButton } from '@/components/admin/client/action-button';
import { AdjustStockForm } from '@/components/admin/client/adjust-stock-form';
import { ProductForm } from '@/components/admin/client/product-form';
import { StatusBadge } from '@/components/admin/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { setProductActive } from '@/lib/admin/actions';
import { getAdminProduct, getInventoryHistory } from '@/lib/admin/data';
import { productDefaults } from '@/lib/admin/defaults';
import { formatDateTime, stockLevel, stockTarget } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';

export const metadata: Metadata = { title: 'Edit product' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; created?: string }>;
};

async function EditProduct({ params, searchParams }: Props) {
  const { auth } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [product, history, flags] = await Promise.all([
    getAdminProduct(auth, id),
    getInventoryHistory(auth, id, 25),
    searchParams,
  ]);
  if (!product) notFound();
  const level = stockLevel(product.stock);

  return (
    <AdminPage
      title={product.name}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={product.active ? 'good' : 'neutral'} dot={false}>
            {product.active ? 'Live' : 'Hidden'}
          </StatusBadge>
          <span>{product.sku}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {formatDateTime(product.updatedAt)}</span>
        </span>
      }
      back={{ href: '/admin/products', label: 'Products' }}
      actions={
        <>
          {product.active && (
            <Link
              href={`/p/${product.slug}`}
              className={buttonVariants({ variant: 'ghost' })}
              target="_blank"
            >
              View in shop <ExternalLink data-icon="inline-end" />
            </Link>
          )}
          <ActionButton
            action={setProductActive}
            fields={{
              id: product.id,
              active: String(!product.active),
              idempotencyKey: randomUUID(),
            }}
            variant={product.active ? 'outline' : 'default'}
            pendingLabel={product.active ? 'Hiding…' : 'Publishing…'}
            className="[&>p]:hidden"
          >
            {product.active ? 'Hide from shop' : 'Publish to shop'}
          </ActionButton>
        </>
      }
    >
      {(flags.saved || flags.created) && (
        <Alert>
          <CircleCheck />
          <AlertTitle>{flags.created ? 'Product created' : 'Changes saved'}</AlertTitle>
          <AlertDescription>
            {product.active
              ? 'The shop shows the update on the next page view.'
              : 'It stays hidden from shoppers until you publish it.'}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Stock</CardTitle>
          <CardDescription>
            Every change is recorded with a reason. Customers see “Only N left” at 5 units or fewer.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-2">
            <p className="text-sm text-muted-foreground">On hand</p>
            <p className="text-4xl font-semibold tracking-[-0.03em] tabular-nums">
              {(product.stock.quantity ?? 0).toLocaleString('en-UG')}
            </p>
            <StatusBadge
              tone={
                level === 'out'
                  ? 'bad'
                  : level === 'low'
                    ? 'warn'
                    : level === 'preorder'
                      ? 'info'
                      : 'good'
              }
            >
              {level === 'out'
                ? 'Out of stock'
                : level === 'low'
                  ? 'Running low'
                  : level === 'preorder'
                    ? 'Pre-order'
                    : 'In stock'}
            </StatusBadge>
          </div>
          <AdjustStockForm product={stockTarget(product)} idempotencyKey={randomUUID()} />
          <div className="min-w-0">
            <h2 className="mb-2 text-sm font-medium">Recent movements</h2>
            {history.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">No stock movements recorded yet.</p>
            ) : (
              <div className="max-h-64 overflow-y-auto rounded-lg ring-1 ring-foreground/10">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-3">Change</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead className="pr-3 text-right">When</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.data.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell
                          className={`pl-3 font-medium tabular-nums ${movement.delta > 0 ? 'text-primary' : 'text-destructive'}`}
                        >
                          {movement.delta > 0 ? '+' : '−'}
                          {Math.abs(movement.delta).toLocaleString('en-UG')}
                        </TableCell>
                        <TableCell className="max-w-[24ch] truncate">{movement.reason}</TableCell>
                        <TableCell className="pr-3 text-right text-xs text-muted-foreground">
                          {formatDateTime(movement.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <ProductForm defaults={productDefaults(product)} idempotencyKey={randomUUID()} />
    </AdminPage>
  );
}

export default function EditProductPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Product" />}>
      <EditProduct {...props} />
    </Suspense>
  );
}
