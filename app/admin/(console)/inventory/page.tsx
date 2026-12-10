import type { Metadata } from 'next';
import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { AdjustStockForm } from '@/components/admin/client/adjust-stock-form';
import { ProductThumb } from '@/components/admin/product-thumb';
import { StatusBadge } from '@/components/admin/status-badge';
import { Card } from '@/components/ui/card';
import { getAdminProducts } from '@/lib/admin/data';
import { stockLevel, stockTarget, type StockLevel } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';
import { ugx } from '@/lib/format';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Inventory' };

const FILTERS = {
  all: 'All live stock',
  attention: 'Needs restocking',
  out: 'Out of stock',
} as const;
type Filter = keyof typeof FILTERS;
const ORDER: Record<StockLevel, number> = { out: 0, low: 1, preorder: 2, ok: 3 };

type Props = { searchParams: Promise<{ show?: string }> };

async function Inventory({ searchParams }: Props) {
  const { auth } = await requireAdmin();
  const { show } = await searchParams;
  const filter: Filter = show && show in FILTERS ? (show as Filter) : 'all';
  const live = (await getAdminProducts(auth))
    .filter((product) => product.active)
    .map((product) => ({ product, level: stockLevel(product.stock) }));
  const counts = {
    all: live.length,
    attention: live.filter((item) => item.level === 'out' || item.level === 'low').length,
    out: live.filter((item) => item.level === 'out').length,
  };
  const rows = live
    .filter(({ level }) =>
      filter === 'out'
        ? level === 'out'
        : filter === 'attention'
          ? level === 'out' || level === 'low'
          : true,
    )
    .sort(
      (a, b) =>
        ORDER[a.level] - ORDER[b.level] ||
        (a.product.stock.quantity ?? 0) - (b.product.stock.quantity ?? 0) ||
        a.product.name.localeCompare(b.product.name),
    );
  const units = live.reduce((sum, { product }) => sum + (product.stock.quantity ?? 0), 0);
  const value = live.reduce(
    (sum, { product }) => sum + (product.price ?? 0) * (product.stock.quantity ?? 0),
    0,
  );

  return (
    <AdminPage
      title="Inventory"
      description={`${units.toLocaleString('en-UG')} units across ${live.length} live products · ${ugx(value)} at shelf price`}
    >
      <nav
        aria-label="Filter stock"
        className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-card p-1 ring-1 ring-foreground/10 [scrollbar-width:none] sm:w-fit"
      >
        {(Object.keys(FILTERS) as Filter[]).map((key) => (
          <Link
            key={key}
            href={key === 'all' ? '/admin/inventory' : `/admin/inventory?show=${key}`}
            aria-current={filter === key ? 'page' : undefined}
            className={cn(
              'flex h-8 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
              filter === key && 'bg-primary text-primary-foreground hover:text-primary-foreground',
            )}
          >
            {FILTERS[key]}
            <span className="tabular-nums opacity-70">{counts[key]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="rounded-xl bg-card px-6 py-12 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          {filter === 'all' ? 'No live products yet.' : 'Nothing needs restocking right now.'}
        </p>
      ) : (
        <Card className="py-0">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,1fr)_88px_110px_minmax(320px,1.1fr)] gap-4 border-b px-4 py-2.5 text-sm font-medium md:grid"
          >
            <span>Product</span>
            <span className="text-right">On hand</span>
            <span>Level</span>
            <span>Adjust</span>
          </div>
          <ul className="divide-y">
            {rows.map(({ product, level }) => (
              <li
                key={product.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-4 md:grid-cols-[minmax(0,1fr)_88px_110px_minmax(320px,1.1fr)] md:items-start"
              >
                <div className="flex min-w-0 items-center gap-3 md:pt-1">
                  <ProductThumb product={product} />
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="block truncate font-medium hover:text-primary"
                    >
                      {product.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">{product.sku}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 md:contents">
                  <span className="text-lg font-semibold tabular-nums md:pt-2.5 md:text-right md:text-base">
                    {(product.stock.quantity ?? 0).toLocaleString('en-UG')}
                    <span className="sr-only"> on hand</span>
                  </span>
                  <span className="md:pt-2">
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
                        ? 'Out'
                        : level === 'low'
                          ? 'Low'
                          : level === 'preorder'
                            ? 'Pre-order'
                            : 'Healthy'}
                    </StatusBadge>
                  </span>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <AdjustStockForm
                    product={stockTarget(product)}
                    idempotencyKey={randomUUID()}
                    compact
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </AdminPage>
  );
}

export default function InventoryPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Inventory" />}>
      <Inventory {...props} />
    </Suspense>
  );
}
