// Phase 5: recognize cartoon expressions, sort colors, make pictures, and tell a morning story.
(() => {
  const art=k=>'img/learn/'+k+'.webp';
  const feelings={
    happy:{name:'Happy',line:'A smile can show happiness. All feelings are welcome.'},
    sad:{name:'Sad',line:'Sometimes we feel sad. A trusted grown-up can help.'},
    surprised:{name:'Surprised',line:'Something unexpected can make us feel surprised!'},
    angry:{name:'Angry',line:'It is okay to feel angry. A calm breath or asking for help can be useful.'}
  };
  const colors={
    red:{name:'Red',object:'Apple',hex:'#e84443'},
    yellow:{name:'Yellow',object:'Sun',hex:'#ffd64f'},
    blue:{name:'Blue',object:'Kite',hex:'#369ce8'},
    green:{name:'Green',object:'Leaf',hex:'#68b64f'}
  };
  const stickers={butterfly:{name:'Butterfly'},rainbow:{name:'Rainbow'},flower:{name:'Flower'},heart:{name:'Heart'}};
  const routine={
    wake:{name:'Wake up',line:'Felix wakes up in his cozy bed!'},
    brush:{name:'Brush teeth',line:'Felix brushes his teeth!'},
    wash:{name:'Wash hands',line:'Felix washes his hands!'},
    dress:{name:'Get dressed',line:'Felix is dressed and ready to play!'}
  };
  const backgrounds={
    sky:{name:'Blue sky',color:'#dcf2ff'},
    sunshine:{name:'Sunshine',color:'#fff2c1'},
    meadow:{name:'Meadow',color:'#dff4d8'},
    pink:{name:'Pink',color:'#fbe2f0'}
  };
  const games=[
    {id:'feelings',mode:'feelings',title:'Feeling faces!',hint:'Look at Felix’s face. Find the matching expression.',won:'You explored different feelings with Felix!',items:feelings},
    {id:'colors',mode:'colors',title:'Color garden!',hint:'Find the object that matches the color.',won:'You found all the colors!',items:colors},
    {id:'artist',mode:'artist',title:'Little artist!',hint:'Pick a sticker and tap the picture to place it.',won:'Your wonderful picture is saved!',items:stickers},
    {id:'routine',mode:'routine',title:'Felix’s morning!',hint:'Follow the pictures in Felix’s morning story.',won:'Felix is ready for another adventure!',items:routine}
  ];
  const meta={
    feelings:{name:'Feeling faces',description:'Discover Felix’s happy, sad, surprised and angry faces',art:art('happy'),sticker:'Feelings friend'},
    colors:{name:'Color garden',description:'Match colorful objects to their colors',art:art('red'),sticker:'Color explorer'},
    artist:{name:'Little artist',description:'Create colorful sticker pictures and keep a gallery',art:art('rainbow'),sticker:'Little artist'},
    routine:{name:'Felix’s morning',description:'Put the morning story pictures in order',art:art('brush'),sticker:'Morning helper'}
  };
  const keys=o=>Object.keys(o), own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  const modes=new Set(games.map(g=>g.mode)), isAdventure=g=>!!g&&modes.has(g.mode);
  const ids=n=>Array.from({length:n},(_,i)=>'step-'+i);
  const eachUnique=(a,known,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(k=>known.includes(k));
  const scenario=n=>n===2?['wake','dress']:n===3?['wake','brush','dress']:['wake','brush','wash','dress'];
  const done=s=>s.done.length===s.bodies.length, next=s=>s.order?.[s.done.length];
  const validPosition=p=>Number.isInteger(p)&&p>=0&&p<6;
  const validPlacements=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(p=>p&&validPosition(p.pos)&&own(stickers,p.sticker))&&new Set(a.map(p=>p.pos)).size===n;
  function validateGallery(value){
    if(!Array.isArray(value))return [];
    return value.filter(p=>p&&own(backgrounds,p.background)&&Array.isArray(p.placements)&&[2,3,4].includes(p.placements.length)&&validPlacements(p.placements,p.placements.length))
      .slice(-3).map(p=>({background:p.background,placements:p.placements.map(x=>({pos:x.pos,sticker:x.sticker}))}));
  }
  function createRound(g,size,mix){
    const n=Math.max(2,Math.min(4,size));
    if(g.mode==='artist')return {game:g.id,bodies:ids(n),heads:[],done:[],taps:{},challengeSize:n,background:'sky',selected:null,placements:[]};
    const order=g.mode==='routine'?scenario(n):mix(keys(g.items)).slice(0,n);
    return {game:g.id,bodies:[...order],heads:[],done:[],taps:{},challengeSize:n,order,choices:mix(order)};
  }
  function validate(g,s){
    if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length||!Array.isArray(s.done)||s.done.length>=s.bodies.length||!s.done.every((k,i)=>k===s.bodies[i]))return false;
    const n=s.challengeSize;
    if(g.mode==='artist')return s.bodies.length===n&&ids(n).every((k,i)=>k===s.bodies[i])&&own(backgrounds,s.background)&&(s.selected===null||own(stickers,s.selected))&&validPlacements(s.placements,s.done.length);
    const known=keys(g.items);
    if(!eachUnique(s.bodies,known,n)||!eachUnique(s.order,known,n)||!s.order.every((k,i)=>k===s.bodies[i])||!eachUnique(s.choices,s.order,n))return false;
    return g.mode!=='routine'||scenario(n).every((k,i)=>k===s.order[i]);
  }
  const stageSize=(g,s)=>s.challengeSize;
  function prompt(g,s){
    if(done(s))return g.won;
    const k=next(s);
    if(g.mode==='feelings')return 'Find the '+feelings[k].name.toLowerCase()+' face!';
    if(g.mode==='colors')return 'Find the '+colors[k].name.toLowerCase()+' object!';
    if(g.mode==='routine')return 'What happens next in Felix’s story? '+routine[k].name+'!';
    return s.selected?'Tap an empty space to place your '+stickers[s.selected].name.toLowerCase()+'!':'Choose a sticker to make your picture!';
  }
  const img=(src,cls='',alt='')=>'<img src="'+src+'" draggable="false" class="'+cls+'" alt="'+alt+'">';
  const button=(action,value,label,content,cls='',disabled=false,pressed=null)=>'<button type="button" class="adventure-choice '+cls+'" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(pressed!==null?'aria-pressed="'+pressed+'" ':'')+(disabled?'disabled':'')+'>'+content+'</button>';
  const star='<b class="learning-star" aria-hidden="true">★</b>';
  function artGrid(s,interactive){
    return '<div class="artist-paper'+(interactive?'':' miniature')+'" style="--paper:'+backgrounds[s.background].color+'">'+Array.from({length:6},(_,pos)=>{
      const p=s.placements.find(x=>x.pos===pos),contents=p?img(art(p.sticker),'',stickers[p.sticker].name):interactive?'<span aria-hidden="true">+</span>':'';
      return interactive?button('place',String(pos),p?'Placed '+stickers[p.sticker].name:'Place sticker in space '+(pos+1),contents,'paper-cell'+(p?' filled':''),!!p||done(s)||!s.selected):'<div class="mini-cell">'+contents+'</div>';
    }).join('')+'</div>';
  }
  function render(g,s,settings={},profile={}){
    const k=next(s);
    if(g.mode==='feelings'){
      const target=k?'<div class="feeling-picture">'+img(art(k))+'<strong>'+feelings[k].name+'</strong></div>':'<strong>All feelings are welcome!</strong>';
      return '<div class="feeling-stage"><div>'+target+'</div><p>All feelings are okay. Let’s find the matching face.</p></div><div class="learning-choices" style="--choice-count:'+s.choices.length+'">'+s.choices.map(v=>button('feeling',v,feelings[v].name,img(art(v))+'<span>'+feelings[v].name+'</span>'+(s.done.includes(v)?star:''),'learning-choice',s.done.includes(v))).join('')+'</div>';
    }
    if(g.mode==='colors'){
      return '<div class="color-stage">'+(k?'<div class="paint-drop" style="--paint:'+colors[k].hex+'"></div><strong>'+colors[k].name+'</strong>':'<strong>Wonderful colors!</strong>')+'</div><div class="learning-choices" style="--choice-count:'+s.choices.length+'">'+s.choices.map(v=>button('color',v,colors[v].name+' '+colors[v].object,img(art(v))+'<span>'+colors[v].object+'</span>'+(s.done.includes(v)?star:''),'learning-choice',s.done.includes(v))).join('')+'</div>';
    }
    if(g.mode==='routine'){
      return '<div class="morning-stage"><strong>Felix’s morning story</strong><div class="morning-strip" style="--choice-count:'+s.order.length+'">'+s.order.map((v,i)=>'<div class="morning-step'+(i===s.done.length?' next':'')+'">'+img(art(v))+'<small>'+(i+1)+'. '+routine[v].name+'</small>'+(i<s.done.length?star:'')+'</div>').join('')+'</div></div><div class="learning-choices" style="--choice-count:'+s.choices.length+'">'+s.choices.map(v=>button('morning',v,routine[v].name,img(art(v))+'<span>'+routine[v].name+'</span>'+(s.done.includes(v)?star:''),'learning-choice',s.done.includes(v))).join('')+'</div>';
    }
    const gallery=validateGallery(profile.gallery);
    return '<div class="artist-stage"><div class="artist-tools"><div class="artist-colors" aria-label="Paper color">'+keys(backgrounds).map(v=>button('paper',v,backgrounds[v].name,'<i style="--paper:'+backgrounds[v].color+'"></i>','paper-color'+(s.background===v?' current':''),done(s),s.background===v)).join('')+'</div><span>'+s.placements.length+' / '+s.challengeSize+' stickers</span></div>'+artGrid(s,true)+'<div class="artist-stickers" style="--choice-count:4">'+keys(stickers).map(v=>button('sticker',v,stickers[v].name,img(art(v)),'stamp-choice'+(s.selected===v?' chosen':''),done(s),s.selected===v)).join('')+'</div></div>'+
     (gallery.length?'<section class="artist-gallery"><h2>My saved pictures</h2><div class="gallery-list">'+gallery.map((p,i)=>'<div class="gallery-card" aria-label="Saved picture '+(i+1)+'">'+artGrid(p,false)+'</div>').join('')+'</div></section>':'');
  }
  function act(g,s,action,value,profile={}){
    if(done(s))return {ignored:true};
    if(g.mode==='artist'){
      if(action==='paper'&&own(backgrounds,value)){s.background=value;return {accepted:true,point:false,speech:''}}
      if(action==='sticker'&&own(stickers,value)){s.selected=value;return {accepted:true,point:false,speech:''}}
      const pos=Number(value);
      if(action!=='place'||!validPosition(pos)||String(pos)!==value||!own(stickers,s.selected)||s.placements.some(p=>p.pos===pos))return {ignored:true};
      s.placements.push({pos,sticker:s.selected});s.done.push(s.bodies[s.done.length]);s.selected=null;
      if(done(s))profile.gallery=validateGallery([...(profile.gallery||[]),{background:s.background,placements:s.placements}]);
      return {accepted:true,point:true,speech:done(s)?'Beautiful! Your picture is saved.':'Lovely sticker! Choose another one.'};
    }
    const expected={feelings:'feeling',colors:'color',routine:'morning'}[g.mode];
    if(action!==expected||!s.choices.includes(value)||s.done.includes(value))return {ignored:true};
    if(value!==next(s))return {wrong:true,speech:g.mode==='feelings'?'Look for the matching face.':g.mode==='colors'?'Try another color.':'Follow Felix’s story pictures.'};
    s.done.push(value);
    const speech=g.mode==='feelings'?feelings[value].line:g.mode==='colors'?colors[value].name+' '+colors[value].object.toLowerCase()+'!':routine[value].line;
    return {accepted:true,point:true,speech};
  }
  window.FELIX_LEARNING_PLAY={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act,validateGallery};
})();
