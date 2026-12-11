'use client';

import { useEffect } from 'react';

/**
 * Registers the offline service worker, in production only. The worker serves /_next/static/
 * cache-first, which relies on production chunk names changing with their content. Development chunks
 * keep their names, so there it would keep serving old code; app/layout.tsx removes any worker an
 * earlier visit left behind.
 */
export function RegisterSw() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator) || !navigator.onLine) return;
    const register = () => {
      void navigator.serviceWorker.register(
        `/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID ?? 'shop-v1'}`,
      );
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);
  return null;
}
