'use client';

import { useEffect, useRef, useState } from 'react';
import {
  PAYMENT_LABELS,
  networkFor,
  normalizeUgPhone,
  type MobileNetwork,
} from '@/lib/payments/methods';

type Hint = { kind: 'network'; network: MobileNetwork } | { kind: 'unsupported' } | null;

/**
 * Says which network will be charged as the customer types, using the same rules as the API.
 * Reads the paying-number field, falling back to the contact phone. Purely advisory: the
 * server validates again, and without JS the form still works.
 */
export function NetworkHint() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [hint, setHint] = useState<Hint>(null);

  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!form) return;
    const read = () => {
      const payer = form.elements.namedItem('payment_phone') as HTMLInputElement | null;
      const contact = form.elements.namedItem('customer_phone') as HTMLInputElement | null;
      const value = payer?.value.trim() || contact?.value.trim() || '';
      if (!normalizeUgPhone(value)) return setHint(null);
      const network = networkFor(value);
      setHint(network ? { kind: 'network', network } : { kind: 'unsupported' });
    };
    read();
    form.addEventListener('input', read);
    return () => form.removeEventListener('input', read);
  }, []);

  return (
    <p ref={ref} className="network-hint" aria-live="polite">
      {hint?.kind === 'network' && (
        <>
          <span className={`network-mark network-mark--${hint.network}`} aria-hidden="true">
            {hint.network === 'mtn' ? 'MTN' : 'airtel'}
          </span>
          The prompt will go to {PAYMENT_LABELS[hint.network]}.
        </>
      )}
      {hint?.kind === 'unsupported' && (
        <span className="network-hint__warn">
          This number can’t receive mobile money prompts. Use an MTN or Airtel line.
        </span>
      )}
    </p>
  );
}
