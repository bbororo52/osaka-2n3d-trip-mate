const CACHE_NAME = 'osaka-trip-mate-static-v39';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './src/app.js',
  './src/core/tripStore.js',
  './src/data/tripData.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS.map((path) => new Request(path, { cache: 'no-cache' }))))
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
  if (request.headers?.has('range')) {
    return;
  }
  if (url.pathname.includes('/audio/')) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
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
    fetch(request, { cache: 'no-cache' })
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

function resolveNotificationTargetUrl(relPath = './#schedule') {
  const base =
    (self.registration && self.registration.scope) ||
    (self.location && (self.location.href || self.location.origin)) ||
    'https://localhost/';
  try {
    return new URL(relPath, base).href;
  } catch {
    return relPath;
  }
}

self.addEventListener('notificationclick', (event) => {
  if (event.notification && typeof event.notification.close === 'function') {
    event.notification.close();
  }
  const data = event.notification?.data && typeof event.notification.data === 'object' ? event.notification.data : {};
  const kind = typeof data.kind === 'string' ? data.kind : 'arrival';
  const spotId = typeof data.spotId === 'string' ? data.spotId : '';
  const dayId = typeof data.dayId === 'string' ? data.dayId : '';
  const zone = typeof data.zone === 'string' ? data.zone : '';
  const itemId = typeof data.itemId === 'string' ? data.itemId : '';
  const itemType = typeof data.itemType === 'string' ? data.itemType : '';
  const mapUrl = typeof data.mapUrl === 'string' ? data.mapUrl : '';
  const action = event.action || 'confirm';

  if (kind === 'nearby-reco' && action === 'map' && mapUrl.startsWith('https://') && typeof self.clients.openWindow === 'function') {
    event.waitUntil(self.clients.openWindow(mapUrl));
    return;
  }

  const buildColdOpenTargetUrl = () => {
    const params = new URLSearchParams();
    if (kind === 'nearby-reco') {
      if (zone) params.set('nearbyZone', zone);
      if (itemId) params.set('nearbyItem', itemId);
      if (itemType) params.set('nearbyType', itemType);
    } else {
      if (spotId) params.set('arrivalSpot', spotId);
      if (dayId) params.set('arrivalDay', dayId);
      if (action && action !== 'confirm') params.set('arrivalAction', action);
    }
    const qs = params.toString();
    return resolveNotificationTargetUrl(`./${qs ? `?${qs}` : ''}#schedule`);
  };
  const targetUrl = buildColdOpenTargetUrl();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      const scope = self.registration && typeof self.registration.scope === 'string' ? self.registration.scope : '';
      const sameOriginClients = clientsList.filter((c) => {
        try {
          return new URL(c.url).origin === self.location.origin;
        } catch {
          return false;
        }
      });
      const targetClient =
        (scope ? sameOriginClients.find((c) => typeof c.url === 'string' && c.url.startsWith(scope)) : null) ||
        sameOriginClients[0] ||
        clientsList[0];

      if (targetClient) {
        if (typeof targetClient.postMessage === 'function') {
          if (kind === 'nearby-reco') {
            targetClient.postMessage({
              type: 'NEARBY_RECO_NOTIFICATION_ACTION',
              action,
              zone,
              itemId,
              itemType,
            });
          } else {
            targetClient.postMessage({
              type: 'ARRIVAL_NOTIFICATION_ACTION',
              action,
              spotId,
              dayId,
            });
          }
        }
        if (action === 'later') {
          return undefined;
        }
        if (typeof targetClient.focus === 'function') {
          return Promise.resolve(targetClient.focus()).catch(() =>
            typeof self.clients.openWindow === 'function' ? self.clients.openWindow(targetUrl) : undefined,
          );
        }
        return undefined;
      }

      if (kind !== 'nearby-reco' && action === 'later') {
        return undefined;
      }
      if (typeof self.clients.openWindow !== 'function') {
        return undefined;
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});
