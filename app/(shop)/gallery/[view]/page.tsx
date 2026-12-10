import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Suspense } from 'react';
import { GalleryViewFallback, GalleryViewPage, VIEW_COPY } from '@/components/gallery/view-page';
import { GALLERY_VIEWS, type GalleryView } from '@/lib/gallery/types';

type Props = { params: Promise<{ view: string }> };

const isView = (value: string): value is GalleryView =>
  (GALLERY_VIEWS as readonly string[]).includes(value);

export async function generateStaticParams() {
  return GALLERY_VIEWS.map((view) => ({ view }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view } = await params;
  if (!isView(view)) return { title: 'Gallery' };
  return {
    title: `Gallery: ${VIEW_COPY[view].title.toLowerCase()}`,
    description: VIEW_COPY[view].lede,
    alternates: { canonical: view === 'installations' ? '/gallery' : `/gallery/${view}` },
  };
}

async function ViewContent({ params }: Props) {
  const { view } = await params;
  if (!isView(view)) notFound();
  if (view === 'installations') permanentRedirect('/gallery');
  return <GalleryViewPage view={view} />;
}

export default function GalleryViewRoute({ params }: Props) {
  return (
    <Suspense fallback={<GalleryViewFallback view="installations" />}>
      <ViewContent params={params} />
    </Suspense>
  );
}
