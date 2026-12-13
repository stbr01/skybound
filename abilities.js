const spells=[['Feuerschlag','Feuerball'],['Wasserfontäne','Wasserball']];
function abilityName(){return spells[choice][+p.ranged]}
function manaCost(){return p.ranged?20:12}
function syncAbility(){
 const locked=p.lv<2;
 $('#bolt').disabled=locked;
 $('#bolt').setAttribute('aria-label',locked?'Magie ab Stufe 2':abilityName());
 $('#switch').hidden=p.lv<3||mode!=='play';
 $('#switch').textContent='⇄ '+abilityName()+(touch?'':'  [↓]');
 $('#switch').setAttribute('aria-label','Wechseln zu '+spells[choice][+!p.ranged]);
}
function switchAbility(){
 if(mode!=='play'||p.lv<3)return;
 p.ranged=!p.ranged;syncAbility();tone(520)
}
function cast(){
 if(p.lv<2||p.cool>0||p.mp<manaCost())return;
 p.mp-=manaCost();p.cool=.32;
 if(p.ranged){
  shots.push({x:p.x+p.dir*18,y:p.y-32,v:p.dir*615,life:1.04});
  if(choice)tone(320,.18,1050);else tone(410,.17,95)
 }else{
  // The short attack travels with the hand and can catch several nearby enemies.
  shots.push({jet:true,dir:p.dir,life:.24});
  if(choice)tone(210,.24,770);else tone(280,.23,65)
 }
}
function advanceShots(dt){
 for(const f of shots){
  f.life-=dt;
  if(f.jet){
   f.x=p.x+f.dir*20;f.y=p.y-36;
   f.length=145*Math.min(1,(.24-f.life)/.09,Math.max(0,f.life)/.07)
  }else f.x+=f.v*dt
 }
}
function hits(f,e){
 if(f.life<=0)return false;
 if(!f.jet)return Math.abs(f.x-e.x)<34&&Math.abs(f.y-e.y+22)<31;
 const distance=(e.x-f.x)*f.dir;
 return distance>=-12&&distance<=f.length+19&&Math.abs(f.y-e.y+22)<41
}
function drawShot(f){
 if(!f.jet){(choice?waterbolt:fireball)(f);return}
 at(f.x,f.y,1,()=>{
  c.scale(f.dir,1);
  for(let i=22;i>=0;i--){
   const u=i/22,x=f.length*u,y=Math.sin(u*11-clock*40)*u*5-(choice?Math.sin(Math.PI*u)*13:6*u);
   const r=(6+u*13)*Math.min(1,f.life*26);
   dot(x,y,r+3,choice?'#146ec9':'#ef4624');dot(x,y,r,choice?'#39dfff':'#ff9220');
   dot(x,y,r*.54,choice?'#cdffff':'#fff65a');
   if(i%2===0)dot(x,y+Math.sin(i*9+clock*20)*r*1.7,2+u*2,choice?'#aafaff':'#ffc72a')
  }
 })
}
