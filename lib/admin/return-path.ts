/**
 * Where a staff member goes after signing in. The proxy records the admin path each request was for,
 * the session checks pass it to the sign-in page as `next`, and the sign-in action sends staff back
 * there. Plain functions with no server-only imports, so the proxy, server code and tests share them.
 */

/** Set by proxy.ts on every /admin request: the path and query that were asked for. */
export const RETURN_HEADER = 'x-admin-return';

/** Why the sign-in page was opened, when it was not opened directly. */
export type SignInReason = 'expired' | 'signed-out';

export type AdminSection = 'overview' | 'products' | 'inventory' | 'orders' | 'gallery';

export type Destination = {
  section: AdminSection;
  /** The page inside the section, when it is not the section's own list. */
  page?: string;
};

const ORIGIN = 'https://shop.invalid';

/**
 * A same-site admin path to return to, or null. Only paths under /admin qualify, never the sign-in
 * page itself, and never anything a browser could read as another site (`//host`, `/\host`, a scheme).
 */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value || value.length > 512 || !value.startsWith('/') || value.startsWith('//')) return null;
  if (value.includes('\\')) return null;
  let url: URL;
  try {
    url = new URL(value, ORIGIN);
  } catch {
    return null;
  }
  const { pathname } = url;
  if (url.origin !== ORIGIN || !(pathname === '/admin' || pathname.startsWith('/admin/')))
    return null;
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) return null;
  url.searchParams.delete('_rsc');
  return pathname + url.search;
}

function within(section: AdminSection, page?: string): Destination {
  return page ? { section, page } : { section };
}

/** The admin section and page a return path points at, for the sign-in page's heading. */
export function destinationOf(path: string | null): Destination | null {
  if (!path) return null;
  const [, first, second] = new URL(path, ORIGIN).pathname.split('/').filter(Boolean);
  switch (first) {
    case undefined:
      return within('overview');
    case 'products':
      return within('products', second === 'new' ? 'New product' : second && 'Edit product');
    case 'inventory':
      return within('inventory');
    case 'orders':
      return within('orders', second && 'Order details');
    case 'documents':
      return within('orders', second === 'receipt' ? 'Receipt' : 'Invoice');
    case 'gallery':
      return within('gallery', second === 'new' ? 'New entry' : second && 'Edit entry');
    default:
      return null;
  }
}

/** The sign-in page's address, carrying why staff are there and where to send them afterwards. */
export function loginHref(next: string | null, reason?: SignInReason): string {
  const params = new URLSearchParams();
  if (reason) params.set('reason', reason);
  // The overview is where signing in lands anyway.
  if (next && next !== '/admin') params.set('next', next);
  const query = params.toString();
  return query ? `/admin/login?${query}` : '/admin/login';
}
