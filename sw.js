const SHELL='sillon-v1',IMG='sillon-img',MAX=800;
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','manifest.webmanifest','icon.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sillon-')&&k!==SHELL&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname==='i.discogs.com'){e.respondWith(image(e.request));return}
  if(u.origin===location.origin&&u.href.startsWith(self.registration.scope))e.respondWith(page(e.request));
});
async function page(req){
  const c=await caches.open(SHELL);
  try{const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}
  catch(x){return (await c.match(req,{ignoreSearch:true}))||(req.mode==='navigate'&&await c.match('./'))||Response.error()}
}
async function image(req){
  const c=await caches.open(IMG),hit=await c.match(req.url);
  if(hit)return hit;
  const r=await fetch(req);
  if(r.ok||r.type==='opaque'){try{await c.put(req.url,r.clone());const ks=await c.keys();if(ks.length>MAX)await c.delete(ks[0])}catch(x){}}
  return r;
}
