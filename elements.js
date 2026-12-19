// Fire refreshes one burn per enemy, never an unbounded stack. Status timers
// use real game time even while an enemy is slowed or frozen.
let embers=[];
function applyElement(e,shot){
 if(choice){
  e.slow=e.boss?1.2:2;
  if(shot.nova)e.freeze=e.boss ? .45 : e.kind==='crab'?1.5:2.2
 }else ignite(e)
}
function ignite(e){
 if(!e.burn)e.tick=.55;
 e.burn=e.boss||e.kind==='crab'?1:e.kind==='sprout'?3:2
}
function lightGround(radius){
 for(const tile of level){
  if(tile.gone)continue;
  const [x,y,w]=tile;
  const dy=y-(p.y-40);
  if(Math.abs(dy)>=radius)continue;
  const span=Math.sqrt(radius*radius-dy*dy);
  const a=Math.max(x,p.x-span),b=Math.min(x+w,p.x+span);
  if(b>a)embers.push({a,b,y,life:2.4})
 }
}
function updateElements(e,dt){
 if(embers.some(f=>e.x>=f.a&&e.x<=f.b&&Math.abs(e.y-f.y)<18))ignite(e);
 if(e.burn>0){
  e.tick-=dt;
  if(e.tick<=0){
   e.tick+=.55;e.burn--;
   damageEnemy(e,null,true)
  }
 }
 if(e.freeze>0){e.freeze-=dt;return 0}
 if(e.slow>0){e.slow-=dt;return dt*(e.boss ? .75 : .45)}
 return dt
}
function drawEmbers(){
 for(const f of embers){
  const fade=Math.min(1,f.life*3);
  box(f.a,f.y-5,f.b-f.a,6,'#ff781a',3);
  for(let x=f.a+7;x<f.b;x+=18)flame(x,f.y-9,fade*(.38+.11*Math.sin(x+clock*17)))
 }
}
function drawElement(e){
 if(e.freeze>0){
  const r=e.boss?63:36;
  at(e.x,e.y-r*.7,r/36,()=>{
   poly('#baf9ff99',-34,18,-36,-13,-18,-34,19,-37,37,-12,32,21,0,29);
   text('❄',0,7,30,'#f1ffff','center',3)
  })
 }else if(e.slow>0)droplet(e.x,e.y-16,.46);
 if(e.burn>0)flame(e.x,e.y-15,.52)
}
