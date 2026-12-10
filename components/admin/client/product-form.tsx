'use client';

import { useActionState, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { saveProduct, type FormState } from '@/lib/admin/actions';
import { STOCK_STATUSES, slugify } from '@/lib/admin/product-form';
import { CATEGORIES } from '@/lib/catalog/category';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { SubmitButton } from './submit-button';

export type ProductFormDefaults = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: string;
  price: string;
  oldPrice: string;
  stockStatus: string;
  quantity?: string;
  summary: string;
  description: string;
  features: string;
  specs: string;
  images: string;
  imageId: string;
  warranty: string;
  support: string;
  installation: string;
  applications: string;
  featured: boolean;
  active: boolean;
};

export function ProductForm({
  defaults,
  idempotencyKey,
}: {
  defaults: ProductFormDefaults;
  idempotencyKey: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(saveProduct, {});
  const editing = Boolean(defaults.id);
  // Suggest a slug from the name until the admin types their own.
  const [name, setName] = useState(defaults.name);
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(editing);
  const errors = state.errors ?? {};
  // After a rejected save, React resets the form to its default values, so make those the
  // values the admin just submitted.
  const sent = state.values;
  const value = (field: keyof ProductFormDefaults & string) =>
    sent ? (sent[field] ?? '') : String(defaults[field] ?? '');
  const checked = (field: 'active' | 'featured') => (sent ? sent[field] === 'on' : defaults[field]);

  const text = (
    field: keyof ProductFormDefaults & string,
    label: string,
    options: {
      description?: string;
      placeholder?: string;
      type?: string;
      inputMode?: 'numeric';
    } = {},
  ) => (
    <Field data-invalid={Boolean(errors[field])}>
      <FieldLabel htmlFor={`product-${field}`}>{label}</FieldLabel>
      <Input
        id={`product-${field}`}
        name={field}
        type={options.type ?? 'text'}
        inputMode={options.inputMode}
        placeholder={options.placeholder}
        defaultValue={value(field)}
        aria-invalid={Boolean(errors[field])}
      />
      {options.description && !errors[field] && (
        <FieldDescription>{options.description}</FieldDescription>
      )}
      <FieldError>{errors[field]}</FieldError>
    </Field>
  );

  const area = (
    field: keyof ProductFormDefaults & string,
    label: string,
    description: string,
    rows = 4,
  ) => (
    <Field data-invalid={Boolean(errors[field])}>
      <FieldLabel htmlFor={`product-${field}`}>{label}</FieldLabel>
      <Textarea
        id={`product-${field}`}
        name={field}
        rows={rows}
        defaultValue={value(field)}
        aria-invalid={Boolean(errors[field])}
      />
      {!errors[field] && <FieldDescription>{description}</FieldDescription>}
      <FieldError>{errors[field]}</FieldError>
    </Field>
  );

  return (
    <form action={action} className="flex flex-col gap-6">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

      {state.message && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Not saved yet</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Product</CardTitle>
              <CardDescription>What shoppers see first in listings and search.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="product-name">Name</FieldLabel>
                  <Input
                    id="product-name"
                    name="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (!slugTouched) setSlug(slugify(event.target.value));
                    }}
                    aria-invalid={Boolean(errors.name)}
                    required
                  />
                  <FieldError>{errors.name}</FieldError>
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field data-invalid={Boolean(errors.slug)}>
                    <FieldLabel htmlFor="product-slug">Web address</FieldLabel>
                    <Input
                      id="product-slug"
                      name="slug"
                      value={slug}
                      onChange={(event) => {
                        setSlugTouched(true);
                        setSlug(event.target.value);
                      }}
                      aria-invalid={Boolean(errors.slug)}
                    />
                    {!errors.slug && <FieldDescription>/p/{slug || '…'}</FieldDescription>}
                    <FieldError>{errors.slug}</FieldError>
                  </Field>
                  {text('sku', 'SKU', { placeholder: 'PANEL-450' })}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  {text('brand', 'Brand')}
                  <Field data-invalid={Boolean(errors.category)}>
                    <FieldLabel htmlFor="product-category">Category</FieldLabel>
                    <NativeSelect
                      id="product-category"
                      name="category"
                      defaultValue={value('category')}
                      className="w-full"
                      aria-invalid={Boolean(errors.category)}
                    >
                      <NativeSelectOption value="">Choose a category</NativeSelectOption>
                      {CATEGORIES.map((category) => (
                        <NativeSelectOption key={category.slug} value={category.label}>
                          {category.label}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                    <FieldError>{errors.category}</FieldError>
                  </Field>
                </div>
                {area('summary', 'Summary', 'One or two sentences. Shown on product cards.', 2)}
                {area('description', 'Description', 'The full product story.', 6)}
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
              <CardDescription>Put one item on each line.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                {area(
                  'specs',
                  'Specifications',
                  'Name: Value, for example “Power: 450 W”. The first two show on cards.',
                  5,
                )}
                {area('features', 'Key features', 'Short benefit statements.')}
                <div className="grid gap-5 sm:grid-cols-2">
                  {area('installation', 'Installation notes', 'Steps or requirements.', 3)}
                  {area('applications', 'Applications', 'Where it is used.', 3)}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  {text('warranty', 'Warranty', { placeholder: '2 years' })}
                  {text('support', 'Support', { placeholder: 'Free installation advice' })}
                </div>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-6">
          <Card>
            <CardHeader>
              <CardTitle>Price</CardTitle>
              <CardDescription>
                Whole Uganda shillings. Leave empty to show “Request a quote”.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                {text('price', 'Price (UGX)', { inputMode: 'numeric', placeholder: '550000' })}
                {text('oldPrice', 'Was (UGX)', {
                  inputMode: 'numeric',
                  description: 'Optional. Shows a strike-through and the saving.',
                })}
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stock</CardTitle>
              <CardDescription>
                {editing
                  ? 'Change quantities with stock adjustments, so every change is recorded.'
                  : 'Opening stock is recorded when the product is created.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.stockStatus)}>
                  <FieldLabel htmlFor="product-stockStatus">Availability</FieldLabel>
                  <NativeSelect
                    id="product-stockStatus"
                    name="stockStatus"
                    defaultValue={value('stockStatus')}
                    className="w-full"
                  >
                    {STOCK_STATUSES.map((status) => (
                      <NativeSelectOption key={status.value} value={status.value}>
                        {status.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <FieldError>{errors.stockStatus}</FieldError>
                </Field>
                {!editing && text('quantity', 'Opening quantity', { inputMode: 'numeric' })}
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Visibility</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field orientation="horizontal">
                  <Checkbox id="product-active" name="active" defaultChecked={checked('active')} />
                  <FieldLabel htmlFor="product-active">Live in the shop</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    id="product-featured"
                    name="featured"
                    defaultChecked={checked('featured')}
                  />
                  <FieldLabel htmlFor="product-featured">Feature on the home page</FieldLabel>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
              <CardDescription>JPEG, PNG or WebP, up to 5 MB.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.imageFile)}>
                  <FieldLabel htmlFor="product-imageFile">
                    {defaults.imageId ? 'Replace main image' : 'Main image'}
                  </FieldLabel>
                  <Input
                    id="product-imageFile"
                    name="imageFile"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-invalid={Boolean(errors.imageFile)}
                  />
                  <FieldError>{errors.imageFile}</FieldError>
                </Field>
                <input type="hidden" name="imageId" value={value('imageId')} />
                {area('images', 'Gallery', 'Image IDs or https:// links, one per line.', 3)}
              </FieldGroup>
            </CardContent>
          </Card>

          <SubmitButton size="lg" pendingLabel="Saving…" className="w-full">
            {editing ? 'Save changes' : 'Create product'}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
