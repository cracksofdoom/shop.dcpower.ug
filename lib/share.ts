/**
 * Link-preview defaults. The site's share image is app/opengraph-image.png (built from og.png).
 * Metadata merges shallowly: a page that sets its own `openGraph` replaces the layout's whole
 * object and loses that file image too, so such pages spread SHARE_BASE and fall back to
 * SHARE_IMAGE when they have no picture of their own.
 */
export const SHARE_BASE = { locale: 'en_UG', siteName: 'DC Power Uganda' } as const;

export const SHARE_IMAGE = {
  url: '/opengraph-image.png',
  width: 499,
  height: 500,
  alt: 'DC Power Uganda',
} as const;
