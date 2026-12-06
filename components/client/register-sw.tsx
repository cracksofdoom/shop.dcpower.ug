'use client';

import { useEffect } from 'react';

export function RegisterSw() {
  useEffect(() => {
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
