// The golem locks the height of its volley before releasing it. Ducking
// isn't needed: high shards pass over a standing heroine.
function moveGolem(e,dt){
 const phase=bossPhase(e);
 e.age+=dt;
 if(e.rest>.7){
  e.v=p.x<e.x?-1:1;
  e.attack=phase>=2&&e.turn%3===1?'spikes':e.turn%3===2?'high':'low';
  const distance=Math.abs(p.x-e.x);
  if(distance>215)e.x+=e.v*(42+phase*12)*dt
 }
 e.rest-=dt;
 if(e.rest>0)return;
 if(e.attack==='spikes'){
  // Ground markers stay put, even if the player changes direction.
  for(const dx of phase===3?[-180,0,180]:[0]){
   const x=p.x+dx;
   if(x>0&&x<finish+60)hazards.push({spike:true,x,y:e.base,v:0,life:1.35})
  }
  tone(270,.5,750)
 }else{
  const high=e.attack==='high';
  for(const dir of [-1,1]){
   hazards.push({shard:true,x:e.x+dir*45,y:e.base-(high?130:24),v:dir*(280+phase*45),life:4})
  }
  tone(high?780:410,.25,145)
 }
 e.turn++;e.rest=phase===3?1.52:phase===2?1.85:2.1
}
function drawGolem(e,alert){
 const ink='#20163f',gem=['','#54f6ee','#ffcc44','#ff6281'][bossPhase(e)];
 dot(e.x,e.y-2,70,'#180b3877',9);
 at(e.x,e.y,1,()=>{
  const lift=alert?14:4*Math.sin(e.age*4);
  for(const side of [-1,1])at(0,0,1,()=>{
   c.scale(side,1);
   box(6,-30,37,32,ink,8);box(11,-25,27,19,'#755ac1',5);
   poly(ink,15,-69,45,-126,57,-95,79,-111,69,-55);
   poly(gem,24,-70,44,-113,51,-85,71,-102,62,-57);
   poly('#fff9dc',39,-84,44,-112,46,-88);
   box(41,-66-lift,37,50,ink,11);box(46,-61-lift,27,40,'#6457ae',8);
   box(44,-50-lift,32,7,gem,3)
  });
  box(-48,-81,96,63,ink,17);box(-43,-77,86,54,'#534695',13);
  poly(ink,-38,-92,0,-112,38,-92,34,-63,0,-53,-34,-63);
  poly('#9687ec',-32,-89,0,-105,32,-89,28,-67,0,-60,-28,-67);
  box(-27,-88,54,19,ink,8);
  for(const i of [-1,1])poly(gem,i*4,-80,i*23,-85,i*19,-75,i*6,-74);
  poly(ink,-23,-43,0,-66,23,-43,0,-14);
  poly(gem,-16,-43,0,-60,16,-43,0,-21);
  poly('#ffffffab',-16,-43,0,-60,0,-21)
 });
 if(alert&&e.attack!=='spikes'){
  const y=e.base-(e.attack==='high'?130:24);
  for(const dir of [-1,1])for(let i=0;i<5;i++){
   text(dir>0?'›':'‹',e.x+dir*(95+28*i),y+9,35,gem,'center',4)
  }
 }
}
function drawSpike(h){
 if(h.life>.35){
  dot(h.x,h.y,48,'#ff3159ab',10);
  box(h.x-41,h.y-16,82,8,'#251636',4);
  box(h.x-41,h.y-16,82*(1.35-h.life),8,'#ffde6b',4);
  text('!',h.x,h.y-36,36,'#ffdb3a','center',5);
  return
 }
 for(const i of [-1,1,0]){
  const x=h.x+i*23,y=h.y,t=y-(i?57:96);
  poly('#331747',x-21,y,x,t-7,x+21,y);
  poly('#ff547e',x-16,y,x,t,x+16,y);
  poly('#fff191',x,y,x,t,x+16,y)
 }
}
function drawShard(h){
 at(h.x,h.y,1,()=>{
  c.scale(Math.sign(h.v),1);
  poly('#191638',-26,0,-9,-18,28,0,-9,18);
  poly('#ff6894',-20,0,-8,-13,22,0,-8,13);
  poly('#fff799',-20,0,-8,-13,22,0)
 })
}
