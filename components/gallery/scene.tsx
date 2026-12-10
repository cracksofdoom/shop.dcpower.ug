import type { MediaStage } from '@/lib/gallery/types';

/**
 * Drawn stand-in for a photo on development samples only (lib/gallery/samples.ts). It shows the
 * same roof in each stage so the before, installed and after-dark sequence reads at a glance.
 */
export function SampleScene({ stage }: { stage: MediaStage }) {
  return (
    <span className={`scene scene--${stage}`} aria-hidden="true">
      <span className="scene__roof" />
      <span className="scene__panels" />
      <span className="scene__wall">
        <i />
        <i />
      </span>
    </span>
  );
}
