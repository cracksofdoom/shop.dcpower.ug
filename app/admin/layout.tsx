import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Shop admin', template: '%s · DC Power admin' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-muted/60 text-foreground">{children}</div>;
}
