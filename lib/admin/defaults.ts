import type { ProductFormDefaults } from '@/components/admin/client/product-form';
import type { AdminProduct } from './data';
import { formatSpecs } from './product-form';

export const EMPTY_PRODUCT: ProductFormDefaults = {
  name: '',
  slug: '',
  sku: '',
  brand: 'DC Power',
  category: '',
  price: '',
  oldPrice: '',
  stockStatus: 'in_stock',
  quantity: '0',
  summary: '',
  description: '',
  features: '',
  specs: '',
  images: '',
  imageId: '',
  warranty: '',
  support: '',
  installation: '',
  applications: '',
  featured: false,
  active: true,
};

export function productDefaults(product: AdminProduct): ProductFormDefaults {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    brand: product.brand,
    category: product.category,
    price: product.price == null ? '' : String(product.price),
    oldPrice: product.oldPrice == null ? '' : String(product.oldPrice),
    stockStatus: product.stock.status,
    summary: product.summary,
    description: product.description,
    features: product.features.join('\n'),
    specs: formatSpecs(product.specs),
    images: product.images.join('\n'),
    imageId: product.imageId ?? '',
    warranty: product.warranty ?? '',
    support: product.support ?? '',
    installation: (product.installation ?? []).join('\n'),
    applications: (product.applications ?? []).join('\n'),
    featured: product.featured,
    active: product.active,
  };
}
