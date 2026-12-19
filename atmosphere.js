// Screen-space weather sits between the distant scenery and the playable ledges.
// Reuse a fixed particle field; the camera and clock alone determine each frame.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const particles=Array.from({length:128},(_,i)=>({
 u:rand(i+61),v:rand(i+193),depth:.35+.65*rand(i+41),phase:rand(i+28)*Math.PI*2
}));
function wrap(value,span){return ((value%span)+span)%span}
function sunbeams(){
 const x=W*.76-cam*.024;
 c.save();
 c.fillStyle=gradient(0,H*.82,'#fff6b644','#fff5a000');
 for(const [offset,width] of [[-60,80],[50,24],[120,45]]){
  const a=x+offset;
  c.beginPath();c.moveTo(a,0);c.lineTo(a+width,0);
  c.lineTo(a-H*.44+width*2,H*.82);c.lineTo(a-H*.44,H*.82);c.fill()
 }
 c.restore()
}
function aurora(t){
 for(let band=0;band<2;band++){
  c.fillStyle=gradient(H*.04,H*.46,'#3effda00',band?'#ab85ff42':'#52ffd541','#64cbff00');
  c.beginPath();
  for(let x=0;x<=W+18;x+=18){
   const u=(x+cam*.06)/W;
   c.lineTo(x,H*(.27+band*.06+.07*Math.sin(u*7+t*.39)+.04*Math.sin(u*13-t*.25)))
  }
  c.lineTo(W,0);c.lineTo(0,0);c.fill()
 }
}
function shootingStar(t){
 const age=t%6;
 if(age>1.3)return;
 const x=W*(.25+.65*rand(Math.floor(t/6)+33))+.2*W*(.55-age),y=H*(.07+age*.21);
 c.save();c.globalAlpha=.85*Math.sin(Math.PI*age/1.3);
 poly('#e7fffeaa',x,y-2,x+107,y-67,x+29,y-13,x,y+2);
 dot(x,y,7,'#ffffcb66');dot(x,y,3,'#fff');c.restore()
}
function rainfall(t){
 box(0,0,W,H,'#19225830');
 if(reducedMotion.matches)return;
 c.strokeStyle='#c8eeff80';c.lineWidth=1.5;c.beginPath();
 for(const {u,v,depth} of particles){
  const x=wrap(u*W-(t*215+cam*.42)*depth,W);
  const y=wrap(v*H+t*915*depth,H);
  c.moveTo(x,y);c.lineTo(x-6*depth,y+26*depth)
 }
 c.stroke();
 // Small splashes stay on the arena floor, away from the lightning warnings.
 for(let i=0;i<16;i++){
  const age=(t*2+particles[i].v)%1;
  if(age>.48)continue;
  const x=wrap(particles[i].u*W-cam,W);
  for(const sign of [-1,1])dot(x+age*sign*15,worldY+583-26*age*(1-age*2),1.9,'#bfffff99')
 }
}
function atmosphere(menu=false){
 const t=reducedMotion.matches?0:clock;
 if(!menu){
  if(stage===storm){rainfall(t);return}
  if(stage===forest||stage===bridges)sunbeams();
  if(stage===moon||stage===arena)aurora(t);
  if(!reducedMotion.matches&&(stage===moon||stage===stars))shootingStar(t);
 }
 if(reducedMotion.matches)return;
 const snow=!menu&&(stage===stages[1]||stage===moon);
 const leaves=!menu&&(stage===forest||stage===bridges);
 const sparks=!menu&&(stage===arena||stage===stars||stage===magma||stage===core);
 const count=menu?22:snow?88:leaves?32:44;
 for(let i=0;i<count;i++){
  const {u,v,depth,phase}=particles[i],angle=t+phase;
  const dx=menu?0:cam*.5,dy=menu?0:camY*.4;
  const drift=leaves?78:snow?24:12;
  const fall=snow?82:leaves?64:sparks?-42:-19;
  const x=wrap(u*W+(t*drift-dx)*depth+24*Math.sin(angle),W+40)-20;
  const y=wrap(v*H+(t*fall-dy)*depth+9*Math.sin(angle*1.6),H+40)-20;
  if(leaves){
   const green=stage===forest;
   at(x,y,depth,()=>{
    c.rotate(angle*1.4);
    poly(green?'#4b993d':'#bc493d',-9,0,-1,-5,9,0,2,5);
    poly(green?'#d4eb57':'#ffc63d',-9,0,-1,-5,9,0)
   })
  }else if(snow){
   dot(x,y,depth*3.2,'#effaffcb');
   if(depth>.88){
    box(x-6,y-1,12,2,'#fffefaab');box(x-1,y-6,2,12,'#fffefaab')
   }
  }else{
   const size=depth*(2+.8*Math.sin(phase+t*2));
   dot(x,y,size*3,stage===arena&&!menu?'#ff84ca30':'#fff69630');
   dot(x,y,size,sparks?'#fff095':'#fffef0')
  }
 }
}

// Camera shake is visual only. Keep the sky and all HUD controls stationary.
let tremor=0,ripples=[];
function impact(x,y,strength,color){
 if(reducedMotion.matches)return;
 tremor=Math.max(tremor,strength);
 ripples.push({x,y,color,strength,age:0})
}
function updateImpacts(dt){
 tremor=Math.max(0,tremor-30*dt);
 for(const ring of ripples)ring.age+=dt;
 if(ripples.length)ripples=ripples.filter(r=>r.age<.33)
}
function drawImpacts(){
 if(reducedMotion.matches)return;
 for(const ring of ripples){
  const t=ring.age/.33;
  c.save();c.globalAlpha=(1-t)*.88;c.lineWidth=5*(1-t)+1;c.strokeStyle=ring.color;
  c.beginPath();c.arc(ring.x,ring.y,(16+15*ring.strength)*Math.sqrt(t),0,Math.PI*2);c.stroke();c.restore()
 }
 if(p.dashTime>0)at(p.x,p.y-40,1,()=>{
  c.scale(-p.dir,1);
  for(let i=-2;i<=2;i++){
   const y=i*12;
   poly(choice?'#aafcffae':'#ffdc7bbf',12,y-4,115-i*i*14,y,12,y+4)
  }
 })
}
function worldTransform(){
 const kick=mode==='play'&&!reducedMotion.matches?tremor:0;
 c.translate(-cam+kick*Math.sin(run.time*117),worldY-camY+kick*Math.sin(run.time*149))
}
