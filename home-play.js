// Gentle care, visible melody patterns, train sequences, and a permanent creative room.
(() => {
  const art=k=>'img/home/'+k+'.webp';
  const care={
    banana:{name:'Banana',ask:'Felix would love a snack. Find his banana!',cheer:'Yummy banana! Thank you!'},
    soap:{name:'Soap',ask:'Time for a bubble bath. Find the soap!',cheer:'Bubbles! All nice and clean!'},
    brush:{name:'Brush',ask:'Let us brush Felix’s fur. Find the brush!',cheer:'So soft and tidy!'},
    teddy:{name:'Teddy',ask:'Felix would love a cuddle. Find his teddy!',cheer:'A lovely big hug!'}
  };
  const music={
    xylophone:{name:'Xylophone',hz:523,color:'mint',symbol:'♪'},
    drum:{name:'Drum',hz:330,color:'rose',symbol:'●'},
    bell:{name:'Bell',hz:784,color:'sun',symbol:'★'},
    maracas:{name:'Maracas',hz:440,color:'lilac',symbol:'◆'}
  };
  const wagons={
    green:{name:'Green wagon',asset:'green-wagon',symbol:'●'},
    red:{name:'Red wagon',asset:'red-wagon',symbol:'★'},
    purple:{name:'Purple wagon',asset:'purple-wagon',symbol:'◆'},
    blue:{name:'Blue wagon',asset:'purple-wagon',symbol:'■'}
  };
  const furniture={bed:{name:'Bed'},rug:{name:'Rug'},lamp:{name:'Lamp'},plant:{name:'Plant'}};
  const styles=[
    {id:'original',name:'Sunny',swatch:'#ffc565',stars:0},
    {id:'mint',name:'Mint',swatch:'#87d6b0',stars:0},
    {id:'berry',name:'Berry',swatch:'#f2a6d1',stars:12},
    {id:'ocean',name:'Ocean',swatch:'#90baf1',stars:24}
  ];
  const keys=o=>Object.keys(o);
  const ids=styles.map(x=>x.id);
  const games=[
    {id:'pet',mode:'pet',title:'My Felix!',hint:'Take care of your monkey friend.',won:'Felix loved playing with you!',items:care},
    {id:'music',mode:'music',title:'Music Land!',hint:'Listen and play the picture melody.',won:'You made a wonderful little tune!',items:music},
    {id:'train',mode:'train',title:'Magic Train!',hint:'Put the wagons in the right order.',won:'All aboard! The magic train is ready!',items:wagons},
    {id:'house',mode:'house',title:'Felix’s house!',hint:'Choose colors to decorate your room.',won:'Felix loves his beautiful room!',items:furniture}
  ];
  const meta={
    pet:{name:'My Felix',description:'Feed, wash, brush and cuddle your monkey',art:art('teddy'),sticker:'Felix’s teddy'},
    music:{name:'Music Land',description:'Copy cheerful instrument patterns',art:art('xylophone'),sticker:'Music maker'},
    train:{name:'Magic Train',description:'Build the wagon pattern and go aboard',art:art('locomotive'),sticker:'Magic train'},
    house:{name:'Felix’s house',description:'Decorate and keep your own colorful room',art:art('bed'),sticker:'Cozy home'}
  };
  const mode=new Set(games.map(g=>g.mode));
  const isAdventure=g=>!!g&&mode.has(g.mode);
  const validUnique=(list,known,n)=>Array.isArray(list)&&list.length===n&&new Set(list).size===n&&list.every(k=>known.includes(k));
  const steps=n=>Array.from({length:n},(_,i)=>'step-'+i);
  const prefRoom=()=>({bed:'original',rug:'original',lamp:'original',plant:'original'});
  function validateRoom(r,stars){
    const out=prefRoom();for(const k of keys(out)){const style=styles.find(s=>s.id===r?.[k]);if(style&&style.stars<=stars)out[k]=style.id}
    return out;
  }
  function createRound(g,size,mix){
    const n=Math.max(2,Math.min(4,size));
    if(g.mode==='music'||g.mode==='train'){
      const choices=mix(keys(g.items)).slice(0,n);
      // A fresh sequence can include repeated notes/wagons; step IDs stay unique.
      const order=Array.from({length:n},(_,i)=>i===0?choices[0]:mix(choices)[0]);
      return {game:g.id,bodies:steps(n),heads:[],done:[],taps:{},challengeSize:n,choices,order};
    }
    const choices=mix(keys(g.items)).slice(0,n);
    const order=g.mode==='house'?keys(furniture):mix(choices);
    return {game:g.id,bodies:order,heads:[],done:[],taps:{},challengeSize:n,choices: g.mode==='house'?keys(furniture):choices,order};
  }
  function validate(g,s){
    if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done)||!Array.isArray(s.order)||s.done.length>=s.bodies.length||!s.done.every((k,i)=>k===s.bodies[i]))return false;
    const n=s.challengeSize;
    if(g.mode==='house')return s.bodies.length===4&&keys(furniture).every((k,i)=>k===s.bodies[i]&&k===s.order[i])&&validUnique(s.choices,keys(furniture),4)&&s.order.length===4;
    if(!validUnique(s.choices,keys(g.items),n)||s.order.length!==n)return false;
    if(g.mode==='pet')return validUnique(s.bodies,s.choices,n)&&s.order.every((k,i)=>k===s.bodies[i]);
    return s.bodies.length===n&&steps(n).every((k,i)=>k===s.bodies[i])&&s.order.every(k=>s.choices.includes(k));
  }
  const stageSize=(g,s)=>s.challengeSize;
  const index=s=>s.done.length;
  const goal=s=>s.order[index(s)];
  const complete=s=>index(s)===s.bodies.length;
  const image=(src,cls='',alt='')=>'<img src="'+src+'" class="'+cls+'" alt="'+alt+'" draggable="false">';
  const button=(action,value,label,body,cls='',disabled=false)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+body+'</button>';
  const mark=()=>'<span class="home-tick" aria-hidden="true">★</span>';
  function prompt(g,s){
    if(complete(s))return g.won;
    if(g.mode==='pet')return care[goal(s)].ask;
    if(g.mode==='music')return 'Play the next picture: '+music[goal(s)].name+'!';
    if(g.mode==='train')return 'Find the next wagon: '+wagons[goal(s)].name.toLowerCase()+'.';
    return 'Choose a color for the '+furniture[goal(s)].name.toLowerCase()+'!';
  }
  const note=k=>({hz:music[k].hz,type:k==='drum'?'triangle':k==='maracas'?'sine':'triangle',duration:k==='bell'?.34:.19});
  const melodyFor=(g,s)=>g.mode==='music'?s.order.map(note):null;
  function wagon(k,cls=''){
    const w=wagons[k];return '<span class="wagon '+k+' '+cls+'">'+image(art(w.asset))+'<b aria-hidden="true">'+w.symbol+'</b></span>';
  }
  function render(g,s,settings={},profile={}){
    const n=index(s),target=goal(s);
    if(g.mode==='pet'){
      const count=profile.careCount||0;
      const task=target?'<div class="care-target">'+image(art(target))+'<strong>'+care[target].name+'</strong></div>':'<div class="care-target">All done! ❤</div>';
      return '<div class="care-stage"><div class="care-scene"><span class="care-hearts" aria-hidden="true">♥ ♥ ♥</span>'+image('img/e-monkey.webp','care-felix')+'<div class="care-label">My Felix · '+count+' caring moments</div></div>'+task+'</div>'+
        '<div class="home-choice-grid" style="--home-count:'+s.choices.length+'">'+s.choices.map(k=>button('care',k,care[k].name,image(art(k))+'<span>'+care[k].name+'</span>'+ (s.done.includes(k)?mark():''),'home-choice'+(s.done.includes(k)?' placed':''),s.done.includes(k))).join('')+'</div>';
    }
    if(g.mode==='music'){
      const pattern=s.order.map((k,i)=>'<div class="pattern-tile '+music[k].color+(i===n?' next':'')+(i<n?' played':'')+'">'+image(art(k))+'<b>'+music[k].symbol+'</b>'+(i<n?mark():'')+'</div>').join('');
      return '<div class="melody-stage"><div class="home-stage-head"><strong>Follow the tune</strong>'+button('melody','play','Play the tune','♫ Listen','melody-listen',!settings.sound)+'</div><div class="pattern-row" style="--home-count:'+s.order.length+'">'+pattern+'</div>'+(settings.sound?'':'<p>Sound is off. Follow the pictures!</p>')+'</div>'+
       '<div class="home-choice-grid" style="--home-count:'+s.choices.length+'">'+s.choices.map(k=>button('note',k,music[k].name,image(art(k))+'<span>'+music[k].name+'</span>','home-choice '+music[k].color,complete(s))).join('')+'</div>';
    }
    if(g.mode==='train'){
      const pattern=s.order.map((k,i)=>'<div class="pattern-tile '+(i===n?'next':'')+'">'+wagon(k)+'</div>').join('');
      const cars=s.order.map((k,i)=>i<n?wagon(k,'attached'):'<span class="empty-wagon" aria-label="Empty wagon slot">?</span>').join('');
      return '<div class="train-stage"><strong>Copy this train</strong><div class="pattern-row" style="--home-count:'+s.order.length+'">'+pattern+'</div><div class="train-track">'+image(art('locomotive'),'engine')+cars+'</div></div>'+
        '<div class="home-choice-grid" style="--home-count:'+s.choices.length+'">'+s.choices.map(k=>button('wagon',k,wagons[k].name,wagon(k)+'<span>'+wagons[k].name+'</span>','home-choice',complete(s))).join('')+'</div>';
    }
    const room=validateRoom(profile.room,profile.stars||0), colors=styles.map(c=>{
      const locked=(profile.stars||0)<c.stars;
      return button('decorate',c.id,locked?c.name+' unlocks at '+c.stars+' stars':c.name+' color','<i class="color-swatch" style="--swatch:'+c.swatch+'"></i><span>'+c.name+'</span>'+(locked?'<small>★ '+c.stars+'</small>':''),'color-choice'+(locked?' locked':''),locked||complete(s));
    }).join('');
    return '<div class="room-stage"><div class="room-window"><i></i><i></i></div><div class="room-floor"></div>'+
      keys(furniture).map(k=>'<div class="room-furniture room-'+k+' theme-'+room[k]+(k===target?' current':'')+'">'+image(art(k), '',furniture[k].name)+'</div>').join('')+
      image('img/e-monkey.webp','room-felix')+'<div class="room-tag">My room</div></div><div class="room-controls"><strong>'+(target?'Decorate the '+furniture[target].name.toLowerCase():'Beautiful room!')+'</strong><div class="room-palette">'+colors+'</div><p>New colors unlock with stars. Your room stays saved.</p></div>';
  }
  function act(g,s,action,value,profile={}){
    if(complete(s))return {ignored:true};
    const target=goal(s);
    if(g.mode==='music'&&action==='melody'&&value==='play')return {notes:melodyFor(g,s)};
    if(g.mode==='pet'&&action==='care'&&s.choices.includes(value)){
      if(s.done.includes(value))return {ignored:true};
      if(value!==target)return {wrong:true,speech:'Try another caring object.'};
      s.done.push(s.bodies[index(s)]);
      profile.careCount=(profile.careCount||0)+1;
      return {accepted:true,point:true,speech:care[value].cheer};
    }
    if(g.mode==='music'&&action==='note'&&s.choices.includes(value)){
      if(value!==target)return {wrong:true,speech:'Try the highlighted instrument.'};
      s.done.push(s.bodies[index(s)]);return {accepted:true,point:true,speech:'',notes:[note(value)]};
    }
    if(g.mode==='train'&&action==='wagon'&&s.choices.includes(value)){
      if(value!==target)return {wrong:true,speech:'Try another wagon.'};
      s.done.push(s.bodies[index(s)]);return {accepted:true,point:true,speech:complete(s)?'Choo choo!':'Great! One more wagon.'};
    }
    if(g.mode==='house'&&action==='decorate'&&ids.includes(value)){
      const style=styles.find(c=>c.id===value);
      if((profile.stars||0)<style.stars)return {ignored:true};
      profile.room=validateRoom(profile.room,profile.stars||0);profile.room[target]=value;
      s.done.push(s.bodies[index(s)]);
      return {accepted:true,point:true,speech:'Lovely '+style.name.toLowerCase()+' color!'};
    }
    return {ignored:true};
  }
  window.FELIX_HOME_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act,melodyFor,validateRoom,prefRoom};
})();
