const $=s=>document.querySelector(s), names=['Clara','Theresa'],keys=new Set();
let mode='menu',choice=0,clock=0,cam=0,p,enemies,shots,fx;
const cards=names.map((name,i)=>{
 const btn=document.createElement('button');btn.className='card';btn.onclick=()=>select(i);
 $('#cards').append(btn);return btn
});
const sprites=[];
function setLook(i,gear){
 const {amulet}=gear,parts=wearSlots.map(slot=>wornPiece(gear,slot));
 const key=(parts.every(v=>v===parts[0])?parts[0]:parts.join(','))+':'+amulet;
 if(sprites[i]?.key===key)return;
 cards[i].innerHTML=`<span class="portrait" style="--color:${i?'#21cbbd':'#ff699a'}">${hero(i,'card',gear,amulet)}</span><span class="name">${names[i]}</span>`;
 // Decode one sheet per outfit, not an SVG per frame or pose.
 const {cells,source}=hero(i,'atlas',gear,amulet);
 const image=new Image(),look={key,cells,image};
 sprites[i]=look;
 image.onload=()=>{
  const sheet=document.createElement('canvas');
  sheet.width=image.naturalWidth;sheet.height=image.naturalHeight;
  sheet.getContext('2d').drawImage(image,0,0);
  look.sheet=sheet;needsDraw=true
 };
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
}
names.forEach((_,i)=>setLook(i,loadProgress(i)?.gear||starterGear(i)));
function select(i){choice=i;refreshSave();
 const elementHint=i?'Wasser · Verlangsamt':'Feuer · Brandschaden';
 $('.spell').textContent=elementHint;$('.mobileHint').textContent=elementHint+' ab Stufe 2';
 $('#bolt').classList.toggle('water',!!i);
 $('#element').setAttribute('d',i?'M16 1C13 8 5 13 5 20a11 11 0 0 0 22 0C27 13 19 8 16 1M9 19q3 6 8 7Q8 28 9 19':'M14 1Q25 7 22 16L27 11Q34 28 17 31Q25 24 16 18Q17 23 12 23L13 31Q-2 28 6 10L10 15Q16 10 14 1');
 document.querySelectorAll('.card').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});tone(560+100*i)}
