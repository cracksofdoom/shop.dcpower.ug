import type { Metadata } from 'next';
import { GalleryViewPage, VIEW_COPY } from '@/components/gallery/view-page';

export const metadata: Metadata = {
  title: 'Gallery: before and after',
  description: VIEW_COPY.installations.lede,
  alternates: { canonical: '/gallery' },
};

/** The default view: installations. Cached with tag `gallery`, so it prerenders in full. */
export default function GalleryPage() {
  return <GalleryViewPage view="installations" />;
}
