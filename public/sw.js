const BUILD = new URL(self.location).searchParams.get('v') || 'dev';

const STATIC = `static-${BUILD}`;
const PAGES = `pages-${BUILD}`;

const NEVER = [
  '/internal',
  '/rum',
  '/search',
  '/cart',
  '/checkout',
  '/account',
  '/order',
  '/documents',
  '/api',
  '/admin',
];

// Product pages and gallery should always try the network first.
const FRESH = ['/p/', '/gallery'];

const MAX_PAGES_CACHE = 60;
const NETWORK_TIMEOUT = 1500;

// -----------------------------------------------------------------------------
// INSTALL
// -----------------------------------------------------------------------------

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((cache) => cache.add('/offline'))
      .then(() => self.skipWaiting()),
  );
});

// -----------------------------------------------------------------------------
// ACTIVATE
// -----------------------------------------------------------------------------

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys.filter((key) => !key.endsWith(BUILD)).map((key) => caches.delete(key)),
      );

      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }

      await self.clients.claim();
    })(),
  );
});

// -----------------------------------------------------------------------------
// CACHE UTILITIES
// -----------------------------------------------------------------------------

async function trim(cache, max) {
  const keys = await cache.keys();

  if (keys.length > max) {
    await cache.delete(keys[0]);
  }
}

function isCacheable(response) {
  return response && response.ok && !response.bodyUsed && !response.headers.has('Set-Cookie');
}

async function cacheResponse(request, response) {
  if (!isCacheable(response)) return;

  try {
    // Clone before any asynchronous cache operation.
    const copy = response.clone();

    const cache = await caches.open(PAGES);

    await cache.put(request, copy);
    await trim(cache, MAX_PAGES_CACHE);
  } catch (error) {
    console.warn('[SW] Cache update failed:', error);
  }
}

// -----------------------------------------------------------------------------
// NETWORK UTILITIES
// -----------------------------------------------------------------------------

async function getNetworkResponse(event) {
  try {
    const preload = await event.preloadResponse;

    if (preload && !preload.bodyUsed) {
      return preload;
    }
  } catch (error) {
    console.warn('[SW] Navigation preload failed:', error);
  }

  return fetch(event.request);
}

function withTimeout(promise, timeout) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Network request timed out')), timeout);
    }),
  ]);
}

// -----------------------------------------------------------------------------
// STALE-WHILE-REVALIDATE
// -----------------------------------------------------------------------------
//
// Used for ordinary navigation requests.
//
// Returns cached content immediately when available while updating
// the cache in the background.
// -----------------------------------------------------------------------------

async function staleWhileRevalidate(event) {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(event.request);

  const refresh = getNetworkResponse(event).then(async (response) => {
    await cacheResponse(event.request, response);
    return response;
  });

  // Keep background work alive after the response is returned.
  event.waitUntil(refresh.catch(() => {}));

  if (cached) {
    return cached;
  }

  try {
    return await refresh;
  } catch (error) {
    console.warn('[SW] Navigation request failed:', error);

    return (
      (await caches.match('/offline')) ||
      new Response('You are offline.', {
        status: 503,
        headers: {
          'Content-Type': 'text/plain',
        },
      })
    );
  }
}

// -----------------------------------------------------------------------------
// NETWORK-FIRST
// -----------------------------------------------------------------------------
//
// Used for product pages and gallery pages.
//
// Attempts the network first, then falls back to cached content.
// -----------------------------------------------------------------------------

async function networkFirst(event) {
  const cache = await caches.open(PAGES);

  try {
    const response = await withTimeout(getNetworkResponse(event), NETWORK_TIMEOUT);

    // Register cache work without delaying navigation.
    event.waitUntil(cacheResponse(event.request, response));

    return response;
  } catch (error) {
    console.warn('[SW] Network-first request failed:', error);

    return (
      (await cache.match(event.request)) ||
      (await caches.match('/offline')) ||
      new Response('You are offline.', {
        status: 503,
        headers: {
          'Content-Type': 'text/plain',
        },
      })
    );
  }
}

// -----------------------------------------------------------------------------
// STATIC ASSETS
// -----------------------------------------------------------------------------

async function cacheFirstStatic(request, event) {
  const cached = await caches.match(request);

  if (cached) {
    return cached;
  }

  const response = await fetch(request);

  if (response.ok && !response.bodyUsed) {
    event.waitUntil(
      (async () => {
        try {
          const copy = response.clone();
          const cache = await caches.open(STATIC);

          await cache.put(request, copy);
        } catch (error) {
          console.warn('[SW] Static asset caching failed:', error);
        }
      })(),
    );
  }

  return response;
}

// -----------------------------------------------------------------------------
// FETCH HANDLER
// -----------------------------------------------------------------------------

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle GET requests.
  if (request.method !== 'GET') return;

  // Ignore requests that should not be intercepted.
  if (request.headers.has('RSC') || request.headers.has('Authorization')) {
    return;
  }

  const url = new URL(request.url);

  // Only handle same-origin requests.
  if (url.origin !== self.location.origin) return;

  // Ignore Next.js RSC requests.
  if (url.searchParams.has('_rsc')) return;

  // Never cache sensitive or dynamic application routes.
  if (NEVER.some((path) => url.pathname.startsWith(path))) {
    return;
  }

  // Next.js static assets and optimized images.
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/_next/image')) {
    event.respondWith(cacheFirstStatic(request, event));
    return;
  }

  // Only apply page caching strategies to navigation requests.
  if (request.mode === 'navigate') {
    const isFresh = FRESH.some((path) => url.pathname.startsWith(path));

    event.respondWith(isFresh ? networkFirst(event) : staleWhileRevalidate(event));
  }
});
