// Different play styles, sharing the same per-game round, star and sticker lifecycle.
(() => {
  const art = name => 'img/adventure/'+name+'.webp';
  const costumes = {
    firefighter:{name:'Firefighter',img:art('firefighter'),line:'I am a firefighter! I help keep people safe.'},
    doctor:{name:'Doctor',img:art('doctor'),line:'I am a doctor! I help people feel better.'},
    astronaut:{name:'Astronaut',img:art('astronaut'),line:'I am an astronaut! Let us explore space.'},
    chef:{name:'Chef',img:art('chef'),line:'I am a chef! Let us make something yummy.'}
  };
  const animals = {
    monkey:{name:'Monkey',img:'img/e-monkey.webp'},
    bunny:{name:'Bunny',img:'img/e-bunny.webp'},
    panda:{name:'Panda',img:'img/e-panda.webp'},
    squirrel:{name:'Squirrel',img:'img/e-squirrel.webp'}
  };
  const bubbles = {
    lion:{name:'Lion',img:'img/c-lion-head.webp'},
    banana:{name:'Banana',img:'img/e-monkey-food.webp'},
    star:{name:'Star',img:'img/s-star-color.webp'},
    panda:{name:'Panda',img:'img/e-panda.webp'}
  };
  const partyProps = {
    cake:{name:'Cake',img:art('cake')},
    balloons:{name:'Balloons',img:art('balloons')},
    hat:{name:'Party hat',img:art('hat')},
    gift:{name:'Gift',img:art('gift')}
  };
  const hidingProps=['bush','tree','rock','log'];
  const games=[
    {id:'dress',mode:'dress',title:'Dress up Felix!',hint:'Choose an outfit for Felix!',won:'Felix loves his new outfits!',items:costumes},
    {id:'hide',mode:'hide',title:'Hide and seek!',hint:'Look carefully. Find the animal!',won:'You found all the hidden animals!',items:animals},
    {id:'bubble',mode:'bubble',title:'Bubble pop!',hint:'Pop the bubble with the matching picture!',won:'You popped every matching bubble!',items:bubbles},
    {id:'birthday',mode:'story',title:"Felix's birthday!",hint:'Help Felix get ready for his birthday party!',won:'Happy birthday, Felix! You made the party special!',items:{
      cake:{name:'Find the cake'},balloons:{name:'Add balloons'},gift:{name:'Find the gift'}
    }}
  ];
  const meta={
    dress:{name:'Dress up Felix',description:'Try fun outfits and professions',art:art('astronaut'),sticker:'Astronaut Felix'},
    hide:{name:'Hide and seek',description:'Find friends hiding in the jungle',art:art('bush'),sticker:'Jungle explorer'},
    bubble:{name:'Bubble pop',description:'Tap the picture hidden in a bubble',art:'img/s-star-color.webp',sticker:'Bubble star'},
    birthday:{name:"Felix's birthday",description:'A three-step party adventure',art:art('cake'),sticker:'Birthday cake'}
  };
  const modes=new Set(['dress','hide','bubble','story']);
  const isAdventure=g=>!!g&&modes.has(g.mode);
  const uniq=a=>new Set(a).size===a.length;
  const validKeys=(a,known,n)=>Array.isArray(a)&&a.length===n&&uniq(a)&&a.every(k=>known.includes(k));
  const stageSize=(g,s)=>g.mode==='story'?s.challengeSize:s.bodies.length;
  function createRound(g,size,mix){
    if(g.mode==='story'){
      const challengeSize=Math.max(2,Math.min(4,size));
      const options={};
      for(const target of ['cake','gift'])options[target]=mix([target,...mix(Object.keys(partyProps).filter(k=>k!==target)).slice(0,challengeSize-1)]);
      return {game:g.id,bodies:['cake','balloons','gift'],heads:[],done:[],taps:{},challengeSize,storyCount:0,options};
    }
    const bodies=mix(Object.keys(g.items)).slice(0,size);
    return {game:g.id,bodies,heads:[],done:[],taps:{},order:mix(bodies),props:mix(hidingProps).slice(0,size),outfit:null};
  }
  function validate(g,s){
    if(!s||s.game!==g.id||!Array.isArray(s.bodies)||!Array.isArray(s.heads)||s.heads.length!==0||!Array.isArray(s.done))return false;
    if(!uniq(s.done)||s.done.length>=s.bodies.length||s.done.some(k=>!s.bodies.includes(k)))return false;
    if(g.mode==='story'){
      const n=s.challengeSize,steps=['cake','balloons','gift'];
      if(![2,3,4].includes(n)||s.bodies.length!==3||!steps.every((k,i)=>s.bodies[i]===k)||!s.done.every((k,i)=>k===steps[i]))return false;
      if(!Number.isInteger(s.storyCount)||s.storyCount<0||s.storyCount>n)return false;
      if(s.done.includes('balloons')!==(s.storyCount===n)||(!s.done.length&&s.storyCount!==0))return false;
      return ['cake','gift'].every(k=>validKeys(s.options?.[k],Object.keys(partyProps),n)&&s.options[k].includes(k));
    }
    const n=s.bodies.length;
    if(n<2||n>4||!validKeys(s.bodies,Object.keys(g.items),n)||!validKeys(s.order,s.bodies,n)||!validKeys(s.props,hidingProps,n))return false;
    if(g.mode==='dress')return s.outfit===null||(s.bodies.includes(s.outfit)&&s.done.includes(s.outfit));
    return s.done.every((k,i)=>k===s.order[i]);
  }
  const target=s=>s.order.find(k=>!s.done.includes(k));
  const img=(src,cls='',alt='')=>'<img class="'+cls+'" src="'+src+'" alt="'+alt+'" draggable="false">';
  const completed=s=>s.done.length===s.bodies.length;
  function prompt(g,s){
    if(completed(s))return g.won;
    if(g.mode==='dress')return s.done.length?'Try another outfit for Felix!':'Choose an outfit for Felix!';
    if(g.mode==='hide')return 'Find the '+g.items[target(s)].name.toLowerCase()+'!';
    if(g.mode==='bubble')return 'Pop the '+g.items[target(s)].name.toLowerCase()+' bubble!';
    const step=s.bodies[s.done.length];
    return step==='cake'?'Find the birthday cake!':step==='balloons'?'Add '+s.challengeSize+' balloons!':'Find a gift for Felix!';
  }
  function targetPanel(label,src){
    return '<div class="adventure-target"><span>'+label+'</span>'+img(src,'target-picture')+'</div>';
  }
  function button(action,value,label,contents,cls='',disabled=false){
    return '<button type="button" class="adventure-choice '+cls+'" data-action="'+action+'" data-value="'+value+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+contents+'</button>';
  }
  function render(g,s){
    if(g.mode==='dress'){
      const outfit=s.outfit?costumes[s.outfit]:null;
      const choices=s.bodies.map(k=>{
        const a=costumes[k],selected=s.outfit===k;
        return button('outfit',k,'Dress Felix as a '+a.name.toLowerCase(),img(a.img,'costume-thumb')+'<span>'+a.name+'</span>'+(s.done.includes(k)?'<b class="choice-star" aria-hidden="true">★</b>':''),'costume-choice'+(selected?' chosen':''));
      }).join('');
      return '<div class="dress-layout"><div class="dress-stage">'+img(outfit?outfit.img:'img/e-monkey.webp','dress-felix')+
        '<div class="dress-name">'+(outfit?outfit.name+' Felix':'Choose my outfit!')+'</div></div><div class="costumes" aria-label="Choose an outfit">'+choices+'</div></div>';
    }
    if(g.mode==='hide'){
      const k=target(s);
      const top=k?targetPanel('Who is hiding?',g.items[k].img):'<div class="adventure-target">All friends found!</div>';
      const spots=s.bodies.map((key,i)=>{
        const a=g.items[key],done=s.done.includes(key);
        return button('find',key,done?a.name+' found':'Look behind the '+s.props[i]+', '+a.name+' peeking',img(a.img,'peek-animal')+img(art(s.props[i]),'hiding-prop')+
          '<span class="spot-label">'+(done?a.name:s.props[i][0].toUpperCase()+s.props[i].slice(1))+'</span>','hide-spot'+(done?' found':''),done);
      }).join('');
      return top+'<div class="hide-grid" style="--adventure-count:'+s.bodies.length+'">'+spots+'</div>';
    }
    if(g.mode==='bubble'){
      const k=target(s);
      const top=k?targetPanel('Find this picture',g.items[k].img):'<div class="adventure-target">Beautiful bubbles!</div>';
      return top+'<div class="bubble-grid" style="--adventure-count:'+s.bodies.length+'">'+s.bodies.map((key,i)=>{
        const a=g.items[key],done=s.done.includes(key);
        return button('pop',key,done?a.name+' popped':'Pop '+a.name+' bubble',done?'<span class="popped-star" aria-hidden="true">★</span>':img(a.img,'bubble-picture')+'<span class="bubble-glint"></span>','bubble'+(done?' popped':'')+' bubble-'+i,done);
      }).join('')+'</div>';
    }
    const step=s.bodies[s.done.length];
    const earlier='<div class="party-progress">'+s.bodies.map((k,i)=>'<div class="party-step'+(s.done.includes(k)?' checked':'')+(step===k?' active':'')+'">'+img(partyProps[k].img,'party-step-art')+'<span>'+ (i+1) +'</span></div>').join('')+'</div>';
    if(!step)return '<div class="party-finale">'+img('img/e-monkey.webp','party-felix')+img(art('balloons'),'party-balloons')+img(art('cake'),'party-cake')+img(art('gift'),'party-gift')+
      '<h2>Happy birthday, Felix!</h2></div>'+earlier;
    if(step==='balloons'){
      const colors=['red','blue','gold','green'];
      const balloons=Array.from({length:s.challengeSize},(_,i)=>'<div class="balloon-slot">'+(i<s.storyCount?'<span class="party-balloon '+colors[i]+'" aria-hidden="true"></span>':'<span class="balloon-ghost" aria-hidden="true">+</span>')+'</div>').join('');
      return earlier+'<div class="party-task"><div class="balloon-counter"><strong>'+s.storyCount+' / '+s.challengeSize+'</strong><p>Tap to add balloons to the party.</p></div><div class="balloon-slots">'+balloons+'</div>'+
        button('add-balloon','balloons','Add a balloon','<span class="add-balloon-icon" aria-hidden="true">🎈</span><strong>Add a balloon</strong>','add-balloon',false)+'</div>';
    }
    const name=step==='cake'?'Find a cake for Felix.':'Choose the birthday gift.';
    const cards=s.options[step].map(k=>button('party-choice',k,'Choose '+partyProps[k].name.toLowerCase(),img(partyProps[k].img,'party-choice-art')+'<span>'+partyProps[k].name+'</span>','party-choice')).join('');
    return earlier+'<div class="party-task"><div class="party-ask">'+img('img/e-monkey.webp','party-small-felix')+'<strong>'+name+'</strong></div><div class="party-choices" style="--adventure-count:'+s.options[step].length+'">'+cards+'</div></div>';
  }
  // Mutates only the supplied round. The host records stars, persists and celebrates.
  function act(g,s,action,value){
    if(completed(s))return {ignored:true};
    if(g.mode==='dress'){
      if(action!=='outfit'||!s.bodies.includes(value))return {ignored:true};
      s.outfit=value;const fresh=!s.done.includes(value);if(fresh)s.done.push(value);
      return {accepted:true,point:fresh,speech:costumes[value].line};
    }
    if(g.mode==='hide'||g.mode==='bubble'){
      if(action!==(g.mode==='hide'?'find':'pop')||!s.bodies.includes(value)||s.done.includes(value))return {ignored:true};
      if(value!==target(s))return {wrong:true,speech:g.mode==='hide'?'Not there yet. Keep looking!':'Try the other bubble!'};
      s.done.push(value);
      return {accepted:true,point:true,speech:g.mode==='hide'?'You found the '+g.items[value].name.toLowerCase()+'!':'Pop! Great job!'};
    }
    const step=s.bodies[s.done.length];
    if(step==='balloons'){
      if(action!=='add-balloon')return {ignored:true};
      s.storyCount++;const done=s.storyCount===s.challengeSize;
      if(done)s.done.push(step);
      return {accepted:true,point:done,speech:done?'Wonderful! All the balloons are ready.':String(s.storyCount)};
    }
    if(action!=='party-choice'||!s.options[step].includes(value))return {ignored:true};
    if(value!==step)return {wrong:true,speech:step==='cake'?'Look for the cake.':'Look for the gift.'};
    s.done.push(step);
    return {accepted:true,point:true,speech:step==='cake'?'Yummy! The cake is ready.':'Happy birthday, Felix!'};
  }
  window.FELIX_ADVENTURES={games,meta,isAdventure,createRound,validate,stageSize,prompt,render,act,art};
})();
