const CACHE_NAME = 'duffs-pwa-v115';

const APP_SHELL = [
  './',
  './attendees',
  './swag',
  './history',
  './founders',
  './styles.css?v=91',
  './data/firebase-config.js',
  './auth.js?v=6',
  './search.js?v=32',
  './nav.js?v=6',
  './todo-fab.js?v=1',
  './tour.js?v=8',
  './weather.js',
  './charter.js?v=19',
  './swag-poll.js?v=22',
  './duffs-2027.ics?v=2',
  './data/player-profiles.js?v=6',
  './attendees.js?v=14',
  './picks.js?v=2',
  './carpools.js?v=2',
  './history.js?v=14',
  './data/history-data.js',
  './founders.js?v=5',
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

  // Only intercept cross-origin requests for public offline-cached data feeds
  // (Google Sheets roster & Open-Meteo weather). Let the browser handle all other
  // third-party requests natively (Firebase Auth/RTDB, gstatic.com SDKs, apis.google.com,
  // YouTube thumbnails, Google avatars, etc.) without SW connect-src interference.
  if (!isSameOrigin) {
    const isOfflineFeed =
      !url.searchParams.has('auth') && (
        url.hostname === 'docs.google.com' ||
        url.hostname === 'api.open-meteo.com' ||
        url.hostname === 'archive-api.open-meteo.com'
      );
    if (!isOfflineFeed) return;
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
