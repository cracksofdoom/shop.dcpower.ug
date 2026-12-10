import { LOW_STOCK } from '@/lib/format';

const dateTime = new Intl.DateTimeFormat('en-UG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Kampala',
});
const dateOnly = new Intl.DateTimeFormat('en-UG', {
  dateStyle: 'medium',
  timeZone: 'Africa/Kampala',
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));

/** "payment_pending" → "Payment pending" */
export const humanize = (value: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1).replaceAll('_', ' ') : '—';

export type Tone = 'good' | 'warn' | 'bad' | 'neutral' | 'info';

/** Tone for an order or payment status. Unknown values stay neutral rather than guessing. */
export function statusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (/(fulfilled|delivered|paid|success|completed|issued)/.test(s)) return 'good';
  if (/(cancel|fail|void|refund|expired|rejected)/.test(s)) return 'bad';
  if (/(pending|processing|initiated|awaiting|unpaid)/.test(s)) return 'warn';
  return 'neutral';
}

export type StockLevel = 'out' | 'low' | 'ok' | 'preorder';

export function stockLevel(stock: { status: string; quantity?: number | null }): StockLevel {
  if (stock.status === 'pre_order') return 'preorder';
  const quantity = stock.quantity ?? 0;
  if (stock.status === 'out_of_stock' || quantity <= 0) return 'out';
  if (quantity <= LOW_STOCK) return 'low';
  return 'ok';
}

/** The few fields a client stock form needs. Keeps whole products out of the client payload. */
export const stockTarget = (product: {
  id: string;
  slug: string;
  category: string;
  name: string;
}) => ({
  id: product.id,
  slug: product.slug,
  category: product.category,
  name: product.name,
});
