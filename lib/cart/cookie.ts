export type CartItems = Record<string, number>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isProductId = (value: string) => UUID.test(value);

export function parseCart(value: string | undefined): CartItems {
  if (!value) return {};
  const items: CartItems = {};
  for (const line of value.split(',').slice(0, 30)) {
    const [id, quantityText] = line.split(':');
    const quantity = Number.parseInt(quantityText ?? '', 10);
    if (UUID.test(id ?? '') && Number.isFinite(quantity) && quantity > 0)
      items[id] = Math.min(99, quantity);
  }
  return items;
}

export function serializeCart(items: CartItems): string {
  return Object.entries(items)
    .slice(0, 30)
    .map(([id, quantity]) => `${id}:${Math.max(1, Math.min(99, quantity))}`)
    .join(',');
}
