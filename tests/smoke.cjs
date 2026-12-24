const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),gameCode=fs.readFileSync('games.js','utf8'),adventureCode=fs.readFileSync('adventures.js','utf8'),explorationCode=fs.readFileSync('explorations.js','utf8'),homeCode=fs.readFileSync('home-play.js','utf8'),learningCode=fs.readFileSync('learning-play.js','utf8'),questCode=fs.readFileSync('quest-play.js','utf8'),lifeCode=fs.readFileSync('life-play.js','utf8'),creativeCode=fs.readFileSync('creative-play.js','utf8'),skyCode=fs.readFileSync('sky-play.js','utf8'),appCode=fs.readFileSync('world.js','utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs');
for(const m of appCode.matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(m[1]),'Missing HTML element '+m[1]);
const stored=new Map();
function runtime(){
  let timers=new Map(),tid=0,pointTarget=null,played=[];
  class Node{
    constructor(id='',data={},classes=''){this.id=id;this.dataset=data;this.classes=new Set(classes.split(/\s+/).filter(Boolean));this.children=[];this.attrs={};this.handlers={};this.hidden=false;this.open=false;this.disabled=false;this.style={setProperty:(k,v)=>{this.style[k]=v}};this.classList={add:(...a)=>a.forEach(c=>this.classes.add(c)),remove:(...a)=>a.forEach(c=>this.classes.delete(c)),contains:c=>this.classes.has(c),toggle:(c,v)=>{if(v)this.classes.add(c);else this.classes.delete(c)}}}
    set innerHTML(v){this._html=v;this.children=[];for(const tag of v.matchAll(/<button\b[^>]*>/g)){const attrs=Object.fromEntries([...tag[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));let data={};Object.keys(attrs).filter(k=>k.startsWith('data-')).forEach(k=>data[k.slice(5)]=attrs[k]);const el=new Node('',data,attrs.class||'');el.disabled=/\sdisabled(?:\s|>)/.test(tag[0]);el.attrs=attrs;this.children.push(el)}}
    get innerHTML(){return this._html||''}
    querySelectorAll(s){return this.children.filter(n=>n.matches(s))}
    querySelector(s){const [first,sub]=s.split(' ');const n=this.querySelectorAll(first)[0]||null;if(n&&sub==='.eggimg')return n.picture||(n.picture=new Node('','', 'eggimg'));return n}
    matches(sel){if(sel.startsWith('.'))return this.classes.has(sel.slice(1));if(sel.startsWith('[')){const m=sel.match(/\[data-([^=\]]+)(?:="([^"]+)")?\]/);if(m)return m[1]in this.dataset&&(m[2]===undefined||this.dataset[m[1]]===m[2])}return false}
    closest(s){return this.matches(s)?this:null}
    contains(n){return this.children.includes(n)}
    setAttribute(k,v){this.attrs[k]=v}
    addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
    emit(k,extra={}){const ev={target:this,type:k,preventDefault(){},detail:1,button:0,pointerType:'touch',pointerId:1,clientX:10,clientY:10,...extra};for(const f of this.handlers[k]||[])f(ev)}
    showModal(){this.open=true}close(){this.open=false}focus(){}select(){}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0,width:50,height:50}}
  }
  const nodes=Object.fromEntries(ids.map(id=>[id,new Node(id)]));
  const document={getElementById:id=>nodes[id]??null,documentElement:new Node(),body:{append(){}},elementsFromPoint:()=>pointTarget?[pointTarget]:[],createElement:()=>new Node()};
  const localStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)};
  const wnd={scrollTo(){},addEventListener(){},speechSynthesis:{cancel(){},speak(){}},};
  const ctx=vm.createContext({window:wnd,document,localStorage,navigator:{serviceWorker:{register:()=>Promise.resolve()}},matchMedia:()=>({matches:true}),Audio:function(url){this.play=()=>{played.push(url);return Promise.resolve()};this.pause=()=>{}},SpeechSynthesisUtterance:function(){},speechSynthesis:wnd.speechSynthesis,setTimeout:fn=>{timers.set(++tid,fn);return tid},clearTimeout:id=>timers.delete(id),confirm:()=>true,console});
  vm.runInContext(gameCode,ctx,{filename:'games.js'});vm.runInContext(adventureCode,ctx,{filename:'adventures.js'});vm.runInContext(explorationCode,ctx,{filename:'explorations.js'});vm.runInContext(homeCode,ctx,{filename:'home-play.js'});vm.runInContext(learningCode,ctx,{filename:'learning-play.js'});vm.runInContext(questCode,ctx,{filename:'quest-play.js'});vm.runInContext(lifeCode,ctx,{filename:'life-play.js'});vm.runInContext(creativeCode,ctx,{filename:'creative-play.js'});vm.runInContext(skyCode,ctx,{filename:'sky-play.js'});vm.runInContext(appCode,ctx,{filename:'world.js'});
  const n=id=>nodes[id];
  function click(id){n(id).emit('click')}
  function clickChild(id,key,value){const t=n(id).children.find(x=>x.dataset[key]===value);assert(t,'Missing '+id+' '+value);n(id).emit('click',{target:t})}
  function open(world,id){clickChild('worldGrid','world',world);clickChild('worldGames','game',id)}
  function pick(k){const el=n('tray').children.find(x=>x.dataset.k===k);assert(el);n('tray').emit('pointerdown',{target:el});n('tray').emit('pointerup',{target:el})}
  function target(k){clickChild('board','k',k)}
  function adventure(action,value){const el=n('adventureBoard').children.find(x=>x.dataset.action===action&&x.dataset.value===value);assert(el,'Adventure choice missing '+action+' '+value);n('adventureBoard').emit('click',{target:el})}
  function flush(){const ts=[...timers.values()];timers.clear();ts.forEach(f=>f())}
  function finish(){while(n('tray').children.length){const k=n('tray').children[0].dataset.k;pick(k);target(k)}flush();assert(n('win').open,'Win dialog not shown')}
  return {n,open,click,pick,target,adventure,finish,flush,played,drag(k){const el=n('tray').children.find(x=>x.dataset.k===k);pointTarget=n('board').children.find(x=>x.dataset.k===k);n('tray').emit('pointerdown',{target:el});n('tray').emit('pointermove',{target:el,clientX:100,clientY:200});n('tray').emit('pointerup',{target:el,clientX:100,clientY:200});pointTarget=null}};
}
let r=runtime();
const profile=()=>JSON.parse(stored.get('felix-world-profile-v1'));
assert.equal(r.n('worldGrid').children.length,20);
r.open('jungle','animals');assert.equal(r.n('tray').children.length,2);
let k=r.n('tray').children[0].dataset.k;
let w=r.n('board').children.find(t=>t.dataset.k!==k).dataset.k;
r.pick(k);r.target(w);assert.equal(profile().stars,0);assert.match(r.n('hint').textContent,/Almost/);
r.pick(k);r.target(k);assert.equal(profile().stars,1);
assert.equal(profile().sessions.animals.done.length,1);
r=runtime();assert.equal(r.n('continueButton').hidden,false);r.click('continueButton');
assert.equal(r.n('roundCount').textContent,'1 / 2');r.finish();
assert.equal(profile().rounds.animals,1);assert.equal(profile().stickers.animals,true);
r.click('playAgain');assert.equal(r.n('tray').children.length,2);r.finish();
r.click('playAgain');assert.equal(r.n('tray').children.length,3);r.finish();
r.click('playAgain');r.finish();r.click('playAgain');r.finish();
r.click('playAgain');assert.equal(r.n('tray').children.length,4);r.finish();
r.click('winWorld');
for(const [world,id] of [['jungle','feed'],['orchard','fruit'],['city','vehicles'],['learning','numbers'],['learning','shapes'],['dino','eggs']]){
  r.open(world,id);
  if(id==='eggs'){const keys=r.n('board').children.map(x=>x.dataset.k);for(const key of keys)for(let t=0;t<3;t++)r.target(key);r.flush();assert(r.n('win').open)}
  else r.finish();
  r.click('winWorld');
}
r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'7 of 37 stickers collected!');
r.click('brand');
// Four new play modes: progress, no negative stars, no repeat-outfit farming.
r.open('city','dress');
let special=()=>profile().sessions[profile().lastGame];
let st=special(),outfit=st.bodies[0],before=profile().stars;
r.adventure('outfit',outfit);assert.equal(profile().stars,before+1);
r.adventure('outfit',outfit);assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().outfit,outfit);
r.adventure('outfit',special().bodies.find(k=>k!==outfit));r.flush();assert(r.n('win').open);
assert.equal(profile().stickers.dress,true);r.click('winWorld');
for(const [world,id,action] of [['jungle','hide','find'],['playground','bubble','pop']]){
  r.open(world,id);st=special();const wrong=st.bodies.find(k=>k!==st.order[0]);before=profile().stars;
  r.adventure(action,wrong);assert.equal(profile().stars,before);
  r.adventure(action,st.order[0]);assert.equal(profile().stars,before+1);
  if(id==='hide'){r=runtime();r.click('continueButton');assert.equal(special().done.length,1)}
  r.adventure(action,st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers[id],true);r.click('winWorld');
}
r.open('playground','birthday');st=special();assert.equal(st.challengeSize,2);
before=profile().stars;r.adventure('party-choice',st.options.cake.find(k=>k!=='cake'));assert.equal(profile().stars,before);
r.adventure('party-choice','cake');assert.equal(profile().stars,before+1);
r.adventure('add-balloon','balloons');assert.equal(special().storyCount,1);assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().storyCount,1);
r.adventure('add-balloon','balloons');assert.equal(profile().stars,before+2);
r.adventure('party-choice','gift');r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+3);
assert.equal(profile().stickers.birthday,true);
r.click('winWorld');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'11 of 37 stickers collected!');
// Phase 3: listen, wash, stack, and pack; all start at the two-choice stage.
r.click('brand');r.open('farm','safari');st=special();assert.equal(st.challengeSize,2);before=profile().stars;
r.adventure('listen','sound');assert.equal(r.played[0],'audio/safari/'+st.order[0]+'.mp3');
r.adventure('animal',st.bodies.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
r.adventure('hint','picture');assert.equal(special().hintVisible,true);
r=runtime();r.click('continueButton');assert.equal(special().hintVisible,true);
r.adventure('animal',st.order[0]);assert.equal(profile().stars,before+1);assert.equal(special().hintVisible,false);
r.adventure('animal',st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.safari,true);
r.click('winWorld');
r.open('city','wash');st=special();assert.equal(st.challengeSize,2);before=profile().stars;
r.adventure('scrub','0');assert.equal(profile().stars,before);assert.equal(special().cleaned.length,1);
r=runtime();r.click('continueButton');assert.equal(special().cleaned.length,1);
r.adventure('scrub','next');assert.equal(special().washStage,'rinse');
r.adventure('rinse','water');assert.equal(special().washStage,'dry');assert.equal(profile().stars,before);
r.adventure('dry','towel');assert.equal(profile().stars,before+1);
r.adventure('scrub','next');r.adventure('scrub','next');r.adventure('rinse','water');r.adventure('dry','towel');r.flush();
assert(r.n('win').open);assert.equal(profile().stickers.wash,true);r.click('winWorld');
r.open('cafe','icecream');st=special();before=profile().stars;assert.equal(st.challengeSize,2);assert.equal(st.bodies.length,3);
r.adventure('scoop',st.choices.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
r.adventure('scoop',st.order[0]);assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().done.length,1);
r.adventure('scoop',st.order[1]);r.adventure('topping','cherry');r.flush();
assert(r.n('win').open);assert.equal(profile().stars,before+3);assert.equal(profile().stickers.icecream,true);r.click('winWorld');
r.open('farm','picnic');st=special();before=profile().stars;assert.equal(st.challengeSize,2);
r.adventure('picnic-choice',st.options.basket.find(k=>k!=='basket'));assert.equal(profile().stars,before);
r.adventure('picnic-choice','basket');r.adventure('pack','sandwich');assert.equal(special().packed,1);
r=runtime();r.click('continueButton');assert.equal(special().packed,1);
r.adventure('pack','sandwich');r.adventure('picnic-choice','blanket');r.flush();
assert(r.n('win').open);assert.equal(profile().stars,before+3);assert.equal(profile().stickers.picnic,true);
r.click('winWorld');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'15 of 37 stickers collected!');
// Phase 4: care, melody, wagon patterns, and a room that stays decorated.
r.click('brand');r.open('home','pet');st=special();before=profile().stars;
r.adventure('care',st.choices.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
r.adventure('care',st.order[0]);assert.equal(profile().careCount,1);assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(profile().careCount,1);assert.equal(special().done.length,1);
r.adventure('care',st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().careCount,2);assert.equal(profile().stickers.pet,true);r.click('winWorld');
r.open('music','music');st=special();before=profile().stars;
r.adventure('melody','play');assert.equal(profile().stars,before);
r.adventure('note',st.choices.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
r.adventure('note',st.order[0]);r=runtime();r.click('continueButton');assert.equal(special().done.length,1);
r.adventure('note',st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.music,true);r.click('winWorld');
r.open('city','train');st=special();before=profile().stars;
r.adventure('wagon',st.choices.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
for(const k of st.order)r.adventure('wagon',k);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.train,true);r.click('winWorld');
r.open('home','house');st=special();before=profile().stars;assert.equal(st.bodies.length,4);
r.adventure('decorate','mint');assert.equal(profile().room.bed,'mint');assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(profile().room.bed,'mint');assert.equal(special().done.length,1);
r.adventure('decorate','berry');r.adventure('decorate','ocean');r.adventure('decorate','original');r.flush();assert(r.n('win').open);
assert.equal(profile().stickers.house,true);assert.equal(profile().room.rug,'berry');assert.equal(profile().room.lamp,'ocean');
r.click('playAgain');assert.match(r.n('adventureBoard').innerHTML,/room-bed theme-mint/);for(let i=0;i<4;i++)r.adventure('decorate','mint');r.flush();
r.click('brand');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'19 of 37 stickers collected!');
// Phase 5: emotion recognition, color sorting, gentle morning sequence and persistent creative art.
for(const [world,id,action] of [['feelings','feelings','feeling'],['learning','colors','color'],['home','routine','morning']]){
 r.click('brand');r.open(world,id);st=special();before=profile().stars;assert.equal(st.challengeSize,2);
 r.adventure(action,st.choices.find(k=>k!==st.order[0]));assert.equal(profile().stars,before);
 r.adventure(action,st.order[0]);assert.equal(profile().stars,before+1);
 r=runtime();r.click('continueButton');assert.equal(special().done.length,1);
 r.adventure(action,st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers[id],true);
}
r.click('brand');r.open('art','artist');st=special();before=profile().stars;assert.equal(st.challengeSize,2);
r.adventure('place','0');assert.equal(profile().stars,before);
r.adventure('paper','pink');r.adventure('sticker','flower');assert.equal(profile().stars,before);
r.adventure('place','0');assert.equal(profile().stars,before+1);
r.adventure('sticker','rainbow');r.adventure('place','0');assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().selected,'rainbow');assert.equal(special().background,'pink');assert.equal(special().placements.length,1);
r.adventure('place','4');r.flush();assert(r.n('win').open);assert.equal(profile().stickers.artist,true);assert.equal(profile().gallery.length,1);
assert.equal(profile().gallery[0].background,'pink');assert.equal(profile().gallery[0].placements[1].sticker,'rainbow');
r.click('playAgain');assert.match(r.n('adventureBoard').innerHTML,/My saved pictures/);
for(let i=0;i<2;i++){r.adventure('sticker','heart');r.adventure('place',String(i))}r.flush();
r.click('brand');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'23 of 37 stickers collected!');
// New adventure modes. Existing 12 worlds automatically earn passport stamps from old stickers.
r.click('albumPassport');assert.equal(r.n('passportCount').textContent,'12 of 20 stamps collected!');
assert.equal(r.n('passportGrid').children.length,20);
r.click('passportBack');r.open('space','space');st=special();before=profile().stars;assert.equal(st.gridSize,3);
r.adventure('fly',String(st.locations[st.bodies[0]]));assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().rocket,st.locations[st.bodies[0]]);
r.adventure('fly',String(st.locations[st.bodies[1]]));r.flush();assert(r.n('win').open);assert.equal(profile().stickers.space,true);assert.match(r.n('winText').textContent,/passport stamp/);
r.click('winWorld');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'13 of 20 stamps collected!');
r.click('passportBack');r.open('ocean','ocean');st=special();before=profile().stars;
r.adventure('snap','photo');assert.equal(profile().stars,before);
r.adventure('spot',st.bodies[0]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().selected,st.bodies[0]);
r.adventure('snap','photo');assert.equal(profile().stars,before+1);
r.adventure('spot',st.bodies[1]);r.adventure('snap','photo');r.flush();assert(r.n('win').open);assert.equal(profile().stickers.ocean,true);
r.click('winWorld');r.open('dino','fossil');st=special();before=profile().stars;
r.adventure('dig',st.sites[0]);assert.equal(profile().stars,before);assert.equal(special().digs[st.sites[0]],1);
r=runtime();r.click('continueButton');r.adventure('dig',st.sites[0]);assert.equal(special().held,st.sites[0]);
r.adventure('exhibit',st.sites[1]);assert.equal(profile().stars,before);
r.adventure('exhibit',st.sites[0]);assert.equal(profile().stars,before+1);
r.adventure('dig',st.sites[1]);r.adventure('dig',st.sites[1]);r.adventure('exhibit',st.sites[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.fossil,true);
assert.match(r.n('adventureBoard').innerHTML,/skeleton-display/);
r.click('winWorld');r.open('city','heroes');st=special();before=profile().stars;
const heroTools={dog:'water',cat:'blanket',duck:'basket',bunny:'teddy'};
r.adventure('tool',st.choices.find(k=>k!==heroTools[st.order[0]]));assert.equal(profile().stars,before);
r.adventure('tool',heroTools[st.order[0]]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().ready,true);
r.adventure('help',st.order[0]);r.adventure('tool',heroTools[st.order[1]]);r.adventure('help',st.order[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.heroes,true);
r.click('winWorld');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'27 of 37 stickers collected!');
r.click('albumPassport');assert.equal(r.n('passportCount').textContent,'14 of 20 stamps collected!');r.click('passportBack');
// Everyday Adventures: picture shopping list, correct quantities and a pretend checkout.
r.click('brand');r.open('market','market');st=special();before=profile().stars;
assert.equal(r.n('adventureBoard').children.find(x=>x.dataset.action==='checkout').disabled,true);
r.adventure('grocery',st.shelf.find(k=>!st.list.includes(k)));assert.equal(profile().stars,before);
r.adventure('grocery',st.list[0]);assert.equal(profile().stars,before+1);
r=runtime();r.click('continueButton');assert.equal(special().basket[st.list[0]],1);
for(const k of st.list)for(let i=special().basket[k];i<st.quantities[k];i++)r.adventure('grocery',k);
r.adventure('grocery',st.list[0]);assert.equal(profile().stars,before+st.list.length);
r.adventure('checkout','finish');r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+st.list.length+1);assert.equal(profile().stickers.market,true);
r.click('winWorld');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'15 of 20 stamps collected!');
// Choose a topping then place it on an empty part of a pizza.
r.click('brand');r.open('cafe','kitchen');st=special();before=profile().stars;
r.adventure('topping',st.shelf.find(k=>!st.recipe.includes(k)));assert.equal(special().selected,null);assert.equal(profile().stars,before);
r.adventure('topping',st.recipe[0]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().selected,st.recipe[0]);
r.adventure('place-topping','0');assert.equal(special().positions[st.recipe[0]],0);
r.adventure('topping',st.recipe[1]);r.adventure('place-topping','0');assert.equal(profile().stars,before+1);
r.adventure('place-topping','2');r.adventure('bake','pretend');r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+3);assert.equal(profile().stickers.kitchen,true);
// Teddy's fictional toy clinic, no points until the pretend check-up is complete.
r.click('winWorld');r.open('city','clinic');st=special();before=profile().stars;
r.adventure('clinic-tool',st.choices.find(k=>k!==st.order[0]));assert.equal(special().ready,false);assert.equal(profile().stars,before);
r.adventure('clinic-tool',st.order[0]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().ready,true);
r.adventure('pretend','teddy');r.adventure('clinic-tool',st.order[1]);r.adventure('pretend','teddy');r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+2);assert.equal(profile().stickers.clinic,true);
// Grow plants in the correct sequence, persist halfway through and keep a plant collection.
r.click('winWorld');r.open('garden','garden');st=special();before=profile().stars;
r.adventure('plot',st.plots[0]);r.adventure('water','can');assert.equal(special().growth[st.plots[0]],0);
r.adventure('plant','seed');r.adventure('water','can');assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().growth[st.plots[0]],2);assert.equal(special().selected,st.plots[0]);
r.adventure('sunshine','sun');assert.equal(profile().stars,before+1);assert.deepEqual(profile().gardenPlants,[st.plots[0]]);
r.adventure('plot',st.plots[1]);r.adventure('plant','seed');r.adventure('water','can');r.adventure('sunshine','sun');r.flush();
assert(r.n('win').open);assert.equal(profile().stickers.garden,true);assert.equal(profile().gardenPlants.length,2);assert.equal(profile().stars,before+2);
r=runtime();r.open('garden','garden');assert.match(r.n('adventureBoard').innerHTML,/My plant collection · 2 \/ 4/);
for(const k of special().plots){r.adventure('plot',k);r.adventure('plant','seed');r.adventure('water','can');r.adventure('sunshine','sun')}r.flush();r.click('winWorld');
r.click('brand');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'31 of 37 stickers collected!');
r.click('albumPassport');assert.equal(r.n('passportCount').textContent,'16 of 20 stamps collected!');r.click('passportBack');
// Creative World: freely choose blocks, save an unfinished selection and keep the completed design.
r.click('brand');r.open('construction','builder');st=special();before=profile().stars;
r.adventure('build-place',st.bodies[0]);assert.equal(profile().stars,before);
r.adventure('block','block-roof');r=runtime();r.click('continueButton');assert.equal(special().selected,'block-roof');
r.adventure('build-place',st.bodies[0]);assert.equal(profile().stars,before+1);
r.adventure('block','block-arch');r.adventure('build-place',st.bodies[0]);assert.equal(profile().stars,before+1);
r.adventure('build-place',st.bodies[1]);r.flush();assert(r.n('win').open);assert.deepEqual(profile().creative.build,['block-roof','block-arch']);assert.equal(profile().stickers.builder,true);
r.click('winWorld');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'17 of 20 stamps collected!');
// Train driver: drive first, deliver the correct cargo, and continue at the next station.
r.click('brand');r.open('railway','driver');st=special();before=profile().stars;
r.adventure('deliver',st.route[0]);assert.equal(profile().stars,before);assert.equal(special().position,-1);
r.adventure('drive','next');assert.equal(special().position,0);assert.equal(profile().stars,before);
r.adventure('deliver',st.route[1]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().position,0);
r.adventure('deliver',st.route[0]);assert.equal(profile().stars,before+1);
r.adventure('drive','next');r.adventure('deliver',st.route[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.driver,true);assert.equal(profile().stars,before+2);
r.click('winWorld');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'18 of 20 stamps collected!');
// Butterfly meadow: choose any empty flower, no forced color match; a permanent journal grows.
r.click('brand');r.open('garden','butterfly');st=special();before=profile().stars;
r.adventure('butterfly',st.bodies[0]);r=runtime();r.click('continueButton');assert.equal(special().selected,st.bodies[0]);
r.adventure('flower',st.flowers[1]);assert.equal(profile().stars,before+1);
r.adventure('butterfly',st.bodies[1]);r.adventure('flower',st.flowers[1]);assert.equal(profile().stars,before+1);
r.adventure('flower',st.flowers[0]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.butterfly,true);assert.equal(profile().creative.butterflies.length,2);assert.equal(profile().stars,before+2);
// Treasure hunt: picture clue then chest; partial discovery resumes.
r.click('winWorld');r.open('treasure','treasure');st=special();before=profile().stars;
r.adventure('open-chest','treasure');assert.equal(profile().stars,before);
r.adventure('clue',st.clues[1]);assert.equal(special().opened,false);
r.adventure('clue',st.clues[0]);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().opened,true);
r.adventure('open-chest','treasure');assert.equal(profile().stars,before+1);
r.adventure('clue',st.clues[1]);r.adventure('open-chest','treasure');r.flush();
assert(r.n('win').open);assert.equal(profile().stickers.treasure,true);assert.equal(profile().creative.treasures.length,2);assert.equal(profile().stars,before+2);
// Robot: customize real illustrated parts, preview the robot, and save the last design.
r.click('winWorld');r.open('construction','robot');st=special();before=profile().stars;
r.adventure('part',st.bodies[0]);assert.equal(profile().stars,before);
r.adventure('paint','berry');r=runtime();r.click('continueButton');assert.equal(special().selected,'berry');
r.adventure('part',st.bodies[0]);assert.equal(profile().stars,before+1);
r.adventure('paint','original');r.adventure('part',st.bodies[0]);assert.equal(profile().stars,before+1);
r.adventure('part',st.bodies[1]);r.flush();assert(r.n('win').open);assert.equal(profile().stickers.robot,true);assert.equal(profile().creative.robot.head,'berry');assert.equal(profile().creative.robot.legs,'original');
r=runtime();r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'36 of 37 stickers collected!');
r.click('albumPassport');assert.equal(r.n('passportCount').textContent,'19 of 20 stamps collected!');r.click('passportBack');
// Felix Sky Adventure: steer the monkey plane, collect every star and then land.
r.click('brand');r.open('sky','sky');st=special();before=profile().stars;
assert.equal(st.challengeSize,2);assert.equal(st.altitude,1);assert.equal(st.route[0],0);
assert.equal(r.n('adventureBoard').children.some(x=>x.dataset.action==='land'),false);
r.adventure('fly','star');assert.equal(profile().stars,before);assert.equal(special().done.length,0);
r.adventure('steer','down');assert.equal(special().altitude,1);
r.adventure('steer','up');assert.equal(special().altitude,0);assert.equal(profile().stars,before);
r=runtime();r.click('continueButton');assert.equal(special().altitude,0);assert.deepEqual(special().route,st.route);
r.adventure('fly','star');assert.equal(profile().stars,before+1);
r.adventure('fly','star');assert.equal(profile().stars,before+1);
r.adventure('altitude',String(st.route[1]));r.adventure('fly','star');assert.equal(profile().stars,before+2);
assert.equal(r.n('adventureBoard').children.some(x=>x.dataset.action==='land'),true);
r=runtime();r.click('continueButton');assert.equal(special().done.length,2);assert.match(r.n('adventureBoard').innerHTML,/Island ahead/);
r.adventure('land','island');r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+3);assert.equal(profile().stickers.sky,true);
r.click('winWorld');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'37 of 37 stickers collected!');
r.click('albumPassport');assert.equal(r.n('passportCount').textContent,'20 of 20 stamps collected!');r.click('passportBack');

