/* Service worker : le jeu marche hors ligne une fois installé.
   Stratégie : on sert la copie en cache tout de suite et on la met à jour en arrière-plan.
   Change VERSION pour forcer le rechargement complet après une grosse mise à jour. */
const VERSION = 'jn-v12';
const CORE = [
  './', 'index.html', 'js/data.js', 'js/game.js', 'manifest.webmanifest',
  'assets/accueil-hd.jpg', 'assets/img/logo.png', 'assets/icon-192.png', 'assets/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, {ignoreSearch: true});
    const net = fetch(req).then(res => {
      if (res.ok && !req.url.includes('/assets/originals/')) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
