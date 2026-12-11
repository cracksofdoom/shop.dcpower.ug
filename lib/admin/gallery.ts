import 'server-only';
import { api, requireApiData } from '@/lib/api/client';
import type { ApiGalleryEntry } from '@/lib/gallery/types';
import { assertAuthorized } from './session';

type Auth = { Authorization: string };

/** Every entry, drafts included, from GET /api/v1/admin/gallery. Request-time only: never cached. */
export async function getAdminGallery(auth: Auth): Promise<ApiGalleryEntry[]> {
  const entries: ApiGalleryEntry[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, response } = await api.GET('/api/v1/admin/gallery', {
      params: { query: { limit: 100, offset } },
      headers: auth,
    });
    await assertAuthorized(response);
    const page = requireApiData(data, response.status, 'Admin gallery list');
    entries.push(...page.data);
    if (!page.pagination.has_more || offset > 5000) return entries;
  }
}

/** The API has no admin read by id, so drafts are found in the full list. */
export async function getAdminGalleryEntry(auth: Auth, id: string): Promise<ApiGalleryEntry | null> {
  return (await getAdminGallery(auth)).find((entry) => entry.id === id) ?? null;
}
