import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { viewHref, VIEW_LABEL } from '@/components/gallery/filters';
import { GalleryFrame } from '@/components/gallery/frame';
import { InstallationStory } from '@/components/gallery/story';
import { VideoTile } from '@/components/gallery/tiles';
import { getGallery, getGalleryEntry, kindToView } from '@/lib/gallery/data';
import { storyFrames, videosOf } from '@/lib/gallery/media';
import { GALLERY_VIEWS, type GalleryView } from '@/lib/gallery/types';
import { Skeleton } from '@/components/ui/skeleton';
import { SHARE_BASE, SHARE_IMAGE } from '@/lib/share';

type Props = { params: Promise<{ view: string; slug: string }> };
const PLACEHOLDER = '__none__';

const isView = (value: string): value is GalleryView =>
  (GALLERY_VIEWS as readonly string[]).includes(value);

export async function generateStaticParams() {
  const { entries } = await getGallery();
  if (entries.length === 0) return [{ view: 'installations', slug: PLACEHOLDER }];
  return entries.map((entry) => ({ view: kindToView(entry.kind), slug: entry.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view, slug } = await params;
  const entry = isView(view) ? await getGalleryEntry(view, slug) : null;
  if (!entry) return { title: 'Gallery' };
  const cover = storyFrames(entry).findLast((media) => media.image)?.image;
  return {
    title: entry.title,
    description: entry.summary ?? undefined,
    alternates: { canonical: `/gallery/${view}/${entry.slug}` },
    robots: entry.sample ? { index: false, follow: false } : undefined,
    openGraph: {
      ...SHARE_BASE,
      type: 'article',
      title: entry.title,
      description: entry.summary ?? undefined,
      images: cover ? [{ url: cover, alt: entry.title }] : [SHARE_IMAGE],
    },
  };
}

async function EntryContent({ params }: Props) {
  const { view, slug } = await params;
  if (!isView(view) || slug === PLACEHOLDER) notFound();
  const entry = await getGalleryEntry(view, slug);
  if (!entry) notFound();
  const shown = new Set(storyFrames(entry).map((media) => media.id));
  const more = entry.media.filter((media) => media.type === 'image' && !shown.has(media.id));
  const videos = videosOf(entry);
  return (
    <main id="main-content" className="gallery-page gallery-entry">
      <nav className="site-width breadcrumbs" aria-label="Breadcrumb">
        <Link href="/gallery">Gallery</Link>
        <ChevronRight aria-hidden="true" />
        {view !== 'installations' && (
          <>
            <Link href={viewHref(view)}>{VIEW_LABEL[view]}</Link>
            <ChevronRight aria-hidden="true" />
          </>
        )}
        <span aria-current="page">{entry.title}</span>
      </nav>

      <InstallationStory entry={entry} headingLevel={1} linkTitle={false} lead />

      {entry.story && (
        <section className="site-width gallery-entry__story" aria-label="About this job">
          {entry.story
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
        </section>
      )}

      {more.length > 0 && (
        <section className="site-width gallery-entry__more" aria-labelledby="more-photos">
          <h2 id="more-photos">More photos</h2>
          <div className="tile-grid">
            {more.map((media) => (
              <GalleryFrame
                key={media.id}
                entry={entry}
                media={media}
                sizes="(min-width: 900px) 390px, (min-width: 560px) 50vw, 100vw"
                label={media.stage !== 'other'}
              />
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className="site-width gallery-entry__more" aria-labelledby="entry-videos">
          <h2 id="entry-videos">{videos.length === 1 ? 'Video' : 'Videos'}</h2>
          <div className="tile-grid tile-grid--video">
            {videos.map((media) => (
              <VideoTile key={media.id} entry={entry} media={media} />
            ))}
          </div>
        </section>
      )}

      <p className="site-width gallery-entry__back">
        <Link href={viewHref(view)} className="text-link text-link--back">
          <ArrowLeft aria-hidden="true" /> All {VIEW_LABEL[view].toLowerCase()}
        </Link>
      </p>
    </main>
  );
}

export default function GalleryEntryPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="gallery-page" aria-busy="true">
          <div className="site-width flex flex-col gap-4">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="aspect-[6/5] w-full max-w-[300px] rounded-[14px] md:aspect-[3/1] md:max-w-none" />
            <Skeleton className="h-8 w-2/3" />
          </div>
          <span className="sr-only">Loading…</span>
        </main>
      }
    >
      <EntryContent params={params} />
    </Suspense>
  );
}