assert.deepEqual(profile().creative.build,['block-roof','block-arch']);assert.equal(profile().creative.butterflies.length,2);assert.equal(profile().creative.treasures.length,2);


r.click('parentsButton');assert(r.n('parentGate').open);
let [a,b]=r.n('gateQuestion').textContent.match(/\d+/g).map(Number);
r.n('gateAnswer').value=a+b; r.n('gateForm').emit('submit');assert(r.n('parentSettings').open);
r.n('difficulty').value='explorer';r.n('difficulty').emit('change');
r.n('sound').checked=false;r.n('sound').emit('change');
r.n('lessMotion').checked=true;r.n('lessMotion').emit('change');r.click('settingsDone');
r.click('brand');r.open('jungle','animals');assert.equal(r.n('tray').children.length,2);
let prev=profile().stars;k=r.n('tray').children[0].dataset.k;r.drag(k);assert.equal(profile().stars,prev+1);
assert.equal(profile().settings.difficulty,'explorer');assert.equal(profile().settings.sound,false);assert.equal(profile().settings.lessMotion,true);
r.click('brand');r.click('parentsButton');[a,b]=r.n('gateQuestion').textContent.match(/\d+/g).map(Number);r.n('gateAnswer').value=a+b;r.n('gateForm').emit('submit');r.n('difficulty').value='genius';r.n('difficulty').emit('change');r.click('settingsDone');
r.open('playground','birthday');assert.equal(special().challengeSize,4);assert.equal(special().options.cake.length,4);assert.equal(special().bodies.length,3);
for(const [world,id] of [['farm','safari'],['city','wash'],['cafe','icecream'],['farm','picnic'],['home','pet'],['music','music'],['city','train'],['home','house'],['feelings','feelings'],['learning','colors'],['home','routine'],['art','artist'],['space','space'],['ocean','ocean'],['dino','fossil'],['city','heroes'],['market','market'],['cafe','kitchen'],['city','clinic'],['garden','garden'],['construction','builder'],['railway','driver'],['garden','butterfly'],['treasure','treasure'],['construction','robot'],['sky','sky']]){r.click('brand');r.open(world,id);assert.equal(special().challengeSize,4);if(id==='safari')assert.match(r.n('adventureBoard').innerHTML,/Sound is off/);if(id==='icecream')assert.equal(special().bodies.length,5);if(id==='picnic')assert.equal(special().options.basket.length,4)}
console.log('PASS: simulated UI events for all thirty-seven games; correct/wrong match, adaptive 2→3→4, pause/resume, thirty-seven stickers, parent options, drag, outfits, hidden friends, bubbles, birthday, safari audio and hint, three-stage wash, ice cream stacking and topping, picnic resume, caring moments, melody patterns, wagon order, persistent room and color unlocks, emotional faces, color recognition, morning sequencing, saved artwork, space navigation, ocean photography, fossil excavation, rescue missions, pretend shopping, pizza decorating, toy clinic, garden growth, creative blocks, train delivery, butterfly landings, treasure clues, robot designs, sky steering and island landing, and passport stamps.');
const offlineFiles=vm.runInNewContext(fs.readFileSync('sw.js','utf8')+'\nFILES',{self:{addEventListener(){}}});
assert.equal(new Set(offlineFiles).size,offlineFiles.length);
for(const path of offlineFiles)assert(fs.existsSync(path==='./'?'index.html':path),'Missing cached resource: '+path);
const manifest=JSON.parse(fs.readFileSync('manifest.json','utf8'));
for(const icon of manifest.icons)assert(fs.existsSync(icon.src),'Missing icon: '+icon.src);
console.log('PASS: '+offlineFiles.length+' cached resources and manifest icon paths exist.');
// Upgrade a profile created by phase 1 without dropping stars, stickers or unfinished games.
stored.set('felix-world-profile-v1', JSON.stringify({
  version:1,stars:9,rounds:{animals:2},stickers:{animals:true},
  sessions:{fruit:{game:'fruit',bodies:['apple','banana'],heads:['banana','apple'],done:['apple'],taps:{}}},
  lastGame:'fruit',settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}
}));
r=runtime();assert.equal(r.n('totalStars').textContent,'9');
r.click('continueButton');assert.equal(r.n('roundCount').textContent,'1 / 2');
assert.equal(profile().stickers.animals,true);assert.equal(profile().rounds.animals,2);
r.click('brand');r.click('albumButton');assert.equal(r.n('stickerCount').textContent,'1 of 37 stickers collected!');
console.log('PASS: phase-one profile migration preserves stars, stickers and unfinished round.');
// Upgrade a profile created by phase 2, including its unfinished party adventure.
stored.set('felix-world-profile-v1', JSON.stringify({
  version:1,stars:19,rounds:{animals:3,dress:1},stickers:{animals:true,dress:true},
  sessions:{birthday:{game:'birthday',bodies:['cake','balloons','gift'],heads:[],done:['cake'],taps:{},challengeSize:2,storyCount:1,options:{cake:['cake','hat'],gift:['gift','balloons']}}},
  lastGame:'birthday',settings:{difficulty:'auto',sound:true,voice:false,lessMotion:true}
}));
r=runtime();assert.equal(r.n('totalStars').textContent,'19');
r.click('continueButton');assert.equal(special().storyCount,1);assert.deepEqual(special().done,['cake']);
assert.equal(profile().stickers.dress,true);assert.equal(profile().rounds.animals,3);
console.log('PASS: phase-two profile migration preserves the unfinished birthday story and rewards.');

