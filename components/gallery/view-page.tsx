import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { galleryCounts, getGallery, getGalleryView } from '@/lib/gallery/data';
import { videosOf } from '@/lib/gallery/media';
import type { GalleryView } from '@/lib/gallery/types';
import { GalleryFilters } from './filters';
import { InstallationStory } from './story';
import { MediaTile, VideoTile } from './tiles';

export const VIEW_COPY: Record<GalleryView, { title: string; lede: string }> = {
  installations: {
    title: 'Before and after',
    lede: 'Real systems, installed by our own team.',
  },
  products: {
    title: 'Products at work',
    lede: 'Our equipment photographed where it is used, with a link to each product.',
  },
  videos: {
    title: 'Videos',
    lede: 'Installations and product demonstrations, filmed by our team.',
  },
  other: {
    title: 'More from our team',
    lede: 'Training days, deliveries and the people behind the installations.',
  },
};

export async function GalleryViewPage({ view }: { view: GalleryView }) {
  const [entries, counts, { source }] = await Promise.all([
    getGalleryView(view),
    galleryCounts(),
    getGallery(),
  ]);
  const copy = VIEW_COPY[view];
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '');
  return (
    <main id="main-content" className="gallery-page">
      <header className="site-width gallery-head">
        <h1>{copy.title}</h1>
        <p>{copy.lede}</p>
        <GalleryFilters current={view} counts={counts} />
      </header>

      {source === 'samples' && (
        <p className="site-width gallery-notice" role="note">
          Development preview: nothing is published in the gallery yet, so these entries are drawn
          samples. They never appear on the live site. Publish real work in{' '}
          <Link href="/admin/gallery">Admin, Gallery</Link>.
        </p>
      )}

      {entries.length === 0 ? (
        <div className="site-width gallery-empty">
          <h2>Photos of our work are on their way</h2>
          <p>
            We are photographing recent installations to post here. Until then, our team can show
            you systems we have installed near you.
          </p>
          <div className="gallery-empty__actions">
            {whatsapp && (
              <a
                className="button"
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hello DC Power, can you show me an installation near me?')}`}
              >
                <MessageCircle aria-hidden="true" /> Ask on WhatsApp
              </a>
            )}
            <Link href="/contact" className={whatsapp ? 'button button--quiet' : 'button'}>
              Contact our team
            </Link>
          </div>
        </div>
      ) : view === 'installations' ? (
        <div className="story-list">
          {entries.map((entry, index) => (
            <InstallationStory key={entry.id} entry={entry} lead={index === 0} />
          ))}
        </div>
      ) : view === 'videos' ? (
        <div className="site-width tile-grid tile-grid--video">
          {entries.flatMap((entry) =>
            videosOf(entry).map((media) => (
              <VideoTile key={media.id} entry={entry} media={media} />
            )),
          )}
        </div>
      ) : (
        <div className="site-width tile-grid">
          {entries.map((entry, index) => (
            <MediaTile key={entry.id} entry={entry} load={index === 0 ? 'high' : undefined} />
          ))}
        </div>
      )}
    </main>
  );
}

/** Only seen on a URL that was not prerendered, which is about to become the not-found page. */
export function GalleryViewFallback() {
  return (
    <main id="main-content" className="gallery-page" aria-busy="true">
      <header className="site-width gallery-head">
        <h1>Gallery</h1>
      </header>
      <div className="site-width gallery-loading" aria-hidden="true" />
      <span className="sr-only">Loading the gallery…</span>
    </main>
  );
}
