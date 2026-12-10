/**
 * Gallery shapes. The API contract is proposed in docs/api/gallery.md: the backend does not serve
 * these routes yet, so the shop reads lib/gallery/local.ts until it does. Wire fields are snake_case
 * (ApiGalleryEntry); the app works with the camelCase GalleryEntry that normalize() produces.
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
  /** Image URL the page can load: /shop-image/{id} for API images, /gallery/... for local files. */
  image: string | null;
  /** YouTube video id, when the video lives on YouTube. */
  youtubeId: string | null;
  /** Site path of a self-hosted MP4 under /gallery/, when it does not. */
  file: string | null;
  caption: string | null;
  alt: string | null;
};

export type GalleryKitItem = {
  /** API product id. Local entries may name the product by slug instead. */
  productId: string | null;
  slug: string | null;
  quantity: number;
};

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

/** What the proposed GET /api/v1/gallery returns per entry (docs/api/gallery.md). */
export type ApiGalleryEntry = {
  id: string;
  slug: string;
  kind: GalleryKind;
  title: string;
  summary: string | null;
  story: string | null;
  location: string | null;
  system_size: string | null;
  completed_on: string | null;
  runs: string[];
  products: { product_id: string; quantity: number }[];
  media: {
    id: string;
    type: 'image' | 'video';
    stage: MediaStage;
    image_id: string | null;
    video_url: string | null;
    caption: string | null;
    alt: string | null;
  }[];
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ApiGalleryList = {
  data: ApiGalleryEntry[];
  pagination: { limit: number; offset: number; total: number; has_more: boolean };
};
