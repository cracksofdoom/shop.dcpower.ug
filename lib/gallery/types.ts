import type { components } from '@/lib/api/schema';

/**
 * Gallery shapes. The API serves the gallery (docs/api/gallery.md); its wire types come from
 * openapi.json through lib/api/schema.d.ts and are snake_case. The pages work with the camelCase
 * GalleryEntry that normalizeEntry() produces.
 */

export const GALLERY_KINDS = ['installation', 'product', 'other'] as const;
export type GalleryKind = (typeof GALLERY_KINDS)[number];

export const MEDIA_STAGES = ['before', 'installed', 'night', 'other'] as const;
export type MediaStage = (typeof MEDIA_STAGES)[number];

/** The filter views on /gallery. `installations` is the default page itself. */
export const GALLERY_VIEWS = ['installations', 'products', 'videos', 'other'] as const;
export type GalleryView = (typeof GALLERY_VIEWS)[number];

export type GalleryMedia = {
  id: string;
  type: 'image' | 'video';
  stage: MediaStage;
  /** The uploaded photo through the image proxy, /shop-image/{id}. Null on drawn samples. */
  image: string | null;
  /** YouTube video id. Videos are YouTube links only. */
  youtubeId: string | null;
  caption: string | null;
  alt: string | null;
};

export type GalleryKitItem = { productId: string; quantity: number };

export type GalleryEntry = {
  id: string;
  slug: string;
  kind: GalleryKind;
  title: string;
  summary: string | null;
  story: string | null;
  /** Town or district only. Never a customer's name or exact address. */
  location: string | null;
  systemSize: string | null;
  /** ISO date the work was finished. */
  completedOn: string | null;
  /** What the system powers, in the customer's words: "8 lights", "a TV", "a fridge". */
  runs: string[];
  kit: GalleryKitItem[];
  media: GalleryMedia[];
  featured: boolean;
  /** Development sample: drawn in code, labelled "Sample", never served in production. */
  sample?: boolean;
};

/** One entry as GET /api/v1/gallery and GET /api/v1/admin/gallery return it. */
export type ApiGalleryEntry = components['schemas']['GalleryEntry'];
