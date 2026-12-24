(() => {
  'use strict';
  const PLAY_MODULES=[window.FELIX_ADVENTURES,window.FELIX_EXPLORATIONS,window.FELIX_HOME_PLAY,window.FELIX_LEARNING_PLAY,window.FELIX_QUEST_PLAY,window.FELIX_LIFE_PLAY,window.FELIX_CREATIVE_PLAY,window.FELIX_SKY_PLAY];
  const playModule=g=>PLAY_MODULES.find(m=>m.isAdventure(g));
  const ADV={
    games:PLAY_MODULES.flatMap(m=>m.games),meta:Object.assign({},...PLAY_MODULES.map(m=>m.meta)),
    isAdventure:g=>Boolean(playModule(g)),
    ...Object.fromEntries(['createRound','validate','stageSize','prompt','render','act'].map(k=>[k,(g,...args)=>playModule(g)[k](g,...args)])),
    soundFor:(g,s)=>playModule(g)?.soundFor?.(g,s)||null,
    melodyFor:(g,s)=>playModule(g)?.melodyFor?.(g,s)||null
  };
  const GAMES = [...window.FELIX_GAMES, ...ADV.games];
  const GAME_META = {
    ...ADV.meta,
    animals:{name:'Animal matching',description:'Find the right heads',art:'img/c-lion-head.webp',sticker:'Lion'},
    feed:{name:'Feed the animals',description:'Find each tasty treat',art:'img/e-panda.webp',sticker:'Panda'},
    fruit:{name:'Fruit matching',description:'Put the fruit together',art:'img/f-apple-top.webp',sticker:'Apple'},
    vehicles:{name:'Build a vehicle',description:'Join two vehicle parts',art:'img/v-firetruck-front.webp',sticker:'Fire truck'},
    numbers:{name:'Count the stars',description:'Find the right number',art:'img/n-four-num.webp',sticker:'Number star'},
    shapes:{name:'Shape shadows',description:'Find matching shapes',art:'img/s-star-color.webp',sticker:'Magic star'},
    eggs:{name:'Surprise eggs',description:'Tap to hatch a baby',art:'img/g-dino-2.webp',sticker:'Baby dinosaur'}
  };
  const WORLDS = [
    {id:'jungle',name:'Felix Jungle',description:'Meet friendly animals, feed them and find hidden friends.',games:['animals','feed','hide'],art:['img/e-monkey.webp','img/c-lion-head.webp'],bg:'#cfeeda',border:'#9ed4ad'},
    {id:'orchard',name:'Fruit Garden',description:'Discover colorful, delicious fruits.',games:['fruit'],art:['img/f-apple-top.webp','img/f-pineapple-top.webp'],bg:'#ffedc6',border:'#eac57e'},
    {id:'city',name:'Felix City',description:'Build vehicles, wash muddy cars and help friends at Teddy’s toy clinic.',games:['vehicles','dress','wash','train','heroes','clinic'],art:['img/v-car-front.webp','img/adventure/firefighter.webp'],bg:'#cfeaff',border:'#a5c9ed'},
    {id:'learning',name:'Learning Tree',description:'Play with numbers, stars, shapes and colors.',games:['numbers','shapes','colors'],art:['img/n-three-num.webp','img/s-star-color.webp'],bg:'#eadcf9',border:'#cbb5eb'},
    {id:'dino',name:'Surprise Island',description:'Hatch magical eggs and dig for dinosaur fossils.',games:['eggs','fossil'],art:['img/g-dino-2.webp','img/quests/skull.webp'],bg:'#fce0dc',border:'#efb7a9'},
    {id:'playground',name:'Felix Playground',description:'Pop magical bubbles and help Felix celebrate his birthday.',games:['bubble','birthday'],art:['img/adventure/cake.webp','img/adventure/balloons.webp'],bg:'#fff0c4',border:'#e7c075'},
    {id:'farm',name:'Felix Farm',description:'Listen to farm friends and pack a picnic.',games:['safari','picnic'],art:['img/play/cow.webp','img/play/basket.webp'],bg:'#d4f0ce',border:'#a4cf9a'},
    {id:'cafe',name:'Felix Café',description:'Build an ice cream or decorate a pretend pizza.',games:['icecream','kitchen'],art:['img/play/sundae.webp','img/play/cherry.webp'],bg:'#f9deed',border:'#e6b4d0'},
    {id:'home',name:'Felix’s Home',description:'Care for your monkey friend, decorate your room and follow a morning story.',games:['pet','house','routine'],art:['img/e-monkey.webp','img/home/bed.webp'],bg:'#fff0cf',border:'#e4c185'},
    {id:'music',name:'Music Land',description:'Make little tunes with colorful instruments.',games:['music'],art:['img/home/xylophone.webp','img/home/drum.webp'],bg:'#e5def9',border:'#c6b4eb'},
    {id:'feelings',name:'Feelings Forest',description:'Explore the different expressions on Felix’s face.',games:['feelings'],art:['img/learn/happy.webp','img/learn/surprised.webp'],bg:'#e7f3db',border:'#bbdca8'},
    {id:'art',name:'Art Studio',description:'Make colorful pictures and keep your own little gallery.',games:['artist'],art:['img/learn/rainbow.webp','img/learn/butterfly.webp'],bg:'#f8e0ef',border:'#e4b7d1'},
    {id:'space',name:'Space Station',description:'Fly your rocket and explore the Moon and planets.',games:['space'],art:['img/quests/rocket.webp','img/quests/saturn.webp'],bg:'#dcd9ff',border:'#b0a9e5'},
    {id:'ocean',name:'Ocean World',description:'Dive on a submarine and photograph sea friends.',games:['ocean'],art:['img/quests/submarine.webp','img/quests/octopus.webp'],bg:'#c9eef4',border:'#91cddd'},
    {id:'market',name:'Felix Market',description:'Find groceries and fill a pretend shopping basket.',games:['market'],art:['img/life/milk.webp','img/life/bread.webp'],bg:'#fff0cc',border:'#e8c77c'},
    {id:'garden',name:'Magic Garden',description:'Grow plants and guide butterflies to flowers.',games:['garden','butterfly'],art:['img/life/watering-can.webp','img/life/seedling.webp'],bg:'#dff3d4',border:'#a6d09a'},
    {id:'construction',name:'Build & Create',description:'Build colorful toy structures and design your own robot friend.',games:['builder','robot'],art:['img/create/block-red.webp','img/create/robot-head.webp'],bg:'#e2e7ff',border:'#b7c2e9'},
    {id:'railway',name:'Felix Railway',description:'Drive the train and deliver parcels to charming little stations.',games:['driver'],art:['img/create/station.webp','img/home/locomotive.webp'],bg:'#d8edf7',border:'#a4cbdc'},
    {id:'treasure',name:'Treasure Island',description:'Follow picture clues and fill a collection of treasures.',games:['treasure'],art:['img/create/chest.webp','img/create/parcel.webp'],bg:'#f8e2b7',border:'#dec08c'},
    {id:'sky',name:'Felix Sky Island',description:'Fly with Felix, collect stars in the clouds and land on a tropical island.',games:['sky'],art:['img/sky/plane.webp','img/sky/island.webp'],bg:'#d5efff',border:'#a5cced'}
  ];
  WORLDS.unshift(WORLDS.splice(WORLDS.findIndex(w=>w.id==='home'),1)[0]);
  const STAGES = {explorer:{name:'Little Explorer',size:2},adventurer:{name:'Curious Adventurer',size:3},genius:{name:'Little Genius',size:4}};
  const STAGE_BY_SIZE = {2:STAGES.explorer.name,3:STAGES.adventurer.name,4:STAGES.genius.name};
  const KEY = 'felix-world-profile-v1';
  const $ = id => document.getElementById(id);
  const screens = ['homeScreen','worldScreen','gameScreen','albumScreen','passportScreen'];
  const tray = $('tray'), board = $('board'), adventureBoard = $('adventureBoard');
  const defaultSettings = () => ({difficulty:'auto',sound:true,voice:true,lessMotion:false});
  const freshProfile = () => ({version:1,stars:0,rounds:{},stickers:{},sessions:{},lastGame:null,room:window.FELIX_HOME_PLAY.prefRoom(),careCount:0,gallery:[],gardenPlants:[],creative:window.FELIX_CREATIVE_PLAY.validateCreative(null),settings:defaultSettings()});
  const validNumber = n => Number.isSafeInteger(n) && n >= 0;
  function loadProfile(){
    const p=freshProfile();
    try {
      const old=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!old || old.version!==1) return p;
      if(validNumber(old.stars)) p.stars=old.stars;
      p.room=window.FELIX_HOME_PLAY.validateRoom(old.room,p.stars);
      if(validNumber(old.careCount))p.careCount=old.careCount;
      p.gallery=window.FELIX_LEARNING_PLAY.validateGallery(old.gallery);
      p.gardenPlants=window.FELIX_LIFE_PLAY.validateGarden(old.gardenPlants);
      p.creative=window.FELIX_CREATIVE_PLAY.validateCreative(old.creative);
      for(const g of GAMES){
        if(validNumber(old.rounds?.[g.id]))p.rounds[g.id]=old.rounds[g.id];
        if(old.stickers?.[g.id]===true)p.stickers[g.id]=true;
        const session=old.sessions?.[g.id];
        if(validSession(g,session))p.sessions[g.id]=session;
      }
      if(GAMES.some(g=>g.id===old.lastGame))p.lastGame=old.lastGame;
      const o=old.settings||{};
      if(o.difficulty==='auto'||Object.hasOwn(STAGES,o.difficulty))p.settings.difficulty=o.difficulty;
      for(const k of ['sound','voice','lessMotion']) if(typeof o[k]==='boolean')p.settings[k]=o[k];
    }catch(e){}
    return p;
  }
  function validSession(g,s){
    if(ADV.isAdventure(g))return ADV.validate(g,s);
    if(!s||s.game!==g.id||!Array.isArray(s.bodies)||!Array.isArray(s.done)||!Array.isArray(s.heads)) return false;
    const known=Object.keys(g.items), keys=s.bodies;
    if(keys.length<2||keys.length>known.length||new Set(keys).size!==keys.length||keys.some(k=>!known.includes(k)))return false;
    if(s.done.length>=keys.length||new Set(s.done).size!==s.done.length||s.done.some(k=>!keys.includes(k)))return false;
    if(g.mode==='tap')return s.heads.length===0 && s.taps && typeof s.taps==='object' && keys.every(k=>{
      const n=s.taps[k]??0;return Number.isInteger(n)&&n>=0&&n<=3&&(s.done.includes(k)===(n===3));
    });
    return s.heads.length===keys.length&&new Set(s.heads).size===keys.length&&s.heads.every(k=>keys.includes(k));
  }
  let profile=loadProfile(), activeScreen='homeScreen', currentWorld=WORLDS[0], G=null, S=null, selected=null, drag=null, celebrationTimer=null, audioContext=null;
  let newSticker=false, newWorldStamp=false, roundFinished=false, safariAudio=null;
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(profile))}catch(e){}}
  function applyMotion(){document.documentElement.dataset.reduce=String(profile.settings.lessMotion)}
  const motionOff=()=>profile.settings.lessMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
  function copy(s){return JSON.parse(JSON.stringify(s))}
  function mix(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
  function countFor(g){
    const mode=profile.settings.difficulty;
    const cap=g.maxChoices||(g.mode==='story'?4:Object.keys(g.items).length);
    if(mode!=='auto')return Math.min(STAGES[mode].size,cap);
    const rounds=profile.rounds[g.id]||0;
    return Math.min(rounds>=5?4:rounds>=2?3:2,cap);
  }
  function homeStage(){
    if(profile.settings.difficulty!=='auto')return STAGES[profile.settings.difficulty].name;
    return 'Growing at your pace';
  }
  function tone(f,d,type='sine',when=0){
    if(!profile.settings.sound)return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      audioContext=audioContext||new Audio();
      if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
      const o=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime+when;
      o.type=type;o.frequency.setValueAtTime(f,t);
      gain.gain.setValueAtTime(.105,t);gain.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(gain).connect(audioContext.destination);o.start(t);o.stop(t+d);
    }catch(e){}
  }
  function playNotes(notes){
    if(!profile.settings.sound||!notes?.length)return;
    stopVoice();notes.forEach((n,i)=>tone(n.hz,n.duration,n.type,i*.38));
  }
  function say(words,explicit=false){
    if(!words||(!profile.settings.voice && !explicit))return;
    stopAnimalSound();
    try{
      if(!window.speechSynthesis)return;
      const u=new SpeechSynthesisUtterance(words);u.lang='en-US';u.rate=.88;u.pitch=1.13;
      speechSynthesis.cancel();speechSynthesis.speak(u);
    }catch(e){}
  }
  function stopAnimalSound(){try{if(safariAudio){safariAudio.pause();safariAudio=null}}catch(e){}}
  const stopVoice=()=>{stopAnimalSound();try{window.speechSynthesis?.cancel()}catch(e){}};
  function playAnimalSound(sound){
    if(!sound||!profile.settings.sound)return;
    stopVoice();
    try{
      const a=new Audio(sound.url);safariAudio=a;a.volume=.68;
      a.play().catch(()=>{if(safariAudio===a){safariAudio=null;say(sound.fallback)}});
    }catch(e){say(sound.fallback)}
  }
  function updateStars(){$('totalStars').textContent=profile.stars.toLocaleString('en-US')}
  function setScreen(id){
    clearTimeout(celebrationTimer);celebrationTimer=null;
    if($('win').open)$('win').close();
    activeScreen=id;
    for(const s of screens)$(s).hidden=s!==id;
    window.scrollTo(0,0);
    updateStars();
  }
  function gameById(id){return GAMES.find(g=>g.id===id)}
  function worldFor(id){return WORLDS.find(w=>w.games.includes(id))||WORLDS[0]}
  function setWorldColors(el,w){el.style.setProperty('--world-bg',w.bg);el.style.setProperty('--world-border',w.border)}
  function showHome(){
    stopVoice();setScreen('homeScreen');
    $('homeStage').textContent=homeStage();
    $('passportSummary').textContent=stampCount()+' of '+WORLDS.length+' world stamps';
    $('worldGrid').innerHTML=WORLDS.map(w=>{
      const completed=w.games.every(id=>profile.stickers[id]);
      return '<button class="world-card" data-world="'+w.id+'" aria-label="Explore '+w.name+'">'+
        (completed?'<span class="completed" aria-label="World explored">🌟</span>':'')+
        '<div class="art"><img src="'+w.art[0]+'" alt=""><img src="'+w.art[1]+'" alt=""></div><h3>'+w.name+'</h3>'+
        '<footer><span>'+w.games.length+' game'+(w.games.length===1?'':'s')+'</span><strong aria-hidden="true">→</strong></footer></button>';
    }).join('');
    $('worldGrid').querySelectorAll('[data-world]').forEach(el=>setWorldColors(el,WORLDS.find(w=>w.id===el.dataset.world)));
    const resume=profile.lastGame && profile.sessions[profile.lastGame];
    $('continueButton').hidden=!resume;
    if(resume)$('continueButton').textContent='▶ Continue '+GAME_META[resume.game].name.toLowerCase();
  }
  function showWorld(id){
    stopVoice();currentWorld=WORLDS.find(w=>w.id===id)||WORLDS[0];
    setScreen('worldScreen');
    const w=currentWorld;
    setWorldColors($('worldIntro'),w);
    $('worldIntro').innerHTML='<div><h1>'+w.name+'</h1><p>'+w.description+'</p></div><img class="world-art" src="'+w.art[0]+'" alt="">';
    $('worldGames').innerHTML=w.games.map(id=>{
      const m=GAME_META[id],finished=profile.rounds[id]||0;
      const progress=profile.sessions[id]?'Continue': 'Play';
      return '<button class="game-card" data-game="'+id+'" aria-label="'+progress+' '+m.name+'">'+
        '<img class="game-art" src="'+m.art+'" alt=""><div class="game-card-foot"><div><h2>'+m.name+'</h2><p>'+m.description+'</p>'+(finished?'<p>★ '+finished+' round'+(finished===1?'':'s')+' completed</p>':'')+'</div><span class="play-chip">'+progress+' ▶</span></div></button>';
    }).join('');
  }
  const worldProgress=w=>w.games.filter(id=>profile.stickers[id]===true).length;
  const stampCount=()=>WORLDS.filter(w=>worldProgress(w)>0).length;
  function showPassport(){
    stopVoice();setScreen('passportScreen');
    $('passportCount').textContent=stampCount()+' of '+WORLDS.length+' stamps collected!';
    $('passportGrid').innerHTML=WORLDS.map(w=>{
      const n=worldProgress(w),earned=n>0;
      return '<button class="passport-stamp'+(earned?' earned':'')+'" data-passport="'+w.id+'" aria-label="Explore '+w.name+', '+n+' of '+w.games.length+' games completed"><div class="passport-circle"><img src="'+w.art[0]+'" alt="">'+(earned?'<span class="quest-star" aria-hidden="true">★</span>':'')+'</div><span>'+w.name+'</span><small>'+(earned?'Stamp earned!':'Discover me!')+'</small><div class="passport-meter" aria-hidden="true"><i style="--progress:'+Math.round(n/w.games.length*100)+'%"></i></div><small>'+n+' / '+w.games.length+' games</small></button>';
    }).join('');
    $('passportGrid').querySelectorAll('[data-passport]').forEach(el=>setWorldColors(el,WORLDS.find(w=>w.id===el.dataset.passport)));
  }
  function showAlbum(){
    stopVoice();setScreen('albumScreen');
    const n=GAMES.filter(g=>profile.stickers[g.id]).length;
    $('stickerCount').textContent=n+' of '+GAMES.length+' stickers collected!';
    $('stickerGrid').innerHTML=GAMES.map(g=>{
      const m=GAME_META[g.id],earned=profile.stickers[g.id]===true;
      return '<article class="sticker-card'+(earned?' earned':'')+'"><img src="'+m.art+'" alt="'+(earned?m.sticker:'Locked sticker')+'">'+
        '<strong>'+m.sticker+'</strong><span>'+(earned?'Collected!':'Play '+m.name.toLowerCase())+'</span></article>';
    }).join('');
  }
  function createRound(g){
    if(ADV.isAdventure(g))return ADV.createRound(g,countFor(g),mix);
    const keys=mix(Object.keys(g.items)).slice(0,countFor(g));
    const bodies=mix(keys);
    let heads=[];
    if(g.mode!=='tap'){
      heads=mix(keys);
      for(let i=0;i<12&&heads.some((k,j)=>k===bodies[j]);i++)heads=mix(keys);
      if(heads.some((k,j)=>k===bodies[j]))heads=[...bodies.slice(1),bodies[0]];
    }
    return {game:g.id,bodies,heads,done:[],taps:{}};
  }
  function saveRound(){
    if(!G||!S)return;
    profile.lastGame=G.id;
    if(!roundFinished&&S.done.length<S.bodies.length)profile.sessions[G.id]=copy(S);
    else delete profile.sessions[G.id];
    persist();
  }
  function openGame(id, fresh=false){
    const g=gameById(id);if(!g)return;
    stopVoice();clearTimeout(celebrationTimer);
    G=g;currentWorld=worldFor(id);
    const stored=profile.sessions[id];
    S=(!fresh&&validSession(G,stored))?copy(stored):createRound(G);
    roundFinished=false;newSticker=false;newWorldStamp=false;selected=null;drag=null;
    setScreen('gameScreen');
    $('gameBack').textContent='← '+currentWorld.name;
    $('gameTitle').textContent=g.title;
    $('hint').textContent=g.hint;
    $('gameStage').textContent=STAGE_BY_SIZE[ADV.isAdventure(G)?ADV.stageSize(G,S):S.bodies.length]||'Explorer';
    saveRound();render();tone(523,.14,'triangle');say(ADV.isAdventure(g)?ADV.prompt(g,S,profile.settings):g.hint);
  }
  const headImage=k=>'<img src="'+G.top(k)+'" alt="" draggable="false">';
  function stageWidth(){
    const [w,h]=G.ar.split('/').map(Number);
    return 'width:min(100%,'+((G.vh||26)*w/h).toFixed(2)+'vh);max-width:'+(G.max||230)+'px;aspect-ratio:'+G.ar;
  }
  function render(){
    const n=S.bodies.length,done=S.done.length,isEgg=G.mode==='tap',special=ADV.isAdventure(G);
    tray.hidden=isEgg||special;board.hidden=special;adventureBoard.hidden=!special;tray.style.setProperty('--items',n);
    board.style.setProperty('--columns',G.cols===2?2:n);
    board.style.setProperty('--small-columns',Math.min(2,n));
    $('pips').innerHTML=Array.from({length:n},(_,i)=>'<span class="pip'+(i<done?' done':'')+'">'+(i<done?'★':'')+'</span>').join('');
    $('pips').setAttribute('aria-label',done+' of '+n+' completed');
    $('roundCount').textContent=done+' / '+n;
    if(special){adventureBoard.className='adventure-board adventure-'+G.mode;adventureBoard.innerHTML=ADV.render(G,S,profile.settings,profile);$('hint').textContent=ADV.prompt(G,S,profile.settings);updateStars();return}
    if(isEgg){
      board.innerHTML=S.bodies.map(k=>{
        const t=S.taps[k]||0,st=t>=3?2:t>=2?1:0,a=G.items[k];
        return '<button class="col egg'+(t>=3?' done':'')+'" data-k="'+k+'" '+(t>=3?'disabled':'')+' aria-label="'+(t>=3?a.name:'Surprise egg, '+(3-t)+' taps to open')+'">'+
          '<div class="stage" style="'+stageWidth()+'"><img class="eggimg" src="'+G.img(k,st)+'" alt="" draggable="false"></div><span class="sign">'+a.name+'</span></button>';
      }).join('');
    }else{
      tray.innerHTML=S.heads.map(k=>{
        if(S.done.includes(k))return '<span aria-hidden="true"></span>';
        const a=G.items[k];
        return '<button class="piece" data-k="'+k+'" aria-pressed="false" aria-label="'+(a.food||a.name+' '+G.part)+'">'+headImage(k)+'</button>';
      }).join('');
      board.innerHTML=S.bodies.map(k=>{
        const d=S.done.includes(k),a=G.items[k];
        const sl='left:'+a.h[0]+'%;top:'+a.h[1]+'%;width:'+a.h[2]+'%;aspect-ratio:'+a.h[3];
        const body='left:'+a.b[0]+'%;top:'+a.b[1]+'%;width:'+a.b[2]+'%';
        return '<button type="button" class="col'+(d?' done':'')+'" data-k="'+k+'" '+(d?'disabled':'')+' aria-label="'+a.name+(d?', complete':', '+G.whole)+'">'+
          '<div class="stage" style="'+stageWidth()+'"><img class="body" src="'+G.bottom(k)+'" alt="" draggable="false" style="'+body+'"><div class="slot'+(d?' full':'')+(G.ghost?' ghost':'')+'" style="'+sl+'">'+(d?headImage(k):'<b aria-hidden="true">?</b>')+'</div></div><span class="sign">'+a.name+'</span></button>';
      }).join('');
    }
    updateStars();
  }
  function selectPiece(k){
    if(!S||S.done.includes(k)||roundFinished)return;
    const same=selected===k;
    tray.querySelectorAll('.piece').forEach(el=>{el.classList.remove('sel');el.setAttribute('aria-pressed','false')});
    selected=same?null:k;
    const el=tray.querySelector('[data-k="'+k+'"]');
    if(selected&&el){
      el.classList.add('sel');el.setAttribute('aria-pressed','true');
      const a=G.items[k];
      $('hint').textContent=G.tap?G.tap(a):'Now find the '+a.name.toLowerCase()+' '+G.whole+'!';
      tone(440,.07);
    }else $('hint').textContent=G.hint;
  }
  function returnPiece(k){
    selected=null;
    tray.querySelectorAll('.sel').forEach(el=>{el.classList.remove('sel');el.setAttribute('aria-pressed','false')});
    const el=tray.querySelector('[data-k="'+k+'"]');
    if(el){el.classList.remove('drag','back');el.style.transform='';void el.offsetWidth;el.classList.add('back')}
  }
  function spark(el){
    if(!el||motionOff())return;
    const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,colors=['#f67788','#ffd663','#73cc9d','#6ba9ed','#bc9ce8'];
    for(let i=0;i<12;i++){
      const p=document.createElement('i'),a=i/12*Math.PI*2,d=35+Math.random()*65;
      p.className='spark';p.style.cssText='left:'+cx+'px;top:'+cy+'px;background:'+colors[i%colors.length]+';--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px';
      document.body.append(p);setTimeout(()=>p.remove(),850);
    }
  }
  function completeRound(){
    if(roundFinished)return;
    roundFinished=true;
    profile.rounds[G.id]=(profile.rounds[G.id]||0)+1;
    newSticker=profile.stickers[G.id]!==true;
    newWorldStamp=worldProgress(worldFor(G.id))===0;
    profile.stickers[G.id]=true;delete profile.sessions[G.id];persist();
    celebrationTimer=setTimeout(showWin,['story','picnic','icecream','wash','house','train','pet','music','artist','routine','space','ocean','fossil','heroes','market','kitchen','clinic','garden','builder','driver','butterfly','treasure','robot','sky'].includes(G.mode)?1100:650);
  }
  function correct(k){
    S.done.push(k);profile.stars++;selected=null;
    saveRound();render();
    const c=board.querySelector('[data-k="'+k+'"]');
    if(c){c.classList.add('ok');spark(c)}
    [523,659,784].forEach((f,i)=>tone(f,.24,'triangle',i*.09));
    const a=G.items[k],message=G.cheer?G.cheer(a):['Great job!','Yes! That is right!','Super!','Well done!'][((S.done.length-1)%4)];
    $('hint').textContent=message;say(G.cheer?G.cheer(a):a.name+'!');
    if(S.done.length===S.bodies.length)completeRound();
  }
  function attempt(h,b){
    if(roundFinished||!S||S.done.includes(h)||S.done.includes(b)||activeScreen!=='gameScreen'){returnPiece(h);return}
    if(h===b){correct(h);return}
    const c=board.querySelector('[data-k="'+b+'"]');
    if(c){c.classList.remove('no');void c.offsetWidth;c.classList.add('no')}
    tone(349,.15,'sine');tone(440,.18,'sine',.1);
    $('hint').textContent='Almost! Try another one.';
    returnPiece(h);
  }
  function tapEgg(k){
    if(roundFinished||S.done.includes(k))return;
    const t=(S.taps[k]||0)+1;if(t>3)return;
    S.taps[k]=t;
    tone(275,.09,'triangle');if(t===2)tone(180,.13,'triangle',.1);
    if(t===3){correct(k);const el=board.querySelector('[data-k="'+k+'"] .eggimg');el?.classList.add('hatch');$('hint').textContent='It is a '+G.items[k].name.toLowerCase()+'!';return}
    saveRound();render();
    board.querySelector('[data-k="'+k+'"] .eggimg')?.classList.add(t===1?'wob':'wob2');
    $('hint').textContent=t===1?'Tap again!':'It is cracking! One more tap!';
  }
  function showWin(){
    if(activeScreen!=='gameScreen'||!roundFinished)return;
    const w=worldFor(G.id),next=w.games[w.games.indexOf(G.id)+1];
    $('winTitle').textContent='Wonderful!';
    $('winText').textContent=G.won+' You earned '+S.bodies.length+' stars this round.'+(newWorldStamp?' You collected a '+w.name+' passport stamp!':'');
    $('winSticker').hidden=!newSticker;
    if(newSticker)$('winSticker').innerHTML='<img src="'+GAME_META[G.id].art+'" alt=""><strong>New sticker!<br>'+GAME_META[G.id].sticker+'</strong>';
    $('nextGame').hidden=!next;
    if(next)$('nextGame').textContent='Next: '+GAME_META[next].name;
    if(!$('win').open)$('win').showModal();
    [523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',i*.11));say('Hooray! You did it!');
  }
  tray.addEventListener('pointerdown',e=>{
    const el=e.target.closest('.piece');if(!el||roundFinished||drag||(e.pointerType==='mouse'&&e.button!==0))return;
    e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}
    drag={el,k:el.dataset.k,x:e.clientX,y:e.clientY,moved:false,pointerId:e.pointerId};
  });
  function targetAt(x,y){
    for(const el of document.elementsFromPoint(x,y)){
      const c=el.closest?.('.col');if(c&&!c.disabled&&board.contains(c))return c;
    }return null;
  }
  tray.addEventListener('pointermove',e=>{
    if(!drag||drag.pointerId!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<8)return;
    drag.moved=true;drag.el.classList.add('drag');drag.el.classList.remove('sel');
    drag.el.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';
    const c=targetAt(e.clientX,e.clientY);
    board.querySelectorAll('.col').forEach(x=>x.classList.toggle('hot',x===c));
  });
  function dragEnd(e){
    if(!drag||drag.pointerId!==e.pointerId)return;
    const d=drag;drag=null;board.querySelectorAll('.hot').forEach(el=>el.classList.remove('hot'));
    if(e.type==='pointercancel'){returnPiece(d.k);return}
    if(!d.moved){selectPiece(d.k);return}
    const target=targetAt(e.clientX,e.clientY);
    if(target)attempt(d.k,target.dataset.k);else returnPiece(d.k);
  }
  tray.addEventListener('pointerup',dragEnd);tray.addEventListener('pointercancel',dragEnd);
  tray.addEventListener('click',e=>{const el=e.target.closest('.piece');if(el&&e.detail===0)selectPiece(el.dataset.k)});
  board.addEventListener('click',e=>{
    const el=e.target.closest('.col');if(!el||el.disabled)return;
    if(G.mode==='tap')tapEgg(el.dataset.k);else if(selected)attempt(selected,el.dataset.k);
  });
  adventureBoard.addEventListener('click',e=>{
    if(activeScreen!=='gameScreen'||!ADV.isAdventure(G)||roundFinished)return;
    const el=e.target.closest('[data-action]');if(!el||el.disabled||!adventureBoard.contains(el))return;
    const result=ADV.act(G,S,el.dataset.action,el.dataset.value,profile);
    if(result.ignored)return;
    if(result.sound){playAnimalSound(result.sound);return}
    if(result.notes&&!result.accepted){playNotes(result.notes);return}
    stopAnimalSound();
    if(result.wrong){
      el.classList.remove('no');void el.offsetWidth;el.classList.add('no');
      tone(349,.15,'sine');tone(440,.18,'sine',.1);
      $('hint').textContent=result.speech+' '+ADV.prompt(G,S,profile.settings);say(result.speech);return;
    }
    if(result.accepted){
      if(result.point)profile.stars++;
      saveRound();render();
      if(result.point){if(!result.notes)[523,659,784].forEach((f,i)=>tone(f,.22,'triangle',i*.08));spark(adventureBoard)}
      else tone(523,.12,'triangle');
      if(result.notes)playNotes(result.notes);else say(result.speech);
      if(S.done.length===S.bodies.length)completeRound();
    }
  });
  $('worldGrid').addEventListener('click',e=>{const el=e.target.closest('[data-world]');if(el){showWorld(el.dataset.world);tone(659,.14,'triangle')}});
  $('worldGames').addEventListener('click',e=>{const el=e.target.closest('[data-game]');if(el)openGame(el.dataset.game)});
  $('brand').addEventListener('click',showHome);
  $('worldBack').addEventListener('click',showHome);
  $('gameBack').addEventListener('click',()=>showWorld(currentWorld.id));
  $('albumButton').addEventListener('click',showAlbum);
  $('passportButton').addEventListener('click',showPassport);
  $('albumPassport').addEventListener('click',showPassport);
  $('passportBack').addEventListener('click',showHome);
  $('passportGrid').addEventListener('click',e=>{const el=e.target.closest('[data-passport]');if(el)showWorld(el.dataset.passport)});
  $('albumBack').addEventListener('click',showHome);
  $('continueButton').addEventListener('click',()=>{if(profile.lastGame)openGame(profile.lastGame)});
  $('listen').addEventListener('click',()=>{if(!G)return;const sound=ADV.soundFor(G,S),melody=ADV.melodyFor(G,S);if(melody&&profile.settings.sound)playNotes(melody);else if(sound&&profile.settings.sound)playAnimalSound(sound);else say(ADV.isAdventure(G)?ADV.prompt(G,S,profile.settings):G.hint,true)});
  $('playAgain').addEventListener('click',()=>openGame(G.id,true));
  $('nextGame').addEventListener('click',()=>{const games=worldFor(G.id).games;const id=games[games.indexOf(G.id)+1];if(id)openGame(id)});
  $('winWorld').addEventListener('click',showHome);
  $('win').addEventListener('cancel',e=>{e.preventDefault();showHome()});
  const phrases=['Hi, little explorer!','Banana dance! Ha ha!','I wonder what is inside that egg!','You are my adventure buddy!','Let us find something surprising!'];
  let phraseIndex=0;
  $('felixButton').addEventListener('click',()=>{
    const message=phrases[phraseIndex++%phrases.length];
    $('felixMessage').textContent=message;say(message);tone(784,.16,'triangle');
    const el=$('felixButton');el.classList.remove('happy');void el.offsetWidth;el.classList.add('happy');
    spark(el);
  });
  let gateResult=0;
  $('parentsButton').addEventListener('click',()=>{
    stopVoice();
    const a=5+Math.random()*5|0,b=3+Math.random()*5|0;gateResult=a+b;
    $('gateQuestion').textContent=a+' + '+b+' = ?';$('gateAnswer').value='';$('gateError').textContent='';
    $('parentGate').showModal();$('gateAnswer').focus();
  });
  $('gateForm').addEventListener('submit',e=>{
    e.preventDefault();
    if(Number($('gateAnswer').value)!==gateResult){$('gateError').textContent='Please try again.';$('gateAnswer').select();return}
    $('parentGate').close();
    $('difficulty').value=profile.settings.difficulty;
    for(const k of ['sound','voice','lessMotion'])$(k).checked=profile.settings[k];
    $('installHelp').hidden=true;
    $('parentSettings').showModal();
  });
  $('gateCancel').addEventListener('click',()=>$('parentGate').close());
  $('difficulty').addEventListener('change',e=>{profile.settings.difficulty=e.target.value;persist();$('homeStage').textContent=homeStage()});
  for(const k of ['sound','voice','lessMotion'])$(k).addEventListener('change',e=>{
    profile.settings[k]=e.target.checked;persist();applyMotion();if(k==='voice'&&!e.target.checked)stopVoice();
    if(k==='sound'){if(!e.target.checked)stopAnimalSound();if(activeScreen==='gameScreen'&&['safari','music'].includes(G?.mode))render()}
  });
  $('settingsDone').addEventListener('click',()=>$('parentSettings').close());
  $('resetProgress').addEventListener('click',()=>{
    if(!confirm('Reset all saved stars, stickers, games, Felix’s care history, room, saved pictures, plant collection and creative designs/collections on this device? This cannot be undone.'))return;
    const settings=profile.settings;profile=freshProfile();profile.settings=settings;G=null;S=null;persist();$('parentSettings').close();showHome();
  });
  let installPrompt=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
  window.addEventListener('appinstalled',()=>{$('installHelp').textContent='Felix World is installed!';$('installHelp').hidden=false;installPrompt=null});
  $('installButton').addEventListener('click',async()=>{
    if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){
      $('installHelp').textContent='Felix World is already installed.';$('installHelp').hidden=false;return;
    }
    if(installPrompt){try{await installPrompt.prompt();await installPrompt.userChoice}catch(e){}installPrompt=null;return}
    const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    $('installHelp').textContent=ios?'Open in Safari, tap Share, then Add to Home Screen.':'Open in Chrome or your phone browser, tap the menu, then Install app or Add to Home screen.';
    $('installHelp').hidden=false;
  });
  if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
  applyMotion();showHome();
})();
