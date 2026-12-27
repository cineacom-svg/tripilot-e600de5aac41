const V='202612271315',C='tripilot-'+V;
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='tp-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request; if(r.method!=='GET') return;
 if(new URL(r.url).hostname==='tile.openstreetmap.org'){e.respondWith(caches.open('tp-tiles').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>Response.error()))));return}
 if(new URL(r.url).origin!==location.origin) return;
 if(r.mode==='navigate'&&/\/archive\//.test(new URL(r.url).pathname)) return; // 지난 여행 기록은 캐시하지 않음
 if(r.mode==='navigate'){ // 페이지는 온라인이면 최신, 오프라인이면 캐시
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})));
});
