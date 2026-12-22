// Keep a complete release together, including after an offline relaunch.
const VERSION='2.7.1';
const CACHE='atom-survivor-v'+VERSION;
const files=['./index.html','./manifest.webmanifest','./apple-touch-icon.png',
  './icon-192.png','./icon-512.png','./icon-maskable-512.png','./icon-32.png','./style.css','./elements.js','./game.js','./scenes.js','./app.js','./fusion.js','./lab.js','./facts.js','./album.js','./skins.js','./closet.js','./closet.css','./crystals.js','./field-guide.js','./chemistry.js','./encounters.js','./crystals.webp','./reactions.webp','./reaction-data.js','./reaction-skills.js'];
const url=p=>new URL(p,self.registration.scope).href;
const assets=new Set(files.map(url));
const versioned=href=>href+'?v='+VERSION;
self.addEventListener('message',event=>{
  if(event.data==='atom:version')event.source?.postMessage({type:'atom:version',version:VERSION});
});
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(files.map(p=>new Request(versioned(url(p)),{cache:'reload'})));
    const html=await cache.match(versioned(url('./index.html')));
    if(!(await html.text()).includes(`name="atom-release" content="${VERSION}"`)){
      await caches.delete(CACHE);
      throw new Error('Release is not yet available');
    }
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
  const href=u.href===url('./')?url('./index.html'):u.href;
  // update.html deliberately stays outside every offline bundle.
  if(req.method!=='GET'||!assets.has(href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(versioned(href)))||fetch(req);
  })());
});
