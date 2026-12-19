const $=s=>document.querySelector(s), names=['Clara','Theresa'],keys=new Set();
let mode='menu',choice=0,clock=0,cam=0,p,enemies,shots,fx,audio,sound=true;
const sprites=names.map((name,i)=>{
 const btn=document.createElement('button');btn.className='card';btn.onclick=()=>select(i);
 btn.innerHTML=`<span class="portrait" style="--color:${i?'#21cbbd':'#ff699a'}">${hero(i)}</span><span class="name">${name}</span>`;
 $('#cards').append(btn);
 const poses={};for(const pose of ['idle','rise','apex','fall','land','run','stride','cast','aircast','recover']){
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(hero(i,pose));poses[pose]=img
 }return poses
});
function select(i){choice=i;refreshSave();
 $('.spell').textContent='Magie ab Stufe 2';$('.mobileHint').textContent=spells[0].names[i]+' ab Stufe 2';
 $('#bolt').classList.toggle('water',!!i);
 $('#element').setAttribute('d',i?'M16 1C13 8 5 13 5 20a11 11 0 0 0 22 0C27 13 19 8 16 1M9 19q3 6 8 7Q8 28 9 19':'M14 1Q25 7 22 16L27 11Q34 28 17 31Q25 24 16 18Q17 23 12 23L13 31Q-2 28 6 10L10 15Q16 10 14 1');
 document.querySelectorAll('.card').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});tone(560+100*i)}
