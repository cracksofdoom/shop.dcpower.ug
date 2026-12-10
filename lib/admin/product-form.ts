import type { components } from '@/lib/api/schema';
import { CATEGORIES, type CategoryLabel } from '@/lib/catalog/category';

export type ProductInput = components['schemas']['ProductInput'];
export type StockStatus = components['schemas']['Stock']['status'];
export type FieldErrors = Partial<Record<string, string>>;

export const STOCK_STATUSES: { value: StockStatus; label: string }[] = [
  { value: 'in_stock', label: 'In stock' },
  { value: 'pre_order', label: 'Pre-order' },
  { value: 'out_of_stock', label: 'Out of stock' },
];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** One entry per line, blanks dropped, each capped. */
export function lines(value: string, max = 40, length = 300): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, max)
    .map((line) => line.slice(0, length));
}

/** "Name: Value" per line. A line without a colon is rejected so nothing is silently lost. */
export function parseSpecs(value: string): { specs: [string, string][]; bad: string[] } {
  const specs: [string, string][] = [];
  const bad: string[] = [];
  for (const line of lines(value, 60)) {
    const index = line.indexOf(':');
    const name = index > 0 ? line.slice(0, index).trim() : '';
    const detail = index > 0 ? line.slice(index + 1).trim() : '';
    if (name && detail) specs.push([name.slice(0, 80), detail.slice(0, 160)]);
    else bad.push(line);
  }
  return { specs, bad };
}

export function formatSpecs(specs: string[][]): string {
  return specs.map(([name, value]) => `${name}: ${value}`).join('\n');
}

/** Whole UGX. Accepts "550,000", "550 000" and "UGX 550000". Empty means no price. */
export function parseMoney(value: string): number | null | 'invalid' {
  const cleaned = value.replace(/ugx/i, '').replace(/[\s,_]/g, '');
  if (!cleaned) return null;
  if (!/^\d{1,12}$/.test(cleaned)) return 'invalid';
  return Number(cleaned);
}

export type ParsedProduct = { ok: true; input: ProductInput } | { ok: false; errors: FieldErrors };

/**
 * Turns the admin product form into the API's ProductInput. Quantity is only read when
 * creating; after that, stock moves through inventory adjustments so history stays complete.
 */
export function parseProductForm(
  form: FormData,
  options: { includeQuantity: boolean },
): ParsedProduct {
  const text = (name: string) => String(form.get(name) ?? '').trim();
  const errors: FieldErrors = {};

  const name = text('name');
  if (name.length < 2 || name.length > 160) errors.name = 'Use 2 to 160 characters.';

  const slug = text('slug') || slugify(name);
  if (!SLUG.test(slug) || slug.length > 80)
    errors.slug = 'Lowercase letters, numbers and single dashes only.';

  const sku = text('sku').toUpperCase();
  if (sku.length > 64 || !/^[A-Z0-9._-]*$/.test(sku))
    errors.sku = 'Letters, numbers, dots, dashes and underscores, up to 64.';

  const brand = text('brand');
  if (!brand || brand.length > 80) errors.brand = 'Enter a brand, up to 80 characters.';

  const category = text('category') as CategoryLabel;
  if (!CATEGORIES.some((item) => item.label === category)) errors.category = 'Choose a category.';

  const price = parseMoney(text('price'));
  if (price === 'invalid') errors.price = 'Whole shillings only, for example 550000.';
  const oldPrice = parseMoney(text('oldPrice'));
  if (oldPrice === 'invalid') errors.oldPrice = 'Whole shillings only.';
  else if (oldPrice != null && (price == null || price === 'invalid' || oldPrice <= price))
    errors.oldPrice = 'The previous price must be higher than the current price.';

  const status = text('stockStatus') as StockStatus;
  if (!STOCK_STATUSES.some((item) => item.value === status))
    errors.stockStatus = 'Choose a status.';

  let quantity: number | undefined;
  if (options.includeQuantity) {
    const raw = text('quantity') || '0';
    quantity = Number(raw);
    if (!/^\d{1,7}$/.test(raw)) errors.quantity = 'A whole number from 0.';
  }

  const summary = text('summary');
  if (summary.length < 2 || summary.length > 300) errors.summary = 'Use 2 to 300 characters.';
  const description = text('description');
  if (description.length < 2 || description.length > 8000)
    errors.description = 'Use 2 to 8,000 characters.';

  const { specs, bad } = parseSpecs(text('specs'));
  if (bad.length) errors.specs = `Use “Name: Value” on each line. Check: ${bad[0].slice(0, 40)}`;

  const images = lines(text('images'), 12, 500);
  const badImage = images.find((image) => !UUID.test(image) && !/^https:\/\/\S+$/.test(image));
  if (badImage) errors.images = 'Each line must be an image ID or an https:// link.';

  const imageId = text('imageId');
  if (imageId && !UUID.test(imageId)) errors.imageId = 'Not a valid image ID.';

  for (const field of ['name', 'brand', 'summary', 'warranty', 'support'])
    if (CONTROL.test(text(field))) errors[field] = 'Remove hidden control characters.';

  if (Object.keys(errors).length) return { ok: false, errors };

  const optional = (field: string) => text(field).slice(0, 300) || null;
  return {
    ok: true,
    input: {
      slug,
      sku,
      name,
      brand,
      category,
      price: price as number | null,
      oldPrice: oldPrice as number | null,
      stock: options.includeQuantity ? { status, quantity } : { status },
      summary,
      description,
      features: lines(text('features')),
      specs,
      images,
      warranty: optional('warranty'),
      support: optional('support'),
      installation: lines(text('installation')),
      applications: lines(text('applications')),
      featured: form.get('featured') === 'on',
      active: form.get('active') === 'on',
      imageId: imageId || null,
    },
  };
}
