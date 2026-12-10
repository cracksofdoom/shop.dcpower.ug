import Image from 'next/image';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { YouTubePlayer } from '@/components/client/youtube-player';
import { kindToView } from '@/lib/gallery/data';
import { youtubePoster } from '@/lib/gallery/media';
import type { GalleryEntry, GalleryMedia } from '@/lib/gallery/types';
import { GalleryFrame } from './frame';
import { SampleScene } from './scene';

function PlayDisc() {
  return (
    <span className="play-disc" aria-hidden="true">
      <Play />
    </span>
  );
}

/** A YouTube facade, a self-hosted MP4 or, on development samples, a drawn poster. */
export function VideoTile({ entry, media }: { entry: GalleryEntry; media: GalleryMedia }) {
  const title = media.caption ?? entry.title;
  return (
    <figure className="video-tile">
      <div className="video-tile__screen">
        {media.youtubeId ? (
          <YouTubePlayer id={media.youtubeId} title={title}>
            <Image
              src={youtubePoster(media.youtubeId)}
              alt=""
              fill
              sizes="(min-width: 900px) 590px, 100vw"
              unoptimized
              className="video-tile__image"
            />
            <PlayDisc />
            <span className="sr-only">Play video: {title}</span>
          </YouTubePlayer>
        ) : media.file ? (
          <video
            className="video-tile__player"
            src={media.file}
            controls
            preload="none"
            playsInline
            poster={entry.media.find((item) => item.image)?.image ?? undefined}
          >
            <a href={media.file}>Download the video</a>
          </video>
        ) : (
          <span className="video-tile__poster">
            <SampleScene stage="installed" />
            <PlayDisc />
            <span className="frame__sample">Sample</span>
          </span>
        )}
      </div>
      <figcaption className="tile-caption">
        <Link href={`/gallery/${kindToView(entry.kind)}/${entry.slug}`}>{title}</Link>
        {media.caption && media.caption !== entry.title && <span>{entry.title}</span>}
      </figcaption>
    </figure>
  );
}

/** Product photos and other media: the first still, its caption, and where it leads. */
export function MediaTile({ entry }: { entry: GalleryEntry }) {
  const still = entry.media.find((item) => item.type === 'image');
  const href = `/gallery/${kindToView(entry.kind)}/${entry.slug}`;
  return (
    <article className="media-tile">
      {still ? (
        <GalleryFrame
          entry={entry}
          media={still}
          sizes="(min-width: 900px) 390px, (min-width: 560px) 50vw, 100vw"
          label={still.stage !== 'other'}
        />
      ) : null}
      <div className="tile-caption">
        <h2>
          <Link href={href}>{entry.title}</Link>
        </h2>
        {entry.summary && <p>{entry.summary}</p>}
      </div>
    </article>
  );
}
