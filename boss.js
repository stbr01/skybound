// The crowned slime pauses, warns in the direction of its next dash, then charges.
function moveKing(e,dt){
 if(e.dash>0){
  e.dash-=dt;
  e.x+=e.v*(e.hp<=2?535:425)*dt;
  if(e.x<=60||e.x>=finish-30){e.x=Math.max(60,Math.min(finish-30,e.x));e.dash=0}
  if(e.dash<=0){e.rest=e.hp<=2?1.05:1.5;dust(e.x,e.y,12)}
  return
 }
 if(e.rest>.65)e.v=p.x<e.x?-1:1;
 e.rest-=dt;
 if(e.rest<=0){e.dash=1.12;dust(e.x,e.y,10);tone(180,.18,95)}
}
function gateLocked(){return stage===arena&&enemies.some(e=>e.kind==='king'&&!e.dead)}
function drawKing(e){
 const alert=e.dash<=0&&e.rest<=.65;
 at(e.x,e.y,1,()=>{
  if(e.immune>0&&Math.sin(clock*40)>0)c.globalAlpha=.55;
  c.scale(1.85,alert?1.55:1.85);
  slime({x:0,y:0,v:e.v});
  poly('#633453',-21,-39,-25,-63,-10,-54,0,-70,10,-54,25,-63,21,-39);
  poly('#ffcb29',-19,-41,-22,-58,-9,-51,0,-65,9,-51,22,-58,19,-41);
  box(-20,-46,40,5,'#fff496',2);dot(0,-50,4,'#ff4479')
 });
 drawEnemyHealth(e,e.y-150,24);
 if(alert)text('!',e.x,e.y-170,42,'#ffda45','center',6);
 if(alert)for(let i=0;i<3;i++)text(e.v>0?'›':'‹',e.x+e.v*(78+24*i),e.y-24,42,'#ffda45','center',5)
}
