function dust(x,y,count){
 for(let i=0;i<count;i++){
  const side=i%2?1:-1;
  fx.push({x:x+side*9,y:y-3,vx:side*(45+Math.random()*110),vy:-45-Math.random()*95,life:.17+Math.random()*.09,color:'#fff3c8'})
 }
}
function flame(x,y,scale){
 const size=scale*(1+.08*Math.sin(clock*45));
 dot(x,y,27*size,'#ffb30045');dot(x,y,17*size,'#ef3926');dot(x,y,14*size,'#ff8911');
 dot(x,y,10*size,'#ffe93b');dot(x+2*size,y,7*size,'#fffde0')
}
function droplet(x,y,size){
 at(x,y,size,()=>{
  dot(0,0,26,'#34deff55');
  c.beginPath();c.moveTo(-26,0);c.bezierCurveTo(32,-46,32,46,-26,0);
  c.fillStyle=gradient(-16,16,'#b8ffff','#17daff','#1178ed');c.fill();
  c.strokeStyle='#125da8';c.lineWidth=2.5;c.stroke();
  dot(5,-8,6,'#fff',3);dot(11,-3,2,'#dfffff')
 })
}
function waterbolt(f){
 at(f.x,f.y,Math.sign(f.v),()=>{
  const reach=Math.min(1,(1.04-f.life)*9);
  for(let i=16;i>0;i--){
   const x=-i*4.5*reach,y=Math.sin(i*.48-clock*28)*7;
   dot(x,y,11-i*.55,'#137ee6');dot(x,y-2,9-i*.52,'#57eeff');
   if(i%4===0)dot(x,-y*2,3,'#e1ffff')
  }
  droplet(0,0,1)
 })
}
function fireball(f){
 at(f.x,f.y,Math.sign(f.v),()=>{
  // Trails start short so a new shot grows out from the hand.
  const reach=Math.min(1,(1.04-f.life)*9);
  for(let i=13;i>0;i--){
   const x=-i*5*reach,y=Math.sin(i*.68-clock*36)*i*.4;
   dot(x,y,15-i,'#ff5724');dot(x,y,(15-i)*.65,'#ffc01b')
  }
  for(let i=0;i<7;i++){
   const age=(clock*3+i*.143)%1;
   dot(-age*87*reach,Math.sin(i*17+clock*5)*(11+age*14),3*(1-age),'#ffe953')
  }
  flame(0,0,1)
 })
}

