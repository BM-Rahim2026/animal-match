// Phase 6: free exploration, camera discovery, excavation and kind little missions.
(() => {
 const art=k=>'img/quests/'+k+'.webp';
 const planets={
  earth:{name:'Earth',line:'Earth is our home planet!'},
  saturn:{name:'Saturn',line:'Saturn has beautiful rings!'},
  mars:{name:'Mars',line:'Mars is called the red planet!'},
  moon:{name:'Moon',line:'The Moon travels around Earth!'}
 };
 const ocean={
  fish:{name:'Clownfish',line:'You photographed a clownfish!'},
  turtle:{name:'Sea turtle',line:'You photographed a sea turtle!'},
  octopus:{name:'Octopus',line:'You photographed an octopus!'},
  starfish:{name:'Sea star',line:'You photographed a sea star!'}
 };
 const fossils={skull:{name:'Skull'},ribs:{name:'Ribs'},tail:{name:'Tail'},legs:{name:'Legs'}};
 // Fictional animal kindness missions use existing art and never tell a child to handle danger.
 const friends={
  dog:{name:'Puppy',img:'img/play/dog.webp',tool:'water',ask:'The puppy would like some water.',cheer:'The puppy is happy to have a drink!'},
  cat:{name:'Kitten',img:'img/play/cat.webp',tool:'blanket',ask:'The kitten would like a cozy blanket.',cheer:'The kitten is warm and cozy!'},
  duck:{name:'Duckling',img:'img/play/duck.webp',tool:'basket',ask:'The duckling needs a picnic basket.',cheer:'The duckling is ready for a picnic!'},
  bunny:{name:'Bunny',img:'img/e-bunny.webp',tool:'teddy',ask:'The bunny would like a cuddly toy.',cheer:'The bunny loves the teddy!'}
 };
 const tools={
  water:{name:'Water',img:'img/play/bottle.webp'},
  blanket:{name:'Blanket',img:'img/play/blanket.webp'},
  basket:{name:'Basket',img:'img/play/basket.webp'},
  teddy:{name:'Teddy',img:'img/home/teddy.webp'}
 };
 const games=[
  {id:'space',mode:'space',title:'Felix in space!',hint:'Fly the rocket and visit all the destinations.',won:'You explored the stars, space explorer!',items:planets},
  {id:'ocean',mode:'ocean',title:'Ocean discovery!',hint:'Find sea friends and take their pictures.',won:'Your underwater photo album is complete!',items:ocean},
  {id:'fossil',mode:'fossil',title:'Dinosaur discovery!',hint:'Tap the sand, find fossils and place them in the museum.',won:'Look at the dinosaur skeleton in your museum!',items:fossils},
  {id:'heroes',mode:'heroes',title:'Little heroes!',hint:'Choose something to help each animal friend.',won:'You helped all your animal friends!',items:friends}
 ];
 const meta={
  space:{name:'Felix in space',description:'Guide a rocket around a little solar system',art:art('rocket'),sticker:'Rocket explorer'},
  ocean:{name:'Ocean discovery',description:'Dive and photograph friendly sea animals',art:art('submarine'),sticker:'Ocean photographer'},
  fossil:{name:'Dinosaur discovery',description:'Excavate fossil pieces and build a museum exhibit',art:art('skeleton'),sticker:'Fossil explorer'},
  heroes:{name:'Little heroes',description:'Help animal friends with kind little missions',art:'img/home/teddy.webp',sticker:'Kindness hero'}
 };
 const keys=o=>Object.keys(o), modes=new Set(games.map(g=>g.mode)), isAdventure=g=>!!g&&modes.has(g.mode);
 const unique=(a,allowed,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(k=>allowed.includes(k));
 const own=(o,k)=>Object.hasOwn(o,k), complete=s=>s.done.length===s.bodies.length;
 const current=s=>s.order?.[s.done.length];
 const sizeFor=n=>n===4?4:3;
 const validPos=(pos,size)=>Number.isInteger(pos)&&pos>=0&&pos<size*size;
 const adjacent=(a,b,size)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;
 const fossilOrder=n=>keys(fossils).slice(0,n);
 function createRound(g,size,mix){
  const n=Math.max(2,Math.min(4,size)), bodies=g.mode==='fossil'?fossilOrder(n):mix(keys(g.items)).slice(0,n);
  const base={game:g.id,bodies,heads:[],done:[],taps:{},challengeSize:n};
  if(g.mode==='space'){
   const gridSize=sizeFor(n),positions=mix(Array.from({length:gridSize*gridSize-1},(_,i)=>i+1)).slice(0,n);
   return {...base,gridSize,rocket:0,locations:Object.fromEntries(bodies.map((k,i)=>[k,positions[i]]))};
  }
  if(g.mode==='ocean')return {...base,selected:null};
  if(g.mode==='fossil')return {...base,sites:mix(bodies),digs:Object.fromEntries(bodies.map(k=>[k,0])),held:null};
  return {...base,order:mix(bodies),choices:mix(bodies.map(k=>friends[k].tool)),ready:false};
 }
 function validate(g,s){
  if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done)||!unique(s.bodies,keys(g.items),s.challengeSize)||s.done.length>=s.bodies.length||!unique(s.done,s.bodies,s.done.length))return false;
  const n=s.challengeSize;
  if(g.mode==='space'){
   const size=sizeFor(n),p=s.locations;
   if(s.gridSize!==size||!validPos(s.rocket,size)||!p||typeof p!=='object'||!unique(keys(p),s.bodies,n))return false;
   const positions=s.bodies.map(k=>p[k]);return new Set(positions).size===n&&positions.every(pos=>validPos(pos,size)&&pos!==0);
  }
  if(g.mode==='ocean')return s.selected===null||(s.bodies.includes(s.selected)&&!s.done.includes(s.selected));
  if(g.mode==='fossil')return fossilOrder(n).every((k,i)=>s.bodies[i]===k)&&unique(s.sites,s.bodies,n)&&s.digs&&unique(keys(s.digs),s.bodies,n)&&s.bodies.every(k=>[0,1,2].includes(s.digs[k])&&(!s.done.includes(k)||s.digs[k]===2))&&(s.held===null||(s.bodies.includes(s.held)&&s.digs[s.held]===2&&!s.done.includes(s.held)));
  return unique(s.order,s.bodies,n)&&s.done.every((k,i)=>k===s.order[i])&&unique(s.choices,s.bodies.map(k=>friends[k].tool),n)&&typeof s.ready==='boolean';
 }
 const stageSize=(g,s)=>s.challengeSize;
 function prompt(g,s){
  if(complete(s))return g.won;
  if(g.mode==='space')return s.challengeSize===2?'Tap a destination to fly your rocket there!':'Move the rocket one square at a time and visit every destination!';
  if(g.mode==='ocean')return s.selected?'Take a picture of the '+ocean[s.selected].name.toLowerCase()+'!':'Choose a sea friend to photograph!';
  if(g.mode==='fossil')return s.held?'Place the '+fossils[s.held].name.toLowerCase()+' in its matching museum space.':'Tap the sand twice to discover a fossil!';
  return s.ready?'Tap to help the '+friends[current(s)].name.toLowerCase()+'!':friends[current(s)].ask+' What would help?';
 }
 const img=(src,cls='',alt='')=>'<img src="'+src+'" class="'+cls+'" alt="'+alt+'" draggable="false">';
 const btn=(action,value,label,body,cls='',disabled=false,pressed=null)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(pressed!==null?'aria-pressed="'+pressed+'" ':'')+(disabled?'disabled':'')+'>'+body+'</button>';
 const star='<span class="quest-star" aria-hidden="true">★</span>';
 function reachable(s,pos){
  if(pos===s.rocket)return false;
  const target=s.bodies.find(k=>s.locations[k]===pos);
  return adjacent(s.rocket,pos,s.gridSize)||(s.challengeSize===2&&target&&!s.done.includes(target));
 }
 function render(g,s){
  if(g.mode==='space'){
   const size=s.gridSize,at=s.rocket;
   const cells=Array.from({length:size*size},(_,pos)=>{
    const k=s.bodies.find(k=>s.locations[k]===pos),ship=pos===at,visited=k&&s.done.includes(k),can=reachable(s,pos)&&!complete(s);
    const label=(ship?'Rocket position':k?planets[k].name:'Space square '+(pos+1))+(visited?', visited':'');
    return btn('fly',String(pos),label,(k?img(art(k),'space-planet'):'')+(ship?img(art('rocket'),'space-rocket','Rocket'):'')+(visited?star:'')+(!k&&!ship?'<i class="space-dot"></i>':''),'space-cell'+(can?' reachable':'')+(ship?' ship':'')+(k?' planet':'')+(visited?' visited':''),!can);
   }).join('');
   const arrows=[['↑',at-size],['←',at-1],['↓',at+size],['→',at+1]].map(([symbol,pos])=>btn('fly',String(pos),'Move '+({ '↑':'up','←':'left','↓':'down','→':'right'}[symbol]),symbol,'space-arrow',complete(s)||!validPos(pos,size)||!adjacent(at,pos,size))).join('');
   return '<div class="quest-space"><div class="space-map" style="--space-size:'+size+'">'+cells+'</div><div class="space-controls">'+arrows+'</div><div class="quest-destinations">'+s.bodies.map(k=>'<div>'+img(art(k))+'<span>'+planets[k].name+'</span>'+(s.done.includes(k)?star:'')+'</div>').join('')+'</div></div>';
  }
  if(g.mode==='ocean'){
   const photos=s.done.map(k=>'<div class="ocean-photo">'+img(art(k),'',ocean[k].name)+'<small>'+ocean[k].name+'</small></div>').join('');
   return '<div class="quest-ocean"><div class="ocean-top">'+img(art('submarine'),'submarine')+'<span>Find a sea friend</span></div><div class="ocean-reef" style="--quest-count:'+s.bodies.length+'">'+s.bodies.map(k=>btn('spot',k,ocean[k].name,img(art(k))+(s.done.includes(k)?star:''),'sea-friend'+(s.selected===k?' selected':'')+(s.done.includes(k)?' photographed':''),complete(s)||s.done.includes(k),s.selected===k)).join('')+'</div></div><div class="ocean-camera">'+btn('snap','photo','Take a photo',img(art('camera'))+'<strong>Take photo</strong>','camera-button',!s.selected||complete(s))+'<span>'+(s.selected?ocean[s.selected].name:'Choose a friend')+'</span></div><div class="photo-strip"><strong>My underwater photos</strong><div class="photo-list">'+photos+Array.from({length:s.bodies.length-s.done.length},()=>'<div class="ocean-photo empty" aria-label="Empty photo space">📷</div>').join('')+'</div></div>';
  }
  if(g.mode==='fossil'){
   const dig=s.sites.map(k=>{
    const n=s.digs[k],placed=s.done.includes(k),held=s.held===k;
    return btn('dig',k,placed?'Fossil placed':n===2?'Pick up '+fossils[k].name:'Dig site',n===2?img(art(k))+'<small>'+fossils[k].name+'</small>':'<i class="sand-mound '+(n?'brushed':'')+'"></i><small>'+(n?'Tap again!':'Tap sand')+'</small>','dig-site'+(held?' held':'')+(placed?' placed':'')+(n===2?' uncovered':''),placed||complete(s),held);
   }).join('');
   const slots=s.bodies.map(k=>btn('exhibit',k,'Museum space for '+fossils[k].name,img(art(k),'fossil-shape')+'<small>'+fossils[k].name+'</small>'+(s.done.includes(k)?star:''),'museum-slot'+(s.done.includes(k)?' filled':'')+(s.held===k?' match':''),s.done.includes(k)||!s.held||complete(s))).join('');
   return '<div class="dig-field"><strong>Excavation site</strong><div class="quest-grid" style="--quest-count:'+s.bodies.length+'">'+dig+'</div></div><div class="museum"><strong>Dinosaur museum</strong>'+(complete(s)?'<div class="skeleton-display">'+img(art('skeleton'),'','Completed dinosaur skeleton')+'</div>':'<div class="quest-grid" style="--quest-count:'+s.bodies.length+'">'+slots+'</div>')+'<p>'+(s.held?'Pick the matching museum space.':complete(s)?'See the whole dinosaur skeleton!':'Find the fossil pieces first.')+'</p></div>';
  }
  const k=current(s),f=k?friends[k]:null;
  const top=f?'<div class="hero-friend">'+img(f.img,'hero-animal',f.name)+'<div><strong>'+f.name+'</strong><p>'+f.ask+'</p></div></div>':'<div class="hero-friend"><strong>All friends helped! ❤</strong></div>';
  return '<div class="kindness-stage">'+top+'</div><div class="quest-grid hero-tools" style="--quest-count:'+s.choices.length+'">'+s.choices.map(t=>btn('tool',t,tools[t].name,img(tools[t].img)+'<span>'+tools[t].name+'</span>','quest-choice'+(s.ready&&f&&f.tool===t?' selected':''),complete(s)||s.ready)).join('')+'</div>'+(f&&s.ready?'<div class="help-row">'+btn('help',k,'Help '+f.name,'❤ Help '+f.name,'help-button')+'</div>':'')+'<div class="friends-strip">'+s.order.map(v=>'<div>'+img(friends[v].img,'',friends[v].name)+(s.done.includes(v)?star:'')+'</div>').join('')+'</div>';
 }
 function act(g,s,action,value){
  if(complete(s))return {ignored:true};
  if(g.mode==='space'){
   const p=Number(value);
   if(action!=='fly'||String(p)!==value||!validPos(p,s.gridSize)||!reachable(s,p))return {ignored:true};
   s.rocket=p;
   const k=s.bodies.find(x=>s.locations[x]===p&&!s.done.includes(x));
   if(k){s.done.push(k);return {accepted:true,point:true,speech:planets[k].line}}
   return {accepted:true,point:false,speech:''};
  }
  if(g.mode==='ocean'){
   if(action==='spot'&&s.bodies.includes(value)&&!s.done.includes(value)){s.selected=value;return {accepted:true,point:false,speech:ocean[value].name}}
   if(action==='snap'&&value==='photo'&&s.selected&&!s.done.includes(s.selected)){
    const k=s.selected;s.done.push(k);s.selected=null;return {accepted:true,point:true,speech:ocean[k].line};
   }
   return {ignored:true};
  }
  if(g.mode==='fossil'){
   if(action==='dig'&&s.bodies.includes(value)&&!s.done.includes(value)){
    s.digs[value]=Math.min(2,s.digs[value]+1);
    if(s.digs[value]===2)s.held=value;
    return {accepted:true,point:false,speech:s.digs[value]===2?'You found the '+fossils[value].name.toLowerCase()+'!':'Keep digging gently!'};
   }
   if(action==='exhibit'&&s.held&&s.bodies.includes(value)&&!s.done.includes(value)){
    if(value!==s.held)return {wrong:true,speech:'Try the matching fossil shape.'};
    s.done.push(value);s.held=null;return {accepted:true,point:true,speech:'Great! The fossil is in the museum.'};
   }
   return {ignored:true};
  }
  const k=current(s);
  if(action==='tool'&&!s.ready&&s.choices.includes(value)){
   if(value!==friends[k].tool)return {wrong:true,speech:'Try something else to help our friend.'};
   s.ready=true;return {accepted:true,point:false,speech:'That will help! Now tap the heart.'};
  }
  if(action==='help'&&s.ready&&value===k){
   s.done.push(k);s.ready=false;return {accepted:true,point:true,speech:friends[k].cheer};
  }
  return {ignored:true};
 }
 window.FELIX_QUEST_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act};
})();
