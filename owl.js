// The storm owl dives past its target and briefly lands in stomp range.
// Later phases telegraph lightning columns, then add a pair of ground gusts.
function moveOwl(e,dt){
 const phase=bossPhase(e);
 e.age+=dt;
 if(e.dash>0){
  e.dash=Math.max(0,e.dash-dt);
  const u=1-e.dash/e.duration;
  e.x=e.from+(e.target-e.from)*u;
  e.y=e.base-12-125*Math.sin(Math.PI*u);
  if(!e.dash){
   dust(e.x,e.base,15);impact(e.x,e.base,4,'#93eeff');tone(168,.24,64);e.rest=phase===3?1.7:2.1;
   if(phase===3)for(const v of [-255,255])hazards.push({x:e.x,y:e.base-16,v,life:5})
  }
  return
 }
 e.y=e.base-20+8*Math.cos(e.age*4);
 if(e.rest>.7){
  e.v=p.x<e.x?-1:1;
  e.attack=phase>=2&&e.turn%2===1?'lightning':'dive';
  e.target=Math.min(finish-55,Math.max(98,p.x+e.v*140))
 }
 e.rest-=dt;
 if(e.rest>0)return;
 e.turn++;
 if(e.attack==='lightning'){
  const positions=phase===3?[p.x-190,p.x,p.x+190]:[p.x];
  for(const x of positions)if(x>0&&x<finish+60)hazards.push({bolt:true,x,y:e.base,v:0,life:1.28});
  e.rest=2.2;tone(220,.65,980)
 }else{
  e.from=e.x;e.duration=phase===3 ? .92 : 1.18;e.dash=e.duration;
  tone(720,.35,140)
 }
}
function drawLightning(h){
 const active=h.life<=.3;
 at(h.x,h.y,1,()=>{
  box(-38,-590,76,595,active?'#e7ebffac':'#ffb42937',8);
  dot(0,-2,40,active?'#c2ffff':'#ffa723',10);
  if(!active){
   text('!',0,-85,40,'#ffec65','center',6);
   box(-37,-28,74,8,'#251d52',4);
   box(-37,-28,74*(1.28-h.life)/.98,8,'#ffda45',4)
  }else{
   for(let i=0;i<8;i++){
    const y=-78*i,dir=i%2?1:-1;
    poly('#97fbff',-dir*27,y,dir*10,y,dir*27,y-78,-dir*10,y-78);
    poly('#fff',-dir*16,y,-dir*6,y,dir*16,y-78,dir*6,y-78)
   }
  }
 })
}
function drawOwl(e){
 const ink='#171542',a=Math.sin(e.age*(e.dash?20:7));
 dot(e.x,e.base,44,'#1c154a66',8);
 at(e.x,e.y,1,()=>{
  for(const side of [-1,1])at(0,-47,1,()=>{
   c.scale(side,1);c.rotate(a*.36);
   poly(ink,23,23,44,-26,114,-54,104,-20,90,-19,94,-8,63,18,45,19);
   poly('#7769f4',33,16,48,-21,106,-47,95,-23,76,-16,84,-10,61,10);
   poly('#83f8ff',48,-13,102,-43,73,-15,85,-17,46,9);
  });
  for(const side of [-1,1]){
   poly(ink,side*3,-74,side*54,-109,side*48,-53);
   poly('#8a7fff',side*13,-74,side*48,-99,side*41,-63);
   dot(side*21,-6,16,ink,9);dot(side*21,-7,12,'#ffc337',6)
  }
  box(-51,-86,102,81,ink,36);box(-46,-82,92,70,'#514fc7',32);
  dot(0,-26,27,'#adaaff',14);
  for(const side of [-1,1]){
   dot(side*21,-54,22,ink);dot(side*21,-54,18,'#8efaff');
   dot(side*21+e.v*4,-53,10,'#1e2d61',13);
   dot(side*21,-59,4,'#ffffff');
   poly(ink,side*2,-60,side*48,-78,side*47,-86,0,-72)
  }
  poly('#ffda34',-10,-49,10,-49,0,-29);
  poly('#faffcb',3,-104,-11,-87,-1,-87,-5,-73,12,-92,2,-92)
 });
 if(e.attack==='dive'&&(e.dash||e.rest<=.7)){
  dot(e.target,e.base,53,'#ff598399',9);
  text('↓',e.target,e.base-21,35,'#ffd44d','center',5)
 }
}
