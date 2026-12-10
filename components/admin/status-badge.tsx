import { cn } from '@/lib/utils';
import { humanize, type Tone } from '@/lib/admin/format';

const TONES: Record<Tone, string> = {
  good: 'bg-success/10 text-success',
  warn: 'bg-warning/15 text-warning-ink',
  bad: 'bg-destructive/10 text-destructive',
  info: 'bg-accent text-accent-foreground',
  neutral: 'bg-muted text-muted-foreground',
};

/** Rendered on the server as a plain span, so it adds no client code. */
export function StatusBadge({
  tone,
  children,
  dot = true,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {dot && <i aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {typeof children === 'string' ? humanize(children) : children}
    </span>
  );
}
