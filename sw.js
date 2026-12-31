/* Copyright (c) 2026 Jyotirmoy Ghosh (@trixxexe). All Rights Reserved. */
const CACHE_NAME = 'mdm-helper-offline-v17';
const CORE_ASSETS = [
  './',
  './index.html',
  './onboarding.css',
  './onboarding.js',
  './form_c.html',
  './5ppform_c.html',
  './form_m.html',
  './5ppform_m.html',
  './school_data.html',
  './5ppschool_data.html',
  './form-assist.css',
  './form-assist.js',
  './terms.html',
  './404.html',
  './logo.png',
  './icon-192.png',
  './icon-512.png',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // Only handle same-origin app assets; never intercept external APIs (e.g. global counter)
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.ok) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, copy);
          });
        }
        return networkRes;
      })
      .catch(() => {
        return caches.match(event.request, { ignoreSearch: true }).then((cachedRes) => {
          if (cachedRes) return cachedRes;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
