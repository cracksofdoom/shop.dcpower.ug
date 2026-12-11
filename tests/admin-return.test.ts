import { describe, expect, it } from 'vitest';
import { destinationOf, loginHref, safeReturnPath } from '@/lib/admin/return-path';

describe('safeReturnPath', () => {
  it('keeps admin paths and their query', () => {
    expect(safeReturnPath('/admin')).toBe('/admin');
    expect(safeReturnPath('/admin/gallery/abc')).toBe('/admin/gallery/abc');
    expect(safeReturnPath('/admin/products?q=panel')).toBe('/admin/products?q=panel');
  });

  it('drops the router’s internal query', () => {
    expect(safeReturnPath('/admin/orders?_rsc=1a2b')).toBe('/admin/orders');
  });

  it('refuses anything that is not a same-site admin page', () => {
    for (const value of [
      null,
      undefined,
      '',
      'admin',
      'https://example.com/admin',
      '//example.com/admin',
      '/\\example.com/admin',
      'javascript:alert(1)',
      '/administrator',
      '/account',
      '/admin/../account',
      `/admin/${'x'.repeat(600)}`,
    ])
      expect(safeReturnPath(value)).toBeNull();
  });

  it('never returns to the sign-in page', () => {
    expect(safeReturnPath('/admin/login')).toBeNull();
    expect(safeReturnPath('/admin/login?next=/admin')).toBeNull();
  });
});

describe('destinationOf', () => {
  it('names the section and page', () => {
    expect(destinationOf('/admin')).toEqual({ section: 'overview' });
    expect(destinationOf('/admin/gallery/abc')).toEqual({ section: 'gallery', page: 'Edit entry' });
    expect(destinationOf('/admin/gallery/new')).toEqual({ section: 'gallery', page: 'New entry' });
    expect(destinationOf('/admin/products?q=panel')).toEqual({ section: 'products' });
    expect(destinationOf('/admin/products/new')).toEqual({
      section: 'products',
      page: 'New product',
    });
    expect(destinationOf('/admin/orders/abc')).toEqual({ section: 'orders', page: 'Order details' });
    expect(destinationOf('/admin/documents/receipt/abc')).toEqual({
      section: 'orders',
      page: 'Receipt',
    });
  });

  it('has nothing to say about unknown or missing paths', () => {
    expect(destinationOf(null)).toBeNull();
    expect(destinationOf('/admin/settings')).toBeNull();
  });
});

describe('loginHref', () => {
  it('carries the reason and the page to return to', () => {
    expect(loginHref(null)).toBe('/admin/login');
    expect(loginHref('/admin/gallery/abc', 'expired')).toBe(
      '/admin/login?reason=expired&next=%2Fadmin%2Fgallery%2Fabc',
    );
    expect(loginHref(null, 'signed-out')).toBe('/admin/login?reason=signed-out');
  });

  it('leaves out the overview, where signing in lands anyway', () => {
    expect(loginHref('/admin')).toBe('/admin/login');
  });
});
