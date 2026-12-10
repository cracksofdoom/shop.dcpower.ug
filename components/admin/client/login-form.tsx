'use client';

import { useActionState } from 'react';
import { adminLogin, type FormState } from '@/lib/admin/actions';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SubmitButton } from './submit-button';

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(adminLogin, {});
  return (
    <Card className="rounded-[28px] py-6 shadow-[0_40px_80px_-40px_rgb(11_44_34/0.45)]">
      <CardContent>
        <form action={action}>
          <FieldGroup>
            <Field data-invalid={Boolean(state.message)}>
              <FieldLabel htmlFor="admin-email">Email</FieldLabel>
              <Input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                defaultValue={state.values?.email}
                aria-invalid={Boolean(state.message)}
                required
              />
            </Field>
            <Field data-invalid={Boolean(state.message)}>
              <FieldLabel htmlFor="admin-password">Password</FieldLabel>
              <Input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(state.message)}
                required
              />
              <FieldError>{state.message}</FieldError>
            </Field>
            <SubmitButton size="lg" pendingLabel="Signing in…" className="w-full">
              Sign in
            </SubmitButton>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
