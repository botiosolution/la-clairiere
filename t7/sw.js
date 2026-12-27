self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.delete('t7').then(()=>self.registration.unregister())));
