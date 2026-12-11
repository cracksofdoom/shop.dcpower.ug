'use client';

import { useActionState, useState } from 'react';
import { ArrowRight, CloudOff, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { adminLogin, type LoginState } from '@/lib/admin/actions';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { SubmitButton } from './submit-button';

/**
 * Email and password. Staff passwords are at least 12 characters and often typed on a phone, so the
 * password can be shown and a Caps Lock hint appears. `next` is where signing in sends staff back to.
 */
export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState<LoginState, FormData>(adminLogin, {});
  const [shown, setShown] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const { error } = state;
  const invalid = error?.kind === 'fields';
  const readCapsLock = (event: React.KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(event.getModifierState('CapsLock'));
  return (
    // Hide the password again before submitting, so password managers offer to save it as one.
    <form action={action} onSubmit={() => setShown(false)} className="mt-6">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <FieldGroup className="gap-5">
        {error && !invalid ? (
          <Alert variant={error.kind === 'locked' ? 'danger' : 'warning'} className="px-3.5 py-3">
            {error.kind === 'locked' ? <LockKeyhole /> : <CloudOff />}
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        ) : null}
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor="admin-email">Email</FieldLabel>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            defaultValue={state.email}
            aria-invalid={invalid}
            required
            className="h-12 rounded-[14px] px-4 text-foreground caret-primary"
          />
        </Field>
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor="admin-password">Password</FieldLabel>
          <InputGroup className="h-12 rounded-[14px]">
            <InputGroupInput
              id="admin-password"
              name="password"
              type={shown ? 'text' : 'password'}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={invalid}
              required
              onKeyDown={readCapsLock}
              onKeyUp={readCapsLock}
              onBlur={() => setCapsLock(false)}
              className="h-full pl-4 text-foreground caret-primary"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="sm"
                onClick={() => setShown((value) => !value)}
                aria-label={shown ? 'Hide password' : 'Show password'}
                aria-controls="admin-password"
                className="h-9 rounded-full px-3"
              >
                {shown ? <EyeOff data-icon="inline-start" /> : <Eye data-icon="inline-start" />}
                {shown ? 'Hide' : 'Show'}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {capsLock ? <FieldDescription>Caps Lock is on.</FieldDescription> : null}
          <span className="sr-only" aria-live="polite">
            {capsLock ? 'Caps Lock is on.' : ''}
          </span>
          <FieldError>{invalid ? error.message : null}</FieldError>
        </Field>
        <SubmitButton
          pendingLabel="Signing in…"
          className="h-12 w-full rounded-full text-[15px] font-semibold shadow-[0_8px_20px_-10px_rgb(3_107_179/0.75)]"
        >
          {next ? (
            <>
              Sign in and go back <ArrowRight data-icon="inline-end" />
            </>
          ) : (
            'Sign in'
          )}
        </SubmitButton>
      </FieldGroup>
    </form>
  );
}
