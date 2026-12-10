import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/admin/client/login-form';

export const metadata: Metadata = { title: 'Sign in' };

type Props = { searchParams: Promise<{ error?: string }> };

async function Notice({ searchParams }: Props) {
  const { error } = await searchParams;
  return error === 'expired' ? (
    <p className="rounded-lg bg-warning/15 px-3 py-2 text-sm text-[#8a4b0f]" role="status">
      Your session ended. Sign in again to continue.
    </p>
  ) : null;
}

export default function AdminLoginPage(props: Props) {
  return (
    <main id="main-content" className="auth-page min-h-dvh">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="brand__mark size-12 rounded-[14px] text-base" aria-hidden="true">
            DC
          </span>
          <div>
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em]">
              Sign in to the shop admin
            </h1>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              Products, stock and orders for DC Power.
            </p>
          </div>
        </div>
        <Suspense fallback={null}>
          <Notice searchParams={props.searchParams} />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}
