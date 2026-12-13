const CACHE_NAME = 'duffs-pwa-v54';

const APP_SHELL = [
  './',
  './attendees',
  './history',
  './founders',
  './styles.css?v=49',
  './data/firebase-config.js',
  './auth.js?v=4',
  './search.js?v=20',
  './tour.js?v=5',
  './weather.js',
  './charter.js?v=11',
  './duffs-2027.ics?v=2',
  './data/player-profiles.js?v=4',
  './attendees.js?v=10',
  './history.js?v=9',
  './data/history-data.js',
  './founders.js?v=1',
  './pwa.js?v=2',
  './manifest.webmanifest',
  './images/icon.png',
  './images/icon-180.png',
  './images/icon-192.png',
  './images/duffs-logo-440.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;

  // Let the browser handle cross-origin images (YouTube thumbnails, Google profile avatars) natively
  if (!isSameOrigin && request.destination === 'image') return;

  // Never cache authenticated Firebase / Google Auth requests or URLs carrying auth tokens
  const isSensitiveAuthRequest =
    url.searchParams.has('auth') ||
    url.hostname.endsWith('firebaseio.com') ||
    url.hostname.endsWith('firebaseapp.com') ||
    url.hostname.endsWith('googleapis.com');
  if (isSensitiveAuthRequest) {
    event.respondWith(fetch(request));
    return;
  }

  // Same-origin images: stale-while-revalidate for fast loads + offline availability
  if (isSameOrigin && url.pathname.includes('/images/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.ok) cache.put(request, response.clone());
              return response;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // HTML, CSS, JS, and live feeds (Open-Meteo weather + Google Sheets roster):
  // Network-first so online visitors always get fresh updates, falling back to cache offline.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === 'navigate') return caches.match('./');
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
