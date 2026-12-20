// Run after node build.mjs. See README.md for the optional Playwright setup.
// Only bind to loopback. Emulate the headers and public files of the Pages upload.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const pw=require('playwright');
const root=path.join(__dirname,'..','dist');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const html=read('index.html');
const version=html.match(/<small id="version">(V[\d.]+)<\/small>/)[1];
const bundle='skybound-'+version+'.js';
assert.deepEqual(fs.readdirSync(root).sort(),['_headers','index.html',bundle].sort());
assert.ok(html.includes('<script src="'+bundle+'"></script>'));
const headers={};
for(const line of read('_headers').split('\n')){
 const colon=line.indexOf(':');
 if(colon>0)headers[line.slice(0,colon).trim()]=line.slice(colon+1).trim()
}
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1);
 if(file!=='index.html'&&file!==bundle){res.writeHead(404).end();return}
 res.writeHead(200,{...headers,'Content-Type':file===bundle?'text/javascript; charset=utf-8':'text/html; charset=utf-8'});
 res.end(read(file))
});

async function check(engine,url){
 const browser=await pw[engine].launch({headless:true,channel:engine==='chromium'?'chrome':undefined});
 const errors=[];
 function watch(page){
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(!r.ok())errors.push(r.status()+' '+r.url())});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith(url))errors.push(req.url())})
 }
 // Playwright's in-page waitForFunction evaluates strings via eval, disabled
 // by the production CSP. Poll from Node without relaxing the policy.
 async function until(page,condition){
  const limit=Date.now()+6500;
  while(Date.now()<limit){
   if(await page.evaluate(condition))return;
   await page.waitForTimeout(30)
  }
  throw Error('Timed out: '+condition)
 }
 async function fits(page,id){
  const box=await page.locator(id).boundingBox(),{width,height}=page.viewportSize();
  assert.ok(box&&box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,
   engine+' '+id+' '+JSON.stringify({width,height,box}));
  if(process.env.SKYBOUND_SHOTS)await page.screenshot({path:path.join(process.env.SKYBOUND_SHOTS,engine+'-'+id.slice(1)+'-'+width+'.png')})
 }
 try{
  const desktop=await browser.newContext({viewport:{width:1280,height:720}});
  const page=await desktop.newPage();
  watch(page);await page.goto(url);
  const ev=s=>page.evaluate(s);
  assert.equal(await page.locator('#version').textContent(),version);
  const load=await ev('performance.getEntriesByType("navigation")[0].loadEventEnd');
  await until(page,'sprites.length===2&&sprites.every(s=>s.sheet?.width&&s.cells.head&&s.cells.shoe)');
  // A decoded image can still paint transparent pixels. Check the actual sheets.
  assert.ok(await ev(`sprites.every(({sheet,cells})=>{
   const ctx=sheet.getContext('2d');
   return ['head','blink','hurt','focus','torso','shoe'].every(name=>{
    const [x,y,w,h]=cells[name];
    const pixels=ctx.getImageData(x,y,w,h).data;
    return pixels.some((channel,i)=>i%4===3&&channel>128)
   })
  })`));

  // A mirrored pair must straddle the model centre, not the SVG's left edge.
  for(const i of [1,0]){
   await page.locator('.card').nth(i).click();
   await page.click('#equipment');
   const pieces=page.locator('#outfits .piece');
   assert.equal(await pieces.count(),10);
   for(const slot of ['head','chest','arms','legs','feet']){
    await page.click('.slotButton[data-slot="'+slot+'"]');
    assert.equal(await pieces.count(),10);
    await pieces.nth(1).click();assert.equal(await page.textContent('#modelTag'),'Vorschau');
   }
   for(let j=0;j<await pieces.count();j++){
    await pieces.nth(j).click();
    const aligned=await page.locator('#model svg').evaluate(svg=>{
     const view=svg.getBoundingClientRect(),center=view.left+view.width/2;
     const legs=[...svg.querySelectorAll('.legs > g')].map(g=>g.getBoundingClientRect());
     return legs.length===2&&legs[0].left>=view.left&&legs[1].right<=view.right&&
      legs[0].left<center&&legs[1].right>center&&Math.abs(legs[0].left+legs[1].right-2*center)<1
    });
    assert.ok(aligned,engine+' wardrobe: hero '+i+', outfit '+j)
   }
   await page.click('#closeGear')
  }
  await page.locator('.card').first().focus();
  await page.keyboard.press('Enter');
  await until(page,'mode==="intro"');await fits(page,'#panel');
  assert.equal(await ev('run.time'),0);await page.keyboard.press('Enter');
  await page.keyboard.down('ArrowRight');await until(page,'p.x>150');
  await page.keyboard.up('ArrowRight');await page.keyboard.press('Escape');
  assert.equal(await ev('mode'),'paused');
  await page.click('#actions button:last-child');assert.equal(await ev('mode'),'help');
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  const hasAudio=await ev('!!audioProvider()');
  assert.equal(await ev('mode'), 'play');
  if(hasAudio){
   await until(page,'audio?.state==="running"&&scorePlayer?.step>0');
   await page.keyboard.press('m');assert.equal(await ev('musicEnabled'),false)
  }else{
   assert.equal(engine,'webkit');
   assert.ok(await ev('$("#sound").hidden&&$("#music").hidden&&!scorePlayer'))
  }
  // Cross the real gate. The regression suite handles full route traversal.
  await ev('p.x=finish;p.y=590;p.vx=p.vy=0;run.stars=7;run.chest=true;p.maxMp+=10');
  await until(page,'mode==="cleared"');await fits(page,'#panel');

  // Exercise an actual purchase and mix equipment before continuing the save.
  await page.reload();await page.click('#equipment');
  assert.equal(await page.textContent('#gearCoins'),'18');
  await page.locator('#outfits .piece').nth(7).click();
  await page.click('#wear');
  assert.equal(await page.textContent('#gearCoins'),'10');
  assert.equal(await page.textContent('#modelTag'),'Vorschau');
  await page.click('#wear');
  await page.click('.slotButton[data-slot="feet"]');
  await page.locator('#outfits .piece').nth(1).click();await page.click('#wear');
  await page.reload();await page.click('#start');
  await until(page,'sprites[0].sheet?.width>0');
  assert.equal(await ev('sprites[0].key'),'7,0,0,0,1:null');
  assert.ok(await ev('stage===stages[1]&&p.maxMp===110'));
  assert.equal(await ev('musicEnabled'),!hasAudio);
  // Exercise an existing V1.22 save on the very same HTTP origin.
  const prior={cleared:8,time:100,records:Array.from({length:8},()=>({
   times:[null,22,null],silent:false,stars:7,chest:false,credited:0,best:22,relay:false,clean:true,kills:0
  })),gear:{outfit:4,amulet:2,ranks:[1,1,2]},
   stats:{maxHp:5,maxMp:200,xp:0,need:360,lv:8,spell:2,power:4,kills:70,speed:300,jump:750}};
  await page.evaluate(saved=>localStorage.setItem('skybound.v1.Clara',JSON.stringify(saved)),prior);
  await page.reload();await page.click('#start');
  assert.equal(await ev('stage===grotto&&run.bonus.shield===2&&campaign.gear.outfit===4&&p.power===4'),true);
  await ev('for(const s of stages){enterStage(s);draw()}');
  const fps=await ev('new Promise(resolve=>{let frames=0;const start=performance.now();requestAnimationFrame(function f(t){frames++;if(t-start>=1100)resolve(Math.round(1000*frames/(t-start)));else requestAnimationFrame(f)})})');
  console.log(engine,browser.version(),hasAudio?'audio running':'no audio API, silent fallback','local load',Math.round(load)+'ms','headless arena',fps+' frames/s');

  // Same browser profile, same daily budget. Seed just the final second.
  await ev('show("menu")');
  const sibling=await desktop.newPage();
  watch(sibling);await sibling.goto(url);
  const oldSave=await ev('localStorage.getItem(saveKey(0))');
  await ev('localStorage.setItem(dailyTime.key,JSON.stringify({day:dailyTime.day,used:1199000}))');
  await sibling.click('#start');await until(sibling,'mode==="play"');
  await until(sibling,'mode==="locked"');await fits(sibling,'#dailyLock');
  await sibling.keyboard.press('Escape');await sibling.keyboard.press('Enter');
  assert.equal(await sibling.evaluate('mode'),'locked');
  await until(page,'mode==="locked"');
  await page.reload();await until(page,'mode==="locked"');
  assert.equal(await ev('localStorage.getItem(saveKey(0))'),oldSave);
  assert.ok(await ev('$("#menu").hidden&&$("#pad").hidden&&$("#pause").hidden'));
  await desktop.close();

  const mobile=await browser.newPage({hasTouch:true,viewport:{width:320,height:568}});
  watch(mobile);await mobile.goto(url);
  assert.equal(await mobile.evaluate('touch'),true);
  await mobile.tap('#start');await fits(mobile,'#panel');
  await mobile.setViewportSize({width:568,height:320});
  await mobile.evaluate('resize()');await fits(mobile,'#panel');
  await mobile.tap('#actions button:first-child');
  await mobile.tap('#jump');await until(mobile,'p.y<585');
  await mobile.tap('#pause');await fits(mobile,'#panel');
  await mobile.tap('#actions button:last-child');await fits(mobile,'#panel');
  await mobile.tap('#actions button:first-child');await mobile.tap('#actions button:nth-child(3)');
  await mobile.evaluate('select(1);start();for(const s of stages.slice(0,9)){enterStage(s);run.time=27;finishRun()}show("menu")');
  for(const [width,height] of [[320,568],[667,320],[390,844],[844,390]]){
   await mobile.setViewportSize({width,height});
   await mobile.evaluate('resize()');await fits(mobile,'#launch');
   await mobile.tap('#map');await fits(mobile,'#atlas');
   await mobile.tap('#chapter');await fits(mobile,'#atlas');
   await mobile.tap('#mapGear');await fits(mobile,'#wardrobe');
   await mobile.tap('.slotButton[data-slot="arms"]');
   await mobile.locator('#outfits .piece').nth(8).tap();await fits(mobile,'#gearDetail');
   await mobile.tap('#closeGear');await mobile.tap('#mapGoals');
   await mobile.tap('#trials button[value="race"]');await fits(mobile,'#journal');
   await mobile.tap('#awardsTab');await fits(mobile,'#journal');
   await mobile.tap('#closeJournal');await mobile.tap('#back')
  }
  await mobile.close();assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 try{
  for(const name of ['chromium','firefox','webkit']){
   try{await check(name,url)}catch(error){process.exitCode=1;console.error(name,error)}
  }
 }finally{server.close()}
})()
