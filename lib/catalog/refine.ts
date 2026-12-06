export type Refinements = {
  page: number;
  sort: 'featured' | 'newest' | 'price-asc' | 'price-desc';
  stock: boolean;
  brand?: string;
};

export function parseRefinements(segments: string[] = []): Refinements | null {
  const result: Refinements = { page: 1, sort: 'featured', stock: false };
  let last = -1;
  const canonical = [...segments].sort((a, b) => rank(a) - rank(b));
  if (canonical.some((segment, index) => segment !== segments[index])) return null;
  for (const segment of segments) {
    const currentRank = rank(segment);
    if (currentRank < 0 || currentRank < last) return null;
    last = currentRank;
    if (/^p-[1-9]\d*$/.test(segment)) result.page = Number(segment.slice(2));
    else if (segment.startsWith('sort-')) {
      const sort = segment.slice(5);
      if (!['featured', 'newest', 'price-asc', 'price-desc'].includes(sort)) return null;
      result.sort = sort as Refinements['sort'];
    } else if (/^brand-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(segment)) result.brand = segment.slice(6);
    else if (segment === 'stock-in') result.stock = true;
    else return null;
  }
  return result;
}

export function brandSlug(brand: string): string {
  return brand
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function rank(segment: string): number {
  if (/^p-[1-9]\d*$/.test(segment)) return 0;
  if (segment.startsWith('sort-')) return 1;
  if (segment.startsWith('brand-')) return 2;
  if (segment === 'stock-in') return 3;
  return -1;
}
