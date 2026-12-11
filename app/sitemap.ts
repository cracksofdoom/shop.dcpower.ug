import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/lib/catalog/category';
import { getAllProducts } from '@/lib/catalog/data';
import { getGallery, kindToView } from '@/lib/gallery/data';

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
  // Samples exist only in development; the live gallery lists real entries, or nothing.
  const { entries } = await getGallery().catch(() => ({ entries: [] }));
  const real = entries.filter((entry) => !entry.sample);
  const gallery = real.length
    ? [
        { url: `${host}/gallery`, changeFrequency: 'weekly' as const, priority: 0.6 },
        ...(['products', 'videos', 'other'] as const)
          .filter((view) =>
            real.some((entry) =>
              view === 'videos'
                ? entry.media.some((media) => media.type === 'video')
                : kindToView(entry.kind) === view,
            ),
          )
          .map((view) => ({
            url: `${host}/gallery/${view}`,
            changeFrequency: 'weekly' as const,
            priority: 0.4,
          })),
        ...real.map((entry) => ({
          url: `${host}/gallery/${kindToView(entry.kind)}/${entry.slug}`,
          ...(entry.completedOn ? { lastModified: new Date(entry.completedOn) } : {}),
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        })),
      ]
    : [];
  return [...pages, ...categories, ...productPages, ...gallery];
}
