importScripts('./audio-manifest.js');

const CACHE_NAME = 'tagalog-kard-v22';
const AUDIO_CACHE_NAME = 'tagalog-kard-audio-v1';
const APP_SHELL = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './words.js',
  './grammar.js',
  './dictionary-data.js',
  './report-utils.js',
  './audio-manifest.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  ...self.AUDIO_FILES
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME && key !== AUDIO_CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('push', event => {
  let payload = {};
  if (event.data) {
    const text = event.data.text();
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { body: text };
    }
  }
  if (!payload || typeof payload !== 'object') {
    payload = {};
  }
  const data = payload.data || {};
  const icon = new URL(payload.icon || './icon-192.png', self.registration.scope).href;
  const badge = new URL(payload.badge || './icon-192.png', self.registration.scope).href;
  event.waitUntil(self.registration.showNotification(payload.title || 'Salita ng Araw', {
    body: payload.body || '',
    icon,
    badge,
    tag: payload.tag || 'salita-ng-araw',
    data
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const targetUrl = new URL(data.url || './', self.registration.scope).href;
  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if (client.url.startsWith(self.registration.scope)) {
        await client.focus();
        if (data.word) {
          client.postMessage({ type: 'open-card', word: data.word });
        } else if (typeof client.navigate === 'function') {
          await client.navigate(targetUrl);
        }
        return;
      }
    }
    await self.clients.openWindow(targetUrl);
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);
  const isLocal = url.origin === self.location.origin;
  const isApi = isLocal && /\/api\//.test(url.pathname);
  const isImage = event.request.destination === 'image' && /(^|\.)(openmoji\.org|wikimedia\.org)$/.test(url.hostname);

  if (isApi) {
    return;
  }

  if (!isLocal && !isImage) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached => {
          if (cached) {
            return cached;
          }
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return Response.error();
        })
      )
  );
});
