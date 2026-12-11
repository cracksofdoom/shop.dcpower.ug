import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { GalleryViewFallback, GalleryViewPage, VIEW_COPY } from '@/components/gallery/view-page';
import { GALLERY_VIEWS, type GalleryView } from '@/lib/gallery/types';

type Props = { params: Promise<{ view: string }> };

/** /gallery/installations redirects to /gallery in next.config.ts; the rest live here. */
const SUB_VIEWS = GALLERY_VIEWS.filter((view) => view !== 'installations');
const isView = (value: string): value is GalleryView =>
  (SUB_VIEWS as readonly string[]).includes(value);

export async function generateStaticParams() {
  return SUB_VIEWS.map((view) => ({ view }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view } = await params;
  if (!isView(view)) return { title: 'Gallery' };
  return {
    title: `Gallery: ${VIEW_COPY[view].title.toLowerCase()}`,
    description: VIEW_COPY[view].lede,
    alternates: { canonical: `/gallery/${view}` },
  };
}

async function ViewContent({ params }: Props) {
  const { view } = await params;
  if (!isView(view)) notFound();
  return <GalleryViewPage view={view} />;
}

export default function GalleryViewRoute({ params }: Props) {
  return (
    <Suspense fallback={<GalleryViewFallback />}>
      <ViewContent params={params} />
    </Suspense>
  );
}
