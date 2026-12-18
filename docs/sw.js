const name='gitbeam-snake-v1';
const files=['./','./index.html','./style.css','./app.js','./beam.js','./jsQR.js','./manifest.json'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys())
    if(key.startsWith('gitbeam-snake-') && key!==name) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(caches.open(name).then(async c=>(await c.match(e.request,{ignoreSearch:true})) || fetch(e.request)));
});
