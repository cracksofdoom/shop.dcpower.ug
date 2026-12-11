import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { CategoryIcon } from '@/components/category-icon';
import { Skeleton } from '@/components/ui/skeleton';
import { addKitToCart } from '@/lib/cart/actions';
import { productImage } from '@/lib/catalog/image';
import { resolveKit, kindToView } from '@/lib/gallery/data';
import { joinList, monthYear } from '@/lib/gallery/format';
import { storyFrames } from '@/lib/gallery/media';
import type { GalleryEntry } from '@/lib/gallery/types';
import { ugx } from '@/lib/format';
import { GalleryFrame } from './frame';

/**
 * One installation: the site, the finished system and the lights on after dark, swiped on a
 * phone and side by side on a desktop; then where it is, what it runs, and the kit with prices.
 * Frames and facts are in the route's shell; the kit reads live catalogue prices, whose cache is
 * too short-lived for the shell, so it streams in behind a skeleton of the same height.
 */
export function InstallationStory({
  entry,
  headingLevel = 2,
  linkTitle = true,
  compact = false,
  lead = false,
}: {
  entry: GalleryEntry;
  headingLevel?: 1 | 2 | 3;
  linkTitle?: boolean;
  /** Home teaser: frames and facts only; the kit lives on the gallery. */
  compact?: boolean;
  /** The first story on the page, whose frames are above the fold. */
  lead?: boolean;
}) {
  const frames = storyFrames(entry);
  const href = `/gallery/${kindToView(entry.kind)}/${entry.slug}`;
  const meta = [entry.location, entry.systemSize, monthYear(entry.completedOn)].filter(Boolean);
  const Heading = (['h1', 'h2', 'h3'] as const)[headingLevel - 1];
  const titleId = `story-${entry.slug}`;
  return (
    <article className="story" data-frames={frames.length} aria-labelledby={titleId}>
      {frames.length > 0 && (
        <div className="story__frames">
          <ol className="story__strip" aria-label={`Photos of ${entry.title}`}>
            {frames.map((media, index) => (
              <li key={media.id}>
                <GalleryFrame
                  entry={entry}
                  media={media}
                  sizes="(min-width: 900px) 400px, min(300px, 80vw)"
                  label={media.stage !== 'other'}
                  load={lead ? (index === 0 ? 'high' : 'eager') : undefined}
                />
              </li>
            ))}
          </ol>
          {frames.length > 1 && (
            <span
              className="story__track"
              style={{ '--frames': frames.length } as React.CSSProperties}
              aria-hidden="true"
            >
              {frames.map((media) => (
                <i key={media.id} />
              ))}
            </span>
          )}
        </div>
      )}

      <div className={compact ? 'story__body story__body--compact' : 'story__body'}>
        <div className="story__facts">
          <Heading id={titleId} className="story__title">
            {linkTitle ? <Link href={href}>{entry.title}</Link> : entry.title}
          </Heading>
          {meta.length > 0 && <p className="story__meta">{meta.join(' · ')}</p>}
          {entry.runs.length > 0 && (
            <p className="story__runs">
              <strong>Runs</strong> {joinList(entry.runs)}
            </p>
          )}
          {entry.summary && <p className="story__summary">{entry.summary}</p>}
        </div>

        {compact ? null : entry.kit.length > 0 ? (
          <Suspense fallback={<KitSkeleton rows={entry.kit.length} />}>
            <StoryKit entry={entry} />
          </Suspense>
        ) : (
          <AskAboutSystem />
        )}
      </div>
    </article>
  );
}

function AskAboutSystem() {
  return (
    <div className="story__kit story__kit--ask">
      <p>Want a system like this? Tell us what you need to power and we will size it.</p>
      <Link href="/contact" className="text-link">
        <MessageCircle aria-hidden="true" /> Ask our team
      </Link>
    </div>
  );
}

async function StoryKit({ entry }: { entry: GalleryEntry }) {
  const kit = await resolveKit(entry);
  if (kit.length === 0) return <AskAboutSystem />;
  const priced = kit.filter((line) => line.product.price != null);
  const total = priced.reduce((sum, line) => sum + line.product.price! * line.quantity, 0);
  return (
    <form action={addKitToCart} className="story__kit">
      <h3 className="story__kit-title">Equipment in this system</h3>
      <ul className="kit-list">
        {kit.map(({ product, quantity }) => {
          const image = productImage(product);
          return (
            <li key={product.id} className="kit-row">
              <span className="kit-row__thumb">
                {image ? (
                  <Image src={image} alt="" width={88} height={88} unoptimized />
                ) : (
                  <CategoryIcon category={product.category} strokeWidth={1.5} aria-hidden="true" />
                )}
              </span>
              <span className="kit-row__name">
                <Link href={`/p/${product.slug}`} prefetch={false} title={product.name}>
                  {product.name}
                </Link>
                <small>×{quantity} in this system</small>
              </span>
              <span className="kit-row__price">
                {product.price == null ? 'On request' : ugx(product.price * quantity)}
                {product.price != null && quantity > 1 && <small>{ugx(product.price)} each</small>}
              </span>
              <input type="hidden" name="item" value={`${product.id}:${quantity}`} />
            </li>
          );
        })}
      </ul>
      <div className="story__kit-total">
        <p>
          <span>Equipment total</span>
          {priced.length === 0 ? (
            <strong>On request</strong>
          ) : (
            <>
              <strong>{ugx(total)}</strong>
              {priced.length < kit.length && <small>plus items priced on request</small>}
            </>
          )}
        </p>
        <button type="submit" className="button">
          <ShoppingBag aria-hidden="true" /> Add this kit to cart
        </button>
      </div>
    </form>
  );
}

function KitSkeleton({ rows }: { rows: number }) {
  return (
    <div className="story__kit" aria-busy="true">
      <Skeleton className="mb-2 h-4 w-44" />
      <ul className="kit-list" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="kit-row">
            <Skeleton className="size-11 rounded-[10px]" />
            <span className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </span>
            <Skeleton className="h-3.5 w-20" />
          </li>
        ))}
      </ul>
      <div className="story__kit-total">
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-11 w-48 rounded-full" />
      </div>
      <span className="sr-only">Loading prices…</span>
    </div>
  );
}