function tone(freq,duration=.09,end=freq*1.35){
 if(!sound||!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return;
 audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
 osc.type='triangle';osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+duration);gain.gain.value=.12;gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+duration)
}
select(latestHero());
$('#sound').onclick=()=>{sound=!sound;$('#waves').setAttribute('d',sound?'M16 8q4 4 0 8M19 4q7 8 0 16':'M16 9l6 6M16 15l6-6');tone(660)};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
$('#switch').onclick=switchAbility;
function show(state){mode=state;if(state==='menu')refreshSave();keys.clear();resetTouches();syncAbility();$('#pad').hidden=state!=='play';$('#menu').hidden=state!=='menu';$('#pause').hidden=state!=='play';$('#shade').hidden=['play','menu'].includes(state);document.activeElement?.blur()}
function start(){
 p={maxHp:3,maxMp:100,xp:0,need:80,lv:1,spell:0,power:1,kills:0,speed:300,jump:750};
 enterStage(stages[0])
}
$('#start').onclick=continueGame;
$('#new').onclick=newGame;
function dialog(state,title,msg,actions){
 show(state);$('#panel').classList.toggle('upgrade',state==='upgrade');$('#panel h1').textContent=title;$('#panel p').textContent=msg;$('#actions').replaceChildren();
 actions.forEach(([label,fn],i)=>{const b=document.createElement('button');b.textContent=label;b.className=i&&state!=='upgrade'?'minor':'gold';b.onclick=fn;$('#actions').append(b)});$('#actions button').focus()
}
const menuAction=['Heldin wählen',()=>show('menu')];
function pause(){if(mode==='play')dialog('paused','Pause',stage.name,[['Weiter',()=>show('play')],['Etappe neu starten',retry],menuAction]);else if(mode==='paused')show('play')}
$('#pause').onclick=pause;addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
addEventListener('keydown',e=>{
 const k=e.code;
 if(k==='Escape'&&!e.repeat)pause();
 if(mode==='upgrade'&&!e.repeat&&/^Digit[1-5]$/.test(k))$('#actions').children[Number(k.at(-1))-1].click();
 if(e.repeat&&['Space','Enter'].includes(k)){e.preventDefault();return}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();select(1-choice);$('.active').focus();return}
 if(mode==='menu'&&['Enter','Space'].includes(k)&&!e.target.closest('nav,#launch')&&!e.repeat){e.preventDefault();continueGame();return}
 if(!$('#shade').hidden&&['ArrowUp','ArrowDown'].includes(k)){
 const a=[...document.querySelectorAll('#actions button')];a[(a.indexOf(document.activeElement)+(k==='ArrowDown'?1:-1)+a.length)%a.length].focus();e.preventDefault();return
 }
 if(mode==='play'&&k==='ArrowDown'){e.preventDefault();if(!e.repeat)switchAbility();return}
 if(mode!=='play'||!['ArrowLeft','ArrowRight','ArrowUp','ControlRight'].includes(k))return;
 e.preventDefault();keys.add(k);
 if(!e.repeat&&k==='ArrowUp')p.buffer=jumpBuffer;
 if(!e.repeat&&k==='ControlRight')pendingShot=true
});addEventListener('keyup',e=>keys.delete(e.code));
function upgrade(){
 p.lv++;p.xp-=p.need;p.need+=40;tone(520,.4,1400);
 const learned=spells.findIndex(s=>s.level===p.lv);
 let unlock='Wähle eine Verbesserung';
 if(learned>=0){
  p.spell=learned;p.mp=Math.max(p.mp,manaCost());
  const hint=['Nahbereich','Fernkampf','Rundumschlag'][learned];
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
function kill(e){e.dead=true;p.xp+=20;p.kills++;burst(e.x,e.y-25,'#ffec68','+20 EP');tone(320,.15,820)}
function hurt(fall){
 if(!fall&&p.immune>0)return;
 p.hp--;p.immune=1.5;tone(190,.3,60);
 if(p.hp<=0){dialog('lost','Noch ein Versuch?',`${p.kills} Gegner besiegt · Stufe ${p.lv}`,[['Etappe neu starten',retry],menuAction]);return}
 p.jumpControl=false;p.ground=false;p.grace=0;
 if(fall){respawn()}else{p.vy=-340;p.vx=-p.dir*270}
}
function update(dt){
 const last=movePlayer(dt);
 p.cool-=dt;p.castTime-=dt;p.immune-=dt;p.land-=dt;p.mp=Math.min(p.maxMp,p.mp+dt);
 if(held('ControlRight')||pendingShot)cast();
 pendingShot=false;
 const limit=climbing()?Math.min(810,p.floor+390):stage.top+220;
 if(p.y>limit){hurt(true);if(mode!=='play')return}
 checkFlag();checkSpring();collectItems();advanceShots(dt);
 for(const e of enemies){
  moveEnemy(e,dt);
  const hit=shots.find(f=>hits(f,e));
  if(hit){
   if(hit.targets)hit.targets.add(e);else hit.life=0;
   damageEnemy(e,hit);
   if(e.dead)continue
  }
  const king=e.kind==='king',height=king?80:42;
  if(Math.abs(p.x-e.x)<(king?60:38)&&p.y>e.y-height&&p.y<e.y+62){
   if(p.vy>0&&last<=e.y-height+9){
    damageEnemy(e);
    // Hold jump through a stomp to reach the next ledge instead of a short bounce.
    p.vy=held('ArrowUp')?-p.jump:king?-615:-535;
    p.y=e.y-height-1;p.grace=p.buffer=0;p.ground=false
   }else hurt(false);
   if(mode!=='play')return
  }
 }
 shots=shots.filter(f=>f.life>0);enemies=enemies.filter(e=>!e.dead);
 for(const a of fx){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;if(!a.label)a.vy+=470*dt}fx=fx.filter(a=>a.life>0);
 trackCamera(dt*7);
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
 if(touch)$('#bolt').classList.toggle('low',p.mp<manaCost());
 c.save();
 const size=touch?Math.min(1.38,(W-150*H/canvas.clientHeight)/322):1;
 if(p.lv>=2)$('#switch').style.top=132*size*canvas.clientHeight/H+'px';
 c.scale(size,size);
 box(22,20,293,104,'#143352ee',20);
 text('St. '+p.lv,40,52,19,'#ffda45','left');for(let i=0;i<p.maxHp;i++)text('♥',112+i*Math.min(25,190/p.maxHp),53,Math.min(25,195/p.maxHp),i<p.hp?'#ff6484':'#567087');
 for(const [y,value,max,color,name] of [[66,p.mp,p.maxMp,'#43dafb','MP'],[92,p.xp,p.need,'#b4ed50','EP']]){
 text(name,40,y+13,14,'white','left');box(76,y,218,14,'#071e3c',7);box(76,y,218*value/max,14,color,7);text(`${Math.floor(value)} / ${max}`,185,y+12,12,'white','center',3)
 }
 c.restore();
 if(W>(touch?1250:935))at(W/2+40,0,touch?1.36:1,()=>{box(-115,26,230,51,'#143352df',16);text((stages.indexOf(stage)+1)+'  •  '+stage.name,0,50,17);box(-94,60,188,6,'#162439',3);box(-94,60,188*progress(),6,'#ffd64b',3)})
 const hintScale=touch?(W>1450?1.38:1.13):1;
 if(p.x<305&&p.floor===590)at(touch?(W-376*hintScale)/2:32,touch?Math.max(222,worldY+60):194,hintScale,()=>{
  const hint=gateLocked()?['Besiege den König!','Auf die Krone springen oder zaubern']:
   climbing()?['Zum Gipfel  ↑','Spring von Plattform zu Plattform!']:
   ['Zum Sternentor  →',stage.springs?.length?'Gelbe Pfeile geben dir Sprungkraft!':'Spring auf Gegner · Halten für Höhe'];
  box(0,0,376,78,'#153350de',15);text(hint[0],188,31,22,'#ffe45b');text(hint[1],188,60,17)
 })
}
function draw(){
 sky(cam,clock,false,stage===stages[1]?camY/(summit-590):null,stage.theme);
 c.save();c.translate(-cam,worldY-camY);
 scenery();drawItems();
 enemies.forEach(drawEnemy);
 shots.forEach(drawShot);
 drawHero();
 for(const a of fx)if(a.label)text(a.label,a.x,a.y,21,'#fff470','center',5);else dot(a.x,a.y,a.life*14,a.color);
 c.restore();hud()
}
let prev=performance.now(),needsDraw=true;
addEventListener('resize',()=>{needsDraw=true;if(p)trackCamera(1)});
function frame(now){let dt=Math.min(.06,(now-prev)/1000);prev=now;
 if(mode==='menu'){clock+=dt;sky(0,clock,true)}else if(mode==='play'){
 clock+=dt;while(dt>0&&mode==='play'){const step=Math.min(dt,1/120);update(step);dt-=step}draw()
 }else if(needsDraw)draw();needsDraw=false;requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
