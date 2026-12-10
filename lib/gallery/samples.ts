import type { Product } from '@/lib/catalog/data';
import type { GalleryEntry, GalleryMedia, MediaStage } from './types';

/**
 * Development-only stand-ins so the gallery layout can be judged before real photos exist.
 * Every one is flagged `sample`, drawn in code instead of photographed, labelled "Sample" on the
 * page, and never loaded outside `next dev`. None of them describes a real customer or job.
 */
function frame(id: string, stage: MediaStage, type: 'image' | 'video' = 'image'): GalleryMedia {
  return {
    id,
    type,
    stage,
    image: null,
    youtubeId: null,
    file: null,
    caption: type === 'video' ? 'Sample walk-through' : null,
    alt: null,
  };
}

export function sampleEntries(products: Product[]): GalleryEntry[] {
  const kit = products
    .filter((product) => product.active && product.price != null)
    .slice(0, 2)
    .map((product, index) => ({ productId: product.id, slug: null, quantity: index === 0 ? 4 : 1 }));
  const base = {
    story: null,
    completedOn: null,
    featured: false,
    sample: true,
  } as const;
  return [
    {
      ...base,
      id: 'sample-home',
      slug: 'sample-home-system',
      kind: 'installation',
      title: 'Sample home system',
      summary: 'Layout sample. Real installations replace this once photos are added.',
      location: 'Sample district',
      systemSize: '2.4 kW',
      runs: ['8 lights', 'a TV', 'phone charging'],
      kit,
      media: [frame('s1', 'before'), frame('s2', 'installed'), frame('s3', 'night')],
      featured: true,
    },
    {
      ...base,
      id: 'sample-shop',
      slug: 'sample-shop-system',
      kind: 'installation',
      title: 'Sample shop system',
      summary: 'Layout sample with two frames, for jobs without a night photo.',
      location: 'Sample town',
      systemSize: '1.2 kW',
      runs: ['shop lights', 'a fridge'],
      kit: kit.slice(0, 1),
      media: [frame('s4', 'before'), frame('s5', 'installed'), frame('s6', 'other', 'video')],
    },
    {
      ...base,
      id: 'sample-product',
      slug: 'sample-panel-close-up',
      kind: 'product',
      title: 'Sample product photo',
      summary: 'Layout sample for product photos and demonstrations.',
      location: null,
      systemSize: null,
      runs: [],
      kit: kit.slice(0, 1).map((item) => ({ ...item, quantity: 1 })),
      media: [frame('s7', 'other')],
    },
    {
      ...base,
      id: 'sample-other',
      slug: 'sample-team-photo',
      kind: 'other',
      title: 'Sample team photo',
      summary: 'Layout sample for training days, deliveries and events.',
      location: null,
      systemSize: null,
      runs: [],
      kit: [],
      media: [frame('s8', 'other')],
    },
  ];
}
