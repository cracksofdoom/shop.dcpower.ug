/** Quantities at or below this show "Only N left". */
export const LOW_STOCK = 5;

export function ugx(amount: number): string {
  return `UGX ${new Intl.NumberFormat('en-UG').format(amount)}`;
}

export function stockLabel(status: string): string {
  if (status === 'in_stock') return 'In stock';
  if (status === 'pre_order') return 'Available to order';
  return 'Currently unavailable';
}

export function discountPercent(price: number, oldPrice: number): number {
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
