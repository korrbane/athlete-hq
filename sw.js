const CACHE='athlete-hq-v105';
const VERIFIED='athlete-hq-verified-shell';
const ASSETS=['./index.html','./manifest.json','./icon.png','./icon512.png','./cloud-sync.js','./profile.js','./cardio-session.js','./progress-insights.js','./workout-history.js','./timed-stages.js','./workout-flow.js','./workout-catalog.js'];
const shell=new URL('index.html',self.registration.scope).href;
const version=async r=>{if(!r)return 0;const m=(await r.clone().text()).match(/Beta\s+(\d+)\.(\d+)\s*·/);return m?Number(m[1])*100000+Number(m[2]):0};
async function navigation(request){
 const cache=await caches.open(VERIFIED);
 const saved=await cache.match(shell);
 try{
 const url=new URL(shell);url.searchParams.set('launch',Date.now());
 const fresh=await fetch(url.href,{cache:'no-store'});
 if(fresh.ok&&await version(fresh)>=await version(saved)){await cache.put(shell,fresh.clone());return fresh}
 }catch(e){}
 if(saved&&await version(saved)>0)return saved;
 const installed=await (await caches.open(CACHE)).match(shell);
 if(installed&&await version(installed)>0)return installed;
 return new Response('Athlete HQ needs an internet connection to finish updating. Please reopen when connected.',{status:503,headers:{'Content-Type':'text/plain'}});
}
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.allSettled(ASSETS.map(x=>c.add(new Request(new URL(x,self.registration.scope),{cache:'reload'}))));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();await Promise.all((await caches.keys()).filter(k=>k.startsWith('athlete-hq-')&&k!==CACHE&&k!==VERIFIED&&k!=='athlete-hq-v104').map(k=>caches.delete(k)))})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'&&new URL(r.url).pathname.endsWith('/recovery.html'))return;
 if(r.mode==='navigate'){event.respondWith(navigation(r));return}
 event.respondWith((async()=>{const c=await caches.open(CACHE);try{const fresh=await fetch(r,{cache:'no-cache'});if(fresh.ok)await c.put(r,fresh.clone());return fresh}catch(e){return await c.match(r)||await c.match(r,{ignoreSearch:true})||await caches.match(r,{ignoreSearch:true})||Response.error()}})());
});