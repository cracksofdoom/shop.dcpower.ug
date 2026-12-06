import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { api, requireApiData } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { Category } from './category';

export type Product = components['schemas']['Product'];

export async function getAllProducts(): Promise<Product[]> {
  'use cache';
  cacheLife('catalog');
  cacheTag('catalog', 'products');
  return fetchAll();
}

export async function getCategoryProducts(category: Category): Promise<Product[]> {
  'use cache';
  cacheLife('pages');
  cacheTag('products', `category:${category.slug}`);
  return fetchAll(category.label);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  'use cache';
  cacheLife('pages');
  cacheTag('products', `product:${slug}`);
  const { data, response } = await api.GET('/api/v1/products/slug/{slug}', {
    params: { path: { slug } },
  });
  if (response.status === 404) return null;
  return requireApiData(data, response.status, 'Product lookup').data;
}

async function fetchAll(category?: string): Promise<Product[]> {
  const products: Product[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, response } = await api.GET('/api/v1/products', {
      params: { query: { ...(category ? { category } : {}), limit: 100, offset } },
    });
    const page = requireApiData(data, response.status, 'Product list');
    products.push(...page.data);
    if (!page.pagination.has_more) return products;
  }
}
