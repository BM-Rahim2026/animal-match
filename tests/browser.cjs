// Optional device-sized Chromium smoke test; requires Playwright and a Chromium executable.
// Usage: CHROMIUM_PATH=/usr/bin/chromium node tests/browser.cjs
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
  const p=path.resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
  if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);
});
(async()=>{
  let browser;
  try{
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const base='http://127.0.0.1:'+server.address().port;
    await page.goto(base);await page.locator('[data-world]').first().waitFor();
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    const profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('felix-world-profile-v1')));
    const st=async()=>{const p=await profile();return p.sessions[p.lastGame]};
    const open=async(w,g)=>{if(await page.locator('#win').getAttribute('open')!==null)await page.locator('#winWorld').tap();else await page.locator('#brand').tap();await page.locator('[data-world="'+w+'"]').tap();await page.locator('[data-game="'+g+'"]').tap()};
    const act=(a,v)=>page.locator('[data-action="'+a+'"][data-value="'+v+'"]').tap();
    const noOverflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');
    const screenshots=process.env.FELIX_SCREENSHOTS;
    const capture=async name=>{await noOverflow();if(screenshots){fs.mkdirSync(screenshots,{recursive:true});await page.screenshot({path:path.join(screenshots,name+'.png'),fullPage:true})}};
    await capture('home');
    await open('home','pet');await capture('pet');let s=await st();
    await act('care',s.order[0]);await page.reload();await page.locator('#continueButton').tap();assert.equal((await st()).done.length,1);await act('care',s.order[1]);await page.locator('#win[open]').waitFor();assert.equal((await profile()).careCount,2);
    await open('music','music');await capture('music');s=await st();await act('melody','play');for(const k of s.order)await act('note',k);await page.locator('#win[open]').waitFor();
    await open('city','train');await capture('train');s=await st();for(const k of s.order)await act('wagon',k);await page.locator('#win[open]').waitFor();
    await open('home','house');await capture('house');assert(await page.locator('[data-value="ocean"]').isDisabled());for(let i=0;i<4;i++)await act('decorate','mint');await page.locator('#win[open]').waitFor();assert.equal((await profile()).room.bed,'mint');
    await open('home','house');await capture('house-decorated');assert(await page.locator('.room-bed.theme-mint').count());
    await page.reload();await page.locator('#continueButton').tap();assert(await page.locator('.room-bed.theme-mint').count());
    await open('feelings','feelings');await capture('feelings');s=await st();for(const k of s.order)await act('feeling',k);await page.locator('#win[open]').waitFor();
    await open('learning','colors');await capture('colors');s=await st();for(const k of s.order)await act('color',k);await page.locator('#win[open]').waitFor();
    await open('home','routine');await capture('routine');s=await st();for(const k of s.order)await act('morning',k);await page.locator('#win[open]').waitFor();
    await open('art','artist');await capture('artist');await act('paper','pink');await act('sticker','flower');await act('place','0');
    await page.reload();await page.locator('#continueButton').tap();assert.equal((await st()).placements.length,1);
    await act('sticker','rainbow');await act('place','3');await page.locator('#win[open]').waitFor();assert.equal((await profile()).gallery.length,1);
    await open('art','artist');await capture('artist-gallery');assert(await page.locator('.artist-gallery').count());
    await open('space','space');await capture('space');s=await st();
    await page.locator('.space-cell[data-value="'+s.locations[s.bodies[0]]+'"]').tap();await page.reload();await page.locator('#continueButton').tap();assert.equal((await st()).rocket,s.locations[s.bodies[0]]);
    await page.locator('.space-cell[data-value="'+s.locations[s.bodies[1]]+'"]').tap();await page.locator('#win[open]').waitFor();
    await open('ocean','ocean');await capture('ocean');s=await st();for(const k of s.bodies){await act('spot',k);await act('snap','photo')}await page.locator('#win[open]').waitFor();
    await open('dino','fossil');await capture('fossil');s=await st();for(const k of s.sites){await act('dig',k);await act('dig',k);await act('exhibit',k)}await page.locator('#win[open]').waitFor();
    await open('city','heroes');await capture('heroes');s=await st();const heroTools={dog:'water',cat:'blanket',duck:'basket',bunny:'teddy'};for(const k of s.order){await act('tool',heroTools[k]);await act('help',k)}await page.locator('#win[open]').waitFor();
    await page.locator('#winWorld').tap();await page.locator('#passportButton').tap();await capture('passport');assert(await page.locator('.passport-stamp.earned').count()>=9);
    await page.locator('#passportBack').tap();
    await open('market','market');await capture('market');s=await st();
    assert(await page.locator('[data-action="checkout"]').isDisabled());
    await act('grocery',s.list[0]);await page.reload();await page.locator('#continueButton').tap();
    assert.equal((await st()).basket[s.list[0]],1);
    for(const k of s.list)for(let i=(await st()).basket[k];i<s.quantities[k];i++)await act('grocery',k);
    await act('checkout','finish');await page.locator('#win[open]').waitFor();
    await open('cafe','kitchen');await capture('pizza');s=await st();
    for(let i=0;i<s.recipe.length;i++){await act('topping',s.recipe[i]);await act('place-topping',String(i))}
    await act('bake','pretend');await page.locator('#win[open]').waitFor();
    await open('city','clinic');await capture('toy-clinic');s=await st();
    for(const k of s.order){await act('clinic-tool',k);await act('pretend','teddy')}await page.locator('#win[open]').waitFor();
    await open('garden','garden');await capture('garden');s=await st();
    await act('plot',s.plots[0]);await act('plant','seed');await act('water','can');
    await page.reload();await page.locator('#continueButton').tap();assert.equal((await st()).growth[s.plots[0]],2);
    await act('sunshine','sun');await act('plot',s.plots[1]);await act('plant','seed');await act('water','can');await act('sunshine','sun');
    await page.locator('#win[open]').waitFor();assert.equal((await profile()).gardenPlants.length,2);
    await page.locator('#winWorld').tap();await page.locator('#passportButton').tap();await capture('passport-phase7');assert(await page.locator('.passport-stamp.earned').count()>=11);
    await page.locator('#passportBack').tap();await open('art','artist');assert(await page.locator('.artist-gallery').count());
    const cache=await page.evaluate(async()=>{const c=await caches.open('felix-world-v7');return(await c.keys()).length});assert(cache>=187);
    await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continueButton').tap();assert(await page.locator('.artist-gallery').count());
    await noOverflow();
    assert.equal(await page.locator('#adventureBoard img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).length),0);
    assert.deepEqual(errors,[]);
    console.log('PASS: Chromium touch-sized 390×844; sixteen activity screens from phases 4–7 and passport, tap interactions, reload/resume, persistent room, garden collection, locked color, service worker and offline gallery assets; no horizontal overflow or page errors.');
  }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
