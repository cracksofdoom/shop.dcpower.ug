'use server';

import { randomUUID } from 'node:crypto';
import { updateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api/client';
import { tagsFor } from '@/lib/catalog/tags';
import { apiErrorMessage, getAdminProduct } from './data';
import { parseProductForm, type FieldErrors, type ProductInput } from './product-form';
import { loginHref, safeReturnPath } from './return-path';
import { ADMIN_COOKIE, ADMIN_COOKIE_PATH, assertAuthorized, requireAdmin } from './session';

export type FormState = {
  errors?: FieldErrors;
  message?: string;
  ok?: string;
  /** What was submitted, so a rejected form re-renders with the admin's input intact. */
  values?: Record<string, string>;
};

function submitted(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of form.entries())
    if (typeof value === 'string') values[key] = value.slice(0, 10000);
  return values;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** The form carries a key minted at render time, so a double submit is one write. */
function idempotencyKey(form: FormData): string {
  const key = String(form.get('idempotencyKey') ?? '');
  return UUID.test(key) ? key : randomUUID();
}

function expire(tags: string[]) {
  for (const tag of tags) updateTag(tag);
}

// ---- Session -------------------------------------------------------------

export type LoginState = {
  /** `fields` means the email or password needs fixing; the others are things the fields cannot fix. */
  error?: { kind: 'fields' | 'locked' | 'unavailable'; message: string };
  email?: string;
};

const UNAVAILABLE = {
  kind: 'unavailable',
  message: 'The shop system isn’t responding right now. Wait a minute, then try again.',
} as const;

export async function adminLogin(_state: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(form.get('password') ?? '');
  const next = safeReturnPath(String(form.get('next') ?? ''));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length > 1024)
    return { email, error: { kind: 'fields', message: 'Enter your email address and password.' } };
  let result;
  try {
    result = await api.POST('/api/v1/admin/auth/login', { body: { email, password } });
  } catch {
    return { email, error: UNAVAILABLE };
  }
  if (!result.data) {
    const { status } = result.response;
    // The API allows five attempts per email in a 15-minute window, and a sign-in clears the count.
    if (status === 429)
      return {
        email,
        error: {
          kind: 'locked',
          message:
            'Too many sign-in attempts for this email. Wait up to 15 minutes, then try again, or ask the shop manager to reset your password.',
        },
      };
    if (status >= 500) return { email, error: UNAVAILABLE };
    return {
      email,
      error: { kind: 'fields', message: 'That email and password don’t match a staff account.' },
    };
  }
  const session = result.data.data;
  (await cookies()).set(ADMIN_COOKIE, session.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: ADMIN_COOKIE_PATH,
    maxAge: session.expiresIn,
  });
  redirect(next ?? '/admin');
}

export async function adminLogout() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  if (token) {
    try {
      await api.POST('/api/v1/admin/auth/logout', {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // The cookie is cleared regardless; the token expires on its own.
    }
  }
  jar.set(ADMIN_COOKIE, '', { path: ADMIN_COOKIE_PATH, maxAge: 0 });
  redirect(loginHref(null, 'signed-out'));
}

// ---- Products ------------------------------------------------------------

async function uploadImage(file: File, auth: { Authorization: string }): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error('Upload a JPEG, PNG or WebP image.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Images must be 5 MB or smaller.');
  const baseUrl = (process.env.API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');
  const response = await fetch(`${baseUrl}/api/v1/images`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': file.type },
    body: await file.arrayBuffer(),
    signal: AbortSignal.timeout(20000),
  });
  await assertAuthorized(response);
  const payload = (await response.json().catch(() => null)) as { data?: { id?: string } } | null;
  if (!response.ok || !payload?.data?.id)
    throw new Error(apiErrorMessage(payload, 'The image could not be uploaded.'));
  return payload.data.id;
}

