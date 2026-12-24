// Versioned offline shell: only cache this app's own files.
const C='felix-world-v9';
const FILES=['./','index.html','world.css','adventures.css','explorations.css','home-play.css','learning-play.css','quest-play.css','life-play.css','creative-play.css','sky-play.css','games.js','adventures.js','explorations.js','home-play.js','learning-play.js','quest-play.js','life-play.js','creative-play.js','sky-play.js','world.js','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','img/logo.webp',
 ...['plane','cloud','island','star'].map(k=>'img/sky/'+k+'.webp'),
 ...['block-red','block-blue','block-roof','block-arch','station','suitcase','parcel','chest','butterfly-red','butterfly-blue','butterfly-yellow','butterfly-green','robot-head','robot-body','robot-arms','robot-legs'].map(k=>'img/create/'+k+'.webp'),
 ...['milk','bread','tomato','carrot','pizza-base','cheese','mushroom','pepper','olives','stethoscope','thermometer','bandage','reward-star','seeds','watering-can','seedling'].map(k=>'img/life/'+k+'.webp'),
 ...['rocket','earth','saturn','mars','moon','submarine','fish','turtle','octopus','starfish','camera','skull','ribs','tail','legs','skeleton'].map(k=>'img/quests/'+k+'.webp'),
 ...['happy','sad','surprised','angry','red','yellow','blue','green','butterfly','rainbow','flower','heart','wake','brush','wash','dress'].map(k=>'img/learn/'+k+'.webp'),
 ...['banana','soap','brush','teddy','xylophone','drum','bell','maracas','locomotive','green-wagon','red-wagon','purple-wagon','bed','rug','lamp','plant'].map(k=>'img/home/'+k+'.webp'),
 ...['dog','cat','duck','cow','car','bus','firetruck','van','sponge','soap','spray','towel','strawberry','vanilla','chocolate','mint','cone','cherry','sprinkles','sundae','basket','blanket','sandwich','bottle'].map(k=>'img/play/'+k+'.webp'),
 ...['dog','cat','duck','cow'].map(k=>'audio/safari/'+k+'.mp3'),
 ...['firefighter','doctor','astronaut','chef','bush','tree','rock','log','cake','balloons','hat','gift'].map(k=>'img/adventure/'+k+'.webp'),
 ...['monkey','elephant','duck','lion'].flatMap(k=>['img/c-'+k+'-head.webp','img/c-'+k+'-body.webp']),
 ...['apple','banana','watermelon','pineapple'].flatMap(k=>['img/f-'+k+'-top.webp','img/f-'+k+'-bottom.webp']),
 ...['car','firetruck','train','bus'].flatMap(k=>['img/v-'+k+'-front.webp','img/v-'+k+'-back.webp']),
 ...['one','two','three','four'].flatMap(k=>['img/n-'+k+'-num.webp','img/n-'+k+'-stars.webp']),
 ...['circle','square','triangle','star'].flatMap(k=>['img/s-'+k+'-color.webp','img/s-'+k+'-shadow.webp']),
 ...['monkey','bunny','panda','squirrel'].flatMap(k=>['img/e-'+k+'.webp','img/e-'+k+'-food.webp']),
 ...['chick','duck','turtle','dino'].flatMap(k=>[0,1,2].map(n=>'img/g-'+k+'-'+n+'.webp'))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&(k.startsWith('felix-game-')||k.startsWith('felix-world-'))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
  if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}return res;
 }).catch(()=>{if(e.request.mode==='navigate')return caches.match('./');return Response.error()})));
});
