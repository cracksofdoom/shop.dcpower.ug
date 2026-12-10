import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';

export const ADMIN_COOKIE = 'admin-session';
export const ADMIN_COOKIE_PATH = '/admin';

/**
 * The admin's own JWT, from their sign-in. It lives only in an HttpOnly cookie scoped to /admin.
 * This app never holds a shared admin token, and admin data is never read inside a cached function.
 */
export async function getAdminToken(): Promise<string | null> {
  return (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
}

/**
 * Every admin render is per-request: callers mint idempotency keys and read live data, so
 * `connection()` marks the boundary before any of that runs.
 */
export async function requireAdmin(): Promise<{ token: string; auth: { Authorization: string } }> {
  await connection();
  const token = await getAdminToken();
  if (!token) redirect('/admin/login');
  return { token, auth: { Authorization: `Bearer ${token}` } };
}

/** Call after any admin API response: a 401 means the session expired or was revoked. */
export function assertAuthorized(response: Response): void {
  if (response.status === 401) redirect('/admin/login?error=expired');
}
