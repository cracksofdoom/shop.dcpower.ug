import type { components } from '@/lib/api/schema';
import { youtubeId } from '@/lib/gallery/media';
import { GALLERY_KINDS, type GalleryKind } from '@/lib/gallery/types';
import { slugify } from './product-form';

/** Body of POST /api/v1/admin/gallery and PUT /api/v1/admin/gallery/{id}. */
export type GalleryEntryInput = components['schemas']['GalleryEntryInput'];
type MediaInput = components['schemas']['GalleryMediaInput'];
type ProductInput = components['schemas']['GalleryProduct'];

export type GalleryFieldErrors = Partial<Record<string, string>>;

export const STORY_STAGES = ['before', 'installed', 'night'] as const;
export const KIT_ROWS = 6;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Control characters the API refuses anywhere. Line breaks and tabs are handled per field. */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g;

function raw(form: FormData, name: string): string {
  return String(form.get(name) ?? '').replace(CONTROL, '');
}

/** A single-line field: the API refuses line breaks in it, so they become spaces. */
function text(form: FormData, name: string, max: number): string {
  return raw(form, name).replace(/\s+/g, ' ').trim().slice(0, max);
}

function optional(form: FormData, name: string, max: number): string | null {
  return text(form, name, max) || null;
}

/** The story keeps its line breaks: blank lines separate paragraphs. */
function paragraphs(form: FormData, name: string, max: number): string | null {
  return raw(form, name).replace(/\r\n?/g, '\n').trim().slice(0, max) || null;
}

function lines(value: string, maxItems: number, maxLength: number): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

/**
 * Text fields only: images are uploaded first and passed in as ids, so this stays pure and
 * testable. `images` maps each story stage to its image id, plus any extra photos.
 */
export function parseGalleryForm(
  form: FormData,
  images: { stages: Partial<Record<(typeof STORY_STAGES)[number], string>>; other: string[] },
): { ok: true; input: GalleryEntryInput } | { ok: false; errors: GalleryFieldErrors } {
  const errors: GalleryFieldErrors = {};
  const kind = text(form, 'kind', 20) as GalleryKind;
  if (!GALLERY_KINDS.includes(kind)) errors.kind = 'Choose what this entry shows.';
  const title = text(form, 'title', 120);
  if (title.length < 3) errors.title = 'Give it a short title, like “Home system”.';
  // slugify caps the length, which can leave a trailing hyphen the API refuses.
  const slug = slugify(text(form, 'slug', 120) || title).replace(/-+$/, '');
  if (!slug) errors.slug = 'Use letters and numbers for the web address.';
  const completedOn = optional(form, 'completedOn', 10);
  if (completedOn && (!DATE.test(completedOn) || Number.isNaN(Date.parse(completedOn))))
    errors.completedOn = 'Use a date like 2026-11-20.';

  const alt = (stage: string) => optional(form, `alt_${stage}`, 200);
  const media: MediaInput[] = [];
  for (const stage of STORY_STAGES) {
    const id = images.stages[stage];
    if (id && UUID.test(id))
      media.push({ type: 'image', stage, image_id: id, video_url: null, caption: null, alt: alt(stage) });
  }
  for (const id of images.other.filter((value) => UUID.test(value)).slice(0, 12))
    media.push({ type: 'image', stage: 'other', image_id: id, video_url: null, caption: null, alt: null });

  const videoLines = lines(raw(form, 'videos').slice(0, 2000), 6, 300);
  videoLines.forEach((line, index) => {
    const [link = '', caption = ''] = line.split('|').map((part) => part.trim());
    const id = youtubeId(link);
    if (!id) errors.videos = `Line ${index + 1} is not a YouTube link.`;
    else
      media.push({
        type: 'video',
        stage: 'other',
        image_id: null,
        video_url: `https://www.youtube.com/watch?v=${id}`,
        caption: caption.slice(0, 120) || null,
        alt: null,
      });
  });
  if (kind === 'installation' && !images.stages.installed && media.every((m) => m.type !== 'image'))
    errors.photo_installed = 'Add at least the photo of the finished system.';

  const products: ProductInput[] = [];
  for (let row = 0; row < KIT_ROWS; row += 1) {
    const id = text(form, `product_${row}`, 40);
    if (!id) continue;
    if (!UUID.test(id)) continue;
    const quantity = Math.trunc(Number(text(form, `qty_${row}`, 4)) || 1);
    if (quantity < 1 || quantity > 999) {
      errors[`qty_${row}`] = 'Between 1 and 999.';
      continue;
    }
    const existing = products.find((item) => item.product_id === id);
    if (existing) existing.quantity += quantity;
    else products.push({ product_id: id, quantity });
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    input: {
      kind,
      slug,
      title,
      summary: optional(form, 'summary', 300),
      story: paragraphs(form, 'story', 4000),
      location: optional(form, 'location', 80),
      system_size: optional(form, 'systemSize', 60),
      completed_on: completedOn,
      runs: lines(raw(form, 'runs').slice(0, 600), 12, 60),
      products,
      media,
      featured: form.get('featured') === 'on',
      published: form.get('published') === 'on',
    },
  };
}
