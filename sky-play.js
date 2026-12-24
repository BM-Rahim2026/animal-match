// Felix Sky Adventure: a calm, turn-based flight for preschoolers.
(() => {
 const art=k=>'img/sky/'+k+'.webp';
 const games=[{id:'sky',mode:'sky',title:'Felix Sky Adventure!',hint:'Steer Felix’s plane, collect stars and land on the island.',won:'Wonderful flight, little pilot!',items:{one:{},two:{},three:{},four:{}}}];
 const meta={sky:{name:'Felix Sky Adventure',description:'Fly through the clouds, collect stars and land on a tropical island',art:art('plane'),sticker:'Little pilot'}};
 const isAdventure=g=>!!g&&g.mode==='sky';
 const stars=n=>Array.from({length:n},(_,i)=>'star-'+i);
 function createRound(g,size,mix){
  const n=Math.max(2,Math.min(4,size)),heights=Array.from({length:n},(_,i)=>i),route=mix(heights),altitude=n-1;
  if(route[0]===altitude)route.push(route.shift());
  return {game:g.id,bodies:[...stars(n),'land'],heads:[],done:[],taps:{},challengeSize:n,route,altitude};
 }
 const unique=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===b.length&&a.every(v=>b.includes(v));
 function validate(g,s){
  if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done))return false;
  const n=s.challengeSize,body=[...stars(n),'land'];
  return Array.isArray(s.bodies)&&s.bodies.length===body.length&&s.bodies.every((k,i)=>k===body[i])&&s.done.length<=n&&s.done.every((v,i)=>v===body[i])&&unique(s.route,Array.from({length:n},(_,i)=>i))&&Number.isInteger(s.altitude)&&s.altitude>=0&&s.altitude<n;
 }
 const stageSize=(g,s)=>s.challengeSize;
 const allStars=s=>s.done.length>=s.challengeSize,landed=s=>s.done.includes('land'),target=s=>s.route[s.done.length];
 function prompt(g,s){
  if(landed(s))return g.won;
  if(allStars(s))return 'All stars collected! Tap Land on the island.';
  if(s.altitude===target(s))return 'You are lined up with the star. Tap Fly!';
  return 'Guide Felix '+(target(s)<s.altitude?'up':'down')+' to the glowing star!';
 }
 const img=(k,cls='',alt='')=>'<img src="'+art(k)+'" class="'+cls+'" alt="'+alt+'" draggable="false">';
 const btn=(a,v,label,inside,cls='',disabled=false,pressed=null)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+a+'" data-value="'+v+'" aria-label="'+label+'" '+(pressed!==null?'aria-pressed="'+pressed+'" ':'')+(disabled?'disabled':'')+'>'+inside+'</button>';
 function render(g,s,settings={}){
  const n=s.challengeSize,finished=allStars(s),arrived=landed(s),goal=target(s);
  const progress='<div class="sky-collection"><strong>Stars collected · '+Math.min(s.done.length,n)+' / '+n+'</strong><div class="sky-star-row">'+stars(n).map((k,i)=>'<div class="sky-star-slot'+(s.done.includes(k)?' collected':'')+'" aria-label="'+(s.done.includes(k)?'Collected star':'Star to collect')+' '+(i+1)+'">'+img('star')+'</div>').join('')+'</div></div>';
  if(finished){
   return '<div class="sky-arrival'+(arrived?' arrived':'')+'"><div class="arrival-cloud">'+img('cloud')+'</div><div class="arrival-sun" aria-hidden="true"></div>'+img('island','arrival-island','Tropical landing island')+img('plane','arrival-plane','Felix in his airplane')+'<strong>'+(arrived?'We made it!':'Island ahead!')+'</strong></div>'+progress+'<div class="sky-controls">'+btn('land','island','Land on the island',img('island')+'<span>'+(arrived?'✓ Landed':'Land on island')+'</span>','sky-fly sky-landing',arrived)+'</div>';
  }
  const rows=Array.from({length:n},(_,i)=>{
   const selected=s.altitude===i,hasStar=goal===i;
   return btn('altitude',String(i),'Sky level '+(i+1)+(hasStar?', star ahead':'')+(selected?', plane here':''),img('cloud','lane-cloud')+(hasStar?'<span class="sky-goal">'+img('star','sky-goal-star','Star to collect')+'</span>':'<span class="sky-lane-dot" aria-hidden="true"></span>'),'sky-lane'+(selected?' selected':'')+(hasStar?' goal':''),false,selected);
  }).join('');
  return '<div class="sky-window" style="--sky-count:'+n+';--plane-top:'+((s.altitude+.5)*100/n)+'%"><div class="sky-lanes">'+rows+'</div>'+img('plane','sky-plane','Felix piloting his airplane')+'</div><div class="sky-controls">'+btn('steer','up','Fly higher','<span aria-hidden="true">↑</span><small>Up</small>','sky-arrow',s.altitude===0)+btn('fly','star','Fly toward the star',img('plane')+'<span>Fly!</span>','sky-fly'+(goal===s.altitude?' ready':''))+btn('steer','down','Fly lower','<span aria-hidden="true">↓</span><small>Down</small>','sky-arrow',s.altitude===n-1)+'</div>'+progress;
 }
 function act(g,s,action,value){
  if(landed(s))return {ignored:true};
  if(allStars(s)){
   if(action==='land'&&value==='island'){s.done.push('land');return {accepted:true,point:true,speech:'Felix has landed on the island! Wonderful pilot!'}}
   return {ignored:true};
  }
  if(action==='altitude'){
   const n=Number(value);if(!Number.isInteger(n)||String(n)!==value||n<0||n>=s.challengeSize||n===s.altitude)return {ignored:true};
   s.altitude=n;return {accepted:true,point:false,speech:'Lovely flying!'};
  }
  if(action==='steer'&&['up','down'].includes(value)){
   const n=s.altitude+(value==='up'?-1:1);
   if(n<0||n>=s.challengeSize)return {ignored:true};
   s.altitude=n;return {accepted:true,point:false,speech:value==='up'?'Up we go!':'Down we go!'};
  }
  if(action==='fly'&&value==='star'){
   if(s.altitude!==target(s))return {wrong:true,speech:'Let’s line up with the glowing star.'};
   s.done.push(s.bodies[s.done.length]);return {accepted:true,point:true,speech:allStars(s)?'All the stars are collected!':'You found a star!'};
  }
  return {ignored:true};
 }
 window.FELIX_SKY_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act};
})();
