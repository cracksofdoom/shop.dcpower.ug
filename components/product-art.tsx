import { CategoryIcon } from '@/components/category-icon';
import { cn } from '@/lib/utils';

/** Drawn stand-in used when a product has no photo yet. Pure SVG, no request. */
export function ProductArt({
  category,
  className,
  size = 'md',
}: {
  category: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'product-art relative grid size-full place-items-center text-primary',
        className,
      )}
    >
      <span
        className={cn(
          'grid place-items-center rounded-full bg-background/80 ring-1 ring-foreground/5 shadow-[0_10px_30px_-12px_rgba(11,44,34,0.35)]',
          size === 'lg' ? 'size-36' : size === 'sm' ? 'size-14' : 'size-20',
        )}
      >
        <CategoryIcon
          category={category}
          strokeWidth={1.25}
          className={size === 'lg' ? 'size-16' : size === 'sm' ? 'size-7' : 'size-9'}
        />
      </span>
    </span>
  );
}
