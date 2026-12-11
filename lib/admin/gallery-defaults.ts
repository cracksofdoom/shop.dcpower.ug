import type { GalleryFormDefaults, KitOption } from '@/components/admin/client/gallery-form';
import type { AdminProduct } from './data';
import type { ApiGalleryEntry } from '@/lib/gallery/types';
import { ugx } from '@/lib/format';

export const EMPTY_GALLERY_ENTRY: GalleryFormDefaults = {
  kind: 'installation',
  title: '',
  slug: '',
  location: '',
  systemSize: '',
  completedOn: '',
  summary: '',
  story: '',
  runs: '',
  videos: '',
  images: { before: null, installed: null, night: null, other: [] },
  alts: { before: '', installed: '', night: '' },
  kit: [],
  featured: false,
  published: true,
};

export function galleryDefaults(entry: ApiGalleryEntry): GalleryFormDefaults {
  const still = (stage: 'before' | 'installed' | 'night') =>
    entry.media.find((media) => media.type === 'image' && media.stage === stage);
  return {
    id: entry.id,
    kind: entry.kind,
    title: entry.title,
    slug: entry.slug,
    location: entry.location ?? '',
    systemSize: entry.system_size ?? '',
    completedOn: entry.completed_on?.slice(0, 10) ?? '',
    summary: entry.summary ?? '',
    story: entry.story ?? '',
    runs: entry.runs.join('\n'),
    videos: entry.media
      .filter((media) => media.type === 'video' && media.video_url)
      .map((media) => (media.caption ? `${media.video_url} | ${media.caption}` : media.video_url))
      .join('\n'),
    images: {
      before: still('before')?.image_id ?? null,
      installed: still('installed')?.image_id ?? null,
      night: still('night')?.image_id ?? null,
      other: entry.media
        .filter((media) => media.type === 'image' && media.stage === 'other' && media.image_id)
        .map((media) => media.image_id!),
    },
    alts: {
      before: still('before')?.alt ?? '',
      installed: still('installed')?.alt ?? '',
      night: still('night')?.alt ?? '',
    },
    kit: entry.products.map((item) => ({ productId: item.product_id, quantity: item.quantity })),
    featured: entry.featured,
    published: entry.published,
  };
}

export function kitOptions(products: AdminProduct[]): KitOption[] {
  return products
    .filter((product) => product.active)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((product) => ({
      id: product.id,
      label: `${product.name}${product.price == null ? '' : ` · ${ugx(product.price)}`}`,
    }));
}
