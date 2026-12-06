export const CATEGORIES = [
  {
    label: 'Solar Panels & Lighting',
    slug: 'solar-panels-lighting',
    description: 'Panels, portable power and lighting for dependable energy.',
  },
  {
    label: 'Solar Lights',
    slug: 'solar-lights',
    description: 'Efficient lighting for homes, shops and outdoor spaces.',
  },
  {
    label: 'Solar Street Lights',
    slug: 'solar-street-lights',
    description: 'Street and area lighting built for off-grid use.',
  },
  {
    label: 'Solar Flood Lights',
    slug: 'solar-flood-lights',
    description: 'Bright security and worksite lighting.',
  },
  {
    label: 'Batteries & Energy Storage',
    slug: 'batteries-energy-storage',
    description: 'Store energy for the hours you need it most.',
  },
  {
    label: 'Commercial & Industrial Solar',
    slug: 'commercial-industrial-solar',
    description: 'Power solutions for businesses and larger installations.',
  },
  {
    label: 'Complete Solar Systems & Kits',
    slug: 'complete-solar-systems-kits',
    description: 'Coordinated components for complete solar systems.',
  },
  {
    label: 'Inverters, Chargers & MPPTs',
    slug: 'inverters-chargers-mppts',
    description: 'Convert, regulate and manage your solar power.',
  },
  {
    label: 'Monitoring & Communication Accessories',
    slug: 'monitoring-communication-accessories',
    description: 'Accessories to connect and monitor your system.',
  },
] as const;

export type CategoryLabel = (typeof CATEGORIES)[number]['label'];
export type Category = (typeof CATEGORIES)[number];

export function slugToCategory(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function categoryToSlug(label: string): string | undefined {
  return CATEGORIES.find((category) => category.label === label)?.slug;
}

export function categoryFromLabel(label: string): Category | undefined {
  return CATEGORIES.find((category) => category.label === label);
}
