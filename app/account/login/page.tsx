import type { Metadata } from 'next';
import Link from 'next/link';
import { login } from '@/lib/auth/actions';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ error?: string }> };
async function LoginContent({ searchParams }: Props) {
  const { error } = await searchParams;
  return (
    <main id="main-content" className="site-width account-form-page">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Sign in</h1>
      <p>View orders associated with your account.</p>
      {error && (
        <p className="form-error" role="alert">
          We couldn’t sign you in. Check your details and try again.
        </p>
      )}
      <form className="checkout-form" action={login}>
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            minLength={8}
            required
          />
        </label>
        <button className="primary-button" type="submit">
          Sign in <span aria-hidden="true">→</span>
        </button>
      </form>
      <p>
        New to DC Power?{' '}
        <Link href="/account/register" className="text-link">
          Create an account
        </Link>
      </p>
    </main>
  );
}
export default function LoginPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width account-form-page route-fallback">
          <p>Loading sign in…</p>
        </main>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}