// The rig runs on the physics clock. Nothing here feeds back into the hitbox.
function freshMotion(){
 return {phase:0,land:0,flip:0,run:0,skid:0,air:0,wall:0,dash:0,hit:0,lean:0,wind:0,swing:0,lift:0}
}
function animateHero(dt){
 const m=p.motion,velocity=p.vx*p.dir,speed=Math.min(1,Math.abs(velocity)/p.speed);
 const approach=(value,target,rate)=>value+(target-value)*(1-Math.exp(-rate*dt));
 const moving=p.ground&&!p.braking&&p.dashTime<=0&&speed>.04;
 m.hit=Math.max(0,m.hit-dt);
 m.land=p.ground&&p.land>0?p.impact*Math.sin((.2-p.land)*Math.PI*6.5)*p.land*7:0;
 m.flip=p.ground||m.hit?0:Math.max(0,m.flip-dt);
 m.air=approach(m.air,+!p.ground,32);
 m.wall=approach(m.wall,+!!p.wall,32);
 m.dash=approach(m.dash,+(p.dashTime>0),38);
 m.skid=approach(m.skid,p.ground&&p.braking?speed*Math.sign(velocity):0,24);
 m.run=approach(m.run,moving?Math.min(1,1.5*speed):0,22);
 if(moving){
  // One stride travels 100 world units. Feet stop cycling while sliding.
  const prev=m.phase;
  m.phase=(m.phase+Math.abs(velocity)*dt/100)%1;
  if((prev<.5)!==(m.phase<.5)&&speed>.75&&!reducedMotion.matches)dust(p.x-6*p.dir,p.y,2)
 }
 m.lean=approach(m.lean,moving?speed*.23:velocity*.00018,16);
 m.lift=approach(m.lift,Math.min(1,Math.max(-1,p.vy/600)),18);
 // Damped secondary motion lags a turn or a stop rather than snapping with facing.
 const gust=Math.min(1.45,Math.max(-1,p.vx/340));
 m.swing+=((gust-m.wind)*156-17*m.swing)*dt;
 m.wind+=m.swing*dt
}
const heroScale=.44;
function drawPart(name,x=0,y=0,angle=0,sx=1,sy=sx){
 const {cells,sheet}=sprites[choice],cell=cells[name];
 if(!cell||!sheet)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);
 c.drawImage(sheet,...cell);c.restore()
}
function expression(m,cast,time){
 if(m.hit>.1)return 'hurt';
 if(m.dash>.3||cast>.55)return 'focus';
 return !reducedMotion.matches&&(time+(choice?1.2:0))%4.6>4.47?'blink':'head'
}
function heroBadge(){
 const m=p.motion;
 at(72,68,1,()=>{
  c.imageSmoothingQuality='medium';
  dot(0,0,42,m.hit?'#ff7180':'#ffdf76');
  dot(0,0,39,choice?'#37c4d6':'#ff86a0');
  c.beginPath();c.arc(0,0,38,0,Math.PI*2);c.clip();
  c.translate(0,2);if(!reducedMotion.matches)c.rotate(m.lean*.38+m.lift*.1);
  c.scale(1.16,1.16);
  drawPart('back');drawPart('torso',0,36);
  drawPart(expression(m,p.castTime/.32,run.time));
  drawPart('curl');drawPart('curl',0,0,0,-1,1)
 });
 box(40,96,64,23,'#0e203c',11);
 text('St. '+p.lv,72,113,16,'#ffda45')
}
function drawPuppet(m,dir,cast,time){
 const mix=(a,b,t)=>a+(b-a)*t,pi=Math.PI;
 c.imageSmoothingQuality='medium';
 const still=reducedMotion.matches;
 const breath=still?0:Math.sin(time*(choice?2.8:3.3));
 const {phase,skid,air,wall,dash,lift}=m,run=m.run*(1-air);
 const hit=m.hit/.26,wind=m.wind*dir;
 const bob=Math.cos(phase*4*pi-2.25);
 const settle=m.land||0;
 const tuck=still?0:Math.sin(pi*(m.flip||0)/.4);
 const hip=-93.8+run*(5+6*bob)+Math.abs(skid)*12+settle*19+air*6+dash*23;
 const tilt=m.lean-.38*skid+.23*settle-.25*wall+.45*dash-.32*hit-.13*cast;
 const breeze=still?0:wind*.32+Math.sin(time*5)*.032;
 const shoulderX=57*Math.sin(tilt),shoulderY=hip-57*Math.cos(tilt)-breath*1.35;
 // Solve the knee from each ankle target. During contact the foot travels
 // backwards at ground speed; on recovery the heel rises before the knee.
 function leg(s){
  const u=(phase+(s<0?.5:0))%1,swing=Math.max(0,(u-.36)/.64);
  const reach=.18*100/heroScale;
  const stride=u<.36?reach-u*100/heroScale:
   -reach*Math.cos(swing*pi)-13*Math.sin(swing*2*pi);
  const up=Math.sin(swing*pi)*(39+17*Math.cos(swing*pi));
  const joint=s*(10-6*run);
  let x=mix(14*s+26*skid,stride,run),y=-hip-15-up*run;
  let toe=run*Math.sin(swing*2*pi)*.48;
  x=mix(x,s<0?-41+12*lift:35-14*lift,air);
  y=mix(y,s<0?49+16*lift:40+23*lift,air);
  toe=mix(toe,s<0?.8:.2,air);
  x=mix(x,s<0?4:24,wall);y=mix(y,s<0?62:24,wall);
  x=mix(x,s<0?-55:-6,dash);y=mix(y,s<0?42:36,dash);
  y-=Math.max(0,Math.sin(toe)*20)+tuck*12;
  const dx=x-joint,d=Math.min(79,Math.max(4,Math.hypot(dx,y)));
  const a=-Math.atan2(dx,y)-Math.acos((d*d+41*41-38*38)/(82*d));
  const b=a+Math.acos((d*d-41*41-38*38)/(2*41*38));
  const kneeX=joint-41*Math.sin(a),kneeY=hip+41*Math.cos(a);
  drawPart('thigh',joint,hip,a);
  drawPart('shin',kneeX,kneeY,b);
  drawPart('shoe',kneeX-38*Math.sin(b),kneeY+38*Math.cos(b),toe)
 }
 function arm(s){
  const side=s<0?'left':'right';
  const cycle=s*Math.cos(phase*2*pi+.4);
  let a=mix(-s*(.22+.04*breath),.27+cycle*1.17,run);
  let b=mix(s*.18,-1.04+.24*cycle,run);
  // Clara leads with a high fist; Theresa spreads her arms into a glide.
  const reach=choice?(s<0?1.65+.22*lift:-1.57-.4*lift):(s<0?1.22+.58*lift:-2.06+.48*lift);
  a=mix(a,reach*(1-tuck*.68),air);
  b=mix(b,s<0?-.44:.3,air);
  a=mix(a,s<0?1.15:-1.02,Math.abs(skid));
  a+=-s*(settle*.63+hit*.72);
  a=mix(a,s<0?-.88:-2.1,wall);
  b=mix(b,s<0?-.68:.45,wall);
  a=mix(a,s<0?1.38:.97,dash);b=mix(b,-.39,dash);
  a=mix(a,s<0?(choice?-.52:.96):-.88,cast);
  b=mix(b,s<0?(choice?-1.35:-.53):.15,cast);
  const x=shoulderX+s*(21-12*run),y=shoulderY;
  drawPart(side,x,y,a);
  drawPart(side+'Cuff',x-28*Math.sin(a),y+28*Math.cos(a),a+b)
 }
 const headX=shoulderX+39*Math.sin(tilt),headY=shoulderY-39*Math.cos(tilt);
 const nod=tilt*.46+lift*.15+breath*.033;
 drawPart('cloak',shoulderX,shoulderY,breeze*1.65+.08);
 drawPart('back',headX,headY,breeze+nod,1.28);
 leg(-1);leg(1);
 arm(-1);
 drawPart('torso',shoulderX,shoulderY,tilt);
 drawPart('necklace',shoulderX,shoulderY,breeze*.5);
 arm(1);
 drawPart(expression(m,cast,time),headX,headY,nod,1.32);
 for(const side of [-1,1]){
  const sway=breeze*(side<0?.77:.26)-side*Math.max(0,lift)*.095;
  c.save();c.translate(headX,headY);c.rotate(nod);c.scale(side*1.32,1.32);
  c.translate(20,-6);c.rotate(side*sway);drawPart('curl',-20,6);c.restore()
 }
}

