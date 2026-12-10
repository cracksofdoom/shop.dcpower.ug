import { categoryToSlug } from './category';

export type ProductChange = {
  slug: string;
  previousSlug?: string | null;
  category: string;
  previousCategory?: string | null;
};

/** Every cache tag a product change can make stale. Kept granular so one edit stays cheap. */
export function tagsFor(change: ProductChange): string[] {
  const tags = new Set(['catalog', 'products', `product:${change.slug}`]);
  if (change.previousSlug && change.previousSlug !== change.slug)
    tags.add(`product:${change.previousSlug}`);
  for (const label of [change.category, change.previousCategory]) {
    const slug = label ? categoryToSlug(label) : undefined;
    if (slug) tags.add(`category:${slug}`);
  }
  return [...tags];
}
