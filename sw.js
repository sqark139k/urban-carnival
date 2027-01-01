const CACHE='little-checkin-v2';
const CORE=['./','index.html','manifest.json','mali-thai-400.woff2','mali-latin-400.woff2','mali-thai-600.woff2','mali-latin-600.woff2','mali-thai-700.woff2','mali-latin-700.woff2'];
const ICONS=['icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{
 await c.addAll(CORE.map(f=>new Request(f,{cache:'reload'})));
 await Promise.allSettled(ICONS.map(f=>c.add(f)));
 await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(k=>Promise.all(k.filter(n=>n.startsWith('little-checkin-')&&n!==CACHE).map(n=>caches.delete(n))))
 .then(()=>self.clients.claim())));
// serve the cached copy first, refresh it in the background
self.addEventListener('fetch',e=>{const r=e.request;
 if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const cache=caches.open(CACHE);
 const fresh=cache.then(c=>fetch(r).then(async res=>{if(res.ok)await c.put(r,res.clone());return res}));
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(cache.then(c=>c.match(r,{ignoreSearch:true})).then(hit=>hit||fresh))});
