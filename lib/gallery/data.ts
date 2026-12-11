import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { api, requireApiData } from '@/lib/api/client';
import { getAllProducts, type Product } from '@/lib/catalog/data';
import { normalizeEntry } from './media';
import { sampleEntries } from './samples';
import type { GalleryEntry, GalleryKind, GalleryView } from './types';

export type GallerySource = 'api' | 'samples';

/**
 * Published entries from GET /api/v1/gallery, in the API's order: featured first, then the most
 * recently finished. Any failure throws, so a cached gallery is never replaced by an empty one
 * during an outage.
 */
async function fetchApiGallery(): Promise<GalleryEntry[]> {
  const entries: GalleryEntry[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, response } = await api.GET('/api/v1/gallery', {
      params: { query: { limit: 100, offset } },
    });
    const page = requireApiData(data, response.status, 'Gallery list');
    entries.push(...page.data.filter((entry) => entry.published).map(normalizeEntry));
    if (!page.pagination.has_more || offset > 5000) return entries;
  }
}

async function loadGallery(): Promise<{ entries: GalleryEntry[]; source: GallerySource }> {
  'use cache';
  cacheLife('content');
  cacheTag('gallery');
  const entries = await fetchApiGallery();
  // Development only: with nothing published yet, drawn samples show the layout.
  if (entries.length === 0 && process.env.NODE_ENV === 'development') {
    return { entries: sampleEntries(await getAllProducts()), source: 'samples' };
  }
  return { entries, source: 'api' };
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
      (candidate) => candidate.active && candidate.id === item.productId,
    );
    if (product) lines.push({ product, quantity: item.quantity });
  }
  return lines;
}