export async function saveProduct(_state: FormState, form: FormData): Promise<FormState> {
  const { auth } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  const editing = UUID.test(id);
  const current = editing ? await getAdminProduct(auth, id) : null;
  if (editing && !current) return { message: 'This product no longer exists.' };
  const values = submitted(form);

  const file = form.get('imageFile');
  if (file instanceof File && file.size > 0) {
    try {
      form.set('imageId', await uploadImage(file, auth));
    } catch (error) {
      return { errors: { imageFile: (error as Error).message }, values };
    }
  }

  const parsed = parseProductForm(form, { includeQuantity: !editing });
  if (!parsed.ok)
    return { errors: parsed.errors, message: 'Some fields need attention before saving.', values };
  const input = parsed.input;
  const key = idempotencyKey(form);

  if (current) {
    // PUT replaces the whole product. Carry over what this form does not edit, and keep the
    // quantity owned by inventory adjustments.
    input.paymentOptions = current.paymentOptions;
    input.stock = {
      status: input.stock?.status ?? current.stock.status,
      quantity: current.stock.quantity,
    };
    const { data, error, response } = await api.PUT('/api/v1/products/{id}', {
      params: { path: { id }, header: { 'Idempotency-Key': key } },
      headers: auth,
      body: input,
    });
    await assertAuthorized(response);
    if (!data)
      return { message: apiErrorMessage(error, `Saving failed (${response.status}).`), values };
    expire(
      tagsFor({
        slug: data.data.slug,
        previousSlug: current.slug,
        category: data.data.category,
        previousCategory: current.category,
      }),
    );
    redirect(`/admin/products/${id}?saved=1`);
  }

  const { data, error, response } = await api.POST('/api/v1/products', {
    headers: { ...auth, 'Idempotency-Key': key },
    body: input,
  });
  await assertAuthorized(response);
  if (!data)
    return { message: apiErrorMessage(error, `Saving failed (${response.status}).`), values };
  expire(tagsFor({ slug: data.data.slug, category: data.data.category }));
  redirect(`/admin/products/${data.data.id}?created=1`);
}

export async function setProductActive(_state: FormState, form: FormData): Promise<FormState> {
  const { auth } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (!UUID.test(id)) return { message: 'Unknown product.' };
  const activate = form.get('active') === 'true';
  const current = await getAdminProduct(auth, id);
  if (!current) return { message: 'This product no longer exists.' };
  const key = idempotencyKey(form);

  if (activate) {
    const rest: ProductInput = {
      slug: current.slug,
      sku: current.sku,
      name: current.name,
      brand: current.brand,
      category: current.category,
      price: current.price,
      oldPrice: current.oldPrice,
      stock: current.stock,
      summary: current.summary,
      description: current.description,
      features: current.features,
      specs: current.specs,
      images: current.images,
      warranty: current.warranty,
      support: current.support,
      installation: current.installation,
      applications: current.applications,
      paymentOptions: current.paymentOptions,
      featured: current.featured,
      active: true,
      imageId: current.imageId,
    };
    const { data, error, response } = await api.PUT('/api/v1/products/{id}', {
      params: { path: { id }, header: { 'Idempotency-Key': key } },
      headers: auth,
      body: rest,
    });
    await assertAuthorized(response);
    if (!data) return { message: apiErrorMessage(error, 'The product could not be published.') };
  } else {
    const { error, response } = await api.DELETE('/api/v1/products/{id}', {
      params: { path: { id }, header: { 'Idempotency-Key': key } },
      headers: auth,
    });
    await assertAuthorized(response);
    if (!response.ok)
      return { message: apiErrorMessage(error, 'The product could not be hidden.') };
  }
  expire(tagsFor({ slug: current.slug, category: current.category }));
  return { ok: activate ? 'Product is live in the shop.' : 'Product is hidden from the shop.' };
}

// ---- Inventory -----------------------------------------------------------

