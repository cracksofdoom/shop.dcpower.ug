import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import { register } from '@/lib/auth/actions';
import { AuthCard, AuthCardFallback } from '@/components/auth-card';

export const metadata: Metadata = {
  title: 'Create an account',
  robots: { index: false, follow: false },
};
type Props = { searchParams: Promise<{ error?: string }> };

async function RegisterContent({ searchParams }: Props) {
  const { error } = await searchParams;
  return (
    <AuthCard
      title="Create an account"
      description="Keep track of your orders and download invoices and receipts."
      error={
        error ? 'We couldn’t create your account. Check your details and try again.' : undefined
      }
      footer={
        <>
          Already have an account? <Link href="/account/login">Sign in</Link>
        </>
      }
    >
      <form className="stack-form" action={register}>
        <label>
          <span>Email address</span>
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          <span>
            Phone number <small>Optional</small>
          </span>
          <input type="tel" name="phone" autoComplete="tel" placeholder="07XX XXX XXX" />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-describedby="password-hint"
          />
          <small id="password-hint">At least 8 characters.</small>
        </label>
        <button className="button button--large" type="submit">
          Create account <ArrowRight aria-hidden="true" />
        </button>
      </form>
    </AuthCard>
  );
}

export default function RegisterPage(props: Props) {
  return (
    <Suspense fallback={<AuthCardFallback />}>
      <RegisterContent {...props} />
    </Suspense>
  );
}
