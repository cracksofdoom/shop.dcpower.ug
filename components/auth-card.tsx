import type { ReactNode } from 'react';
import Link from 'next/link';
import { CircleAlert } from 'lucide-react';
import { Logo } from '@/components/logo';

/** Centred sign-in / register surface shared by the customer account pages. */
export function AuthCard({
  title,
  description,
  error,
  children,
  footer,
}: {
  title: string;
  description: string;
  error?: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main id="main-content" className="auth-page">
      <div className="auth-card">
        <Link href="/" className="brand auth-card__brand" aria-label="DC Power Uganda, home">
          <Logo height={52} />
        </Link>
        <h1>{title}</h1>
        <p className="auth-card__lead">{description}</p>
        {error && (
          <p className="form-error" role="alert">
            <CircleAlert aria-hidden="true" />
            {error}
          </p>
        )}
        {children}
        <p className="auth-card__footer">{footer}</p>
      </div>
    </main>
  );
}

export function AuthCardFallback() {
  return (
    <main id="main-content" className="auth-page" aria-busy="true">
      <div className="auth-card auth-card--loading">
        <span className="sr-only">Loading…</span>
      </div>
    </main>
  );
}
