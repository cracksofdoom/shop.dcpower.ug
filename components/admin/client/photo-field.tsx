'use client';

import { useId, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { uploadGalleryPhoto } from '@/lib/admin/gallery-actions';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

const MAX_EDGE = 1600;

/** Phone photos run 3–6 MB. Re-encode to at most 1600px so uploads are quick on mobile data. */
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  let blob = await encode('image/webp', 0.82);
  // Browsers without a WebP encoder hand back PNG, which is larger than the original photo.
  if (!blob || blob.type !== 'image/webp') blob = await encode('image/jpeg', 0.85);
  if (!blob || blob.size >= file.size) return file;
  const extension = blob.type === 'image/webp' ? 'webp' : 'jpg';
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${extension}`, { type: blob.type });
}

async function send(file: File): Promise<{ id?: string; error?: string }> {
  const form = new FormData();
  form.set('photo', await shrink(file));
  try {
    return await uploadGalleryPhoto(form);
  } catch {
    return { error: 'The photo could not be sent. Check the connection and try again.' };
  }
}

type Photo = { id: string; src: string };

function Thumb({ photo, label, onRemove }: { photo: Photo; label: string; onRemove: () => void }) {
  return (
    <div className="relative w-fit">
      {/* eslint-disable-next-line @next/next/no-img-element -- local preview or proxied upload */}
      <img src={photo.src} alt="" className="h-24 w-32 rounded-lg object-cover ring-1 ring-foreground/10" />
      <Button
        type="button"
        size="icon-xs"
        variant="secondary"
        className="absolute top-1 right-1"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
      >
        <X />
      </Button>
    </div>
  );
}

/** One story frame. The file uploads as soon as it is picked; the form carries only its id. */
export function PhotoField({
  name,
  label,
  description,
  defaultId,
  error,
}: {
  name: string;
  label: string;
  description?: string;
  defaultId?: string | null;
  error?: string;
}) {
  const inputId = useId();
  const [photo, setPhoto] = useState<Photo | null>(
    defaultId ? { id: defaultId, src: `/shop-image/${defaultId}` } : null,
  );
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const shown = problem ?? error;
  return (
    <Field data-invalid={Boolean(shown)}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <input type="hidden" name={name} value={photo?.id ?? ''} />
      {photo && <Thumb photo={photo} label={label} onRemove={() => setPhoto(null)} />}
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={Boolean(shown)}
          disabled={busy}
          onChange={async (event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setBusy(true);
            setProblem(undefined);
            const result = await send(file);
            setBusy(false);
            input.value = '';
            if (result.id) setPhoto({ id: result.id, src: URL.createObjectURL(file) });
            else setProblem(result.error);
          }}
        />
        {busy && <Spinner aria-label="Uploading" />}
      </div>
      {description && !shown && <FieldDescription>{description}</FieldDescription>}
      <FieldError>{shown}</FieldError>
    </Field>
  );
}

/** Extra photos beyond the three frames. */
export function PhotoListField({
  name,
  label,
  defaultIds,
  error,
}: {
  name: string;
  label: string;
  defaultIds: string[];
  error?: string;
}) {
  const inputId = useId();
  const [photos, setPhotos] = useState<Photo[]>(
    defaultIds.map((id) => ({ id, src: `/shop-image/${id}` })),
  );
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const shown = problem ?? error;
  return (
    <Field data-invalid={Boolean(shown)}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      {photos.map((photo) => (
        <input key={photo.id} type="hidden" name={name} value={photo.id} />
      ))}
      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, index) => (
            <Thumb
              key={photo.id}
              photo={photo}
              label={`photo ${index + 1}`}
              onRemove={() => setPhotos((list) => list.filter((item) => item.id !== photo.id))}
            />
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Input
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          aria-invalid={Boolean(shown)}
          disabled={busy || photos.length >= 12}
          onChange={async (event) => {
            const input = event.currentTarget;
            const files = Array.from(input.files ?? []).slice(0, 12 - photos.length);
            if (files.length === 0) return;
            setBusy(true);
            setProblem(undefined);
            for (const file of files) {
              const result = await send(file);
              if (result.id)
                setPhotos((list) => [...list, { id: result.id!, src: URL.createObjectURL(file) }]);
              else {
                setProblem(result.error);
                break;
              }
            }
            setBusy(false);
            input.value = '';
          }}
        />
        {busy ? <Spinner aria-label="Uploading" /> : <ImagePlus aria-hidden="true" className="text-muted-foreground" />}
      </div>
      {!shown && <FieldDescription>Up to 12. Wiring, the battery bank, the team at work.</FieldDescription>}
      <FieldError>{shown}</FieldError>
    </Field>
  );
}
