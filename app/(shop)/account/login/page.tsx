import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight } from 'lucide-react';
import { login } from '@/lib/auth/actions';
import { AuthCard, AuthCardFallback } from '@/components/auth-card';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ error?: string }> };

async function LoginContent({ searchParams }: Props) {
  const { error } = await searchParams;
  return (
    <AuthCard
      title="Sign in"
      description="View orders, invoices and receipts linked to your account."
      error={error ? 'We couldn’t sign you in. Check your details and try again.' : undefined}
      footer={
        <>
          New to DC Power? <Link href="/account/register">Create an account</Link>
        </>
      }
    >
      <form className="stack-form" action={login}>
        <label>
          <span>Email address</span>
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            minLength={8}
            required
          />
        </label>
        <button className="button button--large" type="submit">
          Sign in <ArrowRight aria-hidden="true" />
        </button>
      </form>
    </AuthCard>
  );
}

export default function LoginPage(props: Props) {
  return (
    <Suspense fallback={<AuthCardFallback />}>
      <LoginContent {...props} />
    </Suspense>
  );
}
