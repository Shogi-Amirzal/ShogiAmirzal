// ZOMBIE! Town: simpan file game di perangkat.
// Halaman game: jaringan dulu supaya selalu versi terbaru; kalau internet mati atau lebih dari 3 detik, pakai simpanan.
// Pustaka, ikon, gambar layar muat: simpanan dulu.
const CACHE='zombietown-v3',ROOT='/games/zombietown/';
const CORE=['','manifest.webmanifest','ikon-192.png','ikon-512.png','vendor/supabase.js','vendor/three.module.min.js','vendor/RoundedBoxGeometry.js'].map(p=>ROOT+p)
 .concat('/games/muat.js','/favicon.png',['zt-bab1','zt-bab2','zt-bab3','zt-jal','zt-k-ayah','zt-k-bara','zt-k-benzi','zt-k-mama','zt-z-b3','zt-z-f1','zt-z-n0','zt-z-n10','zt-z-n5','zt-z-r2'].map(n=>'/games/muat-img/'+n+'.webp'));
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zombietown-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
 const page=u.pathname===ROOT||u.pathname===ROOT+'index.html',key=page?ROOT:u.pathname;
 if(page||u.pathname==='/games/muat.js'){
  const net=fetch(q).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(key,r.clone())}return r});e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const old=await caches.match(key);if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),3000))])})());return}
 if(!CORE.includes(key))return;
 e.respondWith(caches.match(key).then(h=>h||fetch(q).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,k)))}return r})))});
