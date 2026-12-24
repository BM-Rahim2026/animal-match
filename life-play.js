// Phase 7: picture shopping, creative pizza recipe, pretend teddy clinic and growing garden.
(() => {
 const art=k=>'img/life/'+k+'.webp';
 const goods={milk:{name:'Milk'},bread:{name:'Bread'},tomato:{name:'Tomato'},carrot:{name:'Carrot'}};
 const toppings={cheese:{name:'Cheese'},mushroom:{name:'Mushrooms'},pepper:{name:'Peppers'},olives:{name:'Olives'}};
 const tasks={
  stethoscope:{name:'Toy stethoscope',ask:'Teddy is ready for a pretend heartbeat check.',cheer:'Lovely pretend check-up, Teddy!'},
  thermometer:{name:'Toy thermometer',ask:'Teddy would like a pretend temperature check.',cheer:'Great pretend check-up!'},
  bandage:{name:'Toy bandage',ask:'Teddy wants a pretend bandage for a toy paw.',cheer:'Teddy has a cozy pretend bandage!'},
  'reward-star':{name:'Star sticker',ask:'Give Teddy a happy star sticker.',cheer:'Teddy loves the star!'}
 };
 const crops={
  tomato:{name:'Tomato',img:art('tomato')},carrot:{name:'Carrot',img:art('carrot')},
  flower:{name:'Flower',img:'img/learn/flower.webp'},leaf:{name:'Leafy plant',img:'img/learn/green.webp'}
 };
 const games=[
  {id:'market',mode:'market',title:'Little supermarket!',hint:'Follow your picture shopping list.',won:'You finished your pretend shopping!',items:goods},
  {id:'kitchen',mode:'kitchen',title:'Felix’s pizza kitchen!',hint:'Choose toppings and put them on your pizza.',won:'Your pretend pizza is ready!',items:toppings},
  {id:'clinic',mode:'clinic',title:'Teddy’s toy clinic!',hint:'Give Teddy a gentle pretend check-up.',won:'Teddy loved the pretend check-up!',items:tasks},
  {id:'garden',mode:'garden',title:'Magic garden!',hint:'Plant, water and grow your garden.',won:'Your little garden is blooming!',items:crops}
 ];
 const meta={
  market:{name:'Little supermarket',description:'Choose groceries and fill a picture shopping list',art:art('milk'),sticker:'Little shopper'},
  kitchen:{name:'Felix’s pizza kitchen',description:'Follow a recipe, decorate a pizza and finish it',art:art('pizza-base'),sticker:'Pizza chef'},
  clinic:{name:'Teddy’s toy clinic',description:'A gentle pretend check-up for a cuddly toy',art:art('stethoscope'),sticker:'Teddy’s helper'},
  garden:{name:'Magic garden',description:'Plant seeds, water and grow a permanent plant collection',art:art('watering-can'),sticker:'Garden explorer'}
 };
 const keys=o=>Object.keys(o), has=(o,k)=>Object.hasOwn(o,k);
 const modes=new Set(games.map(g=>g.mode)), isAdventure=g=>!!g&&modes.has(g.mode);
 const unique=(a,allowed,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(k=>allowed.includes(k));
 const done=s=>s.done.length===s.bodies.length, target=s=>s.order?.[s.done.length];
 const validMap=(o,list,test)=>o&&typeof o==='object'&&unique(keys(o),list,list.length)&&list.every(k=>test(o[k],k));
 const validPosition=p=>Number.isInteger(p)&&p>=0&&p<4;
 const validateGarden=value=>Array.isArray(value)?[...new Set(value.filter(k=>typeof k==='string'&&has(crops,k)))]:[];
 function createRound(g,size,mix){
  const n=Math.max(2,Math.min(4,size)),chosen=mix(keys(g.items)).slice(0,n);
  const base={game:g.id,bodies:chosen,heads:[],done:[],taps:{},challengeSize:n};
  if(g.mode==='market'){
   const quantities=Object.fromEntries(chosen.map((k,i)=>[k,i===0?n-1:1+Math.floor(Math.random()*(n-1))]));
   return {...base,bodies:[...chosen,'checkout'],list:chosen,shelf:mix(keys(goods)),quantities,basket:Object.fromEntries(chosen.map(k=>[k,0]))};
  }
  if(g.mode==='kitchen')return {...base,bodies:[...chosen,'bake'],recipe:chosen,shelf:mix(keys(toppings)),selected:null,positions:{}};
  if(g.mode==='clinic')return {...base,order:mix(chosen),choices:mix(chosen),ready:false};
  return {...base,plots:mix(chosen),growth:Object.fromEntries(chosen.map(k=>[k,0])),selected:null};
 }
 function validate(g,s){
  if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done)||!unique(s.done,s.bodies,s.done.length)||s.done.length>=s.bodies.length)return false;
  const n=s.challengeSize;
  if(g.mode==='market'){
   if(s.bodies.length!==n+1||s.bodies[n]!=='checkout'||!unique(s.list,keys(goods),n)||!s.list.every((k,i)=>k===s.bodies[i])||!unique(s.shelf,keys(goods),4)||s.done.includes('checkout'))return false;
   return validMap(s.quantities,s.list,v=>Number.isInteger(v)&&v>=1&&v<=n-1)&&validMap(s.basket,s.list,(v,k)=>Number.isInteger(v)&&v>=0&&v<=s.quantities[k]&&s.done.includes(k)===(v===s.quantities[k]));
  }
  if(g.mode==='kitchen'){
   if(s.bodies.length!==n+1||s.bodies[n]!=='bake'||!unique(s.recipe,keys(toppings),n)||!s.recipe.every((k,i)=>s.bodies[i]===k)||!unique(s.shelf,keys(toppings),4)||s.done.includes('bake')||!validMap(s.positions,s.done,validPosition))return false;
   return new Set(Object.values(s.positions)).size===s.done.length&&(s.selected===null||(s.recipe.includes(s.selected)&&!s.done.includes(s.selected)));
  }
  if(!unique(s.bodies,keys(g.items),n))return false;
  if(g.mode==='clinic')return unique(s.order,s.bodies,n)&&unique(s.choices,s.bodies,n)&&s.done.every((k,i)=>k===s.order[i])&&typeof s.ready==='boolean';
  return unique(s.plots,s.bodies,n)&&validMap(s.growth,s.bodies,(v,k)=>[0,1,2,3].includes(v)&&s.done.includes(k)===(v===3))&&(s.selected===null||(s.bodies.includes(s.selected)&&!s.done.includes(s.selected)));
 }
 const stageSize=(g,s)=>s.challengeSize;
 function prompt(g,s){
  if(done(s))return g.won;
  if(g.mode==='market')return s.list.every(k=>s.done.includes(k))?'Your basket is full! Finish your pretend shopping.':'Find groceries and put the right number in your basket!';
  if(g.mode==='kitchen')return s.recipe.every(k=>s.done.includes(k))?'Your toppings are ready. Tap the pretend bake button!':s.selected?'Place the '+toppings[s.selected].name.toLowerCase()+' on the pizza!':'Choose a topping from your picture recipe!';
  if(g.mode==='clinic')return s.ready?'Tap Teddy for the pretend check-up!':tasks[target(s)].ask+' Choose the toy tool.';
  if(!s.selected)return 'Choose a garden plot to grow a plant!';
  const stage=s.growth[s.selected];return stage===0?'Plant a '+crops[s.selected].name.toLowerCase()+' seed!':stage===1?'Give your seed a drink of pretend water!':'Give your little plant some sunshine!';
 }
 const img=(src,cls='',alt='')=>'<img src="'+src+'" class="'+cls+'" alt="'+alt+'" draggable="false">';
 const btn=(action,value,label,body,cls='',disabled=false,pressed=null)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(pressed!==null?'aria-pressed="'+pressed+'" ':'')+(disabled?'disabled':'')+'>'+body+'</button>';
 const star='<span class="life-star" aria-hidden="true">★</span>';
 const qtyDots=(have,need)=>'<span class="qty-dots" aria-hidden="true">'+Array.from({length:need},(_,i)=>'<i class="'+(i<have?'filled':'')+'"></i>').join('')+'</span>';
 function render(g,s,settings={},profile={}){
  if(g.mode==='market'){
   const ready=s.list.every(k=>s.done.includes(k));
   const list=s.list.map(k=>'<div class="list-item'+(s.done.includes(k)?' collected':'')+'" aria-label="'+goods[k].name+': '+s.basket[k]+' of '+s.quantities[k]+'">'+img(art(k))+'<span>'+s.basket[k]+' / '+s.quantities[k]+'</span>'+qtyDots(s.basket[k],s.quantities[k])+(s.done.includes(k)?star:'')+'</div>').join('');
   const shelf=s.shelf.map(k=>btn('grocery',k,'Add '+goods[k].name,img(art(k))+'<span>'+goods[k].name+'</span>','life-choice grocery-choice'+(s.done.includes(k)?' collected':''),done(s)||s.done.includes(k))).join('');
   const total=Object.values(s.basket).reduce((a,b)=>a+b,0);
   return '<div class="shopping-list"><strong>My shopping list</strong><div class="life-grid" style="--life-count:'+s.list.length+'">'+list+'</div></div><div class="market-shelf"><strong>Choose groceries</strong><div class="life-grid" style="--life-count:4">'+shelf+'</div></div><div class="market-cart">'+img('img/play/basket.webp','market-basket')+'<div><strong>My basket</strong><span>'+total+' items collected</span></div>'+btn('checkout','finish','Finish pretend shopping','✓ Finish','life-primary',!ready||done(s))+'</div>';
  }
  if(g.mode==='kitchen'){
   const ready=s.recipe.every(k=>s.done.includes(k));
   const list=s.recipe.map(k=>'<div class="list-item'+(s.done.includes(k)?' collected':'')+'">'+img(art(k),'',toppings[k].name)+(s.done.includes(k)?star:'')+'</div>').join('');
   const slots=Array.from({length:4},(_,i)=>{
    const k=s.done.find(k=>s.positions[k]===i),label=k?toppings[k].name:'Place topping here';
    return btn('place-topping',String(i),label,k?img(art(k)):'<span aria-hidden="true">+</span>','pizza-spot spot-'+i+(k?' topped':''),!!k||!s.selected||done(s));
   }).join('');
   return '<div class="pizza-recipe"><strong>My picture recipe</strong><div class="life-grid" style="--life-count:'+s.recipe.length+'">'+list+'</div></div><div class="pizza-counter"><div class="pizza-board'+(done(s)?' pizza-ready':'')+'">'+img(art('pizza-base'),'pizza-base','Pizza dough')+slots+'</div></div><div class="life-grid pizza-ingredients" style="--life-count:4">'+s.shelf.map(k=>btn('topping',k,toppings[k].name,img(art(k))+'<span>'+toppings[k].name+'</span>','life-choice'+(s.selected===k?' selected':''),done(s)||s.done.includes(k),s.selected===k)).join('')+'</div><div class="pizza-finish">'+btn('bake','pretend','Pretend bake the pizza',done(s)?'✓ Ready!':'🍕 Pretend bake','life-primary',!ready||done(s))+'</div>';
  }
  if(g.mode==='clinic'){
   const k=target(s);
   const cue=k?'<div class="clinic-cue">'+img(art(k),'',tasks[k].name)+'<strong>'+tasks[k].name+'</strong></div>':'<div class="clinic-cue"><strong>Great job!</strong></div>';
   return '<div class="clinic-stage"><div class="clinic-patient">'+btn('pretend','teddy','Pretend check Teddy',img('img/home/teddy.webp','teddy-patient','Teddy')+(s.ready?'<span class="teddy-help">Tap Teddy!</span>':''),'patient-button',!s.ready||done(s))+cue+'</div><p>Just pretend with our toy friend.</p></div><div class="life-grid clinic-tools" style="--life-count:'+s.choices.length+'">'+s.choices.map(v=>btn('clinic-tool',v,tasks[v].name,img(art(v))+'<span>'+tasks[v].name+'</span>'+(s.done.includes(v)?star:''),'life-choice'+(s.ready&&v===k?' selected':''),done(s)||s.ready||s.done.includes(v))).join('')+'</div>';
  }
  const stage=s.selected?s.growth[s.selected]:null,
   collection=validateGarden(profile.gardenPlants);
  const plots=s.plots.map(k=>{
   const n=s.growth[k],selected=s.selected===k,body=n===0?'<i class="soil-patch"></i>':n===1?img(art('seeds')):n===2?img(art('seedling')):img(crops[k].img);
   return btn('plot',k,crops[k].name+' plot, '+['empty','planted','watered','grown'][n],body+'<small>'+crops[k].name+'</small>'+(n===3?star:''),'garden-plot'+(selected?' selected':'')+(n===3?' grown':''),n===3||done(s),selected);
  }).join('');
  const gardenTools=[
   ['plant','seed','Plant',art('seeds'),0],['water','can','Water',art('watering-can'),1],['sunshine','sun','Sunshine','img/learn/yellow.webp',2]
  ].map(([action,value,label,src,n])=>btn(action,value,label,img(src)+'<span>'+label+'</span>','garden-tool'+(stage===n?' active':''),stage!==n||done(s))).join('');
  return '<div class="garden-stage"><div class="garden-sky">'+img('img/learn/yellow.webp','garden-sun')+'<strong>My little garden</strong></div><div class="life-grid garden-plots" style="--life-count:'+s.plots.length+'">'+plots+'</div></div><div class="garden-tools">'+gardenTools+'</div><div class="plant-collection"><strong>My plant collection · '+collection.length+' / 4</strong><div class="plant-list">'+keys(crops).map(k=>'<div class="plant-stamp'+(collection.includes(k)?' grown':'')+'">'+img(crops[k].img,'',crops[k].name)+(collection.includes(k)?star:'')+'</div>').join('')+'</div></div>';
 }
 function act(g,s,action,value,profile={}){
  if(done(s))return {ignored:true};
  if(g.mode==='market'){
   if(action==='grocery'&&s.shelf.includes(value)&&!s.done.includes(value)){
    if(!s.list.includes(value))return {wrong:true,speech:'That is not on our picture shopping list.'};
    s.basket[value]++;
    const full=s.basket[value]===s.quantities[value];if(full)s.done.push(value);
    return {accepted:true,point:full,speech:full?'That item is complete!':'One more in the basket!'};
   }
   if(action==='checkout'&&value==='finish'&&s.list.every(k=>s.done.includes(k))){s.done.push('checkout');return {accepted:true,point:true,speech:'All done! Lovely pretend shopping.'}}
   return {ignored:true};
  }
  if(g.mode==='kitchen'){
   if(action==='topping'&&s.shelf.includes(value)&&!s.done.includes(value)){
    if(!s.recipe.includes(value))return {wrong:true,speech:'Look for a topping on the recipe.'};
    s.selected=value;return {accepted:true,point:false,speech:'Choose a space on the pizza!'};
   }
   const p=Number(value);
   if(action==='place-topping'&&validPosition(p)&&String(p)===value&&s.selected&&!Object.values(s.positions).includes(p)){
    const k=s.selected;s.positions[k]=p;s.done.push(k);s.selected=null;return {accepted:true,point:true,speech:'Lovely topping!'};
   }
   if(action==='bake'&&value==='pretend'&&s.recipe.every(k=>s.done.includes(k))){s.done.push('bake');return {accepted:true,point:true,speech:'Your pretend pizza is ready!'}}
   return {ignored:true};
  }
  if(g.mode==='clinic'){
   const k=target(s);
   if(action==='clinic-tool'&&!s.ready&&s.choices.includes(value)&&!s.done.includes(value)){
    if(value!==k)return {wrong:true,speech:'Find the toy tool in the picture.'};
    s.ready=true;return {accepted:true,point:false,speech:'Now tap your toy friend Teddy.'};
   }
   if(action==='pretend'&&value==='teddy'&&s.ready){s.done.push(k);s.ready=false;return {accepted:true,point:true,speech:tasks[k].cheer}}
   return {ignored:true};
  }
  if(action==='plot'&&s.plots.includes(value)&&!s.done.includes(value)){s.selected=value;return {accepted:true,point:false,speech:'Let us grow this little plant!'}}
  if(!s.selected)return {ignored:true};
  const k=s.selected,stage=s.growth[k],expected=[['plant','seed'],['water','can'],['sunshine','sun']][stage];
  if(!expected||action!==expected[0]||value!==expected[1])return {ignored:true};
  s.growth[k]++;
  if(s.growth[k]===3){
   s.done.push(k);s.selected=null;profile.gardenPlants=validateGarden([...(profile.gardenPlants||[]),k]);
   return {accepted:true,point:true,speech:'Your '+crops[k].name.toLowerCase()+' grew! It is in your collection.'};
  }
  return {accepted:true,point:false,speech:s.growth[k]===1?'A little seed is planted!':'Your seedling is growing!'};
 }
 window.FELIX_LIFE_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act,validateGarden};
})();
