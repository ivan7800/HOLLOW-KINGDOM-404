const prefix='hk404-'+self.registration.scope+'-',current=prefix+'%HASH%',files=['__FILES__']
self.oninstall=e=>e.waitUntil(caches.open(current).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(list=>Promise.all(list.filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(current).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))}
