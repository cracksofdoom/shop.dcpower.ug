'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

type Props = { href: string; exact?: boolean; children: React.ReactNode };

function NavLinkView({ href, active, children }: Omit<Props, 'exact'> & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0',
        active && 'bg-sidebar-accent text-sidebar-accent-foreground',
      )}
    >
      {children}
    </Link>
  );
}

function ActiveNavLink({ href, exact = false, children }: Props) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <NavLinkView href={href} active={active}>
      {children}
    </NavLinkView>
  );
}

/**
 * The pathname is request data, so the highlighted state streams in; the link itself is in
 * the static shell and works before it arrives.
 */
export function NavLink(props: Props) {
  return (
    <Suspense
      fallback={
        <NavLinkView href={props.href} active={false}>
          {props.children}
        </NavLinkView>
      }
    >
      <ActiveNavLink {...props} />
    </Suspense>
  );
}
