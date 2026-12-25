// TOEIC 990 單字卡（離線版）service worker: cache every file so the app opens without a network.
const CACHE = 'toeic990-offline-v10';
const FILES = ['./', 'index.html', 'cards.json', 'dict-1.json', 'dict-2.json', 'forms.json', 'examples.json', 'phrases.json', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    // Google Fonts: use the cache when offline, refresh it when online
    e.respondWith(caches.open(CACHE).then(c => fetch(req).then(r => { c.put(req, r.clone()); return r; }).catch(() => c.match(req))));
    return;
  }
  // own files: answer from the cache at once, update the cache in the background
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).catch(() => null).then(hit => {
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()).catch(() => {}); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })).catch(() => fetch(req)));
});
