// Two layers of faceted stone frame a glowing underground lake. The falls
// and distant spires scroll slower than the playable ledges.
const cavernColors={
 crystal:['#111036','#245099','#319eae','#55fbe7','#a4fff7','#533096'],
 magma:['#24102f','#963548','#ee633a','#ffad25','#fff68e','#6b244a'],
 prism:['#14103b','#5b3494','#bc57ac','#ff92e7','#ffe8d9','#3a2674']
};
function spire(x,y,w,h,body,light){
 const tip=x+w*.32;
 poly(body,x-w,y,x-w*.83,y-h*.63,tip,y-h,x+w,y-h*.73,x+w,y);
 poly(light,x-w*.83,y-h*.63,tip,y-h,x+w*.14,y-h*.6,x-w*.4,y);
 poly('#25134c42',x+w*.14,y-h*.6,tip,y-h,x+w,y-h*.73,x+w,y)
}
function cavernSky(shift,time,theme){
 const [ink,shade,glow,gem,shine,stone]=cavernColors[theme];
 const t=reducedMotion.matches?0:time,water=H*.81;
 box(0,0,W,H,gradient(0,water,ink,shade,glow));
 if(theme==='prism'){
  const x=W*.55-shift*.09,y=H*.4;
  at(x,y,1,()=>{
   dot(0,0,193,'#ffa0e016');
   c.lineWidth=4;c.strokeStyle='#ffdcf464';
   for(const r of [132,154]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6+t*.08;
    dot(143*Math.cos(a),143*Math.sin(a),6,shine)
   }
   const dy=Math.sin(t)*6;
   poly('#ffb6ec',0,dy-103,62,dy,0,dy+87,-62,dy);
   poly('#8cbdfb',0,dy-103,0,dy+87,-62,dy);
   poly('#ffffff88',0,dy-103,62,dy,-62,dy)
  })
 }
 for(let layer=0;layer<2;layer++){
  const step=layer?360:212,pan=shift*(layer ? .28 : .12);
  for(let i=Math.floor(pan/step)-1;i<=(W+pan)/step+1;i++){
   const x=i*step-pan,n=rand(i+layer*11+23);
   if(layer===0){
    const y=water-H*(.18+n*.29);
    if(theme==='magma'){
     // Sloping volcanic cones and glowing channels instead of crystal spires.
     poly(shade,x-185,water,x-28,y,x+28,y,x+185,water);
     poly(stone,x,water,x+28,y,x+185,water);
     poly(gem,x-33,y+8,x-28,y,x+28,y,x+35,y+9,x+19,y+6,x+6,y+42,x-3,y+10,x-40,y+66,x-19,y+8);
     dot(x,y,31,shine,4);
     for(let k=0;k<8;k++){
      const u=(t*.47+rand(k+i*5))%1;
      dot(x+(rand(2*k+i)-.5)*(42+65*u),y-136*u,3*(1-u),gem)
     }
    }else{
     spire(x,water,78,water-y,shade,glow);
     spire(x+87,water,52,(water-y)*.68,stone,shade)
    }
    continue
   }
   const edge=H*(.07+.15*n);
   if(theme!=='prism'&&i%2===0){
    const height=water-edge*.65;
    box(x+46,edge*.65,32,height,gradient(edge,water,gem,glow,gem));
    box(x+52,edge*.65,6,height,shine);
    for(let k=0;k<8;k++)box(x+60+rand(k)*12,edge*.65+(t*110+k*57)%height,3,29,shine,2);
    dot(x+60,water,63,gem,8)
   }
   poly(ink,x-40,0,x+step+20,0,x+step+10,edge*.37,x+84,edge,x-40,edge*.57);
   for(let j=0;j<5;j++){
    const a=x+j*71,b=edge*(.56+rand(i+j+17)*.94);
    poly(ink,a-46,0,a+56,0,a+22,b*.72,a-5,b,a-18,b*.55)
   }
   const h=H*(.13+n*.16);
   spire(x-30,water+5,57,h,stone,shade);
   spire(x+20,water+5,23,h*.68,shade,gem);
   spire(x-105,water+5,26,h*.57,shade,gem)
  }
 }
 box(0,water,W,H-water,gradient(water,H,gem,glow,stone,ink));
 for(let j=0;j<62;j++){
  const x=wrap(rand(j+30)*W-shift*.2+Math.sin(t+j)*8,W);
  box(x,water+rand(j+20)*H*.15,12+rand(j)*75,2,shine+'88',1)
 }
 box(0,0,W,H,'#15133b32')
}
function cavernLand(x,y,w,h,theme){
 const [ink,shade,,gem,shine,stone]=cavernColors[theme];
 box(x,y,w,h,ink,12);
 box(x+4,y+6,w-8,h-12,gradient(y,y+h,stone,ink),10);
 for(let i=12;i<w-23;i+=34){
  const depth=24+rand(i)*Math.min(46,h-26);
  poly(shade,x+i-10,y+12,x+i+25,y+11,x+i+9,y+depth);
  poly(ink+'86',x+i-10,y+12,x+i+9,y+depth,x+i+3,y+21)
 }
 box(x-3,y-3,w+6,19,ink,8);box(x-2,y-3,w+4,14,gem,7);box(x,y-4,w,6,shine,3);
 for(let i=17;i<w-10;i+=47)poly(shine,x+i-5,y+5,x+i,y+10,x+i+5,y+5)
}
