import type { Metadata } from 'next';
import { paymentLabel } from '@/lib/payments/methods';
import Link from 'next/link';
import { Suspense } from 'react';
import { ClipboardList } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { StatusBadge } from '@/components/admin/status-badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getAdminOrders } from '@/lib/admin/data';
import { formatDateTime, statusTone } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';
import { ugx } from '@/lib/format';

export const metadata: Metadata = { title: 'Orders' };
const PER_PAGE = 25;

type Props = { searchParams: Promise<{ page?: string }> };

async function Orders({ searchParams }: Props) {
  const { auth } = await requireAdmin();
  const { page: pageText } = await searchParams;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(pageText ?? '1', 10) || 1));
  const orders = await getAdminOrders(auth, PER_PAGE, (page - 1) * PER_PAGE);
  const pages = Math.max(1, Math.ceil(orders.pagination.total / PER_PAGE));

  return (
    <AdminPage
      title="Orders"
      description={`${orders.pagination.total.toLocaleString('en-UG')} orders in total`}
    >
      {orders.data.length === 0 ? (
        <Empty className="rounded-xl bg-card ring-1 ring-foreground/10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardList />
            </EmptyMedia>
            <EmptyTitle>No orders on this page</EmptyTitle>
            <EmptyDescription>
              Orders appear here as soon as a customer checks out.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Order</TableHead>
                <TableHead className="hidden md:table-cell">Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Payment</TableHead>
                <TableHead className="pr-4 text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.data.map((order) => (
                <TableRow key={order.id} className="relative">
                  <TableCell className="pl-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium after:absolute after:inset-0 hover:text-primary"
                    >
                      {order.order_no}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {formatDateTime(order.created_at)}
                    </div>
                  </TableCell>
                  <TableCell className="hidden max-w-[24ch] truncate md:table-cell">
                    {order.customer_name}
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={statusTone(order.status)}>{order.status}</StatusBadge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex flex-col gap-1">
                      <StatusBadge tone={statusTone(order.payment_status)} dot={false}>
                        {order.payment_status}
                      </StatusBadge>
                      <span className="text-xs text-muted-foreground">
                        {paymentLabel(order.payment_method)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-4 text-right font-medium tabular-nums">
                    {ugx(order.total_ugx)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
      {pages > 1 && (
        <nav
          aria-label="Order pages"
          className="flex items-center justify-between gap-4 text-sm text-muted-foreground"
        >
          {page > 1 ? (
            <Link
              href={`/admin/orders?page=${page - 1}`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link
              href={`/admin/orders?page=${page + 1}`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Older
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </AdminPage>
  );
}

export default function OrdersPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Orders" />}>
      <Orders {...props} />
    </Suspense>
  );
}
