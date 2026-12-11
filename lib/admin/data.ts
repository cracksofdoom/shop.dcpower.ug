import 'server-only';
import { api, requireApiData } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { assertAuthorized } from './session';

export type AdminProduct = components['schemas']['Product'];
export type Order = components['schemas']['Order'];
export type OrderDetail = components['schemas']['OrderDetail'];
export type InventoryMovement = components['schemas']['InventoryMovement'];

type Auth = { Authorization: string };

/** Every product, including inactive ones. Request-time only: never cache admin reads. */
export async function getAdminProducts(
  auth: Auth,
  filters: { q?: string; category?: string } = {},
): Promise<AdminProduct[]> {
  const products: AdminProduct[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, response } = await api.GET('/api/v1/admin/products', {
      params: {
        query: {
          limit: 100,
          offset,
          ...(filters.q ? { q: filters.q } : {}),
          ...(filters.category ? { category: filters.category } : {}),
        },
      },
      headers: auth,
    });
    await assertAuthorized(response);
    const page = requireApiData(data, response.status, 'Admin product list');
    products.push(...page.data);
    if (!page.pagination.has_more || offset > 10_000) return products;
  }
}

export async function getAdminProduct(auth: Auth, id: string): Promise<AdminProduct | null> {
  // The public read returns 404 for inactive products, so look the product up in the admin list.
  const { data, response } = await api.GET('/api/v1/products/{id}', {
    params: { path: { id } },
    headers: auth,
  });
  await assertAuthorized(response);
  if (data) return data.data;
  if (response.status !== 404)
    throw new Error(`Product lookup failed with status ${response.status}`);
  return (await getAdminProducts(auth)).find((product) => product.id === id) ?? null;
}

export async function getInventoryHistory(auth: Auth, id: string, limit = 50) {
  const { data, response } = await api.GET('/api/v1/admin/products/{id}/inventory', {
    params: { path: { id }, query: { limit, offset: 0 } },
    headers: auth,
  });
  await assertAuthorized(response);
  return requireApiData(data, response.status, 'Inventory history');
}

export async function getAdminOrders(auth: Auth, limit = 50, offset = 0) {
  const { data, response } = await api.GET('/api/v1/admin/orders', {
    params: { query: { limit, offset } },
    headers: auth,
  });
  await assertAuthorized(response);
  return requireApiData(data, response.status, 'Admin order list');
}

export async function getAdminOrder(auth: Auth, id: string): Promise<OrderDetail | null> {
  const { data, response } = await api.GET('/api/v1/admin/orders/{id}', {
    params: { path: { id } },
    headers: auth,
  });
  await assertAuthorized(response);
  if (response.status === 404) return null;
  return requireApiData(data, response.status, 'Admin order').data;
}

export async function getOrderDocuments(auth: Auth) {
  const [invoices, receipts] = await Promise.all([
    api.GET('/api/v1/admin/invoices', {
      params: { query: { limit: 100, offset: 0 } },
      headers: auth,
    }),
    api.GET('/api/v1/admin/receipts', {
      params: { query: { limit: 100, offset: 0 } },
      headers: auth,
    }),
  ]);
  await assertAuthorized(invoices.response);
  await assertAuthorized(receipts.response);
  return {
    invoices: requireApiData(invoices.data, invoices.response.status, 'Invoices').data,
    receipts: requireApiData(receipts.data, receipts.response.status, 'Receipts').data,
  };
}

/** The API's own error message, for showing to the admin. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'error' in error) {
    const inner = (error as { error?: { message?: unknown } }).error;
    if (inner && typeof inner.message === 'string' && inner.message.length < 300)
      return inner.message;
  }
  return fallback;
}
