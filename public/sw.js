/* eslint-disable no-restricted-globals */
const CACHE_VERSION = '__CACHE_VERSION__';
const CACHE_NAME = `procurement-agent-hub-${CACHE_VERSION}`;

// Populated automatically during `vite build` via closeBundle hook.
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './pwa-192x192.png',
  './apple-touch-icon.png',
  './pwa-maskable-512x512.png',
];

function resolveScopedUrls(urls) {
  const scope = self.registration ? self.registration.scope : self.location.href;
  return urls.map((relPath) => new URL(relPath, scope).toString());
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(resolveScopedUrls(PRECACHE_URLS)))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('procurement-agent-hub-') && key !== CACHE_NAME
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  // Network-first for HTML navigations so fresh catalog builds load when online
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const scope = self.registration
            ? self.registration.scope
            : self.location.href;
          const indexFallback = await caches.match(
            new URL('./index.html', scope).toString()
          );
          if (indexFallback) return indexFallback;
          return caches.match(new URL('./', scope).toString());
        })
    );
    return;
  }

  // Cache-first for static bundled JS, CSS, self-hosted WOFF2 fonts, and local PNG/SVG assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request).then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === 'basic'
        ) {
          const responseClone = networkResponse.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, responseClone));
        }
        return networkResponse;
      });
    })
  );
});
