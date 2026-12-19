// Boss attacks use a separate list so pausing, defeat and retry stop them together.
let hazards=[];
function gateLocked(){return enemies.some(e=>e.boss&&!e.dead)}
function bossPhase(e){return e.hp<=e.maxHp/3?3:e.hp<=e.maxHp*2/3?2:1}
function spawnBoss(enemy){
 return {...enemy,boss:true,v:-1,rest:1.6,dash:0,leap:0,turn:0,age:0,attack:enemy.kind==='owl'?'dive':enemy.kind==='golem'?'low':'dash'}
}
function moveBoss(e,dt){
 if(e.kind==='owl')return moveOwl(e,dt);
 if(e.kind==='golem')return moveGolem(e,dt);
 const phase=bossPhase(e);
 if(e.leap>0){
  e.leap=Math.max(0,e.leap-dt);
  const u=1-e.leap/.9;
  e.x=e.from+(e.target-e.from)*u;e.y=e.base-680*u*(1-u);
  if(!e.leap){
   dust(e.x,e.y,18);impact(e.x,e.y,5,'#ff84c0');tone(120,.23,54);
   for(const v of [-1,1])hazards.push({x:e.x,y:e.y-14,v:v*(phase===3?320:240),life:4});
   e.rest=1.5
  }
  return
 }
 if(e.dash>0){
  e.dash=Math.max(0,e.dash-dt);
  e.x+=e.v*(phase===3?510:405)*dt;
  if(e.x<=60||e.x>=finish-30){e.x=Math.max(60,Math.min(finish-30,e.x));e.dash=0}
  if(!e.dash){e.rest=phase===3?1.15:1.55;dust(e.x,e.y,12)}
  return
 }
 if(e.rest>.7){
  e.v=p.x<e.x?-1:1;
  e.attack=phase>1&&e.turn%2===1?'slam':'dash';
  e.target=Math.max(75,Math.min(finish-40,p.x))
 }
 e.rest-=dt;
 if(e.rest<=0){
  e.turn++;
  if(e.attack==='slam'){e.leap=.9;e.from=e.x}
  else e.dash=1.12;
  dust(e.x,e.y,10);tone(180,.18,95)
 }
}
function updateHazards(dt){
 if(!hazards.length)return;
 if(!gateLocked())hazards=hazards.filter(h=>h.spark);
 let thunder=false;
 for(const h of hazards){
  if(h.spike&&h.life>.35&&h.life-dt<=.35){
   impact(h.x,h.y,3,'#ffb566');tone(160,.22,57)
  }
  if(h.bolt&&h.life>.3&&h.life-dt<=.3){
   impact(h.x,h.y,4,'#a4fcff');
   if(!thunder)tone(120,.42,38);
   thunder=true
  }
  h.life-=dt;h.x+=h.v*dt;
  const hit=h.spike?h.life<=.35&&Math.abs(p.x-h.x)<46&&p.y>h.y-94:
   h.bolt?h.life<=.3&&Math.abs(p.x-h.x)<40:Math.abs(p.x-h.x)<27&&Math.abs(p.y-34-h.y)<44;
  if(hit){
   hurt(false);h.life=0;
   if(mode!=='play')return
  }
 }
 hazards=hazards.filter(h=>h.life>0&&h.x>0&&h.x<finish+100)
}
function drawHazards(){
 for(const h of hazards){
  if(h.spike){drawSpike(h);continue}
  if(h.shard){drawShard(h);continue}
  if(h.spark){dot(h.x,h.y,15,'#512341');flame(h.x,h.y,1);continue}
  if(h.bolt){drawLightning(h);continue}
  dot(h.x,h.y,17,'#482457');dot(h.x,h.y,13,'#fe478b');
  text('✦',h.x,h.y+7,20,'#fff484')
 }
}
function drawBoss(e){
 const alert=!e.dash&&!e.leap&&e.rest<=.7;
 if(e.kind==='owl')drawOwl(e);
 else if(e.kind==='golem')drawGolem(e,alert);
 else at(e.x,e.y,1,()=>{
  c.scale(1.85,alert?1.55:1.85);
  slime({x:0,y:0,v:e.v});
  poly('#633453',-21,-39,-25,-63,-10,-54,0,-70,10,-54,25,-63,21,-39);
  poly('#ffcb29',-19,-41,-22,-58,-9,-51,0,-65,9,-51,22,-58,19,-41);
  box(-20,-46,40,5,'#fff496',2);dot(0,-50,4,'#ff4479')
 });
 drawEnemyHealth(e,e.y-150,13);
 const warning={slam:'BODENWELLE!',dash:'ANSTURM!',dive:'STURZFLUG!',lightning:'BLITZ!',low:'SPRINGEN!',high:'UNTEN BLEIBEN!',spikes:'STACHELN!'};
 const label=alert?warning[e.attack]:e.immune>0?'GESCHÜTZT':'Phase '+bossPhase(e);
 if(e.x<cam||e.x>cam+W)text(e.x<cam?'◀ '+label:label+' ▶',e.x<cam?cam+95:cam+W-95,375,18,'#ffda45','center',5);
 text(label,e.x,e.y-168,16,e.immune>0?'#99efff':'#ffda45','center',5);
 if(e.immune>0){dot(e.x,e.y-60,76,'#69f4ff55');text('◆',e.x,e.y-42,30,'#bcffff','center',4)}
 if(alert&&e.attack==='dash')for(let i=0;i<3;i++)text(e.v>0?'›':'‹',e.x+e.v*(78+24*i),e.y-24,42,'#ffda45','center',5);
 if(e.leap||alert&&e.attack==='slam'){
  dot(e.target,e.base,71,'#ff367a91',12);
  text('↓',e.target,e.base-24,36,'#ffda45','center',5)
 }
}
