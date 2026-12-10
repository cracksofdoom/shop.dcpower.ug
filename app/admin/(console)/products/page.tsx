import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PackageSearch, Plus, Search } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { ProductThumb } from '@/components/admin/product-thumb';
import { StatusBadge } from '@/components/admin/status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getAdminProducts } from '@/lib/admin/data';
import { formatDate, stockLevel } from '@/lib/admin/format';
import { requireAdmin } from '@/lib/admin/session';
import { CATEGORIES } from '@/lib/catalog/category';
import { ugx } from '@/lib/format';

export const metadata: Metadata = { title: 'Products' };

const VIEWS = {
  all: 'All products',
  live: 'Live',
  hidden: 'Hidden',
  attention: 'Low or out of stock',
} as const;
type View = keyof typeof VIEWS;

type Props = { searchParams: Promise<{ q?: string; category?: string; view?: string }> };

async function ProductList({ searchParams }: Props) {
  const { auth } = await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? '').trim().slice(0, 100);
  const category = CATEGORIES.find((item) => item.label === params.category)?.label ?? '';
  const view: View = params.view && params.view in VIEWS ? (params.view as View) : 'all';
  const products = (
    await getAdminProducts(auth, { q: q || undefined, category: category || undefined })
  )
    .filter((product) => {
      if (view === 'live') return product.active;
      if (view === 'hidden') return !product.active;
      if (view === 'attention') {
        const level = stockLevel(product.stock);
        return product.active && (level === 'out' || level === 'low');
      }
      return true;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <AdminPage
      title="Products"
      description={`${products.length} ${products.length === 1 ? 'product' : 'products'}${q ? ` matching “${q}”` : ''}`}
      actions={
        <Link href="/admin/products/new" className={buttonVariants()}>
          <Plus data-icon="inline-start" /> New product
        </Link>
      }
    >
      <form className="flex flex-wrap items-center gap-2" role="search">
        <div className="relative min-w-56 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search name, SKU or web address"
            aria-label="Search products"
            className="h-9 bg-card pl-8"
          />
        </div>
        <NativeSelect
          name="category"
          defaultValue={category}
          aria-label="Category"
          className="bg-card"
        >
          <NativeSelectOption value="">All categories</NativeSelectOption>
          {CATEGORIES.map((item) => (
            <NativeSelectOption key={item.slug} value={item.label}>
              {item.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect name="view" defaultValue={view} aria-label="Show" className="bg-card">
          {Object.entries(VIEWS).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button type="submit" variant="outline">
          Apply
        </Button>
      </form>

      {products.length === 0 ? (
        <Empty className="rounded-xl bg-card ring-1 ring-foreground/10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageSearch />
            </EmptyMedia>
            <EmptyTitle>No products here</EmptyTitle>
            <EmptyDescription>
              Try a different search or filter, or{' '}
              <Link href="/admin/products/new">add a product</Link>.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Product</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden pr-4 lg:table-cell">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const level = stockLevel(product.stock);
                return (
                  <TableRow key={product.id} className="relative">
                    <TableCell className="pl-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductThumb product={product} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block max-w-[28ch] truncate font-medium after:absolute after:inset-0 hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          <span className="text-xs text-muted-foreground">
                            {product.sku || product.slug}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-[22ch] truncate text-muted-foreground md:table-cell">
                      {product.category}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {product.price == null ? (
                        <span className="text-muted-foreground">Quote</span>
                      ) : (
                        ugx(product.price)
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        tone={
                          level === 'out'
                            ? 'bad'
                            : level === 'low'
                              ? 'warn'
                              : level === 'preorder'
                                ? 'info'
                                : 'good'
                        }
                      >
                        {level === 'preorder'
                          ? 'Pre-order'
                          : level === 'out'
                            ? 'Out'
                            : `${(product.stock.quantity ?? 0).toLocaleString('en-UG')} units`}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <StatusBadge tone={product.active ? 'good' : 'neutral'} dot={false}>
                        {product.active ? 'Live' : 'Hidden'}
                      </StatusBadge>
                    </TableCell>
                    <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                      {formatDate(product.updatedAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </AdminPage>
  );
}

export default function AdminProductsPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Products" />}>
      <ProductList {...props} />
    </Suspense>
  );
}
