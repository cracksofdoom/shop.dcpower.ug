import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DC Power Uganda',
    short_name: 'DC Power',
    description: 'Solar and power equipment for homes and businesses in Uganda.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f7f5',
    theme_color: '#0c382a',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
