'use client';

import { useActionState, useRef, useState } from 'react';
import { nextKey } from './keys';
import { Minus, Plus } from 'lucide-react';
import { adjustInventory } from '@/lib/admin/actions';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SubmitButton } from './submit-button';

/**
 * Stock changes go through inventory movements, never a raw overwrite, so every change has a
 * reason and shows up in history. Two submit buttons decide the direction.
 */
export function AdjustStockForm({
  product,
  idempotencyKey,
  compact = false,
}: {
  product: { id: string; slug: string; category: string; name: string };
  idempotencyKey: string;
  compact?: boolean;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [key, setKey] = useState(idempotencyKey);
  const [state, action] = useActionState(
    async (previous: Parameters<typeof adjustInventory>[0], data: FormData) => {
      const result = await adjustInventory(previous, data);
      if (result.ok) {
        form.current?.reset();
        // The key identified that adjustment. The next one is a new operation and needs its own.
        setKey(nextKey());
      }
      return result;
    },
    {},
  );
  const idPrefix = `adjust-${product.id}`;

  return (
    <form ref={form} action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={product.id} />
      <input type="hidden" name="slug" value={product.slug} />
      <input type="hidden" name="category" value={product.category} />
      <input type="hidden" name="idempotencyKey" value={key} />
      <FieldGroup className={compact ? 'flex-row items-start gap-2' : 'gap-3'}>
        <Field
          data-invalid={Boolean(state.errors?.amount)}
          className={compact ? 'w-20 shrink-0' : undefined}
        >
          <FieldLabel htmlFor={`${idPrefix}-amount`} className={compact ? 'sr-only' : undefined}>
            Units
          </FieldLabel>
          <Input
            id={`${idPrefix}-amount`}
            name="amount"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Qty"
            aria-invalid={Boolean(state.errors?.amount)}
            aria-label={compact ? `Units for ${product.name}` : undefined}
            required
          />
          {!compact && <FieldError>{state.errors?.amount}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(state.errors?.reason)}>
          <FieldLabel htmlFor={`${idPrefix}-reason`} className={compact ? 'sr-only' : undefined}>
            Reason
          </FieldLabel>
          <Input
            id={`${idPrefix}-reason`}
            name="reason"
            placeholder={compact ? 'Reason' : 'Delivery from supplier, damaged unit, recount…'}
            maxLength={200}
            aria-invalid={Boolean(state.errors?.reason)}
            aria-label={compact ? `Reason for ${product.name}` : undefined}
            required
          />
          {!compact && <FieldError>{state.errors?.reason}</FieldError>}
        </Field>
      </FieldGroup>
      <div className="flex flex-wrap gap-2">
        <SubmitButton name="direction" value="add" size={compact ? 'sm' : 'default'}>
          <Plus data-icon="inline-start" />
          Add stock
        </SubmitButton>
        <SubmitButton
          name="direction"
          value="remove"
          variant="outline"
          size={compact ? 'sm' : 'default'}
        >
          <Minus data-icon="inline-start" />
          Remove
        </SubmitButton>
      </div>
      <p aria-live="polite" className="min-h-4 text-xs">
        {state.ok && <span className="text-primary">{state.ok}</span>}
        {state.message && <span className="text-destructive">{state.message}</span>}
        {compact && (state.errors?.amount || state.errors?.reason) && (
          <span className="text-destructive">{state.errors.amount ?? state.errors.reason}</span>
        )}
      </p>
    </form>
  );
}
