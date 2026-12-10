const BUILD = new URL(self.location).searchParams.get('v') || 'dev'
const STATIC = `static-${BUILD}`
const PAGES = `pages-${BUILD}`
const NEVER = ['/internal', '/rum', '/search', '/cart', '/checkout', '/account', '/order', '/documents', '/api', '/admin']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((cache) => cache.add('/offline')).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (!key.endsWith(BUILD)) await caches.delete(key)
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
    await self.clients.claim()
  })())
})

async function trim(cache, max) {
  const keys = await cache.keys()
  if (keys.length > max) await cache.delete(keys[0])
}

async function staleWhileRevalidate(event) {
  const cache = await caches.open(PAGES)
  const cached = await cache.match(event.request)
  const network = (async () => {
    const response = (await event.preloadResponse) || await fetch(event.request)
    if (response?.ok && !response.headers.has('Set-Cookie')) {
      await cache.put(event.request, response.clone())
      await trim(cache, 60)
    }
    return response
  })()
  if (cached) { event.waitUntil(network.catch(() => {})); return cached }
  try { return await network } catch { return caches.match('/offline') }
}

async function networkFirst(event) {
  const cache = await caches.open(PAGES)
  try {
    const response = await Promise.race([
      (async () => (await event.preloadResponse) || fetch(event.request))(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500)),
    ])
    if (response?.ok && !response.headers.has('Set-Cookie')) event.waitUntil(cache.put(event.request, response.clone()))
    return response
  } catch { return (await cache.match(event.request)) || caches.match('/offline') }
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('RSC') || request.headers.has('Authorization')) return
  const url = new URL(request.url)
  if (url.origin !== location.origin || url.searchParams.has('_rsc') || NEVER.some((path) => url.pathname.startsWith(path))) return
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/_next/image')) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) event.waitUntil(caches.open(STATIC).then((cache) => cache.put(request, response.clone())))
      return response
    })))
    return
  }
  if (request.mode === 'navigate') event.respondWith(url.pathname.startsWith('/p/') ? networkFirst(event) : staleWhileRevalidate(event))
})
