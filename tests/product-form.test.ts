import { describe, expect, it } from 'vitest';
import { parseMoney, parseProductForm, parseSpecs, slugify } from '@/lib/admin/product-form';

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const valid = {
  name: '550 W solar panel',
  sku: 'panel-550',
  brand: 'DC Power',
  category: 'Solar Panels & Lighting',
  price: '550,000',
  stockStatus: 'in_stock',
  quantity: '12',
  summary: 'Mono panel',
  description: 'A monocrystalline solar panel.',
  specs: 'Power: 550 W\nVoltage: 41.7 V',
};

describe('slugify', () => {
  it('lowercases, strips accents and collapses separators', () => {
    expect(slugify('  Énergie  Solaire 100W!! ')).toBe('energie-solaire-100w');
  });
});

describe('parseMoney', () => {
  it('accepts shillings written with commas, spaces and a currency prefix', () => {
    expect(parseMoney('UGX 1,250 000')).toBe(1250000);
  });
  it('treats blank as no price and rejects decimals', () => {
    expect(parseMoney('  ')).toBeNull();
    expect(parseMoney('12.5')).toBe('invalid');
  });
});

describe('parseSpecs', () => {
  it('splits on the first colon and reports bad lines', () => {
    expect(parseSpecs('Size: 2 m: wide\nno colon')).toEqual({
      specs: [['Size', '2 m: wide']],
      bad: ['no colon'],
    });
  });
});

describe('parseProductForm', () => {
  it('builds a ProductInput with a derived slug and uppercased SKU', () => {
    const result = parseProductForm(form(valid), { includeQuantity: true });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.input.slug).toBe('550-w-solar-panel');
    expect(result.input.sku).toBe('PANEL-550');
    expect(result.input.price).toBe(550000);
    expect(result.input.stock).toEqual({ status: 'in_stock', quantity: 12 });
    expect(result.input.specs).toHaveLength(2);
  });

  it('leaves quantity out on edit so stock only moves through adjustments', () => {
    const result = parseProductForm(form(valid), { includeQuantity: false });
    expect(result.ok && result.input.stock).toEqual({ status: 'in_stock' });
  });

  it('requires the previous price to be higher than the price', () => {
    const result = parseProductForm(form({ ...valid, oldPrice: '500000' }), {
      includeQuantity: true,
    });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors.oldPrice).toBeTruthy();
  });

  it('rejects unknown categories and non-https images', () => {
    const result = parseProductForm(
      form({ ...valid, category: 'Toasters', images: 'http://example.com/a.jpg' }),
      { includeQuantity: true },
    );
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual(['category', 'images']);
  });
});
