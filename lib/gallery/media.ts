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

/** Uploaded photos are served through the image proxy; anything that is not an image id is dropped. */
export function imageSrc(value: string | null | undefined): string | null {
  return value && UUID.test(value) ? `/shop-image/${value}` : null;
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

/** The order the work happened: the bare site, photos from the job, the result, the lights on. */
const STORY_ORDER: Record<MediaStage, number> = { before: 0, other: 1, installed: 2, night: 3 };

/** A still the page can show: a photo, or a drawn scene on a development sample. */
function isStill(entry: GalleryEntry, item: GalleryMedia): boolean {
  return item.type === 'image' && (item.image != null || entry.sample === true);
}

/**
 * Up to three frames for an installation, in the order the work happened. Two or more photos
 * tagged before, installed or after dark tell the story on their own. With fewer, untagged
 * photos fill it to three, so a tagged photo is never left out for the first ones uploaded.
 */
export function storyFrames(entry: GalleryEntry): GalleryMedia[] {
  const stills = entry.media.filter((item) => isStill(entry, item));
  const tagged = (['before', 'installed', 'night'] as const)
    .map((stage) => stills.find((item) => item.stage === stage))
    .filter((item): item is GalleryMedia => item !== undefined);
  if (tagged.length >= 2) return tagged;
  const fill = stills.filter((item) => !tagged.includes(item)).slice(0, 3 - tagged.length);
  return [...tagged, ...fill].sort((a, b) => STORY_ORDER[a.stage] - STORY_ORDER[b.stage]);
}

export function videosOf(entry: GalleryEntry): GalleryMedia[] {
  return entry.media.filter(
    (item) => item.type === 'video' && (item.youtubeId || entry.sample),
  );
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
      quantity: Math.max(1, item.quantity),
    })),
    media: (entry.media ?? [])
      .map((item) => ({
        id: item.id,
        type: item.type,
        stage: item.stage,
        image: item.type === 'image' ? imageSrc(item.image_id) : null,
        youtubeId: item.type === 'video' ? youtubeId(item.video_url) : null,
        caption: item.caption,
        alt: item.alt,
      }))
      .filter((item) => (item.type === 'image' ? item.image : item.youtubeId)),
    featured: entry.featured,
  };
}
