// Run with node --test tests/game.test.mjs. Use the actual script order and physics clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>read(m[1])).join('\n;\n');
function game({firstVisit=false,timed=false}={}){
 const elements=new Map(),storage=new Map();
 if(!firstVisit)storage.set('skybound.intro','seen');
 function element(){
  return {children:[],style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
   clientWidth:1280,clientHeight:720,getContext:()=>({setTransform(){}}),setAttribute(){},focus(){},blur(){},
   replaceChildren(...nodes){this.children=nodes},append(node){this.children.push(node)}}
 }
 function query(s){
  if(!elements.has(s))elements.set(s,element());
  return elements.get(s)
 }
 const env=vm.createContext({assert,document:{querySelector:query,querySelectorAll:()=>[],body:element(),
  documentElement:element(),createElement:element,addEventListener(){}},Image:class {},window:{},navigator:{},
  addEventListener(){},requestAnimationFrame(){},matchMedia:()=>({matches:false}),devicePixelRatio:1,performance,
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
 if(timed){
  let ms=0;
  const noon=new Date(2030,0,1,12).getTime();
  env.Date=class extends Date{static now(){return noon+ms}};
  env.performance={now:()=>ms};
  env.advance=n=>{ms+=n;vm.runInContext('checkPlayTime()',env)}
 }
 vm.runInContext(scripts+'\nfunction tick(n){for(let i=0;i<n&&mode==="play";i++)update(1/120)};sound=false;start()',env);
 return code=>vm.runInContext(code,env)
}
test('Fire burns over time; ground fire hits newcomers and resets on retry',()=>game()(`
 const crab=enemies[2];damageEnemy(crab,{damage:1});tick(70);
 assert.equal(crab.hp,1.5);
 Object.assign(p,{lv:5,spell:2});cast();assert.ok(embers.length);
 const fresh=spawnEnemies([[0,240,'crab']])[0];updateElements(fresh,.01);assert.ok(fresh.burn);
 retry();assert.equal(embers.length,0);
`));
test('Water slows and Nova freezes without repeat hits',()=>game()(`
 select(1);Object.assign(p,{lv:5,spell:2});enemies=spawnEnemies([[0,215,'crab']]);
 const crab=enemies[0];damageEnemy(crab,{damage:.5});assert.ok(crab.slow>0);
 tick(22);cast();tick(30);assert.ok(crab.freeze>0);const x=crab.x;tick(90);
 assert.equal(crab.x,x);assert.equal(crab.hp,.5);tick(210);assert.ok(crab.freeze<=0);
`));
test('King phases, immunity, shockwave, gate and XP',()=>game()(`
 enterStage(arena);const boss=enemies[0];p.lv=3;
 assert.equal(boss.hp,12);assert.ok(gateLocked());
 damageEnemy(boss,{damage:4});cast();assert.equal(p.mp,100);
 assert.equal(bossPhase(boss),2);
 boss.turn=1;moveBoss(boss,.94);moveBoss(boss,.7);assert.ok(boss.leap);
 moveBoss(boss,1);assert.equal(hazards.length,2);
 boss.immune=0;damageEnemy(boss,{damage:4});assert.equal(bossPhase(boss),3);
 boss.immune=0;damageEnemy(boss,{damage:4});tick(1);
 assert.equal(hazards.length,0);assert.ok(!gateLocked());assert.equal(p.xp,20)
`));

test('Tap and hold produce different arcs and the rig settles after impact',()=>game()(`
 function jump(hold){
  start();if(hold)keys.add('ArrowUp');
  p.buffer=jumpBuffer;tick(1);let top=p.y;
  for(let i=0;i<140&&!p.ground;i++){tick(1);top=Math.min(top,p.y)}
  assert.ok(p.ground);assert.equal(p.y,590);
  tick(6);assert.ok(p.motion.land>0);
  tick(30);assert.equal(p.motion.land,0);assert.ok(p.motion.air<.01);
  return 590-top
 }
 const short=jump(false),full=jump(true);
 assert.ok(short>75&&short<100);
 assert.ok(full>145&&full<160);
`));
test('A wall jump can follow release, but wall grace expires and resets on retry',()=>game()(`
 function slide(){
  Object.assign(p,{x:307,y:495,vx:0,vy:130,grace:0,ground:false});
  keys.add('ArrowRight');tick(1);assert.equal(p.wall,-1);
  keys.clear()
 }
 slide();tick(4);p.buffer=jumpBuffer;tick(1);
 assert.ok(p.vx<0&&p.vy<0);assert.equal(p.wallGrace,0);
 retry();slide();tick(14);p.buffer=jumpBuffer;tick(1);
 assert.ok(p.vy>0);retry();assert.equal(p.wallGrace,0)
`));
test('Moving ledges impart decaying momentum; a dash or respawn clears it',()=>game()(`
 const platform=level.find(a=>a.travel);
 Object.assign(p,{tile:platform,x:platform[0]+45,y:platform[1],floor:platform[1],lv:8,buffer:jumpBuffer});
 keys.add('ArrowUp');tick(1);const drift=p.drift,x=p.x;
 assert.ok(drift>0);tick(5);
 assert.ok(p.x>x&&p.drift>0&&p.drift<drift);assert.equal(p.vx,0);
 p.buffer=jumpBuffer;tick(1);assert.ok(p.motion.flip>0);
 dash();assert.equal(p.drift,0);assert.equal(p.motion.flip,0);
 tick(4);assert.ok(p.motion.dash>0);
 respawn();assert.deepEqual(p.motion,freshMotion());assert.equal(p.drift,0)
`));
test('Each outfit has complete expression and limb cells and scoped SVG paints',()=>game()(`
 for(const i of [0,1])for(let outfit=0;outfit<outfits.length;outfit++){
  const {source,cells}=hero(i,'atlas',outfit,1);
  assert.doesNotMatch(source,/undefined|NaN/);
  for(const name of ['head','blink','hurt','focus','torso','curl','back','left','right','leftCuff','rightCuff','thigh','shin','shoe','necklace']){
   assert.equal(cells[name].length,8)
  }
  assert.equal(!!cells.cloak,!!outfit);
  const card=hero(i,'card',outfit,1,'-test');
  for(const [,id] of card.matchAll(/url\\(#([^)]+)\\)/g)){
   assert.ok(id.includes('-test-')&&card.includes('id="'+id+'"'))
  }
 }
`));
test('Wall jump, one air jump, dash distance, cooldown and mastery',()=>game()(`
 enemies=[];p.lv=6;keys.add('ArrowUp');p.buffer=.15;tick(27);
 p.buffer=.15;tick(1);assert.ok(p.airUsed&&p.vy<-600);
 tick(12);const vy=p.vy;p.buffer=.15;tick(1);assert.ok(p.vy>vy);
 Object.assign(p,{x:307,y:495,vx:0,vy:130,grace:0,ground:false,buffer:.1});
 keys.add('ArrowRight');tick(1);assert.ok(p.vx<0&&p.vy<0);
 retry();p.lv=7;dash();assert.equal(p.dashTime,0);assert.equal(manaCost(),9);
 p.lv=8;dash();tick(17);assert.ok(p.x>220&&p.x<250);
 const hp=p.hp;dash();assert.ok(p.dashTime<=0);tick(165);dash();hurt(false);assert.equal(p.hp,hp);
 p.spell=2;p.lv=9;cast();assert.equal(shots[0].reach,300);assert.equal(manaCost(),28)
`));
test('Moving ledges carry riders; brittle ones fall and reset; ice and mud affect physics',()=>game()(`
 enemies=[];const a=level.at(-2),b=level.at(-1);
 Object.assign(p,{x:a[0]+45,y:a[1],tile:a});tick(60);
 assert.ok(Math.abs(p.x-a[0]-45)<.01&&a[0]>a.origin);
 Object.assign(p,{x:b[0]+55,y:b[1],tile:b});tick(111);assert.ok(b.gone&&!p.ground);
 for(let i=0;i<270;i++)updateTerrain(1/120);assert.ok(!b.gone);
 enterStage(moon);p.vx=300;tick(16);assert.ok(p.vx>175);
 enterStage(forest);keys.add('ArrowRight');tick(36);assert.ok(p.vx<=225)
`));
test('Each stage offers three reachable pickup anchors and a one-time permanent chest',()=>game()(`
 for(const s of stages){
  enterStage(s);run.revealed=true;
  const before=p.maxMp;
  for(let i=0;i<4;i++){
   const pos=treasureSpot(i);
   assert.ok(pos.x>20&&pos.x<finish);
   assert.ok(level.some(([x,y,w])=>pos.x>=x&&pos.x<=x+w&&Math.abs(y-pos.y)<=180));
   p.x=pos.x;p.y=pos.y+(i===3?0:40);collectTreasure();collectTreasure()
  }
  assert.equal(p.maxMp,before+10);assert.equal(run.stars,7);
  run.time=20;finishRun()
 }
 restoreCampaign();assert.equal(campaign.cleared,stages.length);assert.equal(p.maxMp,100+10*stages.length)
`));
test('Replay: no duplicate XP, no repeated chest, keep best stats, merge stars and never rewind',()=>game()(`
 kill(enemies[0]);run.time=22;run.stars=3;run.revealed=true;
 const chest=treasureSpot(3);p.x=chest.x;p.y=chest.y;collectTreasure();finishRun();
 enterStage(stages[1]);run.time=40;finishRun();
 restoreCampaign();enterStage(stages[0]);kill(enemies[0]);assert.equal(p.xp,20);
 kill(enemies[1]);assert.equal(p.xp,40);
 run.revealed=true;p.x=chest.x;p.y=chest.y;collectTreasure();assert.equal(p.maxMp,110);
 run.time=35;run.stars|=4;run.hits=1;finishRun();
 restoreCampaign();assert.equal(campaign.cleared,2);assert.equal(p.kills,2);
 const record=campaign.records[0];assert.equal(record.best,22);assert.equal(record.stars,7);assert.ok(record.clean)
`));
test('Legacy saves migrate without losing upgrades or the furthest level',()=>game()(`
 const stats={...freshHero(),lv:3,power:2,kills:10,need:160,spell:1};
 localStorage.setItem(saveKey(0),JSON.stringify({time:10,cleared:7,stats}));
 restoreCampaign();assert.equal(campaign.cleared,7);assert.equal(p.power,2);
 enterStage(stages[0]);run.stars=1;run.time=30;finishRun();
 assert.equal(loadProgress(0).cleared,7);assert.equal(loadProgress(0).records[0].stars,1);
 assert.equal(loadProgress(1),null)
`));
test('Storm owl phase changes, lightning warning and dodge window, then entry into the caverns',()=>game()(`
 for(const s of stages.slice(0,7)){enterStage(s);run.time=10;finishRun()}
 restoreCampaign();enterStage(stages[campaign.cleared]);assert.equal(stage,storm);
 const owl=enemies[0];assert.equal(owl.hp,15);
 moveOwl(owl,1.61);assert.ok(owl.dash>0);moveOwl(owl,1.25);
 owl.hp=10;moveOwl(owl,2.2);assert.equal(hazards.length,1);
 updateHazards(.8);assert.equal(p.hp,3);
 updateHazards(.22);assert.equal(p.hp,2);
 hazards=[];p.x=500;owl.hp=5;owl.turn=3;moveOwl(owl,2.3);assert.equal(hazards.length,3);
 p.immune=0;p.x+=100;updateHazards(1);assert.equal(p.hp,2);
 p.x=finish;p.vx=p.vy=0;tick(1);assert.equal(mode,'play');
 damageEnemy(owl,{damage:5});tick(1);assert.equal(mode,'cleared');
 assert.equal(loadProgress(0).cleared,8)
`));
test('Legacy kill credit is limited to old stages and counted once across retries',()=>game()(`
 const stats={...freshHero(),kills:2,xp:40};
 localStorage.setItem(saveKey(0),JSON.stringify({time:10,cleared:1,stats}));
 restoreCampaign();enterStage(stages[0]);kill(enemies[0]);retry();
 kill(enemies[0]);assert.equal(run.legacy.remaining,1);finishRun();
 restoreCampaign();enterStage(stages[1]);kill(enemies[0]);assert.equal(p.kills,3);finishRun();
 restoreCampaign();enterStage(stages[0]);kill(enemies[0]);kill(enemies[1]);assert.equal(p.kills,3);
 kill(enemies[2]);assert.equal(p.kills,4)
`));
test('All stage scores loop after eight bars, with extra percussion in later boss phases',()=>game()(`
 assert.equal(scores.length,stages.length);
 const notes=[];
 voice=(_,wave,hz,at,duration,volume)=>{
  assert.ok(Number.isFinite(hz)&&hz>0&&at>=0&&duration>0&&volume>0);
  notes.push([wave,hz])
 };
 for(const [index,song] of scores.entries()){
  assert.equal(!!song.boss,[arena,storm,core].includes(stages[index]));
  assert.equal(song.roots.length,8);assert.equal(song.lead.length,8);
  assert.ok(song.lead.every(line=>/^[0-9.]{8}$/.test(line)));
  const player={step:0,at:0,song};
  function loop(phase){
   notes.length=0;
   for(let i=0;i<64;i++)playStep(player,phase);
   return notes.slice()
  }
  const first=loop(1);assert.deepEqual(loop(1),first);
  if(song.boss)assert.ok(loop(3).length>first.length)
 }
`));
test('Music uses one audio clock, remembers settings, suspends for dialogs and restarts on retry',()=>game()(`
 sound=true;
 window.AudioContext=class{
  currentTime=0;
  createGain(){return {connect(){},gain:{setTargetAtTime(v){this.value=v}}}}
 };
 voice=()=>{};syncScore();
 const player=scorePlayer;assert.ok(player.step>0);syncScore();assert.equal(player,scorePlayer);
 for(let i=1;i<=20;i++){audio.currentTime=i/10;pumpScore()}
 pause();assert.equal(scorePlayer,null);assert.equal(player.bus.gain.value,0);
 const resume=run.musicStep;assert.ok(resume>0);pause();assert.ok(scorePlayer.step>=resume);
 retry();assert.ok(scorePlayer.step<resume);assert.equal(scorePlayer.session,run);
 $('#music').onclick();assert.equal(localStorage.getItem('skybound.music'),'off');
 assert.equal(scorePlayer,null);assert.ok(sound);
 $('#music').onclick();$('#sound').onclick();assert.equal(scorePlayer,null);
 assert.equal(master.gain.value,0);assert.equal(localStorage.getItem('skybound.sound'),'off');
 $('#sound').onclick();enterStage(storm);assert.equal(scorePlayer.song,scores[7]);
 damageEnemy(enemies[0],{damage:20});assert.equal(scorePlayer,null)
`));
test('Impact effects decay, respect reduced motion and leave collisions and camera intact',()=>game()(`
 const before=[p.x,p.y,cam,camY];
 impact(p.x,p.y,4,'#fff');assert.equal(tremor,4);assert.equal(ripples.length,1);
 updateImpacts(.35);assert.equal(tremor,0);assert.equal(ripples.length,0);
 reducedMotion.matches=true;impact(100,300,5,'#fff');assert.equal(tremor,0);
 assert.equal(ripples.length,0);assert.deepEqual([p.x,p.y,cam,camY],before)
`));

test('Fifty individual items, independent starter slots, legacy presets and hero saves',()=>game()(`
 assert.equal(wearSlots.length,5);assert.equal(outfits.length,10);
 assert.equal(new Set(wearSlots.flatMap(s=>slots[s].items)).size,50);
 localStorage.setItem(saveKey(0)+'.starter','1');
 continueGame();assert.ok(wearSlots.every(slot=>wornPiece(campaign.gear,slot)===1));
 assert.ok(equipItem('chest',0));assert.ok(equipItem('feet',0));
 assert.ok(!equipItem('head',2));assert.ok(!equipItem('legs',7));
 saveGear();assert.equal(loadProgress(0),null);
 select(1);continueGame();assert.deepEqual(campaign.gear,defaultGear());
 select(0);continueGame();assert.deepEqual(wearSlots.map(s=>wornPiece(campaign.gear,s)),[1,0,1,1,0]);
 assert.equal(sprites[0].key,'1,0,1,1,0:null');
 finishRun();restoreCampaign();assert.equal(wornPiece(campaign.gear,'feet'),0);
 assert.ok(equipItem('outfit',1));assert.deepEqual(campaign.gear,defaultGear(1))
`));
test('Coins accrue once per clear, star and chest; buying is separate from equipping and dust',()=>game()(`
 const balance=()=>coinBalance(campaign.records,campaign.gear);
 assert.equal(balance(),0);assert.ok(!buyPiece('head',7));
 run.stars=1;assert.match(finishRun(),/\\+10 Münzen/);
 assert.equal(balance(),10);assert.ok(!buyPiece('head',8));
 assert.ok(buyPiece('head',7));assert.equal(balance(),2);
 assert.equal(wornPiece(campaign.gear,'head'),0);assert.ok(!buyPiece('head',7));
 assert.ok(!equipItem('feet',7));assert.ok(equipItem('head',7));
 saveGear();restoreCampaign();assert.equal(wornPiece(campaign.gear,'head'),7);
 enterStage(stages[0]);assert.doesNotMatch(finishRun(),/Münzen/);
 assert.equal(balance(),2);
 run.stars=7;run.chest=true;p.maxMp+=10;finishRun();assert.equal(balance(),10);
 assert.ok(buyPiece('legs',7));assert.equal(balance(),0);
 assert.equal(dustLeft(campaign.records,campaign.gear.ranks),3);
 assert.ok(upgradeAmulet(0));assert.equal(balance(),0);
 assert.ok(!buyPiece('arms',1));assert.ok(!buyPiece('bad',7));assert.ok(!buyPiece('head',7.1))
`));
test('Invalid and duplicate purchases cannot unlock unearned pieces',()=>game()(`
 const records=[{stars:0,chest:false}];
 const raw={outfit:9,pieces:{arms:9,head:7,legs:8,feet:1},bought:['head:7','head:7','arms:9','legs:-1','bad']};
 const valid=readGear(raw,records);
 assert.deepEqual(valid.bought,['head:7']);assert.equal(coinBalance(records,valid),0);
 assert.equal(valid.outfit,0);assert.deepEqual(valid.pieces,{head:7,feet:1});
 raw.bought.push('legs:8');
 assert.deepEqual(readGear(raw,records).pieces,{feet:1});
 assert.deepEqual(readGear({outfit:8,bought:'head:8',pieces:{head:'8'}},records),defaultGear())
`));
test('All sets are attainable and every slot changes the gameplay sheet independently',()=>game()(`
 for(const s of stages){
  enterStage(s);run.relay=!!s.relay;run.stars=7;run.chest=true;p.maxMp+=10;finishRun()
 }
 const gear=campaign.gear;
 for(const slot of wearSlots){
  assert.equal(slots[slot].items.length,10);
  const variants=new Set();
  for(let i=0;i<10;i++){
   if(itemPrice(slot,i))assert.ok(buyPiece(slot,i));
   assert.ok(equipItem(slot,i));
   const {source,cells}=hero(0,'atlas',gear);
   assert.doesNotMatch(source,/undefined|NaN/);
   assert.equal(!!cells.cloak,slot==='chest'&&i>0);
   variants.add(source);
   assert.ok(equipItem(slot,0))
  }
  assert.equal(variants.size,10)
 }
 assert.equal(coinBalance(campaign.records,gear),63);
 assert.ok(equipItem('outfit',8));assert.ok(equipItem('chest',6));
 assert.ok(equipItem('amulet',2));saveGear();restoreCampaign();
 assert.equal(wornPiece(campaign.gear,'chest'),6);
 assert.equal(wornPiece(campaign.gear,'feet'),8);assert.equal(campaign.gear.amulet,2);
 assert.equal(coinBalance(campaign.records,campaign.gear),63)
`));
test('Starter outfits are separate per heroine and never create a checkpoint',()=>game()(`
 assert.ok(!equipItem('outfit',2));assert.ok(!equipItem('amulet',0));
 assert.ok(!upgradeAmulet(0));assert.ok(equipItem('outfit',1));saveGear();
 assert.equal(loadProgress(0),null);
 select(1);start();assert.equal(campaign.gear.outfit,0);
 select(0);continueGame();assert.equal(campaign.gear.outfit,1);
 assert.equal(stage,stages[0]);assert.equal(sprites[0].key,'1:null');
`));
test('Pre-wardrobe saves retroactively unlock items and reject invalid gear without losing progress',()=>game()(`
 for(const s of stages.slice(0,4)){enterStage(s);run.stars=3;finishRun()}
 const raw=JSON.parse(localStorage.getItem(saveKey(0)));delete raw.gear;
 localStorage.setItem(saveKey(0),JSON.stringify(raw));restoreCampaign();
 assert.equal(dustLeft(campaign.records,campaign.gear.ranks),8);
 assert.ok(equipItem('outfit',3));assert.ok(!equipItem('outfit',4));
 assert.ok(equipItem('amulet',2));assert.ok(!equipItem('amulet',1));
 for(const ranks of [[3,1,3],[1,2,1],[1,1,4],[1,1.5,1],[]]){
  raw.gear={outfit:4,amulet:1,ranks};
  localStorage.setItem(saveKey(0),JSON.stringify(raw));restoreCampaign();
  assert.equal(campaign.cleared,4);assert.deepEqual(campaign.gear,defaultGear())
 }
`));
test('Only distinct stars fund upgrades; spending survives replay and all 24 stars fund all ranks',()=>game()(`
 run.stars=3;run.chest=true;p.maxMp+=10;
 const reward=finishRun();assert.match(reward,/Windfeder/);assert.match(reward,/Mondstein/);
 assert.ok(upgradeAmulet(1));assert.ok(!upgradeAmulet(1));assert.ok(!upgradeAmulet(0));
 assert.ok(equipItem('amulet',1));saveGear();restoreCampaign();
 enterStage(stages[0]);assert.doesNotMatch(finishRun(),/Neu:/);
 const dustBalance=()=>dustLeft(campaign.records,campaign.gear.ranks);
 assert.equal(dustBalance(),0);
 run.stars|=4;finishRun();assert.equal(dustBalance(),1);
 for(const s of stages.slice(1,8)){enterStage(s);run.stars=7;finishRun()}
 assert.equal(dustBalance(),22);assert.ok(equipItem('outfit',4));
 for(const i of [0,1,2]){
  while(campaign.gear.ranks[i]<3)assert.ok(upgradeAmulet(i));
  assert.ok(!upgradeAmulet(i))
 }
 saveGear();restoreCampaign();
 assert.equal(dustBalance(),0);assert.equal(totalStars(campaign.records),24);
 assert.equal(campaign.gear.outfit,4);assert.equal(campaign.gear.amulet,1);
 assert.equal(p.maxMp,110);assert.equal(p.speed,300);assert.equal(campaign.cleared,8)
`));
test('One passive at a time: speed and mana never stack on retry, shields block hits but not falls',()=>game()(`
 run.chest=true;p.maxMp+=10;run.stars=7;finishRun();
 enterStage(stages[1]);run.stars=7;finishRun();
 for(const i of [0,1,2])assert.ok(upgradeAmulet(i));
 equipItem('amulet',0);enterStage(stages[0]);retry();keys.add('ArrowRight');tick(35);
 assert.equal(p.vx,330);assert.equal(p.speed,300);assert.equal(run.bonus.mana,0);
 equipItem('amulet',1);retry();p.mp=0;tick(120);
 assert.ok(Math.abs(p.mp-2)<1e-8);assert.equal(run.bonus.speed,1);
 equipItem('amulet',2);retry();assert.equal(run.bonus.mana,0);
 hurt(false);hurt(false);assert.equal(p.hp,3);assert.equal(run.bonus.shield,1);
 hurt(true);assert.equal(p.hp,2);assert.equal(run.bonus.shield,1);
 p.immune=0;hurt(false);assert.equal(run.bonus.shield,0);assert.equal(p.hp,2);
 p.immune=0;hurt(false);assert.equal(p.hp,1);
 retry();assert.equal(run.bonus.shield,2);
 equipItem('amulet',2);retry();assert.equal(run.bonus.shield,0);
 assert.equal(campaign.gear.amulet,null);assert.equal(spellDamage(),1)
`));
test('A complete V1.19 save continues in the cave with the same stats, gear and stars',()=>game()(`
 const stats={...freshHero(),maxMp:180,lv:5,power:3,need:240,kills:30,spell:2};
 const records=stages.slice(0,8).map(()=>({best:33,stars:7,chest:true,clean:true,credited:0,kills:0}));
 const gear={outfit:4,amulet:0,ranks:[3,3,3]};
 localStorage.setItem(saveKey(0),JSON.stringify({time:10,cleared:8,stats,records,gear}));
 continueGame();assert.equal(stage,grotto);assert.equal(run.index,8);
 assert.deepEqual(campaign.gear,gear);assert.equal(p.maxMp,180);assert.equal(p.power,3);
 assert.equal(totalStars(campaign.records),24);assert.equal(run.bonus.speed,1.15);
 assert.ok(!campaign.records.some(r=>r.relay));assert.ok(!equipItem('outfit',5));
`));
test('Both new routes allow single jumps along the lower and upper paths without enemies',()=>game()(`
 for(const s of [grotto,magma])for(const upper of [false,true]){
  start();enterStage(s);enemies=[];
  const fork=level[s===grotto?3:5];
  keys.add('ArrowRight');keys.add('ArrowUp');
  for(let i=0;i<3200&&mode==='play';i++){
   const margin=!upper&&p.tile===fork?135:22;
   if(p.ground&&p.x>p.tile[0]+p.tile[2]-margin)p.buffer=.13;
   update(1/120)
  }
  assert.equal(p.hp,3);assert.equal(mode,'cleared');assert.equal(checkpoint,s.flags.length);
  assert.equal(run.relay,upper);assert.equal(!!(run.stars&2),upper)
 }
`));
test('Prism trials require ordered rings, time out, and save medals only at the gate',()=>game()(`
 for(const s of stages.slice(0,8)){enterStage(s);finishRun()}
 function ring(i){
  const [x,y,w]=level.at(stage.relay[i]);p.x=x+w/2;p.y=y;collectTreasure()
 }
 enterStage(grotto);ring(1);assert.equal(run.rings,0);
 ring(0);assert.equal(run.deadline,4);
 run.time=4.1;ring(1);assert.equal(run.rings,0);
 ring(0);ring(1);ring(2);assert.ok(run.relay);
 retry();assert.ok(!run.relay);assert.equal(loadProgress(0).cleared,8);
 for(const s of [grotto,magma]){
  enterStage(s);ring(0);ring(1);ring(2);
  assert.ok(!equipItem('outfit',5));finishRun();restoreCampaign()
 }
 assert.ok(equipItem('outfit',5));saveGear();restoreCampaign();
 assert.equal(campaign.gear.outfit,5);assert.equal(p.maxMp,120);
 enterStage(grotto);assert.ok(run.relay);ring(0);assert.equal(run.rings,0);
 finishRun();assert.equal(p.maxMp,120);assert.equal(loadProgress(0).cleared,10);
`));
test('Bat warns before diving; lantern locks aim and launches dodgeable sparks outside boss arenas',()=>game()(`
 enterStage(grotto);
 const bat=enemies[0];bat.age=1.5;moveEnemy(bat,.01);
 assert.ok(bat.alert);const top=bat.y;bat.age=2.46;moveEnemy(bat,.01);
 assert.ok(!bat.alert&&bat.y>top+90);
 enterStage(magma);
 const lantern=enemies[0];moveEnemy(lantern,.01);assert.ok(lantern.alert);
 assert.equal(hazards.length,0);p.x=550;moveEnemy(lantern,.8);
 assert.equal(hazards.length,1);const spark=hazards[0];assert.ok(spark.v<0);
 updateHazards(.1);assert.equal(hazards.length,1);
 p.x=spark.x;p.y=440;updateHazards(.01);assert.equal(p.hp,3);
 p.y=590;updateHazards(.01);assert.equal(p.hp,2);assert.equal(hazards.length,0);
 retry();assert.equal(p.hp,3);assert.equal(hazards.length,0)
`));
test('Golem: low/high volleys, locked spike warnings, retry, gate and final save',()=>game()(`
 for(const s of stages.slice(0,10)){enterStage(s);finishRun()}
 enterStage(core);const boss=enemies[0];
 assert.equal(boss.hp,18);moveGolem(boss,1);assert.equal(boss.attack,'low');assert.equal(hazards.length,0);
 moveGolem(boss,.7);assert.equal(hazards.length,2);
 p.x=hazards[0].x;updateHazards(.01);assert.equal(p.hp,2);
 p.immune=0;hazards=[];boss.hp=12;moveGolem(boss,2.2);
 assert.equal(hazards.length,1);assert.ok(hazards[0].spike);
 updateHazards(.9);assert.equal(p.hp,2);p.x+=90;updateHazards(.15);assert.equal(p.hp,2);
 hazards=[];moveGolem(boss,2);assert.equal(boss.attack,'high');
 p.x=hazards[0].x;updateHazards(.01);assert.equal(p.hp,2);
 p.y-=100;updateHazards(.01);assert.equal(p.hp,1);
 hazards=[];boss.hp=6;boss.turn=4;p.x=600;moveGolem(boss,2);
 assert.equal(hazards.length,3);retry();assert.equal(hazards.length,0);
 p.x=finish;tick(1);assert.equal(mode,'play');
 damageEnemy(enemies[0],{damage:18});tick(1);assert.equal(mode,'won');
 assert.equal(loadProgress(0).cleared,11);assert.equal(loadProgress(0).stats.kills,1);
`));
test('Both heroines can clear the entire new chapter with enemies enabled and a rank III shield',()=>game()(`
for(const hero of [0,1]){
 select(hero);start();
 Object.assign(p,{lv:8,need:360,maxMp:230,maxHp:5,power:4,spell:2,kills:70});
 for(const s of stages.slice(0,8)){enterStage(s);run.stars=7;run.chest=true;finishRun()}
 equipItem('amulet',2);upgradeAmulet(2);upgradeAmulet(2);saveGear();
 function step(){
  update(1/120);
  if(mode==='upgrade')$('#actions').children[4].onclick()
 }
 for(const s of [grotto,magma]){
  continueGame();assert.equal(stage,s);
  for(let i=0;i<3200&&mode==='play';i++){
   keys.add('ArrowUp');keys.add('ArrowRight');
   if(p.ground&&p.x>p.tile[0]+p.tile[2]-22)p.buffer=.13;
   if(enemies.some(e=>Math.hypot(e.x-p.x,e.y-p.y)<165))keys.add('ControlRight');
   else keys.delete('ControlRight');
   if(!p.ground&&!p.airUsed&&p.vy>0&&p.y>588)p.buffer=.1;
   step()
  }
  assert.equal(mode,'cleared');assert.ok(run.relay)
 }
 continueGame();assert.equal(stage,core);p.spell=1;
 for(let i=0;i<3200&&mode==='play';i++){
  keys.clear();
  if(gateLocked()){
   const boss=enemies[0];
   if(!shots.length&&boss.immune<=0&&p.ground)keys.add('ControlRight');
   if(hazards.some(h=>h.shard&&h.y>500&&Math.abs(h.x-p.x)<110)&&p.ground)p.buffer=.15
  }else keys.add('ArrowRight');
  step()
 }
 assert.equal(mode,'won');assert.equal(loadProgress(choice).cleared,11);
 assert.ok(outfits[5].unlocked(campaign.records))
}
`));
test('Difficulty belongs to each heroine, survives reload and never becomes a permanent stat',()=>game()(`
 assert.equal(difficultyFor(0),1);assert.equal(run.difficulty,1);
 chooseDifficulty(0);assert.equal(loadProgress(0),null);
 assert.equal(run.difficulty,1);retry();assert.equal(run.difficulty,1);
 sessionDifficulty.length=0;continueGame();assert.equal(run.difficulty,0);
 assert.equal(enemies[0].maxHp,1);assert.equal(enemies[2].maxHp,2);
 p.mp=0;tick(120);assert.ok(Math.abs(p.mp-3)<1e-8);
 run.time=41;finishRun();const saved=localStorage.getItem(saveKey(0));
 chooseDifficulty(2);assert.equal(localStorage.getItem(saveKey(0)),saved);
 select(1);start();assert.equal(run.difficulty,1);assert.equal(enemies[2].maxHp,3);
 select(0);restoreCampaign();enterStage(stages[0]);
 assert.equal(run.difficulty,2);assert.equal(enemies[2].maxHp,4);assert.equal(run.bonus.mana,0);
 assert.equal(p.maxMp,100);assert.equal(spellDamage(),1);
 for(const d of [0,1,2])for(const s of [arena,storm,core]){
  enterStage(s,'',d);assert.equal(enemies[0].maxHp,enemyHealth[enemies[0].kind]+(d-1)*3)
 }
`));
test('Old records earn retroactive achievements but only Standard times and no silent medals',()=>game()(`
 const records=stages.map(s=>({stars:7,chest:true,relay:!!s.relay,credited:0,kills:s.enemies.length,clean:true,best:24}));
 const stats={...freshHero(),maxMp:210};
 localStorage.setItem(saveKey(0),JSON.stringify({cleared:11,stats,time:10,records}));
 restoreCampaign();assert.equal(campaign.cleared,11);
 assert.deepEqual(campaign.records[0].times,[null,24,null]);
 const awards=achievements(campaign.records);
 assert.equal(awards.length,10);assert.equal(awards.filter(a=>a.done).length,8);
 assert.equal(awards[8].value,0);assert.equal(awards[9].value,0);
 assert.equal(stageGoals(0,campaign.records[0]).filter(g=>g[3]).length,3);
 assert.ok(!meetsTime(0,0));assert.equal(targetTimes.length,stages.length);
 assert.equal(raceTime(59.999),'1:00,0')
`));
test('Race clock pauses, retries and times out without blocking completion; personal bests stay separate',()=>game()(`
 enterStage(stages[0],'race');assert.equal(run.trial,'');
 run.time=45;finishRun();enterStage(stages[0],'race',0);
 tick(60);const elapsed=run.time;pause();tick(240);assert.equal(run.time,elapsed);pause();
 retry();assert.equal(run.trial,'race');assert.equal(run.difficulty,0);assert.equal(run.time,0);
 run.time=targetTimes[0];assert.equal(challengeResult(),'Zeitlimit ✓');
 tick(1);assert.equal(challengeLabel(),'Zeit abgelaufen');
 p.x=finish;tick(1);assert.equal(mode,'cleared');
 assert.match($('#panel p').textContent,/Zeitlimit verpasst/);
 assert.ok(!stageGoals(0,campaign.records[0])[0][3]);
 for(const [difficulty,time] of [[0,20],[2,27],[2,31],[1,40]]){
  enterStage(stages[0],'race',difficulty);run.time=time;finishRun()
 }
 restoreCampaign();const r=campaign.records[0];
 assert.deepEqual(r.times,[20,40,27]);assert.equal(r.best,20);
 assert.ok(stageGoals(0,r)[0][3]);assert.equal(achievements(campaign.records)[9].value,1)
`));
test('Silent trial blocks spells, keeps dash and saves each objective only on a distinct clear',()=>game()(`
 Object.assign(p,{lv:8,need:360,spell:2,power:4});
 for(const s of stages.slice(0,3)){enterStage(s);run.time=56;finishRun()}
 const awards=()=>achievements(loadProgress(0).records);
 enterStage(stages[0],'silent',2);keys.add('ControlRight');pendingShot=true;tick(3);
 switchAbility();assert.equal(p.spell,2);assert.equal(shots.length,0);assert.equal(p.mp,p.maxMp);
 assert.ok($('#bolt').hidden&&$('#switch').hidden);dash();assert.ok(p.dashCool>0);
 retry();assert.equal(run.trial,'silent');assert.equal(awards()[8].value,0);
 for(const i of [0,0,1,2]){
  enterStage(stages[i],'silent',2);run.time=52;const result=finishRun();
  assert.equal(awards()[8].value,i+1);assert.equal(awards()[9].value,i+1);
  if(i===2)assert.match(result,/2 neue Erfolge/)
 }
 enterStage(stages[0]);assert.equal(run.trial,'');assert.ok(!$('#bolt').hidden);
 cast();assert.ok(shots.length);run.time=55;assert.doesNotMatch(finishRun(),/Erfolg/);
 assert.equal(awards()[8].value,3);assert.equal(campaign.cleared,3)
`));
test('All three bosses can be defeated by stomping on Meister with magic disabled',()=>game()(`
for(const i of [3,7,10]){
 start();Object.assign(p,{lv:8,need:360,maxMp:200,maxHp:5,power:4,spell:2,kills:70});
 for(const s of stages.slice(0,i+1)){enterStage(s);run.stars=7;run.time=25;finishRun()}
 equipItem('amulet',2);upgradeAmulet(2);upgradeAmulet(2);
 enterStage(stages[i],"silent",2);
 for(let n=0;n<6000&&mode==='play';n++){
   keys.clear();keys.add('ControlRight');
   if(gateLocked()){
    const b=enemies[0],distance=b.x-p.x;
    const dx=distance-p.vx*.085;
    if(Math.abs(dx)>10)keys.add(dx>0?'ArrowRight':'ArrowLeft');
    if(Math.abs(distance)<145&&p.ground)p.buffer=.15;
    if(p.vy<0)keys.add('ArrowUp')
   }else keys.add('ArrowRight');
   update(1/120);assert.equal(shots.length,0)
 }
 assert.equal(mode,'cleared');assert.equal(run.kills,1);
 assert.ok(campaign.records[i].silent)
}
`));
test('Ghost captures a real route and checkpoint splits, never alters physics or replaces a faster run',()=>game()(`
 for(const s of stages.slice(0,9)){enterStage(s);run.time=42;finishRun()}
 function race(delay){
  enterStage(grotto,'race');enemies=[];tick(delay);
  keys.add('ArrowRight');keys.add('ArrowUp');
  for(let i=0;i<3200&&mode==='play';i++){
   if(p.ground&&p.x>p.tile[0]+p.tile[2]-22)p.buffer=.13;
   update(1/120)
  }
  assert.equal(mode,'cleared');return run.time
 }
 const first=race(120),path=loadGhost(8,1);
 assert.equal(first,path.time);assert.equal(path.splits.length,grotto.flags.length);
 assert.ok(path.frames.length>100);assert.ok(ghostAt(path,first).x>=finish);
 assert.equal(ghostAt(path,first+1),null);
 assert.ok(race(240)>first);assert.deepEqual(loadGhost(8,1),path);
 assert.equal(race(120),first);assert.equal(p.maxMp,110);
 const faster=race(0);assert.ok(faster<first);assert.equal(loadGhost(8,1).time,faster);
 assert.equal(loadGhost(8,2),null);assert.equal(loadGhost(9,1),null);
 select(1);assert.equal(loadGhost(8,1),null)
`));
test('Ghost interpolation never flies across a respawn; pause and restart do not advance or retain the track',()=>game()(`
 run.time=60;finishRun();enterStage(stages[0],'race');
 const path=run.track;
 p.x=200;run.time=.1;sampleGhost();assert.equal(ghostAt(path,.05).x,150);
 respawn();run.time=.2;sampleGhost();assert.equal(ghostAt(path,.19).x,200);
 assert.equal(ghostAt(path,.2).x,100);
 pause();tick(240);assert.equal(path.frames.length,3);pause();
 retry();assert.equal(run.track.frames.length,1);assert.equal(loadGhost(0,1),null);
 for(let i=1;i<=3600;i++){run.time=i/10;sampleGhost()}
 assert.ok(run.track.frames.length<=ghostLimit);assert.equal(run.track.frames[0][0],0);
 assert.ok(run.track.interval>.1)
`));
test('Ghost preference, validation and storage failures are isolated from the campaign',()=>game()(`
 run.time=46;finishRun();reducedMotion.matches=true;
 enterStage(stages[0],'race');assert.equal(run.track,undefined);
 toggleGhost();ghostPreference.length=0;assert.ok(ghostEnabled());
 const key=ghostKey(0,1);
 for(const raw of ['{','null','{}',JSON.stringify({time:2,frames:[[0,100,590,1,0],[2000,5360,590,99,0]],splits:[]})]){
  localStorage.setItem(key,raw);assert.equal(loadGhost(0,1),null)
 }
 localStorage.setItem(key,'{');
 const write=localStorage.setItem;
 localStorage.setItem=(k,v)=>{if(k===key)throw Error('quota');write(k,v)};
 retry();assert.ok(run.track);assert.equal(run.ghost,null);
 run.time=23;p.x=finish;tick(1);assert.equal(mode,'cleared');
 assert.match($('#panel p').textContent,/Geist nicht gespeichert/);
 assert.equal(loadProgress(0).records[0].best,run.time);
 toggleGhost();retry();assert.equal(run.track,undefined);
 assert.ok(!ghostEnabled());reducedMotion.matches=false;
 select(1);assert.ok(ghostEnabled())
`));
test('First-run guide waits for input, persists once, and can be reopened without advancing a run',()=>game({firstVisit:true})(`
 assert.equal(mode,'intro');tick(250);assert.equal(run.time,0);
 assert.equal(loadProgress(0),null);assert.equal(localStorage.getItem('skybound.intro'),null);
 $('#actions').children[0].onclick();assert.equal(mode,'play');
 assert.equal(localStorage.getItem('skybound.intro'),'seen');
 tick(5);pause();const t=run.time;
 $('#actions').children[3].onclick();assert.equal(mode,'help');
 tick(120);assert.equal(run.time,t);pause();assert.equal(mode,'paused');
 pause();retry();assert.equal(mode,'play');assert.equal(run.time,0);
 guideSeen=false;start();assert.equal(mode,'play')
`));
test('A prior campaign skips the new intro, including when switching heroines',()=>game({firstVisit:true})(`
 pause();assert.equal(mode,'menu');
 localStorage.setItem(saveKey(0),JSON.stringify({time:10,cleared:1,stats:freshHero()}));
 select(1);start();assert.equal(mode,'play');assert.equal(loadProgress(0).cleared,1)
`));
test('Unavailable campaign storage does not break play when time can be saved',()=>game({firstVisit:true})(`
 const get=localStorage.getItem,set=localStorage.setItem;
 localStorage.getItem=k=>{if(k===dailyTime.key)return get(k);throw Error('Storage unavailable')};
 localStorage.setItem=(k,v)=>{if(k===dailyTime.key)return set(k,v);throw Error('Storage unavailable')};
 $('#actions').children[0].onclick();retry();assert.equal(mode,'play');
 run.time=24;assert.match(finishRun(),/Speichern nicht möglich/);
 show('menu');assert.equal(loadProgress(0),null);start();assert.equal(mode,'play')
`));
test('If the timer cannot persist, starting or retrying fails closed',()=>game({firstVisit:true})(`
 localStorage.setItem=()=>{throw Error('storage disabled')};
 $('#actions').children[0].onclick();assert.equal(mode,'locked');assert.ok(dailyTime.unavailable);
 retry();assert.equal(mode,'locked');assert.equal($('#dailyLock').hidden,false)
`));
test('Only play consumes the shared allowance; timeouts abort before physics and preserve saves',()=>game({firstVisit:true,timed:true})(`
 advance(600000);assert.equal(dailyTime.used,0);
 $('#actions').children[0].onclick();
 advance(90000);pause();advance(3600000);
 assert.equal(dailyTime.used,90000);
 show('menu');select(1);start();advance(100000);retry();advance(10000);
 assert.equal(dailyTime.used,200000);assert.equal(dailyTime.label,'16:40');
 run.time=42;finishRun();
 const saved=localStorage.getItem(saveKey(1));
 show('menu');select(0);start();keys.add('ArrowRight');pendingShot=true;
 advance(999999);assert.equal(mode,'play');assert.equal(dailyTime.seconds,1);
 advance(1);assert.equal(mode,'locked');assert.equal(keys.size,0);assert.equal(pendingShot,false);
 assert.equal(localStorage.getItem(saveKey(1)),saved);
 assert.equal(localStorage.getItem(saveKey(0)),null);
 const spent=JSON.parse(localStorage.getItem(dailyTime.key));assert.equal(spent.used,1200000);
 pause();retry();continueGame();start();assert.equal(mode,'locked');
 advance(dailyTime.midnight-Date.now()-1);assert.equal(mode,'locked');
 advance(1);assert.equal(mode,'menu');assert.equal(dailyTime.label,'20:00');
 continueGame();assert.equal(mode,'play');assert.equal(run.time,0)
`));
test('A stage crossing local midnight only charges post-midnight play to the new day',()=>game({timed:true})(`
 advance(10000);pause();advance(dailyTime.midnight-Date.now()-10000);
 pause();advance(16000);assert.equal(mode,'play');assert.equal(dailyTime.used,6000);
 assert.equal(JSON.parse(localStorage.getItem(dailyTime.key)).used,6000)
`));
test('Reloaded or synchronized time cannot be reduced by a stale tab',()=>game({timed:true})(`
 advance(4000);
 const save=used=>localStorage.setItem(dailyTime.key,JSON.stringify({day:dailyTime.day,used}));
 save(1199500);checkPlayTime(true);advance(200);pause();
 assert.equal(JSON.parse(localStorage.getItem(dailyTime.key)).used,1199700);
 save(1200000);checkPlayTime(true);assert.equal(mode,'locked');
 show('menu');assert.equal(mode,'locked')
`));
