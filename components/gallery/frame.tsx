import Image from 'next/image';
import { STAGE_LABEL } from '@/lib/gallery/media';
import type { GalleryEntry, GalleryMedia } from '@/lib/gallery/types';
import { SampleScene } from './scene';

export function GalleryFrame({
  entry,
  media,
  sizes,
  label = true,
}: {
  entry: GalleryEntry;
  media: GalleryMedia;
  sizes: string;
  label?: boolean;
}) {
  const stage = STAGE_LABEL[media.stage];
  return (
    <figure className="frame">
      {media.image ? (
        <Image
          src={media.image}
          alt={media.alt ?? `${entry.title}: ${stage.toLowerCase()}`}
          fill
          sizes={sizes}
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
