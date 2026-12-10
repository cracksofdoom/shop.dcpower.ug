import type { Metadata } from 'next';
import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { AdjustStockForm } from '@/components/admin/client/adjust-stock-form';
import { StatusBadge } from '@/components/admin/status-badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getAdminOrders, getAdminProducts } from '@/lib/admin/data';
import { formatDateTime, statusTone, stockLevel, stockTarget } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';
import { ugx } from '@/lib/format';

export const metadata: Metadata = { title: 'Overview' };

async function Overview() {
  const { auth } = await requireAdmin();
  const [products, orders] = await Promise.all([
    getAdminProducts(auth),
    getAdminOrders(auth, 50, 0),
  ]);
  const live = products.filter((product) => product.active);
  const levels = live.map((product) => ({ product, level: stockLevel(product.stock) }));
  const out = levels.filter((item) => item.level === 'out');
  const low = levels
    .filter((item) => item.level === 'low')
    .sort((a, b) => (a.product.stock.quantity ?? 0) - (b.product.stock.quantity ?? 0));
  const units = live.reduce((sum, product) => sum + (product.stock.quantity ?? 0), 0);
  const stockValue = live.reduce(
    (sum, product) => sum + (product.price ?? 0) * (product.stock.quantity ?? 0),
    0,
  );
  const awaiting = orders.data.filter((order) => statusTone(order.status) === 'warn').length;
  const attention = [...out, ...low].slice(0, 8);

  const stats = [
    {
      label: 'Live products',
      value: live.length.toLocaleString('en-UG'),
      note: `${products.length - live.length} hidden`,
      href: '/admin/products',
    },
    {
      label: 'Units in stock',
      value: units.toLocaleString('en-UG'),
      note: `${ugx(stockValue)} at shelf price`,
      href: '/admin/inventory',
    },
    {
      label: 'Need restocking',
      value: (out.length + low.length).toLocaleString('en-UG'),
      note: `${out.length} out · ${low.length} low`,
      href: '/admin/inventory?show=attention',
      tone: out.length + low.length > 0 ? 'text-warning-ink' : undefined,
    },
    {
      label: 'Orders',
      value: orders.pagination.total.toLocaleString('en-UG'),
      note: `${awaiting} of the latest ${orders.data.length} awaiting action`,
      href: '/admin/orders',
    },
  ];

  return (
    <AdminPage
      title="Overview"
      description="Today’s catalogue, stock and orders at a glance."
      actions={
        <Link href="/admin/products/new" className={buttonVariants()}>
          <Plus data-icon="inline-start" /> New product
        </Link>
      }
    >
      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group min-w-0 rounded-2xl bg-card p-4 ring-1 sm:p-5 ring-foreground/10 transition-shadow hover:shadow-[0_12px_30px_-18px_rgb(11_30_51/0.4)]"
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p
              className={`mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums ${stat.tone ?? ''}`}
            >
              {stat.value}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{stat.note}</p>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Stock that needs attention</CardTitle>
            <CardDescription>
              Out of stock first, then anything at 5 units or fewer.
            </CardDescription>
            <CardAction>
              <Link
                href="/admin/inventory"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                All stock <ArrowRight data-icon="inline-end" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {attention.length === 0 ? (
              <p className="rounded-lg bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
                Every live product has more than 5 units. Nothing to restock.
              </p>
            ) : (
              <ul className="flex flex-col divide-y">
                {attention.map(({ product, level }) => (
                  <li
                    key={product.id}
                    className="grid gap-3 py-4 first:pt-0 sm:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="block truncate font-medium hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <StatusBadge tone={level === 'out' ? 'bad' : 'warn'}>
                          {level === 'out' ? 'Out of stock' : `${product.stock.quantity} left`}
                        </StatusBadge>
                        <span className="truncate">{product.sku}</span>
                      </div>
                    </div>
                    <AdjustStockForm
                      product={stockTarget(product)}
                      idempotencyKey={randomUUID()}
                      compact
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest orders</CardTitle>
            <CardAction>
              <Link
                href="/admin/orders"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                All orders <ArrowRight data-icon="inline-end" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {orders.data.length === 0 ? (
              <p className="rounded-lg bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
                No orders yet. They appear here as soon as a customer checks out.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.data.slice(0, 6).map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium hover:text-primary"
                        >
                          {order.order_no}
                        </Link>
                        <div className="text-xs text-muted-foreground">
                          {formatDateTime(order.created_at)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge tone={statusTone(order.status)}>{order.status}</StatusBadge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {ugx(order.total_ugx)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminPage>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminPageFallback title="Overview" />}>
      <Overview />
    </Suspense>
  );
}