// A fresh child can decorate immediately but cannot use locked styles early.
stored.clear();r=runtime();r.open('home','house');assert.equal(profile().stars,0);
assert.equal(r.n('adventureBoard').children.find(x=>x.dataset.value==='ocean').disabled,true);
r.adventure('decorate','ocean');assert.equal(profile().stars,0);assert.equal(profile().room.bed,'original');
r.adventure('decorate','mint');assert.equal(profile().room.bed,'mint');assert.equal(profile().stars,1);
console.log('PASS: no spending required; room colors are unlocked by accumulated stars.');
// Phase 3 saves can carry into phase 4, including an unfinished wash.
stored.set('felix-world-profile-v1',JSON.stringify({
 version:1,stars:30,rounds:{safari:2,wash:1},stickers:{safari:true,wash:true},
 sessions:{wash:{game:'wash',bodies:['car','bus'],heads:[],done:[],taps:{},challengeSize:2,order:['car','bus'],hintVisible:false,washStage:'scrub',cleaned:[0]}},
 lastGame:'wash',settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}
}));
r=runtime();r.click('continueButton');assert.equal(special().cleaned.length,1);assert.equal(profile().stars,30);
assert.equal(profile().room.bed,'original');assert.equal(profile().careCount,0);assert.equal(profile().stickers.safari,true);
console.log('PASS: phase-three migration preserves a partially washed vehicle and initializes the home safely.');

