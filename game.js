const $=s=>document.querySelector(s), names=['Clara','Theresa'],keys=new Set();
let mode='menu',choice=0,clock=0,cam=0,p,enemies,shots,fx,checkpoint,audio,sound=true;
const sprites=names.map((name,i)=>{
 const btn=document.createElement('button');btn.className='card';btn.onclick=()=>select(i);
 btn.innerHTML=`<span class="portrait" style="--color:${i?'#21cbbd':'#ff699a'}">${hero(i)}</span><span class="name">${name}</span>`;
 $('#cards').append(btn);
 const poses={};for(const pose of ['idle','rise','apex','fall','land','run','stride','cast','aircast','recover']){
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(hero(i,pose));poses[pose]=img
 }return poses
});
function select(i){choice=i;
 const spell=i?'Wasserblitz':'Feuerball';
 $('.spell').textContent=spell;$('.mobileHint').textContent=names[i]+' · '+spell;
 $('#bolt').classList.toggle('water',!!i);$('#bolt').setAttribute('aria-label',spell);
 $('#element').setAttribute('d',i?'M16 1C13 8 5 13 5 20a11 11 0 0 0 22 0C27 13 19 8 16 1M9 19q3 6 8 7Q8 28 9 19':'M14 1Q25 7 22 16L27 11Q34 28 17 31Q25 24 16 18Q17 23 12 23L13 31Q-2 28 6 10L10 15Q16 10 14 1');
 document.querySelectorAll('.card').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)});tone(560+100*i)}
