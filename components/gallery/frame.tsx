import Image from 'next/image';
import { STAGE_LABEL } from '@/lib/gallery/media';
import type { GalleryEntry, GalleryMedia } from '@/lib/gallery/types';
import { SampleScene } from './scene';

export function GalleryFrame({
  entry,
  media,
  sizes,
  label = true,
  load,
}: {
  entry: GalleryEntry;
  media: GalleryMedia;
  sizes: string;
  label?: boolean;
  /** Above the fold on arrival: `high` marks the page's largest image, fetched first. */
  load?: 'eager' | 'high';
}) {
  const stage = STAGE_LABEL[media.stage];
  return (
    <figure className={`frame frame--${media.stage}`}>
      {media.image ? (
        <Image
          src={media.image}
          alt={media.alt ?? `${entry.title}: ${stage.toLowerCase()}`}
          fill
          sizes={sizes}
          loading={load ? 'eager' : undefined}
          fetchPriority={load === 'high' ? 'high' : undefined}
          unoptimized
          className="frame__image"
        />
      ) : (
        <SampleScene stage={media.stage} />
      )}
      {entry.sample && <span className="frame__sample">Sample</span>}
      {label && <figcaption className="frame__label">{stage}</figcaption>}
    </figure>
  );
}
