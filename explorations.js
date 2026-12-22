// Phase 3 activities. State mutations are intentional and the host handles persistence/rewards.
(() => {
  'use strict';
  const art=k=>'img/play/'+k+'.webp';
  const animals={
    dog:{name:'Dog',img:art('dog'),call:'Woof woof!'},
    cat:{name:'Cat',img:art('cat'),call:'Meow!'},
    duck:{name:'Duck',img:art('duck'),call:'Quack quack!'},
    cow:{name:'Cow',img:art('cow'),call:'Moo!'}
  };
  const vehicles={
    car:{name:'Blue car',img:art('car')},bus:{name:'School bus',img:art('bus')},
    firetruck:{name:'Fire truck',img:art('firetruck')},van:{name:'Green van',img:art('van')}
  };
  const flavors={
    strawberry:{name:'Strawberry',img:art('strawberry')},
    vanilla:{name:'Vanilla',img:art('vanilla')},
    chocolate:{name:'Chocolate',img:art('chocolate')},
    mint:{name:'Mint',img:art('mint')}
  };
  const picnic={
    basket:{name:'Picnic basket',img:art('basket')},blanket:{name:'Picnic blanket',img:art('blanket')},
    sandwich:{name:'Sandwich',img:art('sandwich')},bottle:{name:'Water bottle',img:art('bottle')}
  };
  const games=[
    {id:'safari',mode:'safari',title:'Animal sound safari!',hint:'Listen to an animal and find its picture.',won:'You met all the animals!',items:animals},
    {id:'wash',mode:'wash',title:'Car wash!',hint:'Help wash each muddy vehicle.',won:'The vehicles are sparkling clean!',items:vehicles},
    {id:'icecream',mode:'icecream',title:'Ice cream shop!',hint:'Make Felix a delicious ice cream.',won:'A wonderful ice cream, made by you!',items:flavors,maxChoices:4},
    {id:'picnic',mode:'picnic',title:"Felix's picnic!",hint:'Help Felix pack for a picnic.',won:'The picnic is ready! Let us enjoy it!',items:{basket:{name:'Find the basket'},sandwiches:{name:'Pack sandwiches'},blanket:{name:'Find the blanket'}},maxChoices:4}
  ];
  const meta={
    safari:{name:'Animal sound safari',description:'Listen and choose the animal',art:art('dog'),sticker:'Puppy'},
    wash:{name:'Car wash',description:'Scrub, rinse and dry vehicles',art:art('car'),sticker:'Shiny blue car'},
    icecream:{name:'Ice cream shop',description:'Stack scoops and add toppings',art:art('sundae'),sticker:'Ice cream'},
    picnic:{name:"Felix's picnic",description:'Pack for a three-step adventure',art:art('basket'),sticker:'Picnic basket'}
  };
  const modes=new Set(['safari','wash','icecream','picnic']);
  const isAdventure=g=>g&&modes.has(g.mode);
  const uniq=a=>new Set(a).size===a.length;
  const keys=(a,known,n)=>Array.isArray(a)&&a.length===n&&uniq(a)&&a.every(k=>known.includes(k));
  const done=s=>s.done.length===s.bodies.length;
  const target=s=>s.order.find(k=>!s.done.includes(k));
  const current=s=>s.bodies[s.done.length];
  const stageSize=(g,s)=>s.challengeSize;
  const prefix=(a,b)=>Array.isArray(a)&&a.every((v,i)=>v===b[i]);
  function createRound(g,size,mix){
    const n=Math.max(2,Math.min(4,size));
    if(g.mode==='picnic'){
      const order=['basket','sandwiches','blanket'],options={};
      for(const k of ['basket','blanket'])options[k]=mix([k,...mix(Object.keys(picnic).filter(x=>x!==k)).slice(0,n-1)]);
      return {game:g.id,bodies:order,heads:[],done:[],taps:{},challengeSize:n,packed:0,options};
    }
    const chosen=mix(Object.keys(g.items)).slice(0,n),order=mix(chosen);
    if(g.mode==='icecream')return {game:g.id,bodies:[...order,'topping'],heads:[],done:[],taps:{},challengeSize:n,order,choices:mix(chosen),topping:null};
    return {game:g.id,bodies:chosen,heads:[],done:[],taps:{},challengeSize:n,order,hintVisible:false,washStage:'scrub',cleaned:[]};
  }
  function validate(g,s){
    if(!s||s.game!==g.id||![2,3,4].includes(s.challengeSize)||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length!==0||!Array.isArray(s.done)||s.done.length>=s.bodies.length||!uniq(s.done))return false;
    const n=s.challengeSize;
    if(g.mode==='picnic'){
      const order=['basket','sandwiches','blanket'];
      if(s.bodies.length!==3||!prefix(s.bodies,order)||!prefix(s.done,order)||!Number.isInteger(s.packed)||s.packed<0||s.packed>n)return false;
      if((s.packed===n)!==s.done.includes('sandwiches')||(!s.done.length&&s.packed!==0))return false;
      return ['basket','blanket'].every(k=>keys(s.options?.[k],Object.keys(picnic),n)&&s.options[k].includes(k));
    }
    if(g.mode==='icecream'){
      return keys(s.order,Object.keys(flavors),n)&&keys(s.choices,s.order,n)&&s.bodies.length===n+1&&prefix(s.bodies,[...s.order,'topping'])&&prefix(s.done,s.bodies)&&s.topping===null;
    }
    if(!keys(s.bodies,Object.keys(g.items),n)||!keys(s.order,s.bodies,n)||!prefix(s.done,s.order))return false;
    if(g.mode==='safari')return typeof s.hintVisible==='boolean';
    if(!['scrub','rinse','dry'].includes(s.washStage)||!Array.isArray(s.cleaned)||!uniq(s.cleaned)||s.cleaned.some(x=>!Number.isInteger(x)||x<0||x>=n))return false;
    return s.washStage==='scrub'?s.cleaned.length<n:s.cleaned.length===n;
  }
  function prompt(g,s,settings={}){
    if(done(s))return g.won;
    if(g.mode==='safari')return s.hintVisible||settings.sound===false?'Find the animal in the picture.':'Listen to the sound. Which animal makes it?';
    if(g.mode==='wash')return s.washStage==='scrub'?'Scrub the muddy spots on the '+vehicles[target(s)].name.toLowerCase()+'!':s.washStage==='rinse'?'Rinse away the bubbles!':'Dry the vehicle with the towel!';
    if(g.mode==='icecream')return current(s)==='topping'?'Choose a topping for your ice cream!':'Add a scoop of '+flavors[current(s)].name.toLowerCase()+'!';
    return current(s)==='basket'?'Find the picnic basket!':current(s)==='sandwiches'?'Pack '+s.challengeSize+' sandwiches!':'Find the picnic blanket!';
  }
  function soundFor(g,s){
    if(g.mode!=='safari'||done(s))return null;
    const k=target(s);return {url:'audio/safari/'+k+'.mp3',fallback:animals[k].call};
  }
  const img=(src,cls='',alt='')=>'<img class="'+cls+'" src="'+src+'" alt="'+alt+'" draggable="false">';
  const btn=(action,value,label,contents,cls='',disabled=false)=>'<button class="adventure-choice '+cls+'" type="button" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+contents+'</button>';
  const clue=(label,src)=>'<div class="adventure-target"><span>'+label+'</span>'+img(src,'target-picture')+'</div>';
  const card=(action,k,info,cls='',disabled=false,contents='')=>btn(action,k,info.name,img(info.img,'explore-card-art')+'<span>'+info.name+'</span>'+contents,'explore-card '+cls,disabled);
  function render(g,s,settings={}){
    const n=s.challengeSize;
    if(g.mode==='safari'){
      if(done(s))return '<div class="explore-finale">'+img(art('dog'),'finale-art')+'<h2>Wonderful listening!</h2></div>';
      const k=target(s),visible=s.hintVisible||settings.sound===false;
      const sound=settings.sound===false?'<div class="quiet-hint">Sound is off. Use the picture clue!</div>':btn('listen','sound','Play the mystery animal sound','<span class="sound-symbol" aria-hidden="true">🔊</span><strong>Play sound</strong>','sound-button');
      const hint=visible?clue('Who makes this sound?',animals[k].img):btn('hint','picture','Show a picture hint','<span aria-hidden="true">💡</span> Picture hint','hint-button');
      return '<div class="safari-toolbar">'+sound+hint+'</div><div class="explore-grid" style="--choice-count:'+n+'">'+s.bodies.map(key=>
        card('animal',key,animals[key],s.done.includes(key)?'collected':'',s.done.includes(key),s.done.includes(key)?'<b class="choice-star">★</b>':'')).join('')+'</div>';
    }
    if(g.mode==='wash'){
      if(done(s))return '<div class="explore-finale">'+img(art('car'),'finale-art')+'<h2>All clean!</h2><div class="clean-stars" aria-hidden="true">✦ ★ ✦</div></div>';
      const k=target(s),v=vehicles[k],stage=s.washStage;
      const positions=[[25,54],[46,43],[64,60],[77,43]];
      const spots=stage==='scrub'?positions.slice(0,n).map(([x,y],i)=>s.cleaned.includes(i)?'':btn('scrub',String(i),'Scrub muddy spot '+(i+1),'<span aria-hidden="true">✦</span>','mud-spot spot-'+i)).join(''):'';
      const bubbles=stage==='rinse'?'<div class="wash-suds" aria-hidden="true">'+[0,1,2,3,4,5].map(i=>'<i class="sud sud-'+i+'"></i>').join('')+'</div>':stage==='dry'?'<div class="water-drops" aria-hidden="true">💧　💧　💧</div>':'';
      const steps=['scrub','rinse','dry'].map(x=>'<span class="wash-step'+(x===stage?' active':'')+'">'+x+'</span>').join('');
      const action=stage==='scrub'?btn('scrub','next','Scrub the next spot',img(art('sponge'),'wash-tool')+'<strong>Scrub</strong>','wash-action'):stage==='rinse'?btn('rinse','water','Rinse the vehicle',img(art('spray'),'wash-tool')+'<strong>Rinse</strong>','wash-action'):btn('dry','towel','Dry the vehicle',img(art('towel'),'wash-tool')+'<strong>Dry</strong>','wash-action');
      return '<div class="wash-steps">'+steps+'</div><div class="wash-bay"><div class="wash-vehicle">'+img(v.img,'wash-car')+spots+bubbles+'</div><strong>'+v.name+'</strong></div><div class="wash-tools">'+(stage==='scrub'?img(art('soap'),'wash-soap','Soap'):'')+action+(stage==='scrub'?'<span class="spot-counter">'+s.cleaned.length+' / '+n+' spots</span>':'')+'</div>';
    }
    if(g.mode==='icecream'){
      const isTopping=current(s)==='topping',isDone=done(s);
      const scoops=s.done.filter(k=>k in flavors).slice().reverse();
      const topping=s.topping==='cherry'?img(art('cherry'),'ice-cherry'):s.topping==='sprinkles'?'<div class="ice-sprinkles" aria-hidden="true">'+[0,1,2,3,4,5].map(i=>'<i class="sprinkle sprinkle-'+i+'"></i>').join('')+'</div>':'';
      const stack='<div class="ice-creation"><div class="scoop-stack">'+topping+scoops.map(k=>img(flavors[k].img,'stack-scoop')).join('')+'</div>'+img(art('cone'),'stack-cone')+'</div>';
      let choices='';
      if(!isDone)choices=isTopping?'<div class="topping-choices">'+card('topping','cherry',{name:'Cherry',img:art('cherry')})+card('topping','sprinkles',{name:'Sprinkles',img:art('sprinkles')})+'</div>':
        clue('Next scoop',flavors[current(s)].img)+'<div class="ice-choices" style="--choice-count:'+n+'">'+s.choices.map(k=>card('scoop',k,flavors[k])).join('')+'</div>';
      return '<div class="ice-layout">'+stack+'<div class="ice-options">'+(isDone?'<h2>Yummy!</h2>':choices)+'</div></div>';
    }
    const step=current(s);
    const steps=s.bodies.map((k,i)=>'<div class="party-step'+(s.done.includes(k)?' checked':'')+(step===k?' active':'')+'">'+img(picnic[k==='sandwiches'?'sandwich':k].img,'party-step-art')+'<span>'+(i+1)+'</span></div>').join('');
    const progress='<div class="party-progress">'+steps+'</div>';
    if(!step)return '<div class="picnic-finale">'+img('img/e-monkey.webp','picnic-felix')+img(art('basket'),'picnic-basket')+img(art('blanket'),'picnic-blanket')+img(art('sandwich'),'picnic-sandwich')+'<h2>Picnic time!</h2></div>'+progress;
    if(step==='sandwiches'){
      const slots=Array.from({length:n},(_,i)=>'<div class="sandwich-slot">'+(i<s.packed?img(art('sandwich'),'packed-sandwich'):'<span aria-hidden="true">+</span>')+'</div>').join('');
      return progress+'<div class="party-task"><div class="balloon-counter"><strong>'+s.packed+' / '+n+'</strong><p>Tap to pack sandwiches for the picnic.</p></div><div class="sandwich-slots">'+slots+'</div>'+btn('pack','sandwich','Pack another sandwich',img(art('sandwich'),'pack-icon')+'<strong>Pack a sandwich</strong>','pack-button')+'</div>';
    }
    return progress+'<div class="party-task"><div class="party-ask">'+img('img/e-monkey.webp','party-small-felix')+'<strong>'+(step==='basket'?'Find a picnic basket.':'Choose the picnic blanket.')+'</strong></div><div class="party-choices" style="--adventure-count:'+n+'">'+s.options[step].map(k=>card('picnic-choice',k,picnic[k],'party-choice')).join('')+'</div></div>';
  }
  function act(g,s,action,value){
    if(done(s))return {ignored:true};
    if(g.mode==='safari'){
      if(action==='listen')return {sound:soundFor(g,s)};
      if(action==='hint'){s.hintVisible=true;return {accepted:true,point:false,speech:'Here is a picture clue.'}}
      if(action!=='animal'||!s.bodies.includes(value)||s.done.includes(value))return {ignored:true};
      if(value!==target(s))return {wrong:true,speech:'Try another animal.'};
      s.done.push(value);s.hintVisible=false;
      return {accepted:true,point:true,speech:'That is the '+animals[value].name.toLowerCase()+'! '+animals[value].call};
    }
    if(g.mode==='wash'){
      if(s.washStage==='scrub'){
        if(action!=='scrub')return {ignored:true};
        const i=value==='next'?Array.from({length:s.challengeSize},(_,n)=>n).find(n=>!s.cleaned.includes(n)):Number(value);
        if(!Number.isInteger(i)||i<0||i>=s.challengeSize||s.cleaned.includes(i))return {ignored:true};
        s.cleaned.push(i);const all=s.cleaned.length===s.challengeSize;if(all)s.washStage='rinse';
        return {accepted:true,point:false,speech:all?'All spots scrubbed! Time to rinse.':''};
      }
      if(s.washStage==='rinse'){
        if(action!=='rinse')return {ignored:true};s.washStage='dry';
        return {accepted:true,point:false,speech:'All rinsed! Now dry the vehicle.'};
      }
      if(action!=='dry')return {ignored:true};
      const k=target(s);s.done.push(k);s.cleaned=[];s.washStage='scrub';
      return {accepted:true,point:true,speech:'The '+vehicles[k].name.toLowerCase()+' is sparkling clean!'};
    }
    if(g.mode==='icecream'){
      const k=current(s);
      if(k==='topping'){
        if(action!=='topping'||!['cherry','sprinkles'].includes(value))return {ignored:true};
        s.topping=value;s.done.push('topping');return {accepted:true,point:true,speech:'Delicious! You made a special ice cream.'};
      }
      if(action!=='scoop'||!s.choices.includes(value))return {ignored:true};
      if(value!==k)return {wrong:true,speech:'Try the '+flavors[k].name.toLowerCase()+' scoop.'};
      s.done.push(k);return {accepted:true,point:true,speech:flavors[k].name+'! Yummy!'};
    }
    const step=current(s);
    if(step==='sandwiches'){
      if(action!=='pack')return {ignored:true};
      s.packed++;const full=s.packed===s.challengeSize;if(full)s.done.push(step);
      return {accepted:true,point:full,speech:full?'All packed!':String(s.packed)};
    }
    if(action!=='picnic-choice'||!s.options[step].includes(value))return {ignored:true};
    if(value!==step)return {wrong:true,speech:'Look for the '+picnic[step].name.toLowerCase()+'.'};
    s.done.push(step);return {accepted:true,point:true,speech:step==='basket'?'The basket is ready.':'Wonderful! It is picnic time!'};
  }
  window.FELIX_EXPLORATIONS={games,meta,isAdventure,stageSize,createRound,validate,prompt,render,act,soundFor};
})();