// Phase 4 save with a personalized room, companion care, and unfinished music survives.
stored.set('felix-world-profile-v1',JSON.stringify({
 version:1,stars:32,rounds:{house:1,pet:1},stickers:{house:true,pet:true},
 sessions:{music:{game:'music',bodies:['step-0','step-1'],heads:[],done:['step-0'],taps:{},challengeSize:2,choices:['bell','drum'],order:['bell','drum']}},
 lastGame:'music',room:{bed:'mint',rug:'berry',lamp:'ocean',plant:'original'},careCount:2,settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}
}));
r=runtime();r.click('continueButton');assert.equal(special().done.length,1);assert.equal(profile().room.rug,'berry');assert.equal(profile().room.lamp,'ocean');assert.equal(profile().careCount,2);assert.equal(profile().stars,32);assert.deepEqual(profile().gallery,[]);
console.log('PASS: phase-four room, companion history, musical progress and rewards migrate.');
// Gallery has a three-picture cap and round difficulty increases after two creations.
r.click('brand');r.open('art','artist');
for(let j=0;j<4;j++){
 const sz=special().challengeSize;assert.equal(sz,j<2?2:3);
 for(let i=0;i<sz;i++){r.adventure('sticker','butterfly');r.adventure('place',String(i))}
 r.flush();assert(r.n('win').open);if(j<3)r.click('playAgain');
}
assert.equal(profile().gallery.length,3);assert.equal(profile().rounds.artist,4);assert.equal(profile().gallery[2].placements.length,3);
r=runtime();r.open('art','artist');assert.equal(profile().gallery.length,3);
console.log('PASS: creative gallery persists the last three completed pictures and adapts from two to three stickers.');

