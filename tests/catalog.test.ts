import { describe, expect, it } from 'vitest';
import { tagsFor } from '@/lib/catalog/tags';
import { parseCart, serializeCart } from '@/lib/cart/cookie';
import { discountPercent } from '@/lib/format';

const ID = '0b1c2d3e-4f50-4a61-8b72-9c8d7e6f5a4b';

describe('tagsFor', () => {
  it('invalidates the old slug and both categories when a product moves', () => {
    const tags = tagsFor({
      slug: 'new-slug',
      previousSlug: 'old-slug',
      category: 'Solar Lights',
      previousCategory: 'Solar Panels & Lighting',
    });
    expect(tags).toEqual(
      expect.arrayContaining([
        'catalog',
        'products',
        'product:new-slug',
        'product:old-slug',
        'category:solar-lights',
        'category:solar-panels-lighting',
      ]),
    );
  });
  it('does not duplicate tags for an unchanged product', () => {
    const tags = tagsFor({ slug: 'a', previousSlug: 'a', category: 'Solar Lights' });
    expect(new Set(tags).size).toBe(tags.length);
  });
});

describe('cart cookie', () => {
  it('round-trips and clamps quantities', () => {
    expect(parseCart(serializeCart({ [ID]: 250 }))).toEqual({ [ID]: 99 });
  });
  it('drops malformed entries', () => {
    expect(parseCart(`nope:2,${ID}:0,${ID}:3`)).toEqual({ [ID]: 3 });
  });
});

describe('discountPercent', () => {
  it('rounds to a whole percent', () => {
    expect(discountPercent(550000, 600000)).toBe(8);
  });
});
