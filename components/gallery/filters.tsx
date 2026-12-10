import Link from 'next/link';
import { GALLERY_VIEWS, type GalleryView } from '@/lib/gallery/types';

const LABEL: Record<GalleryView, string> = {
  installations: 'Installations',
  products: 'Products',
  videos: 'Videos',
  other: 'Other',
};

export function viewHref(view: GalleryView): string {
  return view === 'installations' ? '/gallery' : `/gallery/${view}`;
}

/** Plain links, so filtering works before JavaScript and every view has its own cached URL. */
export function GalleryFilters({
  current,
  counts,
}: {
  current: GalleryView;
  counts: Record<GalleryView, number>;
}) {
  const views = GALLERY_VIEWS.filter((view) => view === current || counts[view] > 0);
  if (views.length < 2) return null;
  return (
    <nav className="gallery-filters" aria-label="Gallery sections">
      {views.map((view) => (
        <Link
          key={view}
          href={viewHref(view)}
          aria-current={view === current ? 'page' : undefined}
        >
          {LABEL[view]}
          <span className="gallery-filters__count">{counts[view]}</span>
        </Link>
      ))}
    </nav>
  );
}

export { LABEL as VIEW_LABEL };