function tone(freq,duration=.09,end=freq*1.35){
 if(!sound||!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return;
 audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
 osc.type='triangle';osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(end,t+duration);gain.gain.value=.12;gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+duration)
}
select(0);
$('#sound').onclick=()=>{sound=!sound;$('#waves').setAttribute('d',sound?'M16 8q4 4 0 8M19 4q7 8 0 16':'M16 9l6 6M16 15l6-6');tone(660)};
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=()=> (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
const ground=[[0,590,925],[1050,590,830],[2010,550,635],[2790,590,865],[3790,565,790],[4720,590,870]];
const level=[...ground.map(a=>[...a,220]),...[ [320,465,170],[580,360,210],[1200,470,220],[1510,365,220],[1820,300,155],[2220,430,210],[2480,335,185],[2850,465,210],[3130,350,240],[3420,455,180],[3890,440,210],[4180,345,240],[4620,430,180],[4940,465,260] ].map(a=>[...a,58])];
const finish=5360,flags=[1110,2860,4780];
function show(state){mode=state;keys.clear();resetTouches();$('#pad').hidden=state!=='play';$('#menu').hidden=state!=='menu';$('#pause').hidden=state!=='play';$('#shade').hidden=['play','menu'].includes(state);document.activeElement?.blur()}
function start(){
 p={x:100,y:590,vx:0,vy:0,dir:1,hp:4,maxHp:4,mp:100,maxMp:100,land:0,xp:0,need:120,lv:1,kills:0,speed:300,jump:750,immune:0,cool:0,grace:.1,buffer:0,ground:true};
 cam=checkpoint=0;shots=[];fx=[];
 enemies=spawnEnemies();
 show('play');tone(400,.25,900)
}
$('#start').onclick=start;
function dialog(state,title,msg,actions){
 show(state);$('#panel h1').textContent=title;$('#panel p').textContent=msg;$('#actions').replaceChildren();
 actions.forEach(([label,fn],i)=>{const b=document.createElement('button');b.textContent=label;b.className=i&&state!=='upgrade'?'minor':'gold';b.onclick=fn;$('#actions').append(b)});$('#actions button').focus()
}
const menuAction=['Heldin wählen',()=>show('menu')];
function pause(){if(mode==='play')dialog('paused','Pause','Wolkenbeerkamm',[['Weiter',()=>show('play')],['Neu starten',start],menuAction]);else if(mode==='paused')show('play')}
$('#pause').onclick=pause;addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
addEventListener('keydown',e=>{
 const k=e.code;
 if(k==='Escape'&&!e.repeat)pause();
 if(mode==='upgrade'&&!e.repeat&&/^Digit[1-4]$/.test(k))$('#actions').children[Number(k.at(-1))-1].click();
 if(e.repeat&&['Space','Enter'].includes(k)){e.preventDefault();return}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();select(1-choice);$('.active').focus();return}
 if(mode==='menu'&&['Enter','Space'].includes(k)&&!e.target.closest('nav')&&!e.repeat){e.preventDefault();start();return}
 if(!$('#shade').hidden&&['ArrowUp','ArrowDown'].includes(k)){
 const a=[...document.querySelectorAll('#actions button')];a[(a.indexOf(document.activeElement)+(k==='ArrowDown'?1:-1)+a.length)%a.length].focus();e.preventDefault();return
 }
 if(mode!=='play'||!['ArrowLeft','ArrowRight','ArrowUp','ControlRight'].includes(k))return;
 e.preventDefault();keys.add(k);if(k==='ArrowUp'&&!e.repeat)p.buffer=.13
});addEventListener('keyup',e=>keys.delete(e.code));
function upgrade(){
 p.lv++;p.xp-=p.need;p.need+=40;tone(520,.4,1400);
 const skills=[['Lauftempo +15 %',()=>p.speed*=1.15],['Sprunghöhe +15 %',()=>p.jump*=Math.sqrt(1.15)],['Ein Herz mehr & volle Heilung',()=>p.hp=++p.maxHp],['Mana +25 & vollständig auffüllen',()=>p.mp=p.maxMp+=25]];
 dialog('upgrade',`Stufe ${p.lv}!`,'Wähle eine Verbesserung',skills.map(([label,apply],i)=>[`${i+1}.  ${label}`,()=>{apply();show('play');tone(780)}]))
}
function burst(x,y,color,label=''){
 for(let j=0;j<12;j++)fx.push({x,y,vx:Math.cos(j*2.4)*140,vy:Math.sin(j*2.4)*140-60,color,life:.36});
 if(label)fx.push({x,y:y-30,vx:0,vy:-66,label,life:.82})
}
function kill(e){e.dead=true;p.xp+=20;p.kills++;burst(e.x,e.y-25,'#ffec68','+20 EP');tone(320,.15,820)}
function hurt(fall){
 if(!fall&&p.immune>0)return;
 p.hp--;p.immune=1.5;tone(190,.3,60);
 if(p.hp<=0){dialog('lost','Noch ein Versuch?',`${p.kills} Gegner besiegt · Stufe ${p.lv}`,[['Neu starten',start],menuAction]);return}
 if(fall){p.x=flags[checkpoint-1]||100;p.y=520;p.vy=p.vx=0;cam=Math.max(0,p.x-W*.36)}else{p.vy=-340;p.vx=-p.dir*270}
}
function update(dt){
 const input=+held('ArrowRight')-held('ArrowLeft');if(input)p.dir=input;
 p.vx+=Math.max(-2600*dt,Math.min(2600*dt,input*p.speed-p.vx));
 p.buffer-=dt;p.grace-=dt;p.cool-=dt;p.immune-=dt;p.land-=dt;p.mp=Math.min(p.maxMp,p.mp+dt); // 1 MP per second
 if(p.buffer>0&&p.grace>0){dust(p.x,p.y,8);p.vy=-p.jump;p.grace=p.buffer=0;tone(260,.16,610)}
 if((held('ControlRight')||pendingShot)&&p.cool<=0&&p.mp>=20){p.cool=.32;p.mp-=20;shots.push({x:p.x+p.dir*18,y:p.y-32,v:p.dir*615,life:1.04});if(choice)tone(320,.18,1050);else tone(410,.17,95)}
 pendingShot=false;
 const last=p.y;p.vy+=1830*dt;p.y+=p.vy*dt;p.x=Math.min(finish+40,Math.max(20,p.x+p.vx*dt));p.ground=false;
 for(const [x,y,w] of level)if(p.x>x-11&&p.x<x+w+11&&last<=y&&p.y>=y){
  if(p.vy>220){p.land=.14;dust(p.x,y,12)}
  p.y=y;p.vy=0;p.grace=.1;p.ground=true
 }
 if(p.y>810){hurt(true);if(mode!=='play')return}
 if(p.x>=flags[checkpoint]&&p.ground){checkpoint++;burst(p.x,p.y-80,'#fff78a','Kontrollpunkt!');tone(650)}
 for(const f of shots){f.x+=f.v*dt;f.life-=dt}
 for(const e of enemies){
 moveEnemy(e,dt);
 const hit=shots.find(f=>f.life>0&&Math.abs(f.x-e.x)<34&&Math.abs(f.y-e.y+22)<31);
 if(hit){hit.life=0;burst(hit.x,hit.y,choice?'#38dcff':'#ff6829');kill(e);continue}
 if(Math.abs(p.x-e.x)<38&&p.y>e.y-42&&p.y<e.y+62){
 if(p.vy>0&&last<=e.y-33){kill(e);p.vy=-535;p.y=e.y-43;p.grace=0;p.ground=false}else hurt(false);
 if(mode!=='play')return
 }}
 shots=shots.filter(f=>f.life>0);enemies=enemies.filter(e=>!e.dead);
 for(const a of fx){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;if(!a.label)a.vy+=470*dt}fx=fx.filter(a=>a.life>0);
 cam+=(Math.max(0,Math.min(finish+230-W,p.x-W*.35))-cam)*dt*7;
 if(p.xp>=p.need)upgrade();else if(p.x>=finish&&p.ground){tone(450,.6,1600);dialog('won','Ziel erreicht!',`${names[choice]} · Stufe ${p.lv} · ${p.kills} von ${encounters.length} Gegnern besiegt`,[['Nochmal spielen',start],menuAction])}
}
function slime(e){at(e.x,e.y,1,()=>{
 c.scale(Math.sign(e.v),1+.06*Math.sin(clock*8+e.x));dot(0,0,29,'#25304255',6);
 for(const i of [-1,1]){poly('#432352',i*12,-36,i*24,-53,i*24,-25);dot(i*16,-5,12,'#582369',6)}
 box(-27,-44,54,42,'#422051',19);box(-24,-41,48,34,'#ab45d6',17);dot(-9,-36,8,'#e795ff',3);
 for(const i of [-1,1]){dot(i*10,-22,7,'white',8);dot(i*10+2,-22,4,'#352040',6);poly('#352040',i*2,-25,i*20,-32,i*17,-36,i*2,-30)}
 poly('white',0,-11,6,-11,3,-6)
})}
function hud(){
 if(touch)$('#bolt').classList.toggle('low',p.mp<20);
 c.save();
 const size=touch?Math.min(1.38,(W-150*H/canvas.clientHeight)/322):1;
 c.scale(size,size);
 box(22,20,293,104,'#143352ee',20);
 text('St. '+p.lv,40,52,19,'#ffda45','left');for(let i=0;i<p.maxHp;i++)text('♥',112+i*25,53,25,i<p.hp?'#ff6484':'#567087');
 for(const [y,value,max,color,name] of [[66,p.mp,p.maxMp,'#43dafb','MP'],[92,p.xp,p.need,'#b4ed50','EP']]){
 text(name,40,y+13,14,'white','left');box(76,y,218,14,'#071e3c',7);box(76,y,218*value/max,14,color,7);text(`${Math.floor(value)} / ${max}`,185,y+12,12,'white','center',3)
 }
 c.restore();
 if(W>(touch?1250:935))at(W/2+40,0,touch?1.36:1,()=>{box(-115,26,230,51,'#143352df',16);text('1  •  Wolkenbeerkamm',0,50,17);box(-94,60,188,6,'#162439',3);box(-94,60,188*p.x/finish,6,'#ffd64b',3)})
 const hintScale=touch?(W>1450?1.38:1.13):1;
 if(p.x<305)at(touch?(W-376*hintScale)/2:32,touch?Math.max(178,worldY+60):152,hintScale,()=>{
  box(0,0,376,78,'#153350de',15);text('Zum Sternentor  →',188,31,22,'#ffe45b');text(touch?'Spring auf Gegner oder tippe auf '+(choice?'💧':'🔥'):'Spring auf Gegner oder nutze Strg rechts',188,60,17)
 })
}
function draw(){
 sky(cam,clock,false);c.save();c.translate(-cam,worldY);
 if(H-worldY>800)for(const [x,y,w] of ground)box(x,y+196,w,H-worldY-y,'#503750');
 for(const a of level)if(a[0]+a[2]>=cam&&a[0]<cam+W)land(a);
 flags.forEach((x,i)=>{box(x-4,478,8,110,'#754055');dot(x,478,8,'#ffc635');poly(i<checkpoint?'#ff437a':'#fffdeb',x,484,x+60,503,x,523)});
 box(finish-53,412,106,180,'#53355e',53);box(finish-47,418,94,174,'#ffda43',47);box(finish-37,430,74,164,gradient(430,590,'#fffcc1','#ff87df','#834cfb'),37);
 text('★',finish,445+Math.sin(clock*3)*6,72,'#ffdc34','center',8);
 enemies.forEach(drawEnemy);
 shots.forEach(choice?waterbolt:fireball);
 drawHero();
 for(const a of fx)if(a.label)text(a.label,a.x,a.y,21,'#fff470','center',5);else dot(a.x,a.y,a.life*14,a.color);
 c.restore();hud()
}
let prev=performance.now(),needsDraw=true;
addEventListener('resize',()=>{needsDraw=true;if(p)cam=Math.max(0,Math.min(finish+230-W,p.x-W*.35))});
function frame(now){let dt=Math.min(.06,(now-prev)/1000);prev=now;
 if(mode==='menu'){clock+=dt;sky(0,clock,true)}else if(mode==='play'){
 clock+=dt;while(dt>0&&mode==='play'){const step=Math.min(dt,1/120);update(step);dt-=step}draw()
 }else if(needsDraw)draw();needsDraw=false;requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
