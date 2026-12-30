// Réseau d'abord, en revérifiant toujours le site (mises à jour reçues dès l'ouverture), copie locale si hors ligne.
const C='dalle',F=['./','index.html','three.min.js','g-data.js','g-art.js','g-game.js','g-net.js','manifest.json','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const own=new URL(e.request.url).origin===location.origin;e.respondWith(fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok&&(own||/fonts\./.test(e.request.url))){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())))});