// Phase 5 creative gallery and ongoing picture survive a Phase 6 upgrade.
stored.set('felix-world-profile-v1',JSON.stringify({
 version:1,stars:40,rounds:{artist:1,house:1},stickers:{artist:true,house:true},
 sessions:{artist:{game:'artist',bodies:['step-0','step-1'],heads:[],done:['step-0'],taps:{},challengeSize:2,background:'pink',selected:'rainbow',placements:[{pos:0,sticker:'flower'}]}},
 lastGame:'artist',room:{bed:'mint',rug:'berry',lamp:'ocean',plant:'original'},careCount:2,
 gallery:[{background:'sky',placements:[{pos:1,sticker:'heart'},{pos:4,sticker:'butterfly'}]}],settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}
}));
r=runtime();r.click('continueButton');assert.equal(special().selected,'rainbow');assert.equal(profile().gallery.length,1);assert.equal(profile().careCount,2);assert.equal(profile().room.lamp,'ocean');assert.equal(profile().stars,40);
r.click('brand');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'2 of 20 stamps collected!');
console.log('PASS: Phase 5 gallery, room and unfinished artwork migrate; passport stamps are retroactive.');
// Longer space rounds restrict the rocket to adjacent cells; movement alone does not award stars.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:0,rounds:{space:5},stickers:{},sessions:{},lastGame:null,settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}}));
r=runtime();r.open('space','space');st=special();assert.equal(st.challengeSize,4);assert.equal(st.gridSize,4);
assert.equal(r.n('adventureBoard').children.find(x=>x.dataset.action==='fly'&&x.dataset.value==='15').disabled,true);
r.adventure('fly','15');assert.equal(special().rocket,0);assert.equal(profile().stars,0);
for(const k of st.bodies){
 if(!profile().sessions.space)break;
 if(special().done.includes(k))continue;
 let pos=special().rocket,target=st.locations[k];
 while(pos!==target){
  const row=Math.floor(pos/4),tr=Math.floor(target/4);
  const next=row!==tr?pos+(tr>row?4:-4):pos+(target>pos?1:-1);
  r.adventure('fly',String(next));pos=next;if(!profile().sessions.space)break;
 }
}
r.flush();assert(r.n('win').open);assert.equal(profile().stars,4);
console.log('PASS: four-destination space navigation awards exactly one star per discovered destination.');

