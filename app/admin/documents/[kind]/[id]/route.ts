import { loginHref, safeReturnPath } from '@/lib/admin/return-path';
import { getAdminToken } from '@/lib/admin/session';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PRIVATE = { 'Cache-Control': 'private, no-store' };

/** Streams an invoice or receipt PDF with the admin's own session. Never cached. */
export async function GET(
  request: Request,
  context: { params: Promise<{ kind: string; id: string }> },
) {
  const { kind, id } = await context.params;
  if (!UUID.test(id) || (kind !== 'invoice' && kind !== 'receipt'))
    return new Response(null, { status: 404, headers: PRIVATE });
  const token = await getAdminToken();
  if (!token) {
    // Signing in brings staff back here, so the document opens straight away.
    const here = new URL(request.url);
    return Response.redirect(new URL(loginHref(safeReturnPath(here.pathname)), here), 303);
  }
  const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');
  const upstream = await fetch(`${baseUrl}/api/v1/admin/${kind}s/${id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!upstream.ok)
    return new Response(null, {
      status: upstream.status === 404 ? 404 : upstream.status === 401 ? 401 : 502,
      headers: PRIVATE,
    });
  return new Response(upstream.body, {
    headers: {
      ...PRIVATE,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${kind}-${id}.pdf"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
