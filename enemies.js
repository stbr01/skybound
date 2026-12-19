// Platform index, patrol center, species. y is the bottom of the enemy hitbox.
const ridgeEnemies=[
 [0,490,'slime'],[0,805,'sprout'],[1,1370,'crab'],[1,1710,'slime'],
 [2,2310,'sprout'],[3,3130,'slime'],[3,3380,'crab'],[4,4080,'crab'],
 [4,4400,'sprout'],[5,5020,'crab'],[7,680,'bee'],[8,1310,'slime'],
 [9,1620,'bee'],[11,2330,'slime'],[13,2950,'sprout'],[14,3250,'bee'],
 [16,3980,'slime'],[17,4300,'bee'],[19,5100,'sprout']
];
const peakEnemies=[
 [1,395,'slime'],[3,675,'sprout'],[5,230,'slime'],[7,475,'slime'],
 [9,695,'crab'],[11,175,'sprout'],[13,520,'slime'],[15,955,'bee'],
 [15,1150,'crab'],[16,1550,'sprout'],[17,2030,'slime'],[18,2540,'crab'],
 [18,2770,'sprout'],[19,3120,'slime'],[20,3540,'crab'],[21,4000,'sprout'],
 [21,4240,'slime'],[22,1460,'bee'],[23,1960,'bee'],[24,2660,'slime'],
 [25,3270,'bee'],[26,4110,'bee']
];
const enemyHealth={slime:1,bee:1,sprout:2,crab:3,bat:2,lantern:3,king:12,owl:15,golem:18};
function spawnEnemies(encounters,difficulty=1){
 return encounters.map(([i,x,kind],j)=>{
  const [a,y,w]=level[i];
  const boss=kind==='king'||kind==='owl'||kind==='golem';
  const elite=!boss&&stages.indexOf(stage)>3&&j%2===0;
  const adjustment=difficulties[difficulty].health*(boss?3:1);
  const hp=Math.max(1,enemyHealth[kind]+(elite?2:0)+adjustment);
  const enemy={kind,x,y,base:y,hp,maxHp:hp,immune:0};
  if(boss)return spawnBoss(enemy);
  return {...enemy,elite,age:j*.43,left:Math.max(a+28,x-105),right:Math.min(a+w-28,x+105),v:(j%2?1:-1)*(65+j%4*11)}
 })
}
function damageEnemy(e,shot,burn=false){
 if(e.dead||!burn&&e.immune>0)return;
 const damage=burn ? .5 : shot?shot.damage:1;
 e.hp=Math.max(0,e.hp-damage);
 if(e.hp===0){
  if(e.boss)burst(e.x,e.y-90,'#fff78a','Sternentor offen!');
  kill(e);return
 }
 if(burn){burst(e.x,e.y-35,'#ff8521','−0,5');return}
 if(shot)applyElement(e,shot);
 if(e.boss&&!shot)p.mp=Math.min(p.maxMp,p.mp+10);
 e.immune=e.boss ? .28 : .15;
 burst(e.x,e.y-50,shot?(choice?'#38dcff':'#ff6829'):'#ffc635','−'+formatDamage(damage));
 enemyCue(e,false)
}
function drawEnemyHealth(e,y,step){
 const width=e.maxHp*step;
 box(e.x-width/2-4,y-step*.45,width+8,step*.9,'#252044',step*.3);
 for(let i=0;i<e.maxHp;i++){
  const x=e.x-width/2+i*step+1,fill=Math.min(1,e.hp-i);
  if(fill<1)box(x,y-step*.27,step-2,step*.54,'#665677',step*.18);
  if(fill>0)box(x,y-step*.27,(step-2)*fill,step*.54,'#ff6484',step*.18)
 }
}
function moveEnemy(e,dt){
 e.immune-=dt;
 dt=updateElements(e,dt);
 if(e.dead||!dt)return;
 if(e.boss)return moveBoss(e,dt);
 if(e.immune>0)return;
 if(e.elite)dt*=1.14;
 e.age+=dt;
 let speed=1;
 if(e.kind==='bat'){
  const phase=e.age%3;
  e.alert=phase>1.3&&phase<1.95;
  const dive=phase<1.95?0:Math.sin(Math.PI*(phase-1.95)/1.05);
  e.y=e.base-108+101*dive;
  speed=e.alert?0:.65+2.5*dive
 }
 if(e.kind==='lantern'){
  // Lock direction during the wind-up. A shot cannot cross the entire level.
  if(e.alert){
   e.charge-=dt;
   if(e.charge<=0){
    hazards.push({spark:true,x:e.x+e.aim*24,y:e.y-23,v:e.aim*245,life:1.75});
    e.alert=false;e.cool=2.3;tone(360,.18,95)
   }
  }else{
   e.cool=(e.cool||0)-dt;
   if(e.cool<=0&&Math.abs(p.x-e.x)<390&&Math.abs(p.y-e.y)<80){
    e.alert=true;e.charge=.85;e.aim=p.x<e.x?-1:1
   }
  }
  speed=e.alert?0:.48
 }
 if(e.kind==='bee')e.y=e.base-56+34*Math.sin(e.age*3);
 if(e.kind==='sprout'){
  const phase=e.age%2;
  e.compress=phase>.9&&phase<1.25;
  const hop=Math.max(0,(phase-1.25)/.75);
  e.y=e.base-340*hop*(1-hop);
  speed=hop>0?1.55:0;
 }
 if(e.kind==='crab'){
  const phase=e.age%2.6;
  e.alert=phase>1.55&&phase<2;
  speed=e.alert?0:phase>=2?3.2:.55;
 }
 e.x+=e.v*speed*dt;
 if(e.x<e.left||e.x>e.right){e.x=Math.max(e.left,Math.min(e.right,e.x));e.v=-e.v}
}
function drawEnemy(e){
 if(e.boss)return drawBoss(e);
 if(e.x<cam-55||e.x>cam+W+55)return;
 if(e.maxHp>1)drawEnemyHealth(e,e.y-(e.alert?88:73),16);
 if(e.elite)text('◆',e.x-10-e.maxHp*8,e.y-(e.alert?83:68),15,'#ffda45','center',3);
 if(e.kind==='slime'){slime(e);return}
 const ink='#36213e',wave=Math.sin(e.age*20);
 dot(e.x,e.base,26-(e.base-e.y)*.13,'#25304255',5);
 at(e.x,e.y,1,()=>{
  if(e.immune>0)c.globalAlpha=.55;
  c.scale(Math.sign(e.v),e.compress?.72:1);
  if(e.kind==='bat'){
   for(const side of [-1,1]){
    const y=e.alert?-54:-31+14*wave;
    poly(ink,side*13,-32,side*46,y,side*39,y+28,side*30,y+22,side*18,-8);
    poly('#a184fc',side*18,-28,side*41,y+6,side*36,y+20,side*30,y+16,side*20,-13);
    poly(ink,side*21,-50,side*19,-24,side*6,-34)
   }
   dot(0,-22,23,ink);dot(0,-22,19,'#7353cc');
   for(const i of [-1,1])poly('white',i*3,-11,i*7,-4,i*9,-12);
   if(e.alert)text('↓',0,-50,28,'#ffda37','center',4)
  }else if(e.kind==='lantern'){
   box(-22,-45,44,43,ink,12);box(-18,-40,36,32,'#f37127',9);
   box(-25,-47,50,9,ink,4);box(-25,-9,50,9,ink,4);
   flame(0,-46,e.alert?1.12:.64);
   if(e.alert){
    const dir=e.aim*Math.sign(e.v);
    for(let i=0;i<3;i++)text(dir>0?'›':'‹',dir*(32+15*i),-15,29,'#ffe45b','center',3)
   }
  }else if(e.kind==='bee'){
   for(const i of [-1,1]){
    const y=-43-wave*8;
    dot(i*12,y,12,ink,16+wave*5);dot(i*12,y,9,'#defaff',13+wave*5);
   }
   poly(ink,-20,-28,-39,-22,-20,-16);
   dot(0,-22,30,ink,22);dot(0,-22,27,'#ffb31c',19);
   box(-16,-40,8,36,ink,4);box(-3,-41,7,38,ink,3);dot(10,-22,17,'#ffe04d',17)
  }else if(e.kind==='sprout'){
   for(const i of [-1,1]){
    poly(ink,0,-34,i*22,-47,i*23,-60,i*5,-54);
    poly('#c6fc41',i*3,-41,i*19,-49,i*20,-56,i*8,-52);
    dot(i*18,-8,12,ink,8);dot(i*18,-8,9,'#49b656',5)
   }
   box(-25,-44,50,42,ink,18);box(-22,-41,44,36,'#7cd935',16);dot(0,-12,13,'#fff59d',7)
  }else{
   for(const i of [-1,1]){
    for(let k=0;k<2;k++)dot(i*(10+k*11),-5+i*wave*2,7,ink,5);
    const y=e.alert?-38:-22+i*wave*3;
    dot(i*27,y,12,ink,13);dot(i*27,y,9,'#ff6746',10);poly(ink,i*20,y-12,i*28,y-1,i*31,y-13)
   }
   box(-23,-41,46,38,ink,14);box(-20,-38,40,31,'#ff5344',12);dot(-8,-34,6,'#ffa865',2);
   if(e.alert)text('!',0,-51,28,'#ffe934','center',5)
  }
  const face=e.kind==='bee'?10:0;
  for(const i of [-1,1]){
   const x=face+i*8;
   dot(x,-23,7,ink,9);dot(x,-23,5,'white',7);dot(x+1,-22,3,ink,5);
   poly(ink,x-i*7,-24,x+i*9,-31,x+i*8,-35,x-i*7,-28)
  }
  dot(face,-12,4,ink,2)
 })
}
