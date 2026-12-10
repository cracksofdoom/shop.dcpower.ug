import type { ApiGalleryEntry, GalleryEntry, GalleryMedia, MediaStage } from './types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/** Accepts youtube.com/watch?v=, youtu.be/, /shorts/, /embed/ and /live/ links, or a bare id. */
export function youtubeId(input: string | null | undefined): string | null {
  if (!input) return null;
  const value = input.trim();
  if (YOUTUBE_ID.test(value)) return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0] ?? null;
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else {
      const [, section, segment] = url.pathname.split('/');
      if (['shorts', 'embed', 'live'].includes(section ?? '')) id = segment ?? null;
    }
  }
  return id && YOUTUBE_ID.test(id) ? id : null;
}

/** Local files must sit under /gallery/ in public/, so nothing else on the site can be framed. */
function localPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/gallery/') || value.includes('..')) return null;
  return value;
}

export function imageSrc(value: string | null | undefined): string | null {
  if (!value) return null;
  if (UUID.test(value)) return `/shop-image/${value}`;
  return localPath(value);
}

export function videoFile(value: string | null | undefined): string | null {
  const path = localPath(value);
  return path && /\.(mp4|webm)$/i.test(path) ? path : null;
}

export function youtubePoster(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youtubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
}

export const STAGE_LABEL: Record<MediaStage, string> = {
  before: 'Before',
  installed: 'Installed',
  night: 'After dark',
  other: 'On site',
};

const STAGE_ORDER: Record<MediaStage, number> = { before: 0, installed: 1, night: 2, other: 3 };

/** A still the page can show: a photo, or a drawn scene on a development sample. */
function isStill(entry: GalleryEntry, item: GalleryMedia): boolean {
  return item.type === 'image' && (item.image != null || entry.sample === true);
}

/** The three frames of an installation, in story order: site, system, lights on. */
export function storyFrames(entry: GalleryEntry): GalleryMedia[] {
  const picked: GalleryMedia[] = [];
  for (const stage of ['before', 'installed', 'night'] as const) {
    const frame = entry.media.find((item) => item.stage === stage && isStill(entry, item));
    if (frame) picked.push(frame);
  }
  if (picked.length >= 2) return picked;
  return entry.media.filter((item) => isStill(entry, item)).slice(0, 3);
}

export function videosOf(entry: GalleryEntry): GalleryMedia[] {
  return entry.media.filter(
    (item) => item.type === 'video' && (item.youtubeId || item.file || entry.sample),
  );
}

export function sortMedia(media: GalleryMedia[]): GalleryMedia[] {
  return [...media].sort((a, b) => STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage]);
}

export function normalizeEntry(entry: ApiGalleryEntry): GalleryEntry {
  return {
    id: entry.id,
    slug: entry.slug,
    kind: entry.kind,
    title: entry.title,
    summary: entry.summary,
    story: entry.story,
    location: entry.location,
    systemSize: entry.system_size,
    completedOn: entry.completed_on,
    runs: entry.runs ?? [],
    kit: (entry.products ?? []).map((item) => ({
      productId: item.product_id,
      slug: null,
      quantity: Math.max(1, item.quantity),
    })),
    media: (entry.media ?? [])
      .map((item) => ({
        id: item.id,
        type: item.type,
        stage: item.stage,
        image: imageSrc(item.image_id),
        youtubeId: item.type === 'video' ? youtubeId(item.video_url) : null,
        file: item.type === 'video' ? videoFile(item.video_url) : null,
        caption: item.caption,
        alt: item.alt,
      }))
      .filter((item) => (item.type === 'image' ? item.image : item.youtubeId || item.file)),
    featured: entry.featured,
  };
}
