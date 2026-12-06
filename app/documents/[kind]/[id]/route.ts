import { getCustomerToken } from '@/lib/auth/session';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ kind: string; id: string }> },
) {
  const { kind, id } = await context.params;
  if (!UUID.test(id) || !['invoice', 'receipt'].includes(kind))
    return new Response(null, { status: 404 });
  const token = await getCustomerToken();
  if (!token)
    return new Response(null, { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
  const endpoint = kind === 'invoice' ? 'invoices' : 'receipts';
  const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000';
  const upstream = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/me/${endpoint}/${id}/pdf`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!upstream.ok)
    return new Response(null, {
      status: upstream.status === 404 ? 404 : upstream.status === 401 ? 401 : 502,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${kind}-${id}.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
