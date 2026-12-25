// Cloud Hop! offline cache. Halaman & kode game: jaringan dulu (selalu versi terbaru), cadangan cache saat offline.
// Pustaka, model, gambar, font: cache dulu.
const CACHE = 'cloudhop-v25', ROOT = '/games/cloudhop/';
const CORE = ['', 'rig.js', 'bake.js', 'play.js', 'village.js', 'maps2.js', 'img/map-lembah.jpg', 'img/map-bajak.jpg', 'img/map-lava.jpg', 'village.bin', 'home/', 'home/scene.js', 'home/core.js', 'home/world.js', 'home/hero.js', 'home/poster-l.jpg', 'home/poster-p.jpg',
  'vendor/three-r128.min.js', 'vendor/GLTFLoader-r128.js', 'vendor/three160/three.module.min.js', 'vendor/three160/jsm/GLTFLoader.js',
  'vendor/three160/jsm/BufferGeometryUtils.js', 'vendor/three160/jsm/RoundedBoxGeometry.js', 'icon-192.png', 'apple-touch-icon.png'].map(p => ROOT + p);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cloudhop-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url), mine = u.origin === location.origin && u.pathname.startsWith(ROOT), p = u.pathname.slice(ROOT.length);
  if (u.pathname === '/games/muat.js' || mine && (req.mode === 'navigate' || (/\.js$/.test(p) && !p.startsWith('vendor/')))) {
    const key = u.origin + u.pathname.replace(/index\.html$/, '');
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return r; })
      .catch(() => caches.match(key)));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
