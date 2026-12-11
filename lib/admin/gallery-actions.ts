'use server';

import { randomUUID } from 'node:crypto';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { apiErrorMessage } from './data';
import { getAdminGallery } from './gallery';
import { parseGalleryForm, STORY_STAGES, type GalleryFieldErrors } from './gallery-form';
import { assertAuthorized, requireAdmin } from './session';

export type GalleryFormState = {
  errors?: GalleryFieldErrors;
  message?: string;
  values?: Record<string, string>;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const NEEDS_ATTENTION = 'Some fields need attention before saving.';
const baseUrl = () => (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

function submitted(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries())
    if (typeof value === 'string') values[key] = value.slice(0, 4000);
  return values;
}

async function upload(file: File, auth: { Authorization: string }): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Use a JPEG, PNG or WebP photo.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Photos must be 5 MB or smaller.');
  const response = await fetch(`${baseUrl()}/api/v1/images`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': file.type },
    body: await file.arrayBuffer(),
    signal: AbortSignal.timeout(30000),
  });
  await assertAuthorized(response);
  const payload = (await response.json().catch(() => null)) as { data?: { id?: string } } | null;
  if (!response.ok || !payload?.data?.id)
    throw new Error(apiErrorMessage(payload, 'The photo could not be uploaded.'));
  return payload.data.id;
}

/**
 * One photo per call, picked in the editor and already shrunk in the browser (1600px WebP),
 * so each request stays under the 1 MB server action limit and the save sends only ids.
 */
export async function uploadGalleryPhoto(form: FormData): Promise<{ id?: string; error?: string }> {
  const { auth } = await requireAdmin();
  const file = form.get('photo');
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose a photo.' };
  try {
    return { id: await upload(file, auth) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

export async function saveGalleryEntry(
  _state: GalleryFormState,
  form: FormData,
): Promise<GalleryFormState> {
  const { auth } = await requireAdmin();
  const values = submitted(form);
  const id = String(form.get('id') ?? '');
  const editing = UUID.test(id);

  const stages: Partial<Record<(typeof STORY_STAGES)[number], string>> = {};
  for (const stage of STORY_STAGES) {
    const imageId = String(form.get(`image_${stage}`) ?? '');
    if (UUID.test(imageId)) stages[stage] = imageId;
  }
  const other = form
    .getAll('image_other')
    .map(String)
    .filter((value) => UUID.test(value));

  const parsed = parseGalleryForm(form, { stages, other });
  if (!parsed.ok) return { errors: parsed.errors, message: NEEDS_ATTENTION, values };

  // The API answers a taken web address with a bare 409; checking first puts the problem on
  // the field and names the entry that has it.
  const taken = (await getAdminGallery(auth)).find(
    (entry) => entry.slug === parsed.input.slug && entry.id !== id,
  );
  if (taken)
    return {
      errors: { slug: `“${taken.title}” already uses this web address. Choose another.` },
      message: NEEDS_ATTENTION,
      values,
    };

  const submittedKey = String(form.get('idempotencyKey') ?? '');
  const key = UUID.test(submittedKey) ? submittedKey : randomUUID();
  const result = editing
    ? await api.PUT('/api/v1/admin/gallery/{id}', {
        params: { path: { id }, header: { 'Idempotency-Key': key } },
        headers: auth,
        body: parsed.input,
      })
    : await api.POST('/api/v1/admin/gallery', {
        headers: { ...auth, 'Idempotency-Key': key },
        body: parsed.input,
      });
  await assertAuthorized(result.response);
  if (!result.data) {
    const status = result.response.status;
    if (editing && status === 404)
      return { message: 'This entry no longer exists. It may have been deleted in another tab.', values };
    return {
      message: apiErrorMessage(result.error, `The gallery entry was not saved (status ${status}).`),
      values,
    };
  }
  updateTag('gallery');
  redirect('/admin/gallery?saved=1');
}

export async function deleteGalleryEntry(form: FormData) {
  const { auth } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!UUID.test(id)) redirect('/admin/gallery');
  const { response } = await api.DELETE('/api/v1/admin/gallery/{id}', {
    params: { path: { id } },
    headers: auth,
  });
  await assertAuthorized(response);
  // A 404 means the entry is already gone, which is what was asked for.
  if (!response.ok && response.status !== 404) redirect(`/admin/gallery/${id}?error=delete`);
  updateTag('gallery');
  redirect('/admin/gallery?deleted=1');
}