export async function adjustInventory(_state: FormState, form: FormData): Promise<FormState> {
  const { auth } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  const direction = form.get('direction') === 'remove' ? -1 : 1;
  const amountText = String(form.get('amount') ?? '').trim();
  const reason = String(form.get('reason') ?? '').trim();
  const errors: FieldErrors = {};
  if (!UUID.test(id)) return { message: 'Unknown product.' };
  if (!/^\d{1,6}$/.test(amountText) || Number(amountText) === 0)
    errors.amount = 'Enter a whole number above 0.';
  if (reason.length < 2 || reason.length > 200) errors.reason = 'Say why, in 2 to 200 characters.';
  if (Object.keys(errors).length) return { errors };

  const delta = direction * Number(amountText);
  const { data, error, response } = await api.POST('/api/v1/admin/products/{id}/inventory', {
    params: { path: { id }, header: { 'Idempotency-Key': idempotencyKey(form) } },
    headers: auth,
    body: { delta, reason },
  });
  await assertAuthorized(response);
  if (!data) return { message: apiErrorMessage(error, 'Stock could not be updated.') };

  const slug = String(form.get('slug') ?? '');
  const category = String(form.get('category') ?? '');
  if (slug && category) expire(tagsFor({ slug, category }));
  else expire(['products', 'catalog']);
  return { ok: `${delta > 0 ? 'Added' : 'Removed'} ${Math.abs(delta)} · ${reason}` };
}

// ---- Orders --------------------------------------------------------------

const ORDER_OPERATIONS = {
  fulfill: 'Order marked as fulfilled.',
  cancel: 'Order cancelled.',
  cash: 'Cash payment recorded.',
  initiate: 'Mobile money request sent to the customer’s phone.',
  refresh: 'Payment status refreshed.',
  invoice: 'Invoice issued.',
  receipt: 'Receipt issued.',
} as const;
type OrderOperation = keyof typeof ORDER_OPERATIONS;

export async function runOrderAction(_state: FormState, form: FormData): Promise<FormState> {
  const { auth } = await requireAdmin();
  const id = String(form.get('id') ?? '');
  const operation = String(form.get('operation') ?? '') as OrderOperation;
  if (!UUID.test(id) || !(operation in ORDER_OPERATIONS)) return { message: 'Unknown action.' };
  const header = { 'Idempotency-Key': idempotencyKey(form) };
  const options = { headers: auth };
  const path = { id };

  const call = () => {
    switch (operation) {
      case 'fulfill':
        return api.POST('/api/v1/admin/orders/{id}/fulfill', {
          ...options,
          params: { path, header },
        });
      case 'cancel':
        return api.POST('/api/v1/admin/orders/{id}/cancel', {
          ...options,
          params: { path, header },
        });
      case 'cash':
        return api.POST('/api/v1/admin/orders/{id}/payment/cash', {
          ...options,
          params: { path, header },
        });
      case 'initiate':
        return api.POST('/api/v1/admin/orders/{id}/payment/initiate', {
          ...options,
          params: { path, header },
        });
      case 'refresh':
        return api.POST('/api/v1/admin/orders/{id}/payment/refresh', {
          ...options,
          params: { path, header },
        });
      case 'invoice':
        return api.POST('/api/v1/admin/orders/{order_id}/invoice', {
          ...options,
          params: { path: { order_id: id }, header },
        });
      case 'receipt':
        return api.POST('/api/v1/admin/orders/{order_id}/receipt', {
          ...options,
          params: { path: { order_id: id }, header },
        });
    }
  };

  let result;
  try {
    result = await call();
  } catch {
    return { message: 'The shop API is not responding. Try again in a moment.' };
  }
  await assertAuthorized(result.response);
  if (!result.response.ok)
    return {
      message: apiErrorMessage(result.error, `That did not work (${result.response.status}).`),
    };
  // Fulfilling or cancelling can move stock, so let product pages refresh.
  if (operation === 'fulfill' || operation === 'cancel') expire(['products', 'catalog']);
  return { ok: ORDER_OPERATIONS[operation] };
}