// Phase 6 migration and corrupted plant collections are handled safely.
stored.set('felix-world-profile-v1',JSON.stringify({
 version:1,stars:50,rounds:{space:1,ocean:1},stickers:{space:true,ocean:true},
 sessions:{ocean:{game:'ocean',bodies:['fish','turtle'],heads:[],done:['fish'],taps:{},challengeSize:2,selected:'turtle'}},
 lastGame:'ocean',room:{bed:'mint',rug:'berry',lamp:'ocean',plant:'original'},careCount:3,
 gallery:[{background:'sky',placements:[{pos:1,sticker:'heart'},{pos:4,sticker:'butterfly'}]}],
 settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}
}));
r=runtime();r.click('continueButton');assert.equal(special().selected,'turtle');assert.equal(profile().stars,50);assert.deepEqual(profile().gardenPlants,[]);assert.equal(profile().gallery.length,1);assert.equal(profile().room.lamp,'ocean');assert.equal(profile().careCount,3);
r.click('brand');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'2 of 20 stamps collected!');
console.log('PASS: Phase 6 profile preserves passport stamps, room, gallery, stars and unfinished ocean activity.');
// Four-item shopping requires up to three copies; only finishing a product earns its star.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:0,rounds:{market:5},stickers:{},sessions:{},gardenPlants:['carrot','carrot','invalid',null],settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}}));
r=runtime();r.open('market','market');st=special();assert.equal(st.challengeSize,4);assert.deepEqual(profile().gardenPlants,['carrot']);assert.equal(st.quantities[st.list[0]],3);
r.adventure('grocery',st.list[0]);r.adventure('grocery',st.list[0]);assert.equal(profile().stars,0);
r=runtime();r.click('continueButton');assert.equal(special().basket[st.list[0]],2);
r.adventure('grocery',st.list[0]);assert.equal(profile().stars,1);r.adventure('grocery',st.list[0]);assert.equal(profile().stars,1);
for(const k of st.list.slice(1))for(let i=0;i<st.quantities[k];i++)r.adventure('grocery',k);
r.adventure('checkout','finish');r.flush();assert(r.n('win').open);assert.equal(profile().stars,5);
console.log('PASS: adaptive four-item shopping, exact quantities, resume, no duplicate stars and safe garden collection normalization.');

