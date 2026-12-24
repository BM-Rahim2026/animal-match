// Phase 8: free building, a delivery train, butterfly landings, treasure clues and robot creation.
(() => {
 const art=k=>'img/create/'+k+'.webp';
 const blocks={
  'block-red':{name:'Red block',img:art('block-red')},'block-blue':{name:'Blue block',img:art('block-blue')},
  'block-roof':{name:'Roof block',img:art('block-roof')},'block-arch':{name:'Arch block',img:art('block-arch')}
 };
 const cargo={
  suitcase:{name:'Suitcase',img:art('suitcase')},parcel:{name:'Gift parcel',img:art('parcel')},
  basket:{name:'Picnic basket',img:'img/play/basket.webp'},flower:{name:'Flower',img:'img/learn/flower.webp'}
 };
 const butterflies=Object.fromEntries(['red','blue','yellow','green'].map(k=>[k,{name:k[0].toUpperCase()+k.slice(1)+' butterfly',img:art('butterfly-'+k)}]));
 const landmarks={
  tree:{name:'Tree',img:'img/adventure/tree.webp',reward:'img/s-star-color.webp'},
  rock:{name:'Rock',img:'img/adventure/rock.webp',reward:'img/learn/heart.webp'},
  bush:{name:'Bush',img:'img/adventure/bush.webp',reward:'img/learn/rainbow.webp'},
  log:{name:'Log',img:'img/adventure/log.webp',reward:art('parcel')}
 };
 const parts=Object.fromEntries(['head','body','arms','legs'].map(k=>[k,{name:k[0].toUpperCase()+k.slice(1),img:art('robot-'+k)}]));
 const colors={original:{name:'Original',paint:'linear-gradient(120deg,#4fc6d6,#f4d06d)',filter:'none'},berry:{name:'Berry',paint:'#e88dbd',filter:'hue-rotate(100deg)'},mint:{name:'Mint',paint:'#8bd79c',filter:'hue-rotate(300deg)'},sunny:{name:'Sunshine',paint:'#ffd15e',filter:'hue-rotate(175deg)'}};
 const keys=o=>Object.keys(o), own=(o,k)=>Object.hasOwn(o,k);
 const unique=(a,list,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(k=>list.includes(k));
 const validMap=(o,list,test)=>o&&typeof o==='object'&&!Array.isArray(o)&&unique(keys(o),list,list.length)&&list.every(k=>test(o[k],k));
 const slots=n=>Array.from({length:n},(_,i)=>'slot-'+i);
 const validSelection=(k,allowed)=>k===null||allowed.includes(k);
 const done=s=>s.done.length===s.bodies.length;
 const games=[
  {id:'builder',mode:'builder',title:'Little builder!',hint:'Pick blocks and create your own design.',won:'Look what you built!',items:blocks},
  {id:'driver',mode:'driver',title:'All aboard!',hint:'Drive the little train and deliver parcels.',won:'Every station got its delivery!',items:cargo},
  {id:'butterfly',mode:'butterfly',title:'Butterfly adventure!',hint:'Guide colorful butterflies to flowers.',won:'Your butterfly meadow is full of friends!',items:butterflies},
  {id:'treasure',mode:'treasure',title:'Treasure island!',hint:'Follow picture clues to discover hidden treasure.',won:'You discovered the island treasures!',items:landmarks},
  {id:'robot',mode:'robot',title:'My little robot!',hint:'Choose a color and customize your robot.',won:'Your new robot friend is ready!',items:parts}
 ];
 const meta={
  builder:{name:'Little Builder',description:'Build freely with chunky toy blocks',art:art('block-red'),sticker:'Little builder'},
  driver:{name:'Train Driver',description:'Drive to stations and deliver picture parcels',art:art('station'),sticker:'Train driver'},
  butterfly:{name:'Butterfly Adventure',description:'Guide butterflies to flowers and keep a butterfly journal',art:art('butterfly-blue'),sticker:'Butterfly friend'},
  treasure:{name:'Treasure Hunt',description:'Find picture clues and open pretend treasure chests',art:art('chest'),sticker:'Little explorer'},
  robot:{name:'Build Your Own Robot',description:'Create and customize a friendly toy robot',art:art('robot-head'),sticker:'Robot designer'}
 };
 const modes=new Set(games.map(g=>g.mode)),isAdventure=g=>!!g&&modes.has(g.mode);
 const collection=(value,map)=>Array.isArray(value)?[...new Set(value.filter(k=>typeof k==='string'&&own(map,k)))]:[];
 function validateCreative(value){
  const o=value&&typeof value==='object'?value:{};
  const build=Array.isArray(o.build)&&o.build.length>=2&&o.build.length<=4&&o.build.every(k=>own(blocks,k))?[...o.build]:[];
  const robot=Object.fromEntries(keys(parts).filter(k=>typeof o.robot?.[k]==='string'&&own(colors,o.robot[k])).map(k=>[k,o.robot[k]]));
  return {build,robot,butterflies:collection(o.butterflies,butterflies),treasures:collection(o.treasures,landmarks)};
 }
 function createRound(g,size,mix){
  const n=Math.max(2,Math.min(4,size)),chosen=mix(keys(g.items)).slice(0,n);
  const base={game:g.id,bodies:chosen,heads:[],done:[],taps:{},challengeSize:n};
  if(g.mode==='builder')return {...base,bodies:slots(n),palette:keys(blocks),selected:null,placed:{}};
  if(g.mode==='driver')return {...base,route:mix(chosen),choices:mix(chosen),position:-1};
  if(g.mode==='butterfly')return {...base,choices:mix(chosen),flowers:slots(n),landings:{},selected:null};
  if(g.mode==='treasure')return {...base,clues:mix(chosen),locations:mix(chosen),opened:false};
  return {...base,bodies:keys(parts).slice(0,n),palette:keys(colors).slice(0,n),selected:null,painted:{}};
 }
 function validate(g,s){
  if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done)||!unique(s.done,s.bodies,s.done.length)||s.done.length>=s.bodies.length)return false;
  const n=s.challengeSize;
  if(g.mode==='builder')return unique(s.bodies,slots(n),n)&&unique(s.palette,keys(blocks),4)&&validSelection(s.selected,s.palette)&&validMap(s.placed,s.done,v=>own(blocks,v));
  if(g.mode==='robot'){
   const p=keys(parts).slice(0,n),c=keys(colors).slice(0,n);
   return unique(s.bodies,p,n)&&unique(s.palette,c,n)&&validSelection(s.selected,s.palette)&&validMap(s.painted,s.done,v=>s.palette.includes(v));
  }
  if(!unique(s.bodies,keys(g.items),n))return false;
  if(g.mode==='driver')return unique(s.route,s.bodies,n)&&unique(s.choices,s.bodies,n)&&s.done.every((k,i)=>k===s.route[i])&&Number.isInteger(s.position)&&[s.done.length-1,s.done.length].includes(s.position);
  if(g.mode==='butterfly')return unique(s.choices,s.bodies,n)&&unique(s.flowers,slots(n),n)&&validSelection(s.selected,s.bodies.filter(k=>!s.done.includes(k)))&&validMap(s.landings,s.done,v=>s.flowers.includes(v))&&new Set(Object.values(s.landings)).size===s.done.length;
  return unique(s.clues,s.bodies,n)&&unique(s.locations,s.bodies,n)&&s.done.every((k,i)=>k===s.clues[i])&&typeof s.opened==='boolean';
 }
 const stageSize=(g,s)=>s.challengeSize;
 function prompt(g,s){
  if(done(s))return g.won;
  if(g.mode==='builder')return s.selected?'Choose an empty spot for your block!':'Pick any building block!';
  if(g.mode==='driver')return s.position===s.done.length?'Deliver the '+cargo[s.route[s.position]].name.toLowerCase()+' at this station.':'Tap the train to drive to the next station!';
  if(g.mode==='butterfly')return s.selected?'Choose any empty flower for your butterfly!':'Choose a butterfly to guide to a flower!';
  if(g.mode==='treasure')return s.opened?'You found a chest! Tap it to discover a treasure.':'Find the '+landmarks[s.clues[s.done.length]].name.toLowerCase()+' shown on your clue!';
  return s.selected?'Tap a glowing robot part to customize it!':'Choose any color for your robot!';
 }
 const img=(src,cls='',alt='')=>'<img src="'+src+'" class="'+cls+'" alt="'+alt+'" draggable="false">';
 const btn=(a,v,label,body,cls='',disabled=false,pressed=null)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+a+'" data-value="'+v+'" aria-label="'+label+'" '+(pressed!==null?'aria-pressed="'+pressed+'" ':'')+(disabled?'disabled':'')+'>'+body+'</button>';
 const star='<span class="creative-star" aria-hidden="true">★</span>';
 const card=(a,k,item,cls='',disabled=false,pressed=null)=>btn(a,k,item.name,img(item.img)+'<span>'+item.name+'</span>', 'creative-choice '+cls,disabled,pressed);
 const grid=(content,n,cls='')=>'<div class="creative-grid '+cls+'" style="--creative-count:'+n+'">'+content+'</div>';
 function journal(title,items,found,imageFor=k=>items[k].img){
  return '<div class="creative-journal"><strong>'+title+' · '+found.length+' / '+keys(items).length+'</strong>'+grid(keys(items).map(k=>'<div class="journal-stamp'+(found.includes(k)?' earned':'')+'">'+img(imageFor(k),'',items[k].name)+(found.includes(k)?star:'')+'</div>').join(''),4,'journal-grid')+'</div>';
 }
 function robotPicture(painted,part='',cls=''){
  const c=colors[painted[part]]||colors.original;
  return '<span class="robot-piece '+cls+'" style="filter:'+c.filter+'">'+img(parts[part].img,'',parts[part].name)+'</span>';
 }
 function robotMini(painted){
  return '<div class="mini-robot">'+keys(parts).map(k=>robotPicture(painted,k,'mini-'+k)).join('')+'</div>';
 }
 function render(g,s,settings={},profile={}){
  const saved=validateCreative(profile.creative);
  if(g.mode==='builder'){
   const board=grid(s.bodies.map(k=>btn('build-place',k,s.placed[k]?blocks[s.placed[k]].name:'Empty build spot',s.placed[k]?img(blocks[s.placed[k]].img)+star:'<span aria-hidden="true">+</span>','build-slot'+(s.placed[k]?' filled':''),!!s.placed[k]||!s.selected||done(s))).join(''),Math.min(2,s.bodies.length),'build-board');
   const palette=grid(s.palette.map(k=>card('block',k,blocks[k],s.selected===k?'selected':'',done(s),s.selected===k)).join(''),4,'block-palette');
   return '<div class="build-stage"><strong>My building</strong>'+board+'</div>'+palette+(saved.build.length?'<div class="creative-journal"><strong>My last creation</strong>'+grid(saved.build.map(k=>'<div class="journal-stamp earned">'+img(blocks[k].img,'',blocks[k].name)+'</div>').join(''),saved.build.length,'journal-grid')+'</div>':'');
  }
  if(g.mode==='driver'){
   const at=s.position===s.done.length&&!done(s),k=s.route[s.position];
   const stations=grid(s.route.map((v,i)=>'<div class="rail-station'+(i===s.position?' current':'')+(s.done.includes(v)?' delivered':'')+'">'+img(art('station'),'station-icon','Station '+(i+1))+img(cargo[v].img,'station-parcel',cargo[v].name)+(s.done.includes(v)?star:'')+'</div>').join(''),s.route.length,'rail-map');
   return '<div class="rail-stage">'+stations+'<div class="rail-track"><div class="rail-sleeper"></div>'+img('img/home/locomotive.webp','driver-train','Train')+'<div class="station-cue">'+(at?img(cargo[k].img,'',cargo[k].name)+'<span>Deliver here!</span>':'<span>'+ (done(s)?'All deliveries made!':'Next station')+'</span>')+'</div></div></div><div class="drive-control">'+btn('drive','next','Drive to next station','🚂 Drive','creative-primary',at||done(s))+'</div>'+grid(s.choices.map(v=>card('deliver',v,cargo[v],s.done.includes(v)?'delivered':'',!at||s.done.includes(v)||done(s))).join(''),s.choices.length,'cargo-palette');
  }
  if(g.mode==='butterfly'){
   const meadow=grid(s.flowers.map(k=>{const v=s.done.find(v=>s.landings[v]===k);return btn('flower',k,v?butterflies[v].name+' on flower':'Empty flower',img('img/learn/flower.webp','meadow-flower','Flower')+(v?img(butterflies[v].img,'landed-butterfly',butterflies[v].name)+star:''),'flower-spot'+(v?' landed':''),!!v||!s.selected||done(s))}).join(''),s.flowers.length,'meadow-grid');
   return '<div class="butterfly-stage"><strong>Butterfly meadow</strong>'+meadow+'</div>'+grid(s.choices.map(k=>card('butterfly',k,butterflies[k],s.selected===k?'selected':'',s.done.includes(k)||done(s),s.selected===k)).join(''),s.choices.length,'butterfly-palette')+journal('My butterfly journal',butterflies,saved.butterflies);
  }
  if(g.mode==='treasure'){
   const target=s.clues[s.done.length],item=target?landmarks[target]:null;
   const map=grid(s.locations.map(k=>card('clue',k,landmarks[k],s.done.includes(k)?'discovered':'',s.opened||s.done.includes(k)||done(s))).join(''),s.locations.length,'treasure-map');
   return '<div class="treasure-stage"><div class="clue-card"><strong>Picture clue</strong>'+(item?img(item.img,'',item.name):star)+'</div>'+map+'</div><div class="chest-control">'+btn('open-chest','treasure','Open treasure chest',img(art('chest'),'','Treasure chest')+'<span>'+(s.opened?'Open!':'Find the clue')+'</span>','creative-primary chest-button',!s.opened||done(s))+'</div>'+journal('My treasure collection',landmarks,saved.treasures,k=>landmarks[k].reward);
  }
  const palette=grid(s.palette.map(k=>btn('paint',k,colors[k].name,'<span class="paint-swatch" style="background:'+colors[k].paint+'"></span><span>'+colors[k].name+'</span>','creative-choice paint-choice'+(s.selected===k?' selected':''),done(s),s.selected===k)).join(''),s.palette.length,'paint-palette');
  const robot=keys(parts).map(k=>{
   const active=s.bodies.includes(k)&&!s.done.includes(k),disabled=!active||!s.selected||done(s);
   return btn('part',k,'Customize '+parts[k].name,robotPicture(s.painted,k)+(s.done.includes(k)?star:''),'robot-slot robot-'+k+(active?' available':'')+(s.done.includes(k)?' painted':''),disabled);
  }).join('');
  return '<div class="robot-stage"><strong>My robot friend</strong><div class="robot-layout">'+robotMini(s.painted)+'<div class="robot-workbench">'+robot+'</div></div></div>'+palette+(keys(saved.robot).length?'<div class="creative-journal"><strong>My last robot</strong>'+robotMini(saved.robot)+'</div>':'');
 }
 function act(g,s,action,value,profile={}){
  if(done(s))return {ignored:true};
  const accepted=(point,speech)=>({accepted:true,point,speech});
  const creative=()=>profile.creative=validateCreative(profile.creative);
  if(g.mode==='builder'){
   if(action==='block'&&s.palette.includes(value)){s.selected=value;return accepted(false,'Choose an empty place for this block!')}
   if(action==='build-place'&&s.bodies.includes(value)&&!s.done.includes(value)&&s.selected){
    s.placed[value]=s.selected;s.done.push(value);s.selected=null;
    if(done(s))creative().build=s.bodies.map(k=>s.placed[k]);
    return accepted(true,'Lovely building!');
   }
   return {ignored:true};
  }
  if(g.mode==='driver'){
   const at=s.position===s.done.length;
   if(action==='drive'&&value==='next'&&!at){s.position=s.done.length;return accepted(false,'We arrived at the station!')}
   if(action==='deliver'&&at&&s.choices.includes(value)&&!s.done.includes(value)){
    if(value!==s.route[s.position])return {wrong:true,speech:'Look at the picture on this station.'};
    s.done.push(value);return accepted(true,'Wonderful delivery!');
   }
   return {ignored:true};
  }
  if(g.mode==='butterfly'){
   if(action==='butterfly'&&s.choices.includes(value)&&!s.done.includes(value)){s.selected=value;return accepted(false,'Pick any empty flower!')}
   if(action==='flower'&&s.flowers.includes(value)&&s.selected&&!Object.values(s.landings).includes(value)){
    const k=s.selected;s.landings[k]=value;s.done.push(k);s.selected=null;const c=creative();c.butterflies=collection([...c.butterflies,k],butterflies);
    return accepted(true,'Your butterfly landed!');
   }
   return {ignored:true};
  }
  if(g.mode==='treasure'){
   const k=s.clues[s.done.length];
   if(action==='clue'&&s.locations.includes(value)&&!s.opened&&!s.done.includes(value)){
    if(value!==k)return {wrong:true,speech:'Look at the picture clue again.'};
    s.opened=true;return accepted(false,'A treasure chest! Open it!');
   }
   if(action==='open-chest'&&value==='treasure'&&s.opened){
    s.done.push(k);s.opened=false;const c=creative();c.treasures=collection([...c.treasures,k],landmarks);return accepted(true,'You discovered a treasure!');
   }
   return {ignored:true};
  }
  if(action==='paint'&&s.palette.includes(value)){s.selected=value;return accepted(false,'Choose a glowing robot part!')}
  if(action==='part'&&s.bodies.includes(value)&&!s.done.includes(value)&&s.selected){
   s.painted[value]=s.selected;s.done.push(value);s.selected=null;
   if(done(s))creative().robot=Object.fromEntries(keys(parts).map(k=>[k,s.painted[k]||'original']));
   return accepted(true,'Your robot looks wonderful!');
  }
  return {ignored:true};
 }
 window.FELIX_CREATIVE_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act,validateCreative};
})();
