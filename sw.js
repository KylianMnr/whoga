const V='whoga-v123';
const CORE=['./','./index.html','./manifest.webmanifest','./world3d.js','./avatar3d.js','./av/base.glb','./icon-192.png','./icon-512.png','./carte_royaumes.jpg?v=123'];
/* modeles 3D et moteurs : cache d'abord (lourds, versionnes par V), le reste : reseau d'abord */
const HEAVY=/\/(av\/[^/]+\.glb|avatar3d\.js|world3d\.js)(\?|$)/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(/\.mp4(\?|$)/.test(r.url)||r.headers.has('range'))return;
  if(HEAVY.test(r.url)){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}))));
    return;
  }
  /* reseau d'abord : l'appli est toujours a jour, le cache ne sert que hors ligne */
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r)));
});
