'use client';

import { useActionState, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { saveGalleryEntry, type GalleryFormState } from '@/lib/admin/gallery-actions';
import { KIT_ROWS } from '@/lib/admin/gallery-form';
import { slugify } from '@/lib/admin/product-form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { PhotoField, PhotoListField } from './photo-field';
import { SubmitButton } from './submit-button';

export type GalleryFormDefaults = {
  id?: string;
  kind: string;
  title: string;
  slug: string;
  location: string;
  systemSize: string;
  completedOn: string;
  summary: string;
  story: string;
  runs: string;
  videos: string;
  images: { before: string | null; installed: string | null; night: string | null; other: string[] };
  alts: { before: string; installed: string; night: string };
  kit: { productId: string; quantity: number }[];
  featured: boolean;
  published: boolean;
};

export type KitOption = { id: string; label: string };

const KINDS = [
  ['installation', 'Installation by our team'],
  ['product', 'Product photo or demonstration'],
  ['other', 'Other: training, deliveries, events'],
] as const;

export function GalleryForm({
  defaults,
  products,
  idempotencyKey,
}: {
  defaults: GalleryFormDefaults;
  products: KitOption[];
  idempotencyKey: string;
}) {
  const [state, action] = useActionState<GalleryFormState, FormData>(saveGalleryEntry, {});
  const editing = Boolean(defaults.id);
  const [title, setTitle] = useState(defaults.title);
  const [slug, setSlug] = useState(defaults.slug);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [kind, setKind] = useState(defaults.kind);
  const errors = state.errors ?? {};
  const sent = state.values;
  const value = (field: keyof GalleryFormDefaults & string) =>
    sent ? (sent[field] ?? '') : String(defaults[field] ?? '');
  const checked = (field: 'featured' | 'published') =>
    sent ? sent[field] === 'on' : defaults[field];

  const text = (
    field: 'location' | 'systemSize' | 'completedOn',
    label: string,
    description: string,
    type = 'text',
  ) => (
    <Field data-invalid={Boolean(errors[field])}>
      <FieldLabel htmlFor={`gallery-${field}`}>{label}</FieldLabel>
      <Input
        id={`gallery-${field}`}
        name={field}
        type={type}
        defaultValue={value(field)}
        aria-invalid={Boolean(errors[field])}
      />
      {!errors[field] && <FieldDescription>{description}</FieldDescription>}
      <FieldError>{errors[field]}</FieldError>
    </Field>
  );

  const area = (
    field: 'summary' | 'story' | 'runs' | 'videos',
    label: string,
    description: string,
    rows: number,
  ) => (
    <Field data-invalid={Boolean(errors[field])}>
      <FieldLabel htmlFor={`gallery-${field}`}>{label}</FieldLabel>
      <Textarea
        id={`gallery-${field}`}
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
          <AlertTitle>Not saved</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>The job</CardTitle>
              <CardDescription>
                What customers read under the photos. Name the town or district only, never the
                customer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={Boolean(errors.kind)}>
                  <FieldLabel htmlFor="gallery-kind">This entry shows</FieldLabel>
                  <NativeSelect
                    id="gallery-kind"
                    name="kind"
                    value={kind}
                    onChange={(event) => setKind(event.target.value)}
                    aria-invalid={Boolean(errors.kind)}
                  >
                    {KINDS.map(([option, label]) => (
                      <NativeSelectOption key={option} value={option}>
                        {label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <FieldError>{errors.kind}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.title)}>
                  <FieldLabel htmlFor="gallery-title">Title</FieldLabel>
                  <Input
                    id="gallery-title"
                    name="title"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (!slugTouched) setSlug(slugify(event.target.value));
                    }}
                    placeholder="Home system"
                    aria-invalid={Boolean(errors.title)}
                    required
                  />
                  <FieldError>{errors.title}</FieldError>
                </Field>
                <Field data-invalid={Boolean(errors.slug)}>
                  <FieldLabel htmlFor="gallery-slug">Web address</FieldLabel>
                  <Input
                    id="gallery-slug"
                    name="slug"
                    value={slug}
                    onChange={(event) => {
                      setSlug(event.target.value);
                      setSlugTouched(true);
                    }}
                    aria-invalid={Boolean(errors.slug)}
                  />
                  {!errors.slug && (
                    <FieldDescription>
                      /gallery/…/{slug || 'web-address'}. Keep it once the entry is shared.
                    </FieldDescription>
                  )}
                  <FieldError>{errors.slug}</FieldError>
                </Field>
                {kind === 'installation' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {text('location', 'Town or district', 'For example: Mukono')}
                    {text('systemSize', 'System size', 'For example: 2.4 kW')}
                    {text('completedOn', 'Finished on', 'The day the system went live', 'date')}
                  </div>
                )}
                {kind === 'installation' &&
                  area('runs', 'What it runs', 'One per line: “8 lights”, “a TV”, “a fridge”.', 3)}
                {area('summary', 'Summary', 'One or two sentences shown in the gallery.', 2)}
                {area('story', 'The full story', 'Shown on the entry’s own page. Blank lines start new paragraphs.', 6)}
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
              <CardDescription>
                {kind === 'installation'
                  ? 'Three frames, shot from the same spot: the bare site, the finished system, and the lights on after dark. Photos upload as you pick them.'
                  : 'Photos upload as you pick them.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                {kind === 'installation' ? (
                  <div className="grid gap-6 lg:grid-cols-3">
                    {(
                      [
                        ['before', 'Before', 'The roof or site before the work'],
                        ['installed', 'Installed', 'The finished system, in daylight'],
                        ['night', 'After dark', 'The same place with the lights on'],
                      ] as const
                    ).map(([stage, label, hint]) => (
                      <div key={stage} className="flex flex-col gap-3">
                        <PhotoField
                          name={`image_${stage}`}
                          label={label}
                          description={hint}
                          defaultId={defaults.images[stage]}
                          error={errors[`photo_${stage}`]}
                        />
                        <Field>
                          <FieldLabel htmlFor={`gallery-alt-${stage}`}>
                            Describe the photo
                          </FieldLabel>
                          <Input
                            id={`gallery-alt-${stage}`}
                            name={`alt_${stage}`}
                            defaultValue={sent ? sent[`alt_${stage}`] : defaults.alts[stage]}
                            placeholder="For people using screen readers"
                          />
                        </Field>
                      </div>
                    ))}
                  </div>
                ) : null}
                <PhotoListField
                  name="image_other"
                  label={kind === 'installation' ? 'More photos' : 'Photos'}
                  defaultIds={defaults.images.other}
                  error={errors.photo_other}
                />
                {area(
                  'videos',
                  'YouTube videos',
                  'One link per line. Add a caption after a bar: https://youtu.be/… | Walk-through',
                  3,
                )}
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Publish</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field orientation="horizontal">
                  <Checkbox
                    id="gallery-published"
                    name="published"
                    defaultChecked={checked('published')}
                  />
                  <FieldLabel htmlFor="gallery-published">Show in the gallery</FieldLabel>
                </Field>
                <Field orientation="horizontal">
                  <Checkbox
                    id="gallery-featured"
                    name="featured"
                    defaultChecked={checked('featured')}
                  />
                  <FieldLabel htmlFor="gallery-featured">Lead the gallery and home page</FieldLabel>
                </Field>
                <SubmitButton pendingLabel="Saving…">
                  {editing ? 'Save changes' : 'Add to the gallery'}
                </SubmitButton>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Equipment used</CardTitle>
              <CardDescription>
                Listed with live prices under the photos, with one button to add the whole kit to
                the cart.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                {Array.from({ length: KIT_ROWS }, (_, row) => {
                  const current = defaults.kit[row];
                  return (
                    <div key={row} className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-start gap-2">
                      <Field>
                        <FieldLabel htmlFor={`gallery-product-${row}`} className="sr-only">
                          Product {row + 1}
                        </FieldLabel>
                        <NativeSelect
                          id={`gallery-product-${row}`}
                          name={`product_${row}`}
                          defaultValue={sent ? sent[`product_${row}`] : (current?.productId ?? '')}
                        >
                          <NativeSelectOption value="">No product</NativeSelectOption>
                          {products.map((product) => (
                            <NativeSelectOption key={product.id} value={product.id}>
                              {product.label}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </Field>
                      <Field data-invalid={Boolean(errors[`qty_${row}`])}>
                        <FieldLabel htmlFor={`gallery-qty-${row}`} className="sr-only">
                          Quantity {row + 1}
                        </FieldLabel>
                        <Input
                          id={`gallery-qty-${row}`}
                          name={`qty_${row}`}
                          type="number"
                          min={1}
                          max={999}
                          inputMode="numeric"
                          defaultValue={sent ? sent[`qty_${row}`] : String(current?.quantity ?? 1)}
                          aria-invalid={Boolean(errors[`qty_${row}`])}
                        />
                        <FieldError>{errors[`qty_${row}`]}</FieldError>
                      </Field>
                    </div>
                  );
                })}
              </FieldGroup>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
