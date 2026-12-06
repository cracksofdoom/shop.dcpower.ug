import type { Metadata } from 'next';
import Link from 'next/link';
import { register } from '@/lib/auth/actions';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Create an account',
  robots: { index: false, follow: false },
};
type Props = { searchParams: Promise<{ error?: string }> };
async function RegisterContent({ searchParams }: Props) {
  const { error } = await searchParams;
  return (
    <main id="main-content" className="site-width account-form-page">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Create an account</h1>
      <p>Keep track of orders placed through your account.</p>
      {error && (
        <p className="form-error" role="alert">
          We couldn’t create your account. Check your details and try again.
        </p>
      )}
      <form className="checkout-form" action={register}>
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Phone number <span>(optional)</span>
          <input type="tel" name="phone" autoComplete="tel" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        <button className="primary-button" type="submit">
          Create account <span aria-hidden="true">→</span>
        </button>
      </form>
      <p>
        Already have an account?{' '}
        <Link href="/account/login" className="text-link">
          Sign in
        </Link>
      </p>
    </main>
  );
}
export default function RegisterPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width account-form-page route-fallback">
          <p>Loading registration…</p>
        </main>
      }
    >
      <RegisterContent {...props} />
    </Suspense>
  );
}
