import { describe, expect, it } from 'vitest';
import { parseGalleryForm } from '@/lib/admin/gallery-form';
import { joinList, monthYear } from '@/lib/gallery/format';
import { imageSrc, normalizeEntry, storyFrames, videosOf, youtubeId } from '@/lib/gallery/media';
import type { ApiGalleryEntry, GalleryEntry, GalleryMedia } from '@/lib/gallery/types';

const IMG = '0b1c2d3e-4f50-4a61-8b72-9c8d7e6f5a4b';
const IMG2 = '1b1c2d3e-4f50-4a61-8b72-9c8d7e6f5a4b';
const PRODUCT = '2b1c2d3e-4f50-4a61-8b72-9c8d7e6f5a4b';

describe('youtubeId', () => {
  it('reads every common link shape', () => {
    for (const link of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ?t=10',
      'https://youtube.com/shorts/dQw4w9WgXcQ',
      'https://m.youtube.com/watch?v=dQw4w9WgXcQ&feature=share',
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      'dQw4w9WgXcQ',
    ])
      expect(youtubeId(link)).toBe('dQw4w9WgXcQ');
  });
  it('rejects other hosts and malformed ids', () => {
    expect(youtubeId('https://vimeo.com/123456')).toBeNull();
    expect(youtubeId('https://evil.example/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(youtubeId('https://youtu.be/short')).toBeNull();
    expect(youtubeId('javascript:alert(1)')).toBeNull();
  });
});

describe('imageSrc', () => {
  it('serves uploaded images through the image proxy and nothing else', () => {
    expect(imageSrc(IMG)).toBe(`/shop-image/${IMG}`);
    expect(imageSrc('/gallery/roof.webp')).toBeNull();
    expect(imageSrc('/brand/logo-176.webp')).toBeNull();
    expect(imageSrc('https://example.com/a.jpg')).toBeNull();
    expect(imageSrc(null)).toBeNull();
  });
});

describe('normalizeEntry', () => {
  const media = (fields: Partial<ApiGalleryEntry['media'][number]>) => ({
    id: fields.id ?? 'm',
    type: 'image' as const,
    stage: 'other' as const,
    image_id: null,
    video_url: null,
    caption: null,
    alt: null,
    ...fields,
  });
  const api: ApiGalleryEntry = {
    id: 'e1',
    slug: 'home-system-mukono',
    kind: 'installation',
    title: 'Home system',
    summary: 'Panels on the back roof.',
    story: null,
    location: 'Mukono',
    system_size: '2.4 kW',
    completed_on: '2026-11-20',
    runs: ['8 lights', 'a TV'],
    products: [{ product_id: PRODUCT, quantity: 4 }],
    media: [
      media({ id: 'night', stage: 'night', image_id: IMG, alt: 'Lights on after dark' }),
      media({ id: 'lost', stage: 'before', image_id: null }),
      media({ id: 'walk', type: 'video', video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', caption: 'Walk-through' }),
      media({ id: 'vimeo', type: 'video', video_url: 'https://vimeo.com/1' }),
    ],
    featured: true,
    published: true,
    created_at: '2026-11-21T09:00:00Z',
    updated_at: '2026-11-21T09:00:00Z',
  };

  it('maps the API entry to what the pages read', () => {
    const entry = normalizeEntry(api);
    expect(entry).toMatchObject({
      slug: 'home-system-mukono',
      systemSize: '2.4 kW',
      completedOn: '2026-11-20',
      kit: [{ productId: PRODUCT, quantity: 4 }],
      featured: true,
    });
    expect(entry.media.map((item) => item.id)).toEqual(['night', 'walk']);
    expect(entry.media[0]).toMatchObject({ image: `/shop-image/${IMG}`, alt: 'Lights on after dark' });
    expect(videosOf(entry)).toEqual([
      expect.objectContaining({ youtubeId: 'dQw4w9WgXcQ', caption: 'Walk-through', image: null }),
    ]);
  });
});

describe('storyFrames', () => {
  const media = (id: string, stage: GalleryMedia['stage']): GalleryMedia => ({
    id,
    type: 'image',
    stage,
    image: `/shop-image/${id}`,
    youtubeId: null,
    caption: null,
    alt: null,
  });
  const entry = (items: GalleryMedia[]): GalleryEntry => ({
    id: 'e',
    slug: 'e',
    kind: 'installation',
    title: 'Home system',
    summary: null,
    story: null,
    location: null,
    systemSize: null,
    completedOn: null,
    runs: [],
    kit: [],
    media: items,
    featured: false,
  });
  it('orders the frames before, installed, after dark whatever the upload order', () => {
    const frames = storyFrames(entry([media('n', 'night'), media('i', 'installed'), media('b', 'before')]));
    expect(frames.map((frame) => frame.id)).toEqual(['b', 'i', 'n']);
  });
  it('falls back to the first photos when the stages are not set', () => {
    const frames = storyFrames(entry([media('a', 'other'), media('b', 'other')]));
    expect(frames.map((frame) => frame.id)).toEqual(['a', 'b']);
  });
  it('keeps a lone tagged photo, fills with the first others, and orders them as the work went', () => {
    const others = ['o1', 'o2', 'o3', 'o4'].map((id) => media(id, 'other'));
    expect(storyFrames(entry([...others, media('i', 'installed')])).map((f) => f.id)).toEqual(['o1', 'o2', 'i']);
    expect(storyFrames(entry([...others, media('b', 'before')])).map((f) => f.id)).toEqual(['b', 'o1', 'o2']);
  });
  it('tells a two-frame story when two stages are tagged', () => {
    const frames = storyFrames(entry([media('o', 'other'), media('i', 'installed'), media('n', 'night')]));
    expect(frames.map((frame) => frame.id)).toEqual(['i', 'n']);
  });
});

describe('format', () => {
  it('joins what a system runs the way people say it', () => {
    expect(joinList(['8 lights', 'a TV', 'phone charging'])).toBe('8 lights, a TV and phone charging');
    expect(joinList(['a fridge'])).toBe('a fridge');
    expect(joinList([])).toBe('');
  });
  it('shows month and year, and nothing for a bad date', () => {
    expect(monthYear('2026-11-20')).toBe('November 2026');
    expect(monthYear('not a date')).toBeNull();
    expect(monthYear(null)).toBeNull();
  });
});

describe('parseGalleryForm', () => {
  const form = (fields: Record<string, string>) => {
    const data = new FormData();
    for (const [key, value] of Object.entries(fields)) data.set(key, value);
    return data;
  };
  it('builds the API body from the editor', () => {
    const result = parseGalleryForm(
      form({
        kind: 'installation',
        title: 'Home system',
        location: 'Mukono',
        systemSize: '2.4 kW',
        completedOn: '2026-11-20',
        runs: '8 lights\n\na TV\n',
        videos: 'https://youtu.be/dQw4w9WgXcQ | Walk-through',
        product_0: PRODUCT,
        qty_0: '4',
        product_1: PRODUCT,
        qty_1: '1',
        alt_installed: 'Four panels on the roof',
        published: 'on',
      }),
      { stages: { installed: IMG }, other: [IMG2] },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.input.slug).toBe('home-system');
    expect(result.input.runs).toEqual(['8 lights', 'a TV']);
    expect(result.input.products).toEqual([{ product_id: PRODUCT, quantity: 5 }]);
    expect(result.input.media).toEqual([
      expect.objectContaining({ stage: 'installed', image_id: IMG, alt: 'Four panels on the roof' }),
      expect.objectContaining({ stage: 'other', image_id: IMG2 }),
      expect.objectContaining({
        type: 'video',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        caption: 'Walk-through',
      }),
    ]);
    expect(result.input.published).toBe(true);
    expect(result.input.featured).toBe(false);
  });
  it('asks for the finished-system photo and a real YouTube link', () => {
    const result = parseGalleryForm(
      form({ kind: 'installation', title: 'Home system', videos: 'https://vimeo.com/1' }),
      { stages: {}, other: [] },
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.photo_installed).toBeDefined();
    expect(result.errors.videos).toMatch(/YouTube/);
  });
  it('sends text the API accepts: single lines stay single, the story keeps its paragraphs', () => {
    const result = parseGalleryForm(
      form({
        kind: 'product',
        // Its slug is 84 characters with a hyphen at 80, where slugify cuts.
        title: `Panel ${'x'.repeat(73)} wide`,
        summary: 'Four panels\non the roof,\r\n\tfacing north.',
        story: 'First paragraph.\r\n\r\nSecond paragraph.',
        runs: 'shop   lights\r\na fridge',
      }),
      { stages: {}, other: [] },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.input.summary).toBe('Four panels on the roof, facing north.');
    expect(result.input.story).toBe('First paragraph.\n\nSecond paragraph.');
    expect(result.input.runs).toEqual(['shop lights', 'a fridge']);
    expect(result.input.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(result.input.slug.length).toBeLessThanOrEqual(80);
  });
});
