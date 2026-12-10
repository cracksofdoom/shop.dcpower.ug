import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DC Power Uganda',
    short_name: 'DC Power',
    description: 'Solar and power equipment for homes and businesses in Uganda.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#036bb3',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
