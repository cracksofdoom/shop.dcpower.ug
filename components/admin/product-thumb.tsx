import Image from 'next/image';
import { CategoryIcon } from '@/components/category-icon';
import { productImage } from '@/lib/catalog/image';
import type { AdminProduct } from '@/lib/admin/data';

export function ProductThumb({ product }: { product: AdminProduct }) {
  const image = productImage(product);
  return (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-primary ring-1 ring-foreground/5">
      {image ? (
        <Image
          src={image}
          alt=""
          width={40}
          height={40}
          className="size-full object-contain"
          unoptimized
        />
      ) : (
        <CategoryIcon
          category={product.category}
          strokeWidth={1.5}
          className="size-5"
          aria-hidden="true"
        />
      )}
    </span>
  );
}
