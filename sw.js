const CACHE='athlete-hq-v36';
const ASSETS=['./','./index.html','./manifest.json','./icon.png','./icon512.png','./cloud-sync.js','./profile.js','./cardio-session.js','./progress-insights.js','./workout-history.js','./timed-stages.js','./workout-flow.js','./workout-catalog.js'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('athlete-hq-')&&key!==CACHE).map(key=>caches.delete(key)))),self.clients.claim()]))});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){let copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{})}return response}).catch(()=>caches.match(event.request).then(result=>result||caches.match(new URL(event.request.url).pathname).then(cached=>cached||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error())))));
});
