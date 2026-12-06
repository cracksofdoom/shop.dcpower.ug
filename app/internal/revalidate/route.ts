import { revalidateTag } from 'next/cache';
import { verifyHmac } from '@/lib/hmac';
import { categoryToSlug } from '@/lib/catalog/category';

type EventPayload = {
  event: string;
  product: {
    slug: string;
    previousSlug?: string | null;
    category: string;
    previousCategory?: string | null;
  };
};

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyHmac(request.headers, raw))
    return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  let payload: EventPayload;
  try {
    payload = JSON.parse(raw) as EventPayload;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (payload.event !== 'product.updated' || !payload.product?.slug || !payload.product.category)
    return new Response(null, { status: 400 });
  const tags = new Set(['catalog', 'products', `product:${payload.product.slug}`]);
  if (payload.product.previousSlug) tags.add(`product:${payload.product.previousSlug}`);
  const category = categoryToSlug(payload.product.category);
  const previousCategory = payload.product.previousCategory
    ? categoryToSlug(payload.product.previousCategory)
    : undefined;
  if (category) tags.add(`category:${category}`);
  if (previousCategory) tags.add(`category:${previousCategory}`);
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
