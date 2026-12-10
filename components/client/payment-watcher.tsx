'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * While a mobile money prompt is waiting for the customer's PIN, re-reads the order so the
 * MarzPay webhook's result shows up without a manual refresh. Polls quickly at first, backs
 * off, pauses when the tab is hidden and stops after a few minutes (prompts expire).
 */
const SCHEDULE_MS = [3000, 3000, 4000, 5000, 5000, 8000, 10000];
const GIVE_UP_MS = 3 * 60 * 1000; // prompts expire after a couple of minutes

export function PaymentWatcher({
  label = 'Waiting for you to approve on your phone…',
}: {
  label?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<'waiting' | 'stopped'>('waiting');
  const startedAt = useRef(0);

  useEffect(() => {
    if (state !== 'waiting') return;
    startedAt.current = Date.now();
    let attempt = 0;
    let timer: number | undefined;
    const tick = () => {
      if (Date.now() - startedAt.current > GIVE_UP_MS) {
        setState('stopped');
        return;
      }
      if (document.visibilityState === 'visible') router.refresh();
      attempt += 1;
      timer = window.setTimeout(tick, SCHEDULE_MS[Math.min(attempt, SCHEDULE_MS.length - 1)]);
    };
    timer = window.setTimeout(tick, SCHEDULE_MS[0]);
    const onVisible = () => {
      if (document.visibilityState === 'visible') router.refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [router, state]);

  return state === 'waiting' ? (
    <p className="pay-waiting" role="status">
      <span className="pay-waiting__dot" aria-hidden="true" />
      {label}
    </p>
  ) : (
    <p className="pay-waiting" role="status">
      Still waiting?{' '}
      <button type="button" className="text-button" onClick={() => setState('waiting')}>
        Check again
      </button>
    </p>
  );
}
