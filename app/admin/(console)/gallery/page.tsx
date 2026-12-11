import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CircleCheck, ExternalLink, Images, Plus } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { StatusBadge } from '@/components/admin/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/admin/format';
import { getAdminGallery } from '@/lib/admin/gallery';
import { requireAdmin } from '@/lib/admin/session';
import type { GalleryKind } from '@/lib/gallery/types';

export const metadata: Metadata = { title: 'Gallery' };

const KIND_LABEL: Record<GalleryKind, string> = {
  installation: 'Installation',
  product: 'Product',
  other: 'Other',
};

type Props = { searchParams: Promise<{ saved?: string; deleted?: string }> };

type Row = {
  key: string;
  href: string;
  title: string;
  slug: string;
  kind: GalleryKind;
  location: string | null;
  photos: number;
  videos: number;
  published: boolean;
  thumb: string | null;
  updated: string;
};

async function GalleryList({ searchParams }: Props) {
  const { auth } = await requireAdmin();
  const [entries, flags] = await Promise.all([getAdminGallery(auth), searchParams]);
  const rows: Row[] = entries.map((entry) => {
    const installed =
      entry.media.find((m) => m.type === 'image' && m.stage === 'installed') ??
      entry.media.find((m) => m.type === 'image');
    return {
      key: entry.id,
      href: `/admin/gallery/${entry.id}`,
      title: entry.title,
      slug: entry.slug,
      kind: entry.kind,
      location: entry.location,
      photos: entry.media.filter((m) => m.type === 'image').length,
      videos: entry.media.filter((m) => m.type === 'video').length,
      published: entry.published,
      thumb: installed?.image_id ? `/shop-image/${installed.image_id}` : null,
      updated: entry.updated_at,
    };
  });

  return (
    <AdminPage
      title="Gallery"
      description="Installations by our team, product photos and videos, shown at /gallery."
      actions={
        <>
          <Link href="/gallery" target="_blank" className={buttonVariants({ variant: 'outline' })}>
            <ExternalLink data-icon="inline-start" /> View the gallery
          </Link>
          <Link href="/admin/gallery/new" className={buttonVariants()}>
            <Plus data-icon="inline-start" /> New entry
          </Link>
        </>
      }
    >
      {flags.saved && (
        <Alert>
          <CircleCheck />
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>The gallery on the shop updates within a few seconds.</AlertDescription>
        </Alert>
      )}
      {flags.deleted && (
        <Alert>
          <CircleCheck />
          <AlertTitle>Entry deleted</AlertTitle>
        </Alert>
      )}

      {rows.length === 0 ? (
        <Empty className="rounded-xl bg-card ring-1 ring-foreground/10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Images />
            </EmptyMedia>
            <EmptyTitle>No gallery entries yet</EmptyTitle>
            <EmptyDescription>
              Start with a recent installation: a photo of the site before, the finished system,
              and the lights on after dark. The Gallery link appears in the shop once there is
              one.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Entry</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden md:table-cell">Media</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden pr-4 lg:table-cell">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.key} className="relative">
                  <TableCell className="pl-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                        {row.thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
                          <img src={row.thumb} alt="" className="size-full object-cover" />
                        ) : (
                          <Images aria-hidden="true" className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={row.href}
                          className="block max-w-[30ch] truncate font-medium after:absolute after:inset-0 hover:text-primary"
                        >
                          {row.title}
                        </Link>
                        <span className="text-xs text-muted-foreground">
                          {[row.location, row.slug].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {KIND_LABEL[row.kind]}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground tabular-nums md:table-cell">
                    {row.photos} {row.photos === 1 ? 'photo' : 'photos'}
                    {row.videos > 0 && `, ${row.videos} ${row.videos === 1 ? 'video' : 'videos'}`}
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={row.published ? 'good' : 'neutral'} dot={false}>
                      {row.published ? 'Published' : 'Draft'}
                    </StatusBadge>
                  </TableCell>
                  <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                    {formatDate(row.updated)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </AdminPage>
  );
}

export default function AdminGalleryPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Gallery" />}>
      <GalleryList {...props} />
    </Suspense>
  );
}
