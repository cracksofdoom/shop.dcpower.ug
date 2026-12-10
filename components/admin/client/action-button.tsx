'use client';

import { useActionState, useState } from 'react';
import { nextKey } from './keys';
import type { FormState } from '@/lib/admin/actions';
import { SubmitButton } from './submit-button';
import { cn } from '@/lib/utils';

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** A one-button form for a single admin operation, with its result shown beside it. */
export function ActionButton({
  action,
  fields,
  children,
  pendingLabel,
  variant = 'outline',
  className,
}: {
  action: Action;
  fields: Record<string, string>;
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'destructive' | 'ghost';
  className?: string;
}) {
  const [key, setKey] = useState(fields.idempotencyKey ?? '');
  const [state, formAction] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await action(previous, data);
    if (result.ok) setKey(nextKey());
    return result;
  }, {});
  return (
    <form action={formAction} className={cn('flex flex-col items-start gap-1.5', className)}>
      {Object.entries(fields).map(([name, value]) => (
        <input
          key={name}
          type="hidden"
          name={name}
          value={name === 'idempotencyKey' ? key : value}
        />
      ))}
      <SubmitButton variant={variant} pendingLabel={pendingLabel}>
        {children}
      </SubmitButton>
      <p aria-live="polite" className="min-h-4 text-xs">
        {state.ok && <span className="text-primary">{state.ok}</span>}
        {state.message && <span className="text-destructive">{state.message}</span>}
      </p>
    </form>
  );
}
