// Keeps the game playable offline once installed.
const C='felix-game-v8';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png','img/logo.webp',
 ...['monkey','elephant','duck','lion'].flatMap(k=>[`img/c-${k}-head.webp`,`img/c-${k}-body.webp`]),
 ...['apple','banana','watermelon','pineapple'].flatMap(k=>[`img/f-${k}-top.webp`,`img/f-${k}-bottom.webp`]),
 ...['car','firetruck','train','bus'].flatMap(k=>[`img/v-${k}-front.webp`,`img/v-${k}-back.webp`]),
 ...['one','two','three','four'].flatMap(k=>[`img/n-${k}-num.webp`,`img/n-${k}-stars.webp`]),
 ...['circle','square','triangle','star'].flatMap(k=>[`img/s-${k}-color.webp`,`img/s-${k}-shadow.webp`]),
 ...['monkey','bunny','panda','squirrel'].flatMap(k=>[`img/e-${k}.webp`,`img/e-${k}-food.webp`]),
 ...['chick','duck','turtle','dino'].flatMap(k=>[0,1,2].map(n=>`img/g-${k}-${n}.webp`))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
  if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res})))});
