// Original puzzle artwork and geometry, preserved from Felix Game.
window.FELIX_GAMES = [
 {id:'animals',title:"Who's my head?",hint:'Drag each head onto the right body!',won:'You found every head!',
  top:k=>`img/c-${k}-head.webp`,bottom:k=>`img/c-${k}-body.webp`,ar:'560/642',part:'head',whole:'body',items:{
  lion:{name:'Lion',b:[11.88,52.8,61.79],h:[16.16,1.26,67.68,1.008]},
  elephant:{name:'Elephant',b:[11.79,52.02,63.04],h:[7.77,3.64,84.46,1.34]},
  duck:{name:'Duck',b:[17.14,53.12,62.68],h:[20.71,11.86,58.57,1.09]},
  monkey:{name:'Monkey',b:[19.2,52.34,71.43],h:[12.32,9.71,75.36,1.357]}}},
 {id:'fruit',title:'Fix the fruit!',hint:'Drag each top onto the right fruit!',won:'You fixed every fruit!',
  top:k=>`img/f-${k}-top.webp`,bottom:k=>`img/f-${k}-bottom.webp`,ar:'469/677',part:'top',whole:'bottom',items:{
  apple:{name:'Apple',b:[5.12,63.52,88.7],h:[5.33,14.92,89.55,1.269]},
  banana:{name:'Banana',b:[16.1,56.57,65.03],h:[27.83,2.22,56.08,0.711]},
  watermelon:{name:'Watermelon',b:[2.13,57.75,95.74],h:[2.99,11.37,94.46,1.402]},
  pineapple:{name:'Pineapple',b:[7.04,59.68,85.93],h:[7.25,1.48,85.07,1.008]}}},
 {id:'vehicles',title:'Build the vehicle!',hint:'Drag each front onto the right back!',won:'You built every vehicle!',
  top:k=>`img/v-${k}-front.webp`,bottom:k=>`img/v-${k}-back.webp`,ar:'704/402',cols:2,max:440,vh:21,part:'front',whole:'back',items:{
  car:{name:'Car',b:[52.27,9.45,45.88],h:[1.85,11.94,51.28,1.02]},
  firetruck:{name:'Fire truck',b:[51.7,4.73,46.88],h:[1.42,2.49,51.14,0.918]},
  train:{name:'Train',b:[51.14,7.21,44.6],h:[4.26,5.97,47.73,0.889]},
  bus:{name:'Bus',b:[51.35,8.46,46.45],h:[2.2,8.96,50.0,0.962]}}},
 {id:'numbers',title:'Count the stars!',hint:'Drag each number onto the right group of stars!',won:'You counted all the stars!',
  top:k=>`img/n-${k}-num.webp`,bottom:k=>`img/n-${k}-stars.webp`,ar:'399/757',vh:28,part:'number',whole:'stars',items:{
  one:{name:'One',b:[17.29,67.64,65.41],h:[16.54,13.47,66.92,0.703]},
  two:{name:'Two',b:[2.51,77.01,94.99],h:[12.66,22.19,74.69,0.774]},
  three:{name:'Three',b:[4.89,57.6,90.23],h:[12.28,1.72,75.44,0.766]},
  four:{name:'Four',b:[6.27,56.8,87.47],h:[7.64,1.32,84.71,0.867]}}},
 {id:'shapes',title:'Find the shadow!',hint:'Drag each shape onto its shadow!',won:'You found every shadow!',
  top:k=>`img/s-${k}-color.webp`,bottom:k=>`img/s-${k}-shadow.webp`,ar:'440/423',ghost:true,part:'shape',whole:'shadow',items:{
  circle:{name:'Circle',b:[6.82,4.02,86.36],h:[6.14,3.55,87.73,0.982]},
  square:{name:'Square',b:[9.77,8.27,80.45],h:[9.09,7.57,81.82,1.003]},
  triangle:{name:'Triangle',b:[5.34,8.63,89.32],h:[3.86,7.68,92.27,1.134]},
  star:{name:'Star',b:[3.52,5.56,92.95],h:[3.41,5.44,93.18,1.088]}}},
 {id:'feed',title:'Feed the animals!',hint:'Drag each food to the animal that eats it!',won:'Everyone is full and happy!',
  top:k=>`img/e-${k}-food.webp`,bottom:k=>`img/e-${k}.webp`,ar:'560/470',part:'food',whole:'animal',
  tap:a=>`Who eats the ${a.food}? Tap that animal!`,cheer:a=>`Yum yum! The ${a.name.toLowerCase()} loves the ${a.food}!`,items:{
  monkey:{name:'Monkey',food:'banana',b:[3.57,7.45,71.43],h:[63.39,62.07,35.71,1.154]},
  bunny:{name:'Bunny',food:'carrot',b:[12.93,5.32,52.71],h:[64.6,56.38,34.51,0.966]},
  panda:{name:'Panda',food:'bamboo',b:[6.17,5.32,66.23],h:[63.39,60.05,35.71,1.094]},
  squirrel:{name:'Squirrel',food:'acorn',b:[3.57,6.04,71.43],h:[70.35,56.38,28.75,0.805]}}},
 {id:'eggs',mode:'tap',title:'Surprise eggs!',hint:'Tap an egg 3 times to see who is inside!',won:'You found all the babies!',
  img:(k,st)=>`img/g-${k}-${st}.webp`,ar:'285/364',vh:34,items:{
  chick:{name:'Baby chick'},duck:{name:'Baby duck'},turtle:{name:'Baby turtle'},dino:{name:'Baby dinosaur'}}}
];
