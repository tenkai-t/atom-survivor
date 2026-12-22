// Keep a complete release together, including after an offline relaunch.
const CACHE='atom-survivor-v2.7.0';
const files=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png',
  './icon-192.png','./icon-512.png','./icon-maskable-512.png','./icon-32.png','./style.css','./elements.js','./game.js','./scenes.js','./app.js','./fusion.js','./lab.js','./facts.js','./album.js','./skins.js','./closet.js','./closet.css','./crystals.js','./field-guide.js','./chemistry.js','./encounters.js','./crystals.webp','./reactions.webp','./reaction-data.js','./reaction-skills.js'];
const url=p=>new URL(p,self.registration.scope).href;
const assets=new Set(files.map(url));
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(files.map(p=>new Request(url(p),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name!==CACHE&&name.startsWith('atom-survivor-v'))await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request, u=new URL(req.url);
  u.search='';u.hash='';
  if(req.method!=='GET'||!assets.has(u.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(u.href))||fetch(req);
  })());
});
