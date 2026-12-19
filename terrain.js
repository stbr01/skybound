// Extra high routes. The main paths remain passable without character upgrades.
// [left, height, width, horizontal travel]; a zero travel denotes a brittle tile.
const skyPaths=[
 [[890,300,175,38],[1170,230,150,0]],
 [[1020,summit-105,160,40],[1250,summit-205,140,0]],
 [[3150,250,165,40],[3420,200,160,0]],
 [],
 [[2340,300,170,35],[2610,235,150,0]],
 [[2590,240,160,35],[2840,190,145,0]],
 [[1130,210,165,40],[1380,160,150,0]],
 [],
 [[2080,245,185,32],[2350,195,170,0]],
 [[3490,255,190,32],[3760,195,170,0]]
];
function createTerrain(s){
 const platforms=s.platforms.map(a=>[...a]);
 const indices=s===moon?[0,3,6,10]:s===forest?[0,4]:s===stars?[3,8]:s===grotto?[1,6,9]:[];
 for(const i of indices)platforms[i].surface=s===forest?'mud':'ice';
 for(const [x,y,w,travel] of skyPaths[stages.indexOf(s)]||[]){
  platforms.push(Object.assign([x,y,w,54],{origin:x,travel,age:0,surface:travel?'moving':'brittle'}))
 }
 return platforms
}
function updateTerrain(dt){
 for(const a of level){
  if(a.travel){
   a.age+=dt;
   const x=a.origin+Math.sin(a.age*2)*a.travel;
   if(p.ground&&p.tile===a)p.x+=x-a[0];
   a[0]=x
  }else if(a.surface==='brittle'){
   if(p.ground&&p.tile===a||a.age>0)a.age+=dt;
   if(a.age>=.9&&!a.gone){a.gone=true;dust(a[0]+a[2]/2,a[1],16)}
   if(a.age>3){a.age=0;a.gone=false}
  }
 }
}
function drawSurface(a){
 const [x,y,w]=a;
 if(a.surface==='ice'){
  box(x-3,y-5,w+6,21,'#58d8ff',9);box(x,y-5,w,6,'#efffff',3);
  for(let i=19;i<w-15;i+=52)poly('#cfffff',x+i,y+13,x+i+10,y+2,x+i+24,y+2,x+i+14,y+13)
 }else if(a.surface==='mud'){
  box(x-3,y-5,w+6,24,'#784335',10);
  for(let i=17;i<w-10;i+=34)dot(x+i,y+5,10,'#b8774b',4)
 }else if(a.surface==='moving'){
  box(x-3,y-3,w+6,21,'#64f0eb',9);
  text('↔',x+w/2,y+32,36,'#fff','center',4)
 }else if(a.surface==='brittle'){
  box(x-3,y-3,w+6,20,a.age>0?'#ff3e42':'#ffa438',8);
  for(let i=20;i<w-15;i+=32)poly('#663444',x+i,y,x+i+9,y+13,x+i+3,y+22,x+i+13,y+38,x+i+11,y+23,x+i+16,y+14)
 }
}
