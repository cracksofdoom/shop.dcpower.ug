import { NextResponse, type NextRequest } from 'next/server';
import { RETURN_HEADER } from '@/lib/admin/return-path';

/**
 * Tells admin pages and actions which path was asked for, so a session check that sends staff to the
 * sign-in page can bring them back afterwards (lib/admin/session.ts). It never redirects and never
 * reads the session: every page and action still checks that itself.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(RETURN_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ['/admin/:path*'] };
