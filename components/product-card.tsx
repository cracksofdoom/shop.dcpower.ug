import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';
import { ProductArt } from '@/components/product-art';
import { Skeleton } from '@/components/ui/skeleton';
import { addToCart } from '@/lib/cart/actions';
import { productImage } from '@/lib/catalog/image';
import type { Product } from '@/lib/catalog/data';
import { LOW_STOCK, discountPercent, stockLabel, ugx } from '@/lib/format';
import { cn } from '@/lib/utils';

const STOCK_DOT: Record<string, string> = {
  in_stock: 'bg-primary',
  pre_order: 'bg-warning',
  out_of_stock: 'bg-muted-foreground/50',
};

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const image = productImage(product);
  const href = `/p/${product.slug}`;
  const status = product.stock?.status ?? 'out_of_stock';
  const quantity = product.stock?.quantity;
  const lowStock =
    status === 'in_stock' && quantity != null && quantity > 0 && quantity <= LOW_STOCK;
  const onSale =
    product.price != null && product.oldPrice != null && product.oldPrice > product.price;
  const canBuy = product.price != null && status !== 'out_of_stock';
  const specs = product.specs.slice(0, 2);

  return (
    <article className="product-card group/card relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/[0.07] transition-[box-shadow,transform] duration-300 ease-out hover:shadow-[0_22px_44px_-22px_rgba(11,44,34,0.45)] focus-within:ring-2 focus-within:ring-primary/50 motion-safe:hover:-translate-y-0.5">
      <div className="product-card__media relative aspect-[4/3] overflow-hidden bg-gradient-to-b from-muted to-secondary">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            width={560}
            height={420}
            sizes="(min-width: 1200px) 290px, (min-width: 720px) 30vw, 46vw"
            priority={priority}
            className="size-full object-contain mix-blend-multiply transition-transform duration-500 ease-out motion-safe:group-hover/card:scale-[1.04]"
            unoptimized
          />
        ) : (
          <ProductArt
            category={product.category}
            className="transition-transform duration-500 ease-out motion-safe:group-hover/card:scale-[1.04]"
          />
        )}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
          {product.featured && (
            <span className="rounded-full bg-brand-ink px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white uppercase">
              Featured
            </span>
          )}
          {onSale && (
            <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-bold text-brand-ink">
              −{discountPercent(product.price!, product.oldPrice!)}%
            </span>
          )}
        </div>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm ring-1 ring-foreground/5 backdrop-blur-sm">
          <i className={cn('size-1.5 rounded-full', lowStock ? 'bg-warning' : STOCK_DOT[status])} />
          {lowStock ? `Only ${quantity} left` : stockLabel(status)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <p className="truncate text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {product.brand || product.category}
          {product.sku ? <span className="font-normal normal-case"> · {product.sku}</span> : null}
        </p>
        <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] leading-snug font-semibold tracking-[-0.01em] text-foreground">
          <Link
            href={href}
            prefetch={false}
            className="outline-none after:absolute after:inset-0 after:content-[''] hover:text-primary"
          >
            {product.name}
          </Link>
        </h3>
        {specs.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Key specifications">
            {specs.map(([name, value], index) => (
              <li
                key={`${name}-${index}`}
                className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                <span className="sr-only">{name}: </span>
                <span className="font-medium text-foreground">{value}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-3">
          <div className="min-w-0">
            {product.price == null ? (
              <span className="block text-[15px] font-semibold text-foreground">
                Request a quote
              </span>
            ) : (
              <span className="block text-[15px] font-bold sm:text-[17px] tracking-[-0.02em] text-foreground tabular-nums">
                {ugx(product.price)}
              </span>
            )}
            {onSale && (
              <span className="block text-xs text-muted-foreground tabular-nums line-through">
                {ugx(product.oldPrice!)}
              </span>
            )}
          </div>
          {canBuy ? (
            <form action={addToCart} className="relative z-10">
              <input type="hidden" name="productId" value={product.id} />
              <input type="hidden" name="quantity" value="1" />
              <button
                type="submit"
                aria-label={`Add ${product.name} to cart`}
                className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_18px_-8px_rgba(20,122,84,0.8)] transition-[transform,background-color] duration-150 ease-out hover:bg-green-dark active:scale-95"
              >
                <Plus className="size-5" strokeWidth={2.25} aria-hidden="true" />
              </button>
            </form>
          ) : (
            <span
              aria-hidden="true"
              className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground transition-colors group-hover/card:bg-accent group-hover/card:text-accent-foreground"
            >
              <ArrowUpRight className="size-5" strokeWidth={1.75} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/[0.07]"
    >
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="flex flex-col gap-2.5 p-4">
        <Skeleton className="h-2.5 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <div className="mt-3 flex items-end justify-between">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="size-11 rounded-full" />
        </div>
      </div>
    </div>
  );
}
