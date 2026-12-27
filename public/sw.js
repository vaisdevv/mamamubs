// Keep runtime pages, staff responses, API data and media out of Cache Storage.
const version='mama-mubs-offline-1'
const files=['/offline.html','/mark.svg','/app-192.png','/app-512.png','/app-maskable.png','/app-180.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('mama-mubs-offline-')&&name!==version)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url)
 if(url.origin!==self.location.origin||request.method!=='GET')return
 if(request.mode==='navigate'){
 event.respondWith(fetch(request).catch(async()=>await (await caches.open(version)).match('/offline.html')||Response.error()))
 }else if(files.includes(url.pathname)&&!url.search){
 event.respondWith(caches.open(version).then(async cache=>await cache.match(request)||fetch(request)))
 }
})