audioControls();
select(latestHero());
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
$('#switch').onclick=switchAbility;
const screens={menu:'#menu',map:'#atlas',gear:'#wardrobe',journal:'#journal',locked:'#dailyLock'};
function show(state){
 if(state!=='locked'&&!dailyTime.sync(state==='play',true))state='locked';
 mode=state;syncScore();
 if(state==='menu')refreshSave();
 keys.clear();resetTouches();
 if(state==='locked'){
  $('#actions').replaceChildren();$('#switch').hidden=true;
  $('#lockTitle').textContent=dailyTime.unavailable?'Speicher gesperrt':'Zeit für eine Pause';
  $('#lockText').textContent=dailyTime.unavailable?
   'Die Spielzeit kann nicht gespeichert werden. Erlaube Websitedaten und lade das Spiel neu.':
   'Du hast heute 20 Minuten gespielt. Ab Mitternacht kannst du wieder spielen. Dein letzter gespeicherter Spielstand bleibt erhalten.'
 }else if(p&&run)syncAbility();
 for(const [name,id] of Object.entries(screens))$(id).hidden=state!==name;
 $('#pad').hidden=$('#pause').hidden=state!=='play';
 $('#shade').hidden=state==='play'||!!screens[state];
 $('#version').hidden=state!=='play'&&state!=='menu';
 document.activeElement?.blur()
}
function start(){
 p=freshHero();campaign=newCampaign();
 enterStage(stages[0])
}
$('#start').onclick=continueGame;
$('#new').onclick=newGame;
function dialog(state,title,msg,actions){
 show(state);
 if(mode==='locked')return;
 const classes=$('#panel').classList;
 classes.toggle('results',state==='cleared'||state==='won');
 classes.toggle('upgrade',state==='upgrade');classes.toggle('paused',state==='paused');
 classes.toggle('instructions',state==='intro'||state==='help');
 $('#panel h1').textContent=title;$('#panel p').textContent=msg;$('#actions').replaceChildren();
 actions.forEach(([label,fn],i)=>{const b=document.createElement('button');b.textContent=label;b.className=i&&state!=='upgrade'?'minor':'gold';b.onclick=fn;$('#actions').append(b)});$('#actions button').focus()
}
const menuAction=['Heldin wählen',()=>show('menu')];
let guideSeen=false;
function needsGuide(){
 if(guideSeen||stage!==stages[0]||campaign.cleared)return false;
 try{if(localStorage.getItem('skybound.intro')==='seen')return false}catch{}
 return !loadProgress(0)&&!loadProgress(1)
}
function instructions(first){
 const movement=touch?'Laufe mit ◀ und ▶. Halte ↑ für hohe Sprünge.':'Mit ← und → laufen. Halte ↑ für hohe Sprünge.';
 const magic=touch?'Ab Stufe 2 zaubern. Ab Stufe 3 mit ⇄ wechseln.':'Zaubern ab Stufe 2: Strg rechts. Wechsel ab Stufe 3: ↓.';
 const lines=[movement,'Spring auf Gegner und sammle Sterne.',magic,
  'Erreiche das Sternentor. Erst dort wird dein Fortschritt in diesem Browser gespeichert.'];
 if(!first)lines.push(touch?'Pause: Ⅱ · Spurt ab Stufe 8: »':'Pause: Esc · '+(audioProvider()?'Musik: M · ':'')+'Spurt ab Stufe 8: Umschalt');
 function play(){
  guideSeen=true;
  try{localStorage.setItem('skybound.intro','seen')}catch{}
  show('play');tone(400,.25,900)
 }
 needsDraw=true;
 dialog(first?'intro':'help',first?'Los geht’s, '+names[choice]+'!':'So spielst du',lines.join('\n'),
  first?[['Spielen',play],menuAction]:[['Zurück zur Pause',showPause]])
}
function pause(){
 if(mode==='play'||mode==='help')showPause();
 else if(mode==='paused')show('play');
 else if(mode==='intro')show('menu')
}
function showPause(){
 const info=[stage.name,difficulties[run.difficulty].name,challengeLabel(),'Zur Wand lenken + springen',
  p.lv>=6&&'2× springen',p.lv>=8&&(touch?'» Spurt':'Umschalt: Spurt')].filter(Boolean).join(' · ');
 dialog('paused','Pause',info+' · ★ '+starCount(run.stars)+'/3 · '+timeText(run.time),
  [['Weiter',()=>show('play')],['Etappe neu starten',retry],menuAction,['Anleitung',()=>instructions(false)]])
}
$('#pause').onclick=pause;addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
addEventListener('keydown',e=>{
 if(mode==='locked')return;
 const k=e.code;
 if(k==='KeyM'&&audioProvider()&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&sound){$('#music').click();return}
 if(k==='Escape'&&!e.repeat)pause();
 if(mode==='upgrade'&&!e.repeat&&/^Digit[1-5]$/.test(k))$('#actions').children[Number(k.at(-1))-1].click();
 if(e.repeat&&['Space','Enter'].includes(k)){e.preventDefault();return}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();select(1-choice);$('.active').focus();return}
 if(mode==='menu'&&['Enter','Space'].includes(k)&&!e.target.closest('nav,#launch')&&!e.repeat){e.preventDefault();continueGame();return}
 if(!$('#shade').hidden&&['ArrowUp','ArrowDown'].includes(k)){
 const a=[...document.querySelectorAll('#actions button')];a[(a.indexOf(document.activeElement)+(k==='ArrowDown'?1:-1)+a.length)%a.length].focus();e.preventDefault();return
 }
 if(mode==='play'&&(k==='ShiftLeft'||k==='ShiftRight')){e.preventDefault();if(!e.repeat)dash();return}
 if(mode==='play'&&k==='ArrowDown'){e.preventDefault();if(!e.repeat)switchAbility();return}
 if(mode!=='play'||!['ArrowLeft','ArrowRight','ArrowUp','ControlRight'].includes(k))return;
 e.preventDefault();keys.add(k);
 if(!e.repeat&&k==='ArrowUp')p.buffer=jumpBuffer;
 if(!e.repeat&&k==='ControlRight')pendingShot=true
});addEventListener('keyup',e=>keys.delete(e.code));
function upgrade(){
 p.lv++;p.xp-=p.need;p.need+=40;tone(520,.4,1400);
 const learned=spells.findIndex(s=>s.level===p.lv);
 const mastery={4:'Zum Wandsprung an die Kante lenken und springen',6:'Doppelsprung · In der Luft noch einmal springen',7:'Meisterschaft · Schlag und Ball kosten 25 % weniger MP',8:touch?'Spurt mit » · Weiche Angriffen aus!':'Spurt mit Umschalt · Weiche Angriffen aus!',9:'Nova+ · Größerer Radius und nur 28 MP'};
 let unlock=mastery[p.lv]||'Wähle eine Verbesserung';
 if(learned>=0){
  p.spell=learned;p.mp=Math.max(p.mp,manaCost());
  const hint=[choice?'Verlangsamt':'Entzündet','Fernkampf',choice?'Friert ein':'Feuerspur'][learned];
  unlock=`${abilityName()} · ${hint} · ${manaCost()} MP`+(learned?` · Wechsel: ${touch?'⇄':'↓'}`:'')
 }
 const skills=[
  ['Lauftempo +15 %',()=>p.speed*=1.15],
  ['Sprunghöhe +15 %',()=>p.jump*=Math.sqrt(1.15)],
  ['Ein Herz mehr & volle Heilung',()=>p.hp=++p.maxHp],
  ['Mana +25 & vollständig auffüllen',()=>p.mp=p.maxMp+=25],
  [`Alle Zauber: +${formatDamage(damagePerUpgrade)} Schaden`,()=>p.power++]
 ];
 dialog('upgrade',`Stufe ${p.lv}!`,unlock,skills.map(([label,apply],i)=>[`${i+1}.  ${label}`,()=>{apply();show('play');tone(780)}]))
}
function burst(x,y,color,label=''){
 for(let j=0;j<12;j++)fx.push({x,y,vx:Math.cos(j*2.4)*140,vy:Math.sin(j*2.4)*140-60,color,life:.36});
 if(label)fx.push({x,y:y-30,vx:0,vy:-66,label,life:.82})
}
function kill(e){
 e.dead=true;run.kills++;
 const distinct=!(run.credited&e.credit);
 const historical=run.index<run.legacy?.through&&run.legacy.remaining>0;
 const fresh=distinct&&!historical;
 run.credited|=e.credit;
 if(distinct&&historical)run.legacy.remaining--;
 if(fresh){p.xp+=20;p.kills++}
 burst(e.x,e.y-25,'#ffec68',fresh?'+20 EP':'');enemyCue(e,true);
 if(e.boss){stopScore();impact(e.x,e.y-45,6,'#ffe85c')}
}
function hurt(fall){
 if(!fall&&(p.immune>0||p.dashTime>0))return;
 run.hits++;
 if(!fall&&run.bonus.shield>0){
  run.bonus.shield--;p.immune=1.5;
  burst(p.x,p.y-66,'#ffe475','Sonnenherz!');tone(490,.27,1120);return
 }
 impact(p.x,p.y-40,3,'#ff7090');
 p.hp--;p.immune=1.5;tone(190,.3,60);
 if(p.hp<=0){dialog('lost','Noch ein Versuch?',`${p.kills} Gegner besiegt · Stufe ${p.lv}`,[['Etappe neu starten',retry],menuAction]);return}
 p.jumpControl=false;p.ground=false;p.grace=0;
 if(fall){respawn()}else{p.vy=-340;p.vx=-p.dir*270;p.motion.hit=.26}
}
function update(dt){
 run.time+=dt;updateImpacts(dt);
 const last=movePlayer(dt);
 p.cool-=dt;p.castTime-=dt;p.immune-=dt;p.land-=dt;p.mp=Math.min(p.maxMp,p.mp+dt*((gateLocked()?5:1)+run.bonus.mana));
 for(const f of embers)f.life-=dt;
 embers=embers.filter(f=>f.life>0);
 if(held('ControlRight')||pendingShot)cast();
 pendingShot=false;
 const limit=climbing()?Math.min(810,p.floor+390):stage.top+220;
 if(p.y>limit){hurt(true);if(mode!=='play')return}
 checkFlag();checkSpring();collectItems();collectTreasure();advanceShots(dt);
 for(const e of enemies){
  moveEnemy(e,dt);
  if(e.dead)continue;
  const hit=e.immune<=0&&shots.find(f=>hits(f,e));
  if(hit){
   if(hit.targets)hit.targets.add(e);else hit.life=0;
   damageEnemy(e,hit);
   if(e.dead)continue
  }
  const king=e.boss,height=king?80:42;
  if(Math.abs(p.x-e.x)<(king?60:38)&&p.y>e.y-height&&p.y<e.y+62){
   if(p.vy>0&&last<=e.y-height+9){
    damageEnemy(e);
    // Hold jump through a stomp to reach the next ledge instead of a short bounce.
    p.vy=held('ArrowUp')?-p.jump:king?-615:-535;
    p.y=e.y-height-1;p.grace=p.buffer=0;p.ground=false
   }else if(!(e.freeze>0))hurt(false);
   if(mode!=='play')return
  }
 }
 updateHazards(dt);if(mode!=='play')return;
 shots=shots.filter(f=>f.life>0);enemies=enemies.filter(e=>!e.dead);
 for(const a of fx){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;if(!a.label)a.vy+=470*dt}fx=fx.filter(a=>a.life>0);
 animateHero(dt);trackCamera(dt*7);sampleGhost();
 if(p.xp>=p.need)upgrade();else if(p.x>=finish&&p.ground&&!gateLocked())completeStage()
}
function slime(e){at(e.x,e.y,1,()=>{
 c.scale(Math.sign(e.v),1+.06*Math.sin(clock*8+e.x));dot(0,0,29,'#25304255',6);
 for(const i of [-1,1]){poly('#432352',i*12,-36,i*24,-53,i*24,-25);dot(i*16,-5,12,'#582369',6)}
 box(-27,-44,54,42,'#422051',19);box(-24,-41,48,34,'#ab45d6',17);dot(-9,-36,8,'#e795ff',3);
 for(const i of [-1,1]){dot(i*10,-22,7,'white',8);dot(i*10+2,-22,4,'#352040',6);poly('#352040',i*2,-25,i*20,-32,i*17,-36,i*2,-30)}
 poly('white',0,-11,6,-11,3,-6)
})}
function hud(){
 if(touch){
  $('#bolt').classList.toggle('low',p.mp<manaCost());
  const button=$('#dash');button.hidden=p.lv<8;button.disabled=p.dashCool>0;
  button.textContent=button.disabled?p.dashCool.toFixed(1):'»'
 }
 c.save();
 const controlsWidth=canvas.clientWidth<=450?150:205;
 const size=touch?Math.min(1.38,(W-controlsWidth*H/canvas.clientHeight)/322):1;
 if(p.lv>=2)$('#switch').style.top=132*size*canvas.clientHeight/H+'px';
 c.scale(size,size);
 box(22,20,293,104,'#143352ee',20);
 heroBadge();
 for(let i=0;i<p.maxHp;i++)text('♥',133+i*Math.min(25,94/p.maxHp),53,Math.min(25,112/p.maxHp),i<p.hp?'#ff6484':'#567087');
 box(228,32,72,26,'#071e3c',13);
 text(dailyTime.label,264,51,17,dailyTime.seconds<=60?'#ff948a':'#ffe475','center',0);
 for(const [y,value,max,color,name] of [[66,p.mp,p.maxMp,'#43dafb','MP'],[92,p.xp,p.need,'#b4ed50','EP']]){
 text(name,122,y+13,14,'white','left');box(153,y,145,14,'#071e3c',7);box(153,y,145*value/max,14,color,7);text(`${Math.floor(value)} / ${max}`,225,y+12,12,'white','center',3)
 }
 c.restore();
 const starSize=touch?Math.min(1.6,W/490):1;
 const starY=touch?H-Math.max((W<H ? .2 : .095)*H,50*H/canvas.clientHeight):H-38;
 at(W/2,starY,starSize,()=>{
  const {amulet,ranks}=campaign.gear;
  const showRings=stage.relay&&run.revealed&&!run.relay&&(run.rings||Math.abs(p.x-level.at(-2)[0])<600);
  if(run.trial||run.difficulty!==1){
   const label=[run.difficulty!==1&&difficulties[run.difficulty].name,challengeLabel()].filter(Boolean).join(' · ');
   const y=showRings?-84:-45;
   box(-137,y-17,274,34,'#143352ee',14);text(label,0,y+6,17,'#ffe475')
  }
  if(showRings){
   const label=run.rings?'◈ '+run.rings+'/3 · '+formatDamage(Math.ceil((run.deadline-run.time)*10)/10)+' s':'◈ 3 Ringe in 4 s';
   box(-88,-62,176,35,'#201848ed',14);text(label,0,-38,18,'#70fff8')
  }
  if(amulet!==null)c.translate(-33.5,0);
  box(-69,-21,amulet===null?138:205,39,'#143352e6',15);
  if(amulet!==null){
   const value=amulet===2?run.bonus.shield:ranks[amulet];
   text(['➤','☾','♥'][amulet],90,7,22,amulets[amulet].color);
   text(value,116,6,17)
  }
  for(let i=0;i<3;i++)text('★',-47+i*30,8,24,run.stars&(1<<i)?'#ffdc45':'#758aaa');
  text('◆',44,7,21,run.chest?'#ffc645':'#758aaa')
 });
 if(p.lv>=8&&!touch){
  box(24,H-49,163,32,'#143352ee',12);
  text(p.dashCool>0?'Spurt · '+p.dashCool.toFixed(1)+' s':'Spurt [Umschalt]',105,H-27,15,'#a4fcff')
 }
 if(W>(touch?1250:935))at(W/2+40,0,touch?1.36:1,()=>{box(-115,26,230,51,'#143352df',16);text((stages.indexOf(stage)+1)+'  •  '+stage.name,0,50,17);box(-94,60,188,6,'#162439',3);box(-94,60,188*progress(),6,'#ffd64b',3)})
 const hintScale=touch?(W>1450?1.38:1.13):1;
 if(p.x<305&&p.floor===590)at(touch?(W-376*hintScale)/2:32,touch?Math.max(222,worldY+60):194,hintScale,()=>{
  const hint=gateLocked()?(stage===core?['Besiege den Prismagolem!','Tief: springen · Hoch: unten bleiben']:stage===storm?['Besiege die Sturmeule!','Blitzfeldern ausweichen!']:['Besiege den König!','Sprung auf die Krone: +10 MP']):
   climbing()?['Zum Gipfel  ↑','Spring von Plattform zu Plattform!']:
   stage.relay?['Geheimnis im Gewölbe','Finde 3 Ringe auf dem Höhenpfad!']:
   run.trial==='silent'?['Ohne Magie','Besiege Gegner mit Sprüngen!']:
   ['Zum Sternentor  →',stage.springs?.length?'Gelbe Pfeile geben dir Sprungkraft!':'Auf Gegner springen · Magie ab St. 2'];
  box(0,0,376,78,'#153350de',15);text(hint[0],188,31,22,'#ffe45b');text(hint[1],188,60,17)
 })
}
function draw(){
 sky(cam,clock,false,stage===stages[1]?camY/(summit-590):null,stage.theme);
 atmosphere();
 c.save();worldTransform();
 scenery();drawEmbers();drawItems();drawTreasure();drawHazards();
 for(const e of enemies){drawEnemy(e);drawElement(e)}
 shots.forEach(drawShot);drawImpacts();drawGhost();
 drawHero();
 for(const a of fx)if(a.label)text(a.label,a.x,a.y,21,'#fff470','center',5);else dot(a.x,a.y,a.life*14,a.color);
 c.restore();hud()
}
let prev=performance.now(),needsDraw=true;
addEventListener('resize',()=>{needsDraw=true;if(p&&stage&&!screens[mode])trackCamera(1)});
function frame(now){let dt=Math.min(.06,(now-prev)/1000);prev=now;
 checkPlayTime();
 if(screens[mode]){clock+=dt;sky(0,clock,true);if(mode==='menu')atmosphere(true)}else if(mode==='play'){
 clock+=dt;while(dt>0&&mode==='play'){const step=Math.min(dt,1/120);update(step);dt-=step}pumpScore();draw()
 }else if(needsDraw)draw();needsDraw=false;requestAnimationFrame(frame)
}
document.addEventListener('DOMContentLoaded',()=>{initPlayTime();requestAnimationFrame(frame)});