// Phase 7 migration retains garden plants, unfinished grocery quantities and all previous progress.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:66,rounds:{garden:1,market:1},stickers:{garden:true,market:true},lastGame:'market',
 sessions:{market:{game:'market',bodies:['milk','bread','checkout'],heads:[],done:['milk'],taps:{},challengeSize:2,list:['milk','bread'],shelf:['milk','bread','tomato','carrot'],quantities:{milk:1,bread:1},basket:{milk:1,bread:0}}},
 gardenPlants:['tomato','flower'],room:{bed:'mint',rug:'berry',lamp:'ocean',plant:'original'},careCount:2,
 gallery:[{background:'sky',placements:[{pos:1,sticker:'heart'},{pos:4,sticker:'butterfly'}]}],settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}}));
r=runtime();r.click('continueButton');assert.equal(profile().stars,66);assert.equal(special().basket.milk,1);assert.deepEqual(profile().gardenPlants,['tomato','flower']);assert.equal(profile().gallery.length,1);assert.equal(profile().room.lamp,'ocean');assert.deepEqual(profile().creative,{build:[],robot:{},butterflies:[],treasures:[]});
r.click('brand');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'2 of 20 stamps collected!');
console.log('PASS: Phase 7 garden, grocery progress, photo gallery, room, stars and passport migration.');
// All Phase 8 games complete at four-item difficulty without duplicate stars.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:0,rounds:{},stickers:{},sessions:{},creative:{build:['invalid'],robot:{head:'berry',arms:'bad',evil:'mint'},butterflies:['red','red','invalid'],treasures:['tree','tree','bad']},settings:{difficulty:'genius',sound:false,voice:false,lessMotion:true}}));
r=runtime();
for(const [world,id] of [['construction','builder'],['railway','driver'],['garden','butterfly'],['treasure','treasure'],['construction','robot']]){
 r.click('brand');r.open(world,id);st=special();assert.equal(st.challengeSize,4);before=profile().stars;
 if(id==='builder')for(const k of st.bodies){r.adventure('block','block-blue');r.adventure('build-place',k)}
 if(id==='driver')for(const k of st.route){r.adventure('drive','next');r.adventure('deliver',k)}
 if(id==='butterfly')for(let i=0;i<4;i++){r.adventure('butterfly',st.bodies[i]);r.adventure('flower',st.flowers[i])}
 if(id==='treasure')for(const k of st.clues){r.adventure('clue',k);r.adventure('open-chest','treasure')}
 if(id==='robot')for(const k of st.bodies){r.adventure('paint','sunny');r.adventure('part',k)}
 r.flush();assert(r.n('win').open);assert.equal(profile().stars,before+4);r.click('winWorld');
}
assert.equal(profile().creative.build.length,4);assert.deepEqual(Object.values(profile().creative.robot),['sunny','sunny','sunny','sunny']);assert.equal(profile().creative.butterflies.length,4);assert.equal(profile().creative.treasures.length,4);
console.log('PASS: All five new games complete at Genius level; creative collections deduplicate and remain bounded.');

