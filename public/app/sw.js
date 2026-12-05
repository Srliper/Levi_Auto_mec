const CACHE='levi-oficina-v10';
const ARQS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./logo.png','../config.js','./css/app.css','./css/levi.css','./js/base.js','./js/dados.js','./js/nuvem.js','./js/recursos.js','./js/telas.js','./js/acoes.js','./vendor/qrcode-generator-1.4.4.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQS)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):r))))});
