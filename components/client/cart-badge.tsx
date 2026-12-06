'use client';

import { useEffect, useState } from 'react';

export function CartBadge() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const read = () => {
      const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith('cart='));
      if (!entry) return setCount(0);
      const items = entry
        .slice(5)
        .split(',')
        .map((line) => Number(line.split(':')[1] ?? 0));
      setCount(
        items.reduce((sum, quantity) => sum + (Number.isFinite(quantity) ? quantity : 0), 0),
      );
    };
    read();
    window.addEventListener('focus', read);
    const timer = window.setInterval(read, 1500);
    return () => {
      window.removeEventListener('focus', read);
      window.clearInterval(timer);
    };
  }, []);
  return count > 0 ? (
    <span className="cart-count" aria-label={`${count} items in cart`}>
      {count > 99 ? '99+' : count}
    </span>
  ) : null;
}
