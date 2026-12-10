import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const host = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://shop.dcpower.ug';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/cart',
        '/checkout',
        '/account',
        '/order',
        '/search',
        '/internal',
        '/rum',
        '/documents',
        '/admin',
      ],
    },
    sitemap: `${host}/sitemap.xml`,
  };
}
