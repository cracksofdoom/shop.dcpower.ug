import Image from 'next/image';
import Link from 'next/link';
import { productImage } from '@/lib/catalog/image';
import type { Product } from '@/lib/catalog/data';
import { stockLabel, ugx } from '@/lib/format';

export function ProductCard({ product }: { product: Product }) {
  const image = productImage(product);
  return (
    <article className="product-card">
      <Link
        href={`/p/${product.slug}`}
        prefetch={false}
        className="product-card__image"
        aria-label={`View ${product.name}`}
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            width={560}
            height={420}
            sizes="(min-width: 1200px) 270px, (min-width: 720px) 30vw, 46vw"
            unoptimized
          />
        ) : (
          <span className="image-placeholder" aria-hidden="true">
            DC<span>POWER</span>
          </span>
        )}
        {product.featured && <span className="product-card__flag">Featured</span>}
      </Link>
      <div className="product-card__details">
        <p className="eyebrow">{product.brand || product.category}</p>
        <h3>
          <Link href={`/p/${product.slug}`} prefetch={false}>
            {product.name}
          </Link>
        </h3>
        <p className="product-card__summary">{product.summary}</p>
        <div className="product-card__bottom">
          <div>
            {product.price == null ? (
              <span className="price">Request a quote</span>
            ) : (
              <span className="price">{ugx(product.price)}</span>
            )}
            {product.oldPrice != null &&
              product.price != null &&
              product.oldPrice > product.price && (
                <span className="old-price">{ugx(product.oldPrice)}</span>
              )}
          </div>
          <span className={`stock stock--${product.stock?.status ?? 'out_of_stock'}`}>
            <i />
            {stockLabel(product.stock?.status ?? 'out_of_stock')}
          </span>
        </div>
      </div>
    </article>
  );
}
