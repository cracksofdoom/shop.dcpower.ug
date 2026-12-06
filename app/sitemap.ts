import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/lib/catalog/category';
import { getAllProducts } from '@/lib/catalog/data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug';
  const products = await getAllProducts();
  const pages = ['', '/about', '/contact', '/delivery', '/warranty', '/privacy', '/terms'].map(
    (path) => ({
      url: `${host}${path}`,
      changeFrequency: 'weekly' as const,
      priority: path ? 0.5 : 1,
    }),
  );
  const categories = CATEGORIES.map(({ slug }) => ({
    url: `${host}/c/${slug}`,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));
  const productPages = products
    .filter((product) => product.active)
    .map((product) => ({
      url: `${host}/p/${product.slug}`,
      lastModified: new Date(product.updatedAt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));
  return [...pages, ...categories, ...productPages];
}
