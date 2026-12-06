import { getAllProducts } from '@/lib/catalog/data';

function normalize(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-UG')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (query.length < 2 || query.length > 80)
    return Response.json(
      { results: [] },
      { headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' } },
    );
  const needle = normalize(query);
  const products = await getAllProducts();
  const results = products
    .filter((product) => product.active)
    .map((product) => {
      const sku = normalize(product.sku);
      const name = normalize(product.name);
      const fields = normalize(
        `${product.brand} ${product.category} ${product.slug} ${product.summary}`,
      );
      const rank =
        sku === needle
          ? 0
          : name.startsWith(needle)
            ? 1
            : `${name} ${sku}`.includes(needle)
              ? 2
              : fields.includes(needle)
                ? 3
                : 99;
      return { product, rank };
    })
    .filter(({ rank }) => rank < 99)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 8)
    .map(({ product }) => ({
      slug: product.slug,
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      price: product.price,
    }));
  return Response.json(
    { results },
    { headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' } },
  );
}
