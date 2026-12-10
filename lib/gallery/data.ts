import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { getAllProducts, type Product } from '@/lib/catalog/data';
import { LOCAL_GALLERY } from './local';
import { imageSrc, normalizeEntry, videoFile, youtubeId } from './media';
import { sampleEntries } from './samples';
import type { ApiGalleryList, GalleryEntry, GalleryKind, GalleryView } from './types';

const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

export type GallerySource = 'api' | 'local' | 'samples';

/**
 * Published entries from GET /api/v1/gallery. A 404 on the first page means the route is not
 * live yet (docs/api/gallery.md), so the caller falls back to the local list. Any other failure
 * throws, so a cached gallery is never replaced by an empty one during an outage.
 */
async function fetchApiGallery(): Promise<GalleryEntry[] | null> {
  const entries: GalleryEntry[] = [];
  for (let offset = 0; ; offset += 100) {
    const response = await fetch(`${baseUrl}/api/v1/gallery?limit=100&offset=${offset}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (response.status === 404 && offset === 0) return null;
    if (!response.ok) throw new Error(`Gallery list failed with status ${response.status}`);
    const page = (await response.json()) as ApiGalleryList;
    entries.push(...page.data.filter((entry) => entry.published).map(normalizeEntry));
    if (!page.pagination.has_more) return entries;
  }
}

/** Local entries are typed by hand, so their media paths and video links get the API's checks. */
function checkLocal(entry: GalleryEntry): GalleryEntry {
  return {
    ...entry,
    media: entry.media
      .map((item) => ({
        ...item,
        image: imageSrc(item.image),
        youtubeId: item.type === 'video' ? youtubeId(item.youtubeId) : null,
        file: item.type === 'video' ? videoFile(item.file) : null,
      }))
      .filter((item) => (item.type === 'image' ? item.image : item.youtubeId || item.file)),
  };
}

function byStory(a: GalleryEntry, b: GalleryEntry): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  return (b.completedOn ?? '').localeCompare(a.completedOn ?? '');
}

async function loadGallery(): Promise<{ entries: GalleryEntry[]; source: GallerySource }> {
  'use cache';
  cacheLife('content');
  cacheTag('gallery');
  const fromApi = await fetchApiGallery();
  if (fromApi) return { entries: fromApi.sort(byStory), source: 'api' };
  const local = LOCAL_GALLERY.map(checkLocal).sort(byStory);
  if (local.length === 0 && process.env.NODE_ENV === 'development') {
    return { entries: sampleEntries(await getAllProducts()), source: 'samples' };
  }
  return { entries: local, source: 'local' };
}

export async function getGallery(): Promise<{ entries: GalleryEntry[]; source: GallerySource }> {
  return loadGallery();
}

const VIEW_KIND: Record<Exclude<GalleryView, 'videos'>, GalleryKind> = {
  installations: 'installation',
  products: 'product',
  other: 'other',
};

export function kindToView(kind: GalleryKind): Exclude<GalleryView, 'videos'> {
  return kind === 'installation' ? 'installations' : kind === 'product' ? 'products' : 'other';
}

export async function getGalleryView(view: GalleryView): Promise<GalleryEntry[]> {
  const { entries } = await loadGallery();
  if (view === 'videos') return entries.filter((entry) => entry.media.some((m) => m.type === 'video'));
  return entries.filter((entry) => entry.kind === VIEW_KIND[view]);
}

export async function getGalleryEntry(
  view: GalleryView,
  slug: string,
): Promise<GalleryEntry | null> {
  if (view === 'videos') return null;
  const { entries } = await loadGallery();
  return entries.find((entry) => entry.slug === slug && entry.kind === VIEW_KIND[view]) ?? null;
}

/** For the header, footer and home teaser: they must never fail because the gallery did. */
export async function galleryCounts(): Promise<Record<GalleryView, number>> {
  try {
    const { entries } = await loadGallery();
    return {
      installations: entries.filter((entry) => entry.kind === 'installation').length,
      products: entries.filter((entry) => entry.kind === 'product').length,
      videos: entries.filter((entry) => entry.media.some((m) => m.type === 'video')).length,
      other: entries.filter((entry) => entry.kind === 'other').length,
    };
  } catch {
    return { installations: 0, products: 0, videos: 0, other: 0 };
  }
}

export type KitLine = { product: Product; quantity: number };

/** Kit rows with live catalogue names and prices. Inactive or missing products drop out. */
export async function resolveKit(entry: GalleryEntry): Promise<KitLine[]> {
  if (entry.kit.length === 0) return [];
  const products = await getAllProducts();
  const lines: KitLine[] = [];
  for (const item of entry.kit) {
    const product = products.find(
      (candidate) =>
        candidate.active &&
        ((item.productId && candidate.id === item.productId) ||
          (item.slug && candidate.slug === item.slug)),
    );
    if (product) lines.push({ product, quantity: item.quantity });
  }
  return lines;
}
