import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  Boxes,
  ChevronRight,
  ClipboardList,
  Images,
  LayoutDashboard,
  Package,
  type LucideIcon,
} from 'lucide-react';
import { LoginForm } from '@/components/admin/client/login-form';
import { Logo } from '@/components/logo';
import {
  destinationOf,
  safeReturnPath,
  type AdminSection,
  type Destination,
  type SignInReason,
} from '@/lib/admin/return-path';

export const metadata: Metadata = { title: 'Sign in' };

type Query = { next?: string | string[]; reason?: string | string[]; error?: string | string[] };
type Props = { searchParams: Promise<Query> };

/** The console's own section names and icons, so the page staff return to is recognisable. */
const SECTIONS: Record<AdminSection, { name: string; Icon: LucideIcon }> = {
  overview: { name: 'Overview', Icon: LayoutDashboard },
  products: { name: 'Products', Icon: Package },
  inventory: { name: 'Inventory', Icon: Boxes },
  orders: { name: 'Orders', Icon: ClipboardList },
  gallery: { name: 'Gallery', Icon: Images },
};

const SURFACE_RING = 'shadow-[0_0_0_1px_rgb(11_30_51/0.07)]';

export default function AdminLoginPage({ searchParams }: Props) {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center bg-muted px-4 py-6 sm:justify-center sm:px-6 sm:pt-16 sm:pb-24"
    >
      {/* The query only decides the wording and where signing in returns to, so the plain sign-in
          renders first and the tailored one replaces it as soon as the request arrives. */}
      <Suspense fallback={<SignIn />}>
        <SignInFor searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SignInFor({ searchParams }: Props) {
  const query = await searchParams;
  const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value);
  // `error=expired` is the older spelling of `reason=expired`.
  const reason = first(query.reason) ?? (first(query.error) === 'expired' ? 'expired' : undefined);
  return (
    <SignIn
      next={safeReturnPath(first(query.next))}
      reason={reason === 'expired' || reason === 'signed-out' ? reason : undefined}
    />
  );
}

function SignIn({ next = null, reason }: { next?: string | null; reason?: SignInReason }) {
  const destination = destinationOf(next);
  const title =
    reason === 'expired' ? 'Sign in again' : reason === 'signed-out' ? 'You’re signed out' : 'Sign in';
  const lead =
    reason === 'expired'
      ? `Your session has ended. Sign in to carry on${next ? ' where you left off' : ''}.`
      : reason === 'signed-out'
        ? 'Sign in again when you’re ready.'
        : 'For DC Power staff.';
  return (
    <>
      <div className="w-full max-w-[440px] rounded-[28px] bg-card p-6 shadow-[0_0_0_1px_rgb(11_30_51/0.07),0_40px_80px_-40px_rgb(11_30_51/0.45)] sm:p-10">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="DC Power Uganda, back to the shop" className="rounded-md">
            <Logo height={40} />
          </Link>
          <span className="border-l border-border pl-3 text-sm font-semibold text-muted-foreground">
            Shop admin
          </span>
        </div>
        <h1 className="mt-8 text-[28px] leading-[1.15] font-bold tracking-[-0.035em] text-balance">
          {title}
        </h1>
        <p className="mt-1.5 text-pretty text-muted-foreground">{lead}</p>
        {destination ? <ReturnTo {...destination} /> : null}
        <LoginForm next={next ?? undefined} />
        <p className="mt-8 border-t border-border pt-5 text-center text-sm text-muted-foreground">
          <span className="block font-medium text-foreground">Forgot your password?</span>
          Ask the shop manager to reset it.
        </p>
      </div>
      {reason || next ? null : (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Shopping with us?{' '}
          <Link
            href="/account/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Customer sign-in
          </Link>
        </p>
      )}
    </>
  );
}

/** The page signing in returns to, named the way the console's sidebar names it. */
function ReturnTo({ section, page }: Destination) {
  const { name, Icon } = SECTIONS[section];
  return (
    <div className="mt-5 flex items-center gap-3 rounded-[14px] bg-accent p-3 text-accent-foreground">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-[10px] bg-card text-primary ${SURFACE_RING}`}
      >
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>
      <p className="min-w-0 leading-snug">
        <span className="block text-[13px] text-accent-foreground/80">You’ll go back to</span>
        <span className="flex flex-wrap items-center gap-x-1 font-semibold">
          {name}
          {page ? (
            <>
              <ChevronRight aria-hidden="true" className="size-4 opacity-70" />
              <span className="sr-only">, </span>
              {page}
            </>
          ) : null}
        </span>
      </p>
    </div>
  );
}