// Phase 8 saved creative designs and passport stamps remain intact on the new release.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:77,rounds:{builder:1,robot:1},stickers:{builder:true,robot:true},lastGame:'builder',
 sessions:{builder:{game:'builder',bodies:['slot-0','slot-1'],heads:[],done:['slot-0'],taps:{},challengeSize:2,palette:['block-red','block-blue','block-roof','block-arch'],selected:'block-roof',placed:{'slot-0':'block-arch'}}},
 creative:{build:['block-red','block-blue'],robot:{head:'berry',body:'mint',arms:'original',legs:'sunny'},butterflies:['red','green'],treasures:['tree','rock']},
 gardenPlants:['tomato','flower'],settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}}));
r=runtime();r.click('continueButton');assert.equal(profile().stars,77);assert.equal(special().selected,'block-roof');assert.equal(profile().creative.robot.legs,'sunny');assert.deepEqual(profile().creative.butterflies,['red','green']);assert.deepEqual(profile().gardenPlants,['tomato','flower']);
r.click('brand');r.click('passportButton');assert.equal(r.n('passportCount').textContent,'1 of 20 stamps collected!');
// Four-level flight tests each altitude and exact rewards; directions cannot exceed boundaries.
stored.set('felix-world-profile-v1',JSON.stringify({version:1,stars:0,rounds:{sky:5},stickers:{},sessions:{},settings:{difficulty:'auto',sound:false,voice:false,lessMotion:true}}));
r=runtime();r.open('sky','sky');st=special();assert.equal(st.challengeSize,4);assert.equal(st.altitude,3);assert.equal(new Set(st.route).size,4);
for(const height of st.route){
 while(special().altitude!==height)r.adventure('steer',special().altitude>height?'up':'down');
 r.adventure('fly','star');
}
assert.equal(profile().stars,4);r.adventure('land','island');r.flush();assert(r.n('win').open);assert.equal(profile().stars,5);
console.log('PASS: Phase 8 migration, four-level flight, bounded steering, exact star rewards, landing resume and new passport stamp.');
