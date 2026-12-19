const spells=[
 {names:['Feuerschlag','Wasserfontäne'],level:2,cost:12,bonus:0},
 {names:['Feuerball','Wasserball'],level:3,cost:20,bonus:0},
 {names:['Feuernova','Wassernova'],level:5,cost:35,bonus:1}
];
const novaDuration=.5,novaRadius=225;
function abilityName(){return spells[p.spell].names[choice]}
function manaCost(){
 if(p.spell===2)return p.lv>=9?28:35;
 return spells[p.spell].cost*(p.lv>=7 ? .75 : 1)
}
// Saved power is a rank starting at 1. Keep ranks intact when balancing upgrades.
const damagePerUpgrade=.5;
function spellDamage(){return 1+(p.power-1)*damagePerUpgrade+spells[p.spell].bonus}
function formatDamage(value){return value.toLocaleString('de-DE')}
function nextSpell(){return spells[p.spell+1]?.level<=p.lv?p.spell+1:0}
function syncAbility(){
 const silent=mode==='play'&&run.trial==='silent';
 const locked=silent||p.lv<2,canSwitch=p.lv>=3,bolt=$('#bolt'),button=$('#switch');
 bolt.disabled=locked;bolt.hidden=silent;
 bolt.setAttribute('aria-label',locked?'Magie ab Stufe 2':abilityName());
 bolt.classList.toggle('nova',p.spell===2);
 button.hidden=locked||mode!=='play';button.disabled=!canSwitch;
 button.classList.toggle('nova',p.spell===2);button.classList.toggle('water',!!choice);
 const stats=`${manaCost()} MP · ${formatDamage(spellDamage())} Schaden`;
 const label=document.createElement('span');
 label.textContent=(canSwitch?'⇄ ':'')+abilityName();
 button.replaceChildren(label,stats+(canSwitch&&!touch?'  [↓]':''));
 button.setAttribute('aria-label',abilityName()+', '+stats+(canSwitch?'. Wechseln zu '+spells[nextSpell()].names[choice]:''))
}
function switchAbility(){
 if(mode!=='play'||run.trial==='silent'||p.lv<3)return;
 p.spell=nextSpell();syncAbility();tone(520)
}
function cast(){
 if(run.trial==='silent'||p.lv<2||p.cool>0||p.mp<manaCost())return;
 // Don't spend mana on an immune boss when holding the cast button.
 if(enemies.some(e=>e.boss&&e.immune>0))return;
 p.mp-=manaCost();p.cool=p.spell===2 ? .75 : .32;p.castTime=.32;
 // A cast keeps its damage even if the player levels up while it is in flight.
 const damage=spellDamage();
 if(p.spell===2){
  const reach=p.lv>=9?300:novaRadius;
  impact(p.x,p.y-40,3,choice?'#bcffff':'#ffd353');
  if(!choice)lightGround(reach);
  shots.push({nova:true,reach,x:p.x,y:p.y-40,life:novaDuration,radius:0,targets:new Set(),damage});
  tone(choice?260:480,.46,choice?1560:70);tone(choice?520:240,.32,choice?1040:120)
 }else if(p.spell===1){
  shots.push({x:p.x+p.dir*18,y:p.y-32,v:p.dir*615,life:1.04,damage});
  if(choice)tone(320,.18,1050);else tone(410,.17,95)
 }else{
  shots.push({jet:true,dir:p.dir,life:.24,targets:new Set(),damage});
  if(choice)tone(210,.24,770);else tone(280,.23,65)
 }
}
function advanceShots(dt){
 for(const f of shots){
  f.life-=dt;
  if(f.nova)f.radius=f.reach*(1-(Math.max(0,f.life)/novaDuration)**2);
  else if(f.jet){
   f.x=p.x+f.dir*20;f.y=p.y-36;
   f.length=145*Math.min(1,(.24-f.life)/.09,Math.max(0,f.life)/.07)
  }else f.x+=f.v*dt
 }
}
function hits(f,e){
 if(f.life<=0||f.targets?.has(e))return false;
 const king=e.boss,dy=Math.abs(f.y-e.y+(king?40:22));
 if(f.nova)return Math.hypot(f.x-e.x,dy)<=f.radius+(king?42:22);
 if(!f.jet)return Math.abs(f.x-e.x)<(king?58:34)&&dy<(king?49:31);
 const distance=(e.x-f.x)*f.dir;
 return distance>=-12&&distance<=f.length+(king?43:19)&&dy<(king?59:41)
}
function drawNova(f){
 const t=1-f.life/novaDuration,r=f.radius;
 at(f.x,f.y,1,()=>{
  c.globalAlpha=Math.min(1,(1-t)*3);
  const glow=c.createRadialGradient(0,0,0,0,0,Math.max(1,r));
  glow.addColorStop(0,'#ffffff00');glow.addColorStop(.72,choice?'#33ebff22':'#ff922022');
  glow.addColorStop(1,choice?'#178affac':'#ff4b1ac4');dot(0,0,r,glow);
  for(const [scale,width,color] of [[1,12,choice?'#087fec':'#f54420'],[1,5,choice?'#baffff':'#fff895'],[.82,2,'#ffffffad']]){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,0,r*scale,0,Math.PI*2);c.stroke()
  }
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10+t*.55,x=Math.cos(a),y=Math.sin(a),reach=r*(1-.12*(i%2));
   at(x*reach,y*reach,.45+.25*Math.sin(i*7+t*8),()=>{
    c.rotate(a);(choice?droplet:flame)(0,0,1)
   });
   dot(x*reach*.72,y*reach*.72,3,choice?'#dfffff':'#ffec7a')
  }
 })
}
function drawShot(f){
 if(f.nova)return drawNova(f);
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
