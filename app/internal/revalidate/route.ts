import { revalidateTag } from 'next/cache';
import { verifyHmac } from '@/lib/hmac';
import { tagsFor } from '@/lib/catalog/tags';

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
  const tags = tagsFor(payload.product);
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
