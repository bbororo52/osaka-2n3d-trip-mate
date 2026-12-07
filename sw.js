const CACHE_NAME = 'osaka-trip-mate-static-v50';
const NETWORK_TIMEOUT_MS = 3500;
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './src/app.js',
  './src/core/tripStore.js',
  './src/data/tripData.js',
];

function raceNetworkWithTimeout(networkPromise, timeoutMs = NETWORK_TIMEOUT_MS) {
  if (typeof setTimeout !== 'function') {
    return networkPromise;
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const timerId = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('NETWORK_TIMEOUT'));
    }, timeoutMs);
    Promise.resolve(networkPromise).then(
      (response) => {
        if (settled) return;
        settled = true;
        if (typeof clearTimeout === 'function') clearTimeout(timerId);
        resolve(response);
      },
      (err) => {
        if (settled) return;
        settled = true;
        if (typeof clearTimeout === 'function') clearTimeout(timerId);
        reject(err);
      },
    );
  });
}

function safeCachePut(key, response) {
  if (typeof caches === 'undefined' || !caches || typeof caches.open !== 'function') {
    return Promise.resolve();
  }
  return caches
    .open(CACHE_NAME)
    .then((cache) => cache.put(key, response))
    .catch(() => {
      // 저장 공간 부족(QuotaExceededError) 또는 캐시 접근 제한 시 조용히 무시
    });
}

function safeCacheMatch(key, options = undefined) {
  if (typeof caches === 'undefined' || !caches || typeof caches.match !== 'function') {
    return Promise.resolve(undefined);
  }
  return Promise.resolve()
    .then(() => (options ? caches.match(key, options) : caches.match(key)))
    .catch(() => undefined);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS.map((path) => new Request(path, { cache: 'no-cache' }))))
      .catch(() => {
        // 저장 공간 부족 시 프리캐시 실패로 SW 설치가 영구 차단되지 않도록 방어
      })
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
      .catch(() => {
        // 캐시 조회·정리 제한 환경에서도 활성화 완료 유지
      })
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
    const networkFetch = fetch(request, { cache: 'no-cache' }).then((response) => {
      if (response && response.status === 200 && response.type === 'basic') {
        const copy = response.clone();
        safeCachePut('./index.html', copy);
      }
      return response;
    });
    networkFetch.catch(() => {});
    event.respondWith(
      raceNetworkWithTimeout(networkFetch).catch(() =>
        safeCacheMatch('./index.html').then((cached) => cached || safeCacheMatch('./') || networkFetch),
      ),
    );
    return;
  }

  const networkFetch = fetch(request, { cache: 'no-cache' }).then((response) => {
    if (response && response.status === 200 && response.type === 'basic') {
      const copy = response.clone();
      safeCachePut(request, copy);
    }
    return response;
  });
  networkFetch.catch(() => {});
  event.respondWith(
    raceNetworkWithTimeout(networkFetch).catch(() =>
      safeCacheMatch(request).then((cached) => cached || safeCacheMatch(request, { ignoreSearch: true }) || networkFetch),
    ),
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
