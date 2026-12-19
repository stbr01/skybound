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
function drawHero(){
 const air=!p.ground,shooting=p.castTime>.17;
 let pose='idle',tilt=0,squash=0;
 if(air){
  pose=p.vy < -185?'rise':p.vy>185?'fall':'apex';
  tilt=.14*Math.min(1,Math.abs(p.vx)/300)*Math.sin(p.vy/340);
  squash=-.08*Math.min(1,Math.abs(p.vy)/720)
 }else if(p.land>0){pose='land';squash=.2*Math.sin(Math.PI*p.land/.14)}
 else if(Math.abs(p.vx)>30){
  // Tie the stride to distance, including the first few steps and braking.
  pose=p.braking?'land':Math.sin(p.x*.073)>0?'run':'stride';
  tilt=p.braking?-.2*p.dir*p.vx/p.speed:.13*Math.abs(p.vx)/p.speed
 }
 if(shooting){pose=air?'aircast':'cast';tilt=-.12*(p.castTime-.17)/.15}
 else if(p.castTime>.06&&!air)pose='recover';
 at(p.x,p.y,1,()=>{
  if(p.immune>0&&Math.sin(clock*32)>0)c.globalAlpha=.4;
  if(!air)dot(0,0,23,'#1b372755',5);
  if(run.bonus.shield>0){
   dot(0,-44,37,'#ffe27729',49);
   c.beginPath();c.ellipse(0,-44,37,49,0,0,Math.PI*2);
   c.strokeStyle='#ffdc70ce';c.lineWidth=2;c.stroke()
  }
  c.scale(p.dir,1);c.rotate(tilt);c.scale(1+squash*.65,1-squash);
  c.drawImage(sprites[choice][pose],-42,-89,84,95);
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
