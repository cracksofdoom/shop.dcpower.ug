import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { CircleAlert, ExternalLink } from 'lucide-react';
import { AdminPage, AdminPageFallback } from '@/components/admin/admin-page';
import { GalleryForm } from '@/components/admin/client/gallery-form';
import { SubmitButton } from '@/components/admin/client/submit-button';
import { StatusBadge } from '@/components/admin/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminProducts } from '@/lib/admin/data';
import { formatDateTime } from '@/lib/admin/format';
import { getAdminGalleryEntry } from '@/lib/admin/gallery';
import { deleteGalleryEntry } from '@/lib/admin/gallery-actions';
import { galleryDefaults, kitOptions } from '@/lib/admin/gallery-defaults';
import { requireAdmin } from '@/lib/admin/session';
import { kindToView } from '@/lib/gallery/data';

export const metadata: Metadata = { title: 'Edit gallery entry' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };

async function EditEntry({ params, searchParams }: Props) {
  const { auth } = await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [entry, products, flags] = await Promise.all([
    getAdminGalleryEntry(auth, id),
    getAdminProducts(auth),
    searchParams,
  ]);
  if (!entry) notFound();
  return (
    <AdminPage
      title={entry.title}
      description={
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={entry.published ? 'good' : 'neutral'} dot={false}>
            {entry.published ? 'Published' : 'Draft'}
          </StatusBadge>
          <span>Updated {formatDateTime(entry.updated_at)}</span>
        </span>
      }
      back={{ href: '/admin/gallery', label: 'Gallery' }}
      actions={
        entry.published ? (
          <Link
            href={`/gallery/${kindToView(entry.kind)}/${entry.slug}`}
            target="_blank"
            className={buttonVariants({ variant: 'outline' })}
          >
            <ExternalLink data-icon="inline-start" /> View on the shop
          </Link>
        ) : null
      }
    >
      {flags.error === 'delete' && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Not deleted</AlertTitle>
          <AlertDescription>The API refused the delete. Try again in a moment.</AlertDescription>
        </Alert>
      )}
      <GalleryForm
        defaults={galleryDefaults(entry)}
        products={kitOptions(products)}
        idempotencyKey={randomUUID()}
      />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Delete this entry</CardTitle>
          <CardDescription>
            To take it off the shop for a while, untick “Show in the gallery” instead. Deleting
            cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <details className="group">
            <summary className="w-fit cursor-pointer text-sm font-medium text-destructive underline-offset-4 hover:underline">
              I want to delete it
            </summary>
            <form action={deleteGalleryEntry} className="mt-3">
              <input type="hidden" name="id" value={entry.id} />
              <SubmitButton variant="destructive" pendingLabel="Deleting…">
                Delete permanently
              </SubmitButton>
            </form>
          </details>
        </CardContent>
      </Card>
    </AdminPage>
  );
}

export default function EditGalleryEntryPage(props: Props) {
  return (
    <Suspense fallback={<AdminPageFallback title="Edit gallery entry" />}>
      <EditEntry {...props} />
    </Suspense>
  );
}
