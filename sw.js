/* Service worker : le jeu marche hors ligne une fois installé.
   Stratégie : le jeu (pages, scripts) est toujours demandé en ligne d'abord ; la copie
   ne sert que hors connexion. Les images sont servies depuis la copie et rafraîchies
   en arrière-plan. */
const VERSION = 'jn-v25';
const CORE = [
  './', 'index.html', 'js/data.js', 'js/audio.js', 'js/game.js', 'manifest.webmanifest',
  'assets/accueil-hd.jpg', 'assets/img/logo-lumi-v1.png', 'assets/icon-v3-192.png', 'assets/icon-v3-512.png', 'assets/apple-touch-icon-v3.png', 'assets/fonts/Fredoka.ttf',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.mp4$/.test(url.pathname)) return;   // les vidéos passent par le réseau (iOS les lit par morceaux)
  const isCode = req.mode === 'navigate' || /\.(html|js|css|json|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  e.respondWith(caches.open(VERSION).then(async cache => {
    if (isCode){
      // en ligne d'abord : les mises à jour arrivent tout de suite
      try {
        const res = await fetch(req, {cache:'no-store'});
        if (res.ok) cache.put(req, res.clone());
        return res;
      } catch {
        return (await cache.match(req, {ignoreSearch: true})) || (await cache.match('index.html')) || Response.error();
      }
    }
    const hit = await cache.match(req, {ignoreSearch: true});
    const net = fetch(req, {cache:'no-cache'}).then(res => {
      if (res.ok && !req.url.includes('/assets/originals/')) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
