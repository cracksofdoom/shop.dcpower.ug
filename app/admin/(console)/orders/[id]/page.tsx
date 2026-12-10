import type { Metadata } from 'next';
import { formatUgPhone, paymentLabel } from '@/lib/payments/methods';
import { notFound } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { FileText } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { ActionButton } from '@/components/admin/client/action-button';
import { StatusBadge } from '@/components/admin/status-badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { runOrderAction } from '@/lib/admin/actions';
import { getAdminOrder, getOrderDocuments } from '@/lib/admin/data';
import { formatDateTime, humanize, statusTone } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';
import { ugx } from '@/lib/format';

export const metadata: Metadata = { title: 'Order' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = { params: Promise<{ id: string }> };

async function OrderDetail({ params }: Props) {
  const { auth } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [order, documents] = await Promise.all([getAdminOrder(auth, id), getOrderDocuments(auth)]);
  if (!order) notFound();
  const invoices = documents.invoices.filter((doc) => doc.order_id === order.id);
  const receipts = documents.receipts.filter((doc) => doc.order_id === order.id);
  const mobile = order.payment_method === 'mtn' || order.payment_method === 'airtel';
  // The API returns payment_phone on order details (OrderDetail flattens Order), but the
  // OpenAPI OrderDetail schema doesn't list it yet.
  const chargedPhone = (order as typeof order & { payment_phone?: string | null }).payment_phone;
  const closed = statusTone(order.status) === 'bad' || statusTone(order.status) === 'good';
  const paid = statusTone(order.payment_status) === 'good';
  const op = (operation: string) => ({ id: order.id, operation, idempotencyKey: randomUUID() });

  return (
    <AdminPage
      title={`Order ${order.order_no}`}
      description={`Placed ${formatDateTime(order.created_at)} · updated ${formatDateTime(order.updated_at)}`}
      back={{ href: '/admin/orders', label: 'Orders' }}
      actions={
        <>
          <StatusBadge tone={statusTone(order.status)}>{order.status}</StatusBadge>
          <StatusBadge tone={statusTone(order.payment_status)} dot={false}>
            {`Payment ${humanize(order.payment_status).toLowerCase()}`}
          </StatusBadge>
        </>
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <Card className="pb-0">
            <CardHeader>
              <CardTitle>Items</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit</TableHead>
                  <TableHead className="pr-4 text-right">Line total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={`${item.product_id}-${item.sku}`}>
                    <TableCell className="pl-4">
                      <div className="font-medium">{item.product_name}</div>
                      <div className="text-xs text-muted-foreground">{item.sku}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {ugx(item.unit_price_ugx)}
                    </TableCell>
                    <TableCell className="pr-4 text-right tabular-nums">
                      {ugx(item.unit_price_ugx * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3} className="pl-4">
                    Order total
                  </TableCell>
                  <TableCell className="pr-4 text-right text-base font-semibold tabular-nums">
                    {ugx(order.total_ugx)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer and delivery</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Name</dt>
                  <dd className="mt-0.5 font-medium">{order.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="mt-0.5 font-medium">
                    <a href={`tel:${order.customer_phone}`} className="hover:text-primary">
                      {order.customer_phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 font-medium">{order.customer_email || '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Payment method</dt>
                  <dd className="mt-0.5 font-medium">{paymentLabel(order.payment_method)}</dd>
                </div>
                {chargedPhone && (
                  <div>
                    <dt className="text-muted-foreground">Charged number</dt>
                    <dd className="mt-0.5 font-medium tabular-nums">
                      {formatUgPhone(chargedPhone)}
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Delivery address</dt>
                  <dd className="mt-0.5 font-medium whitespace-pre-line">
                    {order.delivery_address}
                  </dd>
                </div>
                {order.provider_reference && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Provider reference</dt>
                    <dd className="mt-0.5 font-mono text-xs">{order.provider_reference}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6 xl:sticky xl:top-6">
          <Card>
            <CardHeader>
              <CardTitle>Next steps</CardTitle>
              <CardDescription>The API checks each step is allowed for this order.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {!closed && (
                <div className="flex flex-wrap gap-x-2">
                  <ActionButton
                    action={runOrderAction}
                    fields={op('fulfill')}
                    variant="default"
                    pendingLabel="Fulfilling…"
                  >
                    Mark as fulfilled
                  </ActionButton>
                  <ActionButton
                    action={runOrderAction}
                    fields={op('cancel')}
                    variant="destructive"
                    pendingLabel="Cancelling…"
                  >
                    Cancel order
                  </ActionButton>
                </div>
              )}
              {!paid && (
                <>
                  <Separator />
                  <p className="text-sm font-medium">Payment</p>
                  <div className="flex flex-wrap gap-x-2">
                    {mobile ? (
                      <>
                        <ActionButton
                          action={runOrderAction}
                          fields={op('initiate')}
                          pendingLabel="Sending…"
                        >
                          Request mobile money
                        </ActionButton>
                        <ActionButton
                          action={runOrderAction}
                          fields={op('refresh')}
                          variant="ghost"
                          pendingLabel="Checking…"
                        >
                          Check status
                        </ActionButton>
                      </>
                    ) : (
                      <ActionButton
                        action={runOrderAction}
                        fields={op('cash')}
                        pendingLabel="Recording…"
                      >
                        Record cash received
                      </ActionButton>
                    )}
                  </div>
                </>
              )}
              <Separator />
              <p className="text-sm font-medium">Documents</p>
              <ul className="flex flex-col gap-1.5 text-sm">
                {[
                  ...invoices.map((doc) => ({ ...doc, kind: 'invoice' as const })),
                  ...receipts.map((doc) => ({ ...doc, kind: 'receipt' as const })),
                ].map((doc) => (
                  <li key={doc.id}>
                    <a
                      href={`/admin/documents/${doc.kind}/${doc.id}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-2 hover:text-primary"
                    >
                      <FileText className="size-4 text-muted-foreground" aria-hidden="true" />
                      {humanize(doc.kind)} {doc.number}
                      {doc.status === 'void' && (
                        <StatusBadge tone="bad" dot={false}>
                          void
                        </StatusBadge>
                      )}
                    </a>
                  </li>
                ))}
                {invoices.length + receipts.length === 0 && (
                  <li className="text-muted-foreground">No documents issued yet.</li>
                )}
              </ul>
              <div className="flex flex-wrap gap-x-2">
                {invoices.length === 0 && (
                  <ActionButton
                    action={runOrderAction}
                    fields={op('invoice')}
                    variant="ghost"
                    pendingLabel="Issuing…"
                  >
                    Issue invoice
                  </ActionButton>
                )}
                {paid && receipts.length === 0 && (
                  <ActionButton
                    action={runOrderAction}
                    fields={op('receipt')}
                    variant="ghost"
                    pendingLabel="Issuing…"
                  >
                    Issue receipt
                  </ActionButton>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminPage>
  );
}

export default function AdminOrderPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Order" />}>
      <OrderDetail {...props} />
    </Suspense>
  );
}
