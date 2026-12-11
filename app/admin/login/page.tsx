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

/**
 * From 768px the page splits in two: the blue brand panel, then the sign-in. Phones get the sign-in
 * alone. Only the sign-in's wording depends on the request, so everything else is in the
 * prerendered shell.
 */
export default function AdminLoginPage({ searchParams }: Props) {
  return (
    <div className="grid min-h-dvh md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <BrandPanel />
      <main
        id="main-content"
        className="relative flex flex-col bg-background px-6 pt-8 pb-12 sm:px-10 md:pt-12 md:pb-10 xl:pt-16 md:shadow-[-16px_0_40px_-28px_rgb(2_30_60/0.4)]"
      >
        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="DC Power Uganda, back to the shop" className="rounded-md">
              <Logo height={36} />
            </Link>
            <span className="border-l border-border pl-3 text-sm font-semibold text-muted-foreground">
              Shop admin
            </span>
          </div>
          <div className="mt-12 md:my-auto md:py-8">
            {/* The query only decides the wording and where signing in returns to, so the plain
                sign-in renders first and the tailored one replaces it as soon as the request arrives. */}
            <Suspense fallback={<SignIn />}>
              <SignInFor searchParams={searchParams} />
            </Suspense>
          </div>
          {/* Balances the lockup, so the form sits in the optical middle of the panel. */}
          <div aria-hidden="true" className="hidden h-9 md:block" />
        </div>
      </main>
    </div>
  );
}

/**
 * The logo's blue field, as on the shop's home page, greeting staff. The same for everyone. Its top
 * padding matches the sign-in's, so the white mark and the lockup share a top edge across the seam.
 */
function BrandPanel() {
  return (
    <div className="@container relative isolate hidden flex-col justify-between gap-12 overflow-hidden bg-brand px-10 py-12 text-white md:flex lg:px-14 xl:px-[clamp(4rem,7.5vw,9rem)] xl:py-16">
      <SolarCells />
      {/* The white DC mark, cut from the app icon (public/brand/icon-512.png). The logo beside the
          form already names the shop, so this one is decoration. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size brand mark, as in logo.tsx */}
      <img
        src="/brand/mark-white.webp"
        alt=""
        width={77}
        height={44}
        className="h-11 w-auto self-start xl:h-14"
      />
      <div>
        <p className="text-[clamp(2.25rem,11.4cqi,4.4rem)] leading-[1.02] font-[760] tracking-[-0.038em]">
          Hello,
          <span className="block font-[520] text-sun">DC Power team.</span>
        </p>
        <p className="mt-6 max-w-[27rem] text-lg leading-relaxed text-pretty text-white/90">
          Manage products, stock, orders and the gallery for the DC Power online shop.
        </p>
      </div>
      <p className="text-sm text-balance text-white/90">
        Staff accounts are set up by the shop manager.
      </p>
    </div>
  );
}

/**
 * Solar cells, faint, gathering in the panel's far corner: the blue panel is a solar panel. Cells
 * are the cut-corner squares of monocrystalline silicon, with three busbars each.
 */
function SolarCells() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 size-full [mask-image:radial-gradient(130%_95%_at_100%_100%,#000_10%,transparent_62%)]"
    >
      <defs>
        <pattern id="admin-solar-cells" width="104" height="104" patternUnits="userSpaceOnUse">
          <path
            d="M17 3h70l14 14v70l-14 14H17L3 87V17z"
            fill="#fff"
            fillOpacity={0.035}
            stroke="#fff"
            strokeOpacity={0.16}
          />
          <path d="M28 3v98M52 3v98M76 3v98" stroke="#fff" strokeOpacity={0.07} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#admin-solar-cells)" />
    </svg>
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
    reason === 'expired'
      ? 'Sign in again'
      : reason === 'signed-out'
        ? 'You’re signed out'
        : 'Welcome back';
  return (
    <>
      <h1 className="text-[28px] leading-[1.1] font-bold tracking-[-0.035em] text-balance md:text-[32px]">
        {title}
      </h1>
      <p className="mt-2 text-pretty text-muted-foreground">
        {reason === 'expired' ? (
          `Your session has ended. Sign in to carry on${next ? ' where you left off' : ''}.`
        ) : reason === 'signed-out' ? (
          'Sign in again when you’re ready.'
        ) : next ? (
          'For DC Power staff.'
        ) : (
          <>
            For DC Power staff. Shopping with us? Use the{' '}
            <Link
              href="/account/login"
              className="font-medium text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary"
            >
              customer sign-in
            </Link>
            .
          </>
        )}
      </p>
      {destination ? <ReturnTo {...destination} /> : null}
      <LoginForm next={next ?? undefined} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <span className="block font-medium text-foreground">Forgot your password?</span>
        Ask the shop manager to reset it.
      </p>
    </>
  );
}

/** The page signing in returns to, named the way the console's sidebar names it. */
function ReturnTo({ section, page }: Destination) {
  const { name, Icon } = SECTIONS[section];
  return (
    <div className="mt-6 flex items-center gap-3 rounded-lg bg-accent p-3 text-accent-foreground">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-md bg-card text-primary ${SURFACE_RING}`}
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
