import Link from 'next/link';
import { Boxes, ClipboardList, LayoutDashboard, LogOut, Package, Store } from 'lucide-react';
import { adminLogout } from '@/lib/admin/actions';
import { NavLink } from '@/components/admin/client/nav-link';

/**
 * Static chrome only. Every page and every server action checks the admin session itself,
 * so nothing here reads cookies and the shell can render immediately.
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="sticky top-0 z-10 flex shrink-0 flex-col border-b border-sidebar-border bg-sidebar/95 backdrop-blur-md lg:h-dvh lg:w-60 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2 lg:px-5 lg:pt-6 lg:pb-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="brand__mark size-8 rounded-[10px] text-[12px]" aria-hidden="true">
              DC
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-[-0.02em]">DC Power</span>
              <span className="mt-0.5 text-[11px] text-muted-foreground">Shop admin</span>
            </span>
          </Link>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          <NavLink href="/admin" exact>
            <LayoutDashboard aria-hidden="true" /> Overview
          </NavLink>
          <NavLink href="/admin/products">
            <Package aria-hidden="true" /> Products
          </NavLink>
          <NavLink href="/admin/inventory">
            <Boxes aria-hidden="true" /> Inventory
          </NavLink>
          <NavLink href="/admin/orders">
            <ClipboardList aria-hidden="true" /> Orders
          </NavLink>
        </nav>
        <div className="hidden flex-col gap-1 border-t border-sidebar-border p-3 lg:flex">
          <Link
            href="/"
            className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Store className="size-4" aria-hidden="true" /> View the shop
          </Link>
          <form action={adminLogout}>
            <button
              type="submit"
              className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {children}
        <form action={adminLogout} className="px-4 pb-8 lg:hidden">
          <button
            type="submit"
            className="text-sm text-muted-foreground underline underline-offset-4"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
