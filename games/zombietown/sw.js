// Zombie Town: service worker minimal (tanpa cache) supaya bisa dipasang ke layar utama.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
