const CACHE_NAME = 'osaka-trip-mate-static-v16';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './src/app.js',
  './src/core/tripStore.js',
  './src/data/tripData.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((staleKey) => caches.delete(staleKey)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!request || request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/functions/')) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./'))),
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request)),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification?.data && typeof event.notification.data === 'object' ? event.notification.data : {};
  const spotId = typeof data.spotId === 'string' ? data.spotId : '';
  const dayId = typeof data.dayId === 'string' ? data.dayId : '';
  const action = event.action || 'confirm';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      const targetClient =
        clientsList.find((c) => {
          try {
            return new URL(c.url).origin === self.location.origin;
          } catch {
            return false;
          }
        }) || clientsList[0];

      if (targetClient) {
        if (typeof targetClient.postMessage === 'function') {
          targetClient.postMessage({
            type: 'ARRIVAL_NOTIFICATION_ACTION',
            action,
            spotId,
            dayId,
          });
        }
        if (typeof targetClient.focus === 'function') {
          return targetClient.focus();
        }
        return undefined;
      }

      if (action === 'later' || typeof self.clients.openWindow !== 'function') {
        return undefined;
      }
      const query = spotId
        ? `?arrivalSpot=${encodeURIComponent(spotId)}${dayId ? `&arrivalDay=${encodeURIComponent(dayId)}` : ''}`
        : '';
      return self.clients.openWindow(`./${query}#schedule`);
    }),
  );
});
