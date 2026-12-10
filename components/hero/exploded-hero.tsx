import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ExplodedStage } from '@/components/client/exploded-stage';
import styles from './exploded-hero.module.css';

/** Top to bottom. `depth` is the layer's slot in the stack, 0 = bottom. */
const LAYERS = [
  { kind: 'frame', name: 'Aluminium frame', note: 'Rigid, corrosion-resistant edge' },
  { kind: 'glass', name: 'Tempered glass', note: 'Shields the cells from hail and dust' },
  { kind: 'eva', name: 'EVA encapsulant', note: 'Bonds and seals every layer' },
  { kind: 'cells', name: 'Monocrystalline cells', note: 'Turn sunlight into DC power' },
  { kind: 'eva', name: 'EVA encapsulant', note: 'A second protective seal' },
  { kind: 'backsheet', name: 'Backsheet', note: 'Insulates and keeps moisture out' },
  { kind: 'junction', name: 'Junction box', note: 'Safe output to your system' },
] as const;

export function ExplodedHero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={`site-width ${styles.grid}`}>
        <div className={styles.copy}>
          <p className="eyebrow eyebrow--light">POWER YOUR NEXT MOVE</p>
          <h1 id="hero-title" className={styles.title}>
            Energy that works <em>for your world.</em>
          </h1>
          <p className={styles.lead}>
            Dependable solar products for homes, businesses and the people building a brighter
            future across Uganda. Know what you are buying, down to the last layer.
          </p>
          <div className={styles.actions}>
            <Link href="/c/solar-panels-lighting" className="button button--light">
              Shop solar panels <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="/contact" className="button button--outline-light">
              Get expert advice
            </Link>
          </div>
          <ul className={styles.proof}>
            <li>
              <b>01</b> Quality solar equipment
            </li>
            <li>
              <b>02</b> Practical support
            </li>
            <li>
              <b>03</b> Delivery across Uganda
            </li>
          </ul>
        </div>

        <figure className={styles.figure}>
          <ExplodedStage>
            <div className={styles.stack} aria-hidden="true">
              <div className={styles.ground} />
              {LAYERS.map((layer, index) => (
                <div
                  key={`${layer.kind}-${index}`}
                  className={`${styles.layer} ${styles[layer.kind]}`}
                  style={{ '--d': LAYERS.length - 1 - index } as React.CSSProperties}
                >
                  <span className={styles.label}>
                    <i className={styles.leader} />
                    <b>{String(index + 1).padStart(2, '0')}</b>
                    <span className={styles.labelText}>
                      {layer.name}
                      <small>{layer.note}</small>
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </ExplodedStage>
          <ol className={styles.legend} aria-hidden="true">
            {LAYERS.map((layer, index) => (
              <li key={`${layer.kind}-${index}`}>
                <b>{String(index + 1).padStart(2, '0')}</b> {layer.name}
              </li>
            ))}
          </ol>
          <figcaption className="sr-only">
            Exploded view of a solar panel, from top to bottom:{' '}
            {LAYERS.map((layer) => `${layer.name}, ${layer.note.toLowerCase()}`).join('; ')}.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
