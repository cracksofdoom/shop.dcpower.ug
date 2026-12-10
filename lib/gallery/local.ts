import type { GalleryEntry } from './types';

/**
 * The gallery the shop shows until GET /api/v1/gallery exists (docs/api/gallery.md).
 *
 * Add real work only: photos and videos from our own jobs, with the customer's permission.
 * Put images in public/gallery/ (WebP or JPEG, about 1600px on the long side) and reference
 * them as "/gallery/file-name.webp". Videos go on YouTube; paste the link as the video.
 *
 * Example:
 * {
 *   id: 'mukono-home-2026-11',
 *   slug: 'home-system-mukono',
 *   kind: 'installation',
 *   title: 'Home system',
 *   summary: 'Panels on the back roof, battery and inverter in the store room.',
 *   story: null,
 *   location: 'Mukono',
 *   systemSize: '2.4 kW',
 *   completedOn: '2026-11-20',
 *   runs: ['8 lights', 'a TV', 'phone charging'],
 *   kit: [{ productId: null, slug: 'product-slug-from-the-shop', quantity: 4 }],
 *   media: [
 *     { id: 'b', type: 'image', stage: 'before', image: '/gallery/mukono-before.webp',
 *       youtubeId: null, file: null, caption: null, alt: 'Bare iron-sheet roof before the work' },
 *     { id: 'i', type: 'image', stage: 'installed', image: '/gallery/mukono-installed.webp',
 *       youtubeId: null, file: null, caption: null, alt: 'Four panels mounted on the roof' },
 *     { id: 'n', type: 'image', stage: 'night', image: '/gallery/mukono-night.webp',
 *       youtubeId: null, file: null, caption: null, alt: 'The house with its lights on at night' },
 *   ],
 *   featured: true,
 * },
 */
export const LOCAL_GALLERY: GalleryEntry[] = [];
