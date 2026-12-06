'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Suggestion = { slug: string; name: string; sku: string; brand: string; price: number | null };
const prefixes = new Map<string, Suggestion[]>();

export function SearchBox() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const abort = useRef<AbortController | null>(null);
  const suggestionsVisible = open && query.trim().length >= 2 && results.length > 0;
  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;
    const key = value.toLocaleLowerCase();
    const cached = prefixes.get(key);
    if (cached) {
      const timer = window.setTimeout(() => setResults(cached), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(async () => {
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      try {
        const response = await fetch(`/search/suggest?q=${encodeURIComponent(value)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const payload = (await response.json()) as { results: Suggestion[] };
        prefixes.set(key, payload.results);
        setResults(payload.results);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setResults([]);
      }
    }, 80);
    return () => {
      window.clearTimeout(timer);
      abort.current?.abort();
    };
  }, [query]);
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (current + 1) % results.length);
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (current - 1 + results.length) % results.length);
    }
    if (event.key === 'Escape') setOpen(false);
    if (event.key === 'Enter' && active >= 0)
      document.getElementById(`suggestion-${active}`)?.querySelector('a')?.click();
  };
  return (
    <form
      action="/search"
      className="search-form search-form--suggest"
      role="search"
      onSubmit={() => setOpen(false)}
    >
      <label className="sr-only" htmlFor="site-search">
        Search products
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        autoComplete="off"
        placeholder="Search by product, brand or SKU"
        value={query}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={suggestionsVisible}
        aria-controls="search-suggestions"
        aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
      />
      <button type="submit" aria-label="Search">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="10.8" cy="10.8" r="6.5" />
          <path d="m16 16 4.4 4.4" />
        </svg>
      </button>
      {suggestionsVisible && (
        <ul
          id="search-suggestions"
          className="search-suggestions"
          role="listbox"
          aria-label="Product suggestions"
        >
          {results.map((item, index) => (
            <li
              id={`suggestion-${index}`}
              role="option"
              aria-selected={active === index}
              key={item.slug}
            >
              <Link
                href={`/p/${item.slug}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setOpen(false)}
              >
                <span>
                  <strong>{item.name}</strong>
                  <small>
                    {item.brand} · {item.sku}
                  </small>
                </span>
                {item.price != null && (
                  <b>UGX {new Intl.NumberFormat('en-UG').format(item.price)}</b>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