function drawHero(){
 const m=p.motion,shooting=p.castTime>.17;
 const cast=Math.min(1,Math.max(0,(p.castTime-.04)/.13));
 at(p.x,p.y,1,()=>{
  if(p.immune>0&&(reducedMotion.matches||Math.sin(clock*32)>0))c.globalAlpha=.65;
  if(p.ground)dot(0,0,22,'#1b372755',5);
  if(run.bonus.shield>0){
   dot(0,-48,37,'#ffe27729',52);
   c.beginPath();c.ellipse(0,-48,37,52,0,0,Math.PI*2);
   c.strokeStyle='#ffdc70ce';c.lineWidth=2;c.stroke()
  }
  c.scale(p.dir,1);
  if(!reducedMotion.matches&&m.dash>.1){
   for(let i=0;i<6;i++){
    const y=-78+i*12;
    const tail=-m.dash*(80+32*Math.sin(i*4));
    poly(choice?'#83ffffa8':'#ffce54ad',18,y-3,tail,y,8,y+3)
   }
  }
  at(0,0,heroScale,()=>{
   if(m.flip&&!reducedMotion.matches){
    const u=1-m.flip/.4;
    c.translate(0,-120);c.rotate((choice?-2:2)*Math.PI*u*u*(3-2*u));c.translate(0,120)
   }
   drawPuppet(m,p.dir,cast,run.time)
  });
  if(shooting){
   const flash=(p.castTime-.17)/.15;
   (choice?droplet:flame)(29,-34,flash*.88);
   for(let j=0;j<7;j++){
    const a=j*.91,r=13+(1-flash)*18;
    dot(29+r*Math.cos(a),-34+r*Math.sin(a),flash*3,choice?'#b8ffff':'#fff493')
   }
  }
 })
}
