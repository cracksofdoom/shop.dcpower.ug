import type { Product } from './data';

const IMAGE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function productImage(product: Product): string | null {
  const image = product.images.find(Boolean);
  if (image) {
    if (IMAGE_ID.test(image)) return `/shop-image/${image}`;
    if (image.startsWith('/api/v1/images/')) return `/shop-image/${image.split('/').at(-1)}`;
    try {
      const url = new URL(image);
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
    } catch {
      return null;
    }
    return null;
  }
  return product.imageId ? `/shop-image/${product.imageId}` : null;
}
