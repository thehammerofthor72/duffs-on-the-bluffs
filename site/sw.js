const CACHE_NAME = 'duffs-pwa-v44';

const APP_SHELL = [
  './',
  './index.html',
  './attendees.html',
  './history.html',
  './founders.html',
  './play.html',
  './styles.css?v=38',
  './search.js?v=12',
  './tour.js?v=3',
  './weather.js',
  './charter.js?v=4',
  './duffs-2027.ics',
  './attendees.js?v=5',
  './history.js?v=7',
  './data/history-data.js',
  './data/firebase-config.js?v=2',
  './data/mn-courses-gps.js?v=7',
  './data/mn-course-layout.js?v=7',
  './live-sync.js?v=1',
  './founders.js?v=1',
  './play.js?v=8',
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
          if (request.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
