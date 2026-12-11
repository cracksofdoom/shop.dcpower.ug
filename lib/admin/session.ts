import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { RETURN_HEADER, loginHref, safeReturnPath, type SignInReason } from './return-path';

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
  if (!token) return toSignIn();
  return { token, auth: { Authorization: `Bearer ${token}` } };
}

/** Call after any admin API response: a 401 means the session expired or was revoked. */
export async function assertAuthorized(response: Response): Promise<void> {
  if (response.status === 401) await toSignIn('expired');
}

/** Sends staff to the sign-in page, which brings them back to the page they asked for (proxy.ts). */
async function toSignIn(reason?: SignInReason): Promise<never> {
  redirect(loginHref(safeReturnPath((await headers()).get(RETURN_HEADER)), reason));
}
