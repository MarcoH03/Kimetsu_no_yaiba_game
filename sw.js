// Sin conexión: primero la red (para recibir siempre la última versión) y, si falla, la copia guardada.
const C = 'ultima-campana', CORE = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'vendor/peerjs.min.js', 'fonts/jersey-10-latin-400-normal.woff2', 'fonts/tiny5-latin-400-normal.woff2', 'icons/icon-180.png', 'icons/icon-192.png',
  ...['main', 'duel/art/actor', 'duel/art/body', 'duel/art/bust', 'duel/art/fx', 'duel/art/hud', 'duel/art/looks', 'duel/art/poses', 'duel/art/px', 'duel/art/raster', 'duel/art/stages', 'duel/keys', 'duel/menus', 'duel/moves', 'duel/scene', 'duel/sim', 'input', 'audio', 'save', 'art/actor', 'art/backdrops', 'art/beasts', 'art/fx', 'art/heads', 'art/hud', 'art/looks', 'art/pixels', 'art/portraits', 'art/poses', 'art/rig', 'net/online', 'scenes/sounds', 'scenes/story', 'scenes/title', 'sim/brain', 'sim/kinds', 'sim/moves', 'sim/progress', 'sim/world', 'story/chapters', 'story/items', 'story/world', 'ui/dom', 'ui/menus'].map(f => `src/${f}.js`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const q = r.clone(); caches.open(C).then(c => c.put(e.request, q)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
