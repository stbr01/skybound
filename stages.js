// Platforms: [left, surface, width, depth]. Coordinates decrease as the player climbs.
// A base jump clears 150 units: leave room to stomp a 42-unit enemy on the next ledge.
const rise=105,summit=590-15*rise;
const ridgeFloor=[[0,590,925],[1030,590,850],[2030,550,615],[2810,590,700],[3910,565,670],[4750,590,840]];
const ridgeLedges=[
 [320,465,170],[580,360,210],[1200,470,220],[1510,365,220],[1820,300,155],
 [2220,430,210],[2480,335,185],[2850,465,210],[3130,350,240],
 [3650,550,118], // Two gaps with a short landing between them.
 [3950,440,210],[4180,345,240],[4620,430,180],[4940,465,260]
];
const climb=[
 [0,270],[310,220],[585,185],[645,220],[360,205],[95,215],
 [0,190],[245,265],[570,185],[665,200],[355,225],[55,225],
 [0,180],[260,285],[610,165],[700,565]
].map(([x,w],i)=>[x,590-i*rise,w,i===0?220:55]);
const peakPath=[
 [1415,-20,300],[1875,-60,345],[2390,0,490],[3035,-50,195],
 [3395,-65,260],[3830,0,800],[1370,-146,185],[1830,-185,220],
 [2530,-125,240],[3150,-180,230],[3970,-125,260]
].map(([x,offset,w])=>[x,summit+offset,w,65]);
const stages=[{
 name:'Wolkenbeerkamm',finish:5360,top:590,enemies:ridgeEnemies,
 platforms:[...ridgeFloor.map(a=>[...a,220]),...ridgeLedges.map(a=>[...a,58])],
 // Each pickup is anchored to [platform index, world x].
 mana:[[1,1790],[12,2570],[3,2950],[15,3709],[18,4710]],
 hearts:[[8,1225],[16,4090]],
 flags:[[1100,590],[2860,590],[3950,565],[4800,590]]
},{
 name:'Wolkenstieg',finish:4400,top:summit,enemies:peakEnemies,
 mana:[[4,460],[8,660],[14,690],[17,2160],[20,3470]],
 hearts:[[10,450],[24,2730]],
 platforms:[...climb,...peakPath],flags:[[90,climb[6][1]],[85,climb[12][1]],[760,summit],[2415,summit],[3880,summit]]
},bridges,arena,moon,forest,stars,storm,grotto,magma,core];
const totalEnemies=stages.reduce((n,s)=>n+s.enemies.length,0);
let stage,level,finish,checkpoint,camY,entryStats,items;
function collectItems(){
 for(const item of items){
  if(item.taken||Math.abs(p.x-item.x)>31||Math.abs(p.y-40-item.y)>54)continue;
  const heart=item.heart;
  if(heart?p.hp>=p.maxHp:p.mp>=p.maxMp)continue;
  const gain=heart?1:Math.min(10,p.maxMp-p.mp);
  if(heart)p.hp++;else p.mp+=gain;
  item.taken=true;
  burst(item.x,item.y,heart?'#ff6484':'#52edff',heart?'+1 Herz':`+${Math.ceil(gain)} Mana`);
  tone(heart?620:850,.22,heart?1040:1450)
 }
}
function drawItems(){
 for(const item of items){
  if(item.taken||item.x<cam-30||item.x>cam+W+30)continue;
  const bob=Math.sin(clock*3+item.x);
  at(item.x,item.y+bob*4,1,()=>{
   dot(0,0,23+bob*2,'#fffada77');
   if(item.heart){
    text('♥',0,13,39,'#ff476a','center',5);dot(-7,-6,3,'#ffced1',2)
   }else{
    box(-7,-20,14,12,'#24365b',3);box(-5,-18,10,7,'#ffb456',2);
    dot(0,2,16,'#24365b');dot(0,2,13,'#cfffff');dot(0,4,11,'#1089ea');
    dot(-4,0,5,'#48dcff');dot(-6,-4,3,'white');dot(4,8,2,'#a2f6ff')
   }
   text('✦',17,-10,14+bob*3,'#fffbd2')
  })
 }
}
function enterStage(next,trial='',difficulty=difficultyFor(choice)){
 setLook(choice,campaign.gear);
 stage=next;level=createTerrain(stage);finish=stage.finish;
 Object.assign(p,{x:100,y:590,vx:0,vy:0,dir:1,hp:p.maxHp,mp:p.maxMp,immune:0,cool:0,castTime:0,grace:coyoteTime,buffer:0,jumpControl:false,braking:false,ground:true,floor:590,tile:level[0],wallLock:0,dashTime:0,dashCool:0,airUsed:false});
 resetMovement();entryStats={...p};cam=camY=checkpoint=0;shots=[];fx=[];embers=[];hazards=[];ripples=[];tremor=0;
 items=['mana','hearts'].flatMap(kind=>stage[kind].map(([i,x])=>({x,y:level[i][1]-39,heart:kind==='hearts',taken:false})));
 enemies=spawnEnemies(stage.enemies,difficulty);beginRun(trial,difficulty);
 if(needsGuide())return instructions(true);
 show('play');tone(400,.25,900)
}
function retry(){p={...entryStats};enterStage(stage,run.trial,run.difficulty)}
function completeStage(){
 tone(450,.6,1600);
 const cleared=run.index+1,replay=cleared<=campaign.cleared,status=finishRun();
 const next=stages[campaign.cleared],mapAction=['Weltkarte',openMap];
 const title=stage===arena?'König besiegt!':stage===storm?'Sturmeule besiegt!':`Etappe ${cleared} geschafft!`;
 if(replay)dialog('cleared',title,status,[mapAction,['Erneut spielen',()=>enterStage(stage,run.trial,run.difficulty)],menuAction]);
 else if(next)dialog('cleared',title,status,[[`Weiter: ${cleared+1} · ${next.name}`,()=>enterStage(next)],mapAction,menuAction]);
 else dialog('won',`Alle ${cleared} Etappen geschafft!`,status,[mapAction,['Neues Spiel',newGame],menuAction])
}
function climbing(){return stage===stages[1]&&checkpoint<3}
function progress(){
 if(stage!==stages[1])return Math.min(1,p.x/finish);
 return climbing()?Math.min(.5,(590-p.floor)/(590-summit)*.5):.5+.5*Math.min(1,Math.max(0,(p.x-760)/(finish-760)))
}
function trackCamera(blend){
 const x=Math.max(0,Math.min(finish+230-W,p.x-W*(climbing() ? .48 : .35)));
 // Follow landings rather than bobbing with every jump. Look down after a miss.
 const floorView=Math.max(stage.top-590,Math.max(p.floor,p.y-110)-505);
 const y=Math.min(0,floorView,p.y-200);
 cam+=(x-cam)*blend;camY+=(y-camY)*blend
}
function checkFlag(){
 if(!p.ground)return;
 p.floor=p.y;
 const flag=stage.flags[checkpoint];
 if(!flag)return;
 const [x,y]=flag;
 if(climbing()?p.y>y:p.x<x)return;
 checkpoint++;burst(p.x,p.y-80,'#fff78a',ghostCheckpoint());tone(650)
}
function respawn(){
 if(run.track)run.track.warp=true;
 const [x,y]=stage.flags[checkpoint-1]||[100,590];
 Object.assign(p,{x,y:y-32,floor:y,vx:0,vy:0,grace:0,ground:false,tile:null,dashTime:0,wallLock:0,airUsed:false});
 resetMovement();trackCamera(1)
}
function checkSpring(){
 if(!p.ground||!stage.springs)return;
 for(const [x,y] of stage.springs)if(p.y===y&&Math.abs(p.x-x)<42){
  p.ground=false;p.jumpControl=false;p.grace=p.buffer=0;p.vy=-Math.max(1150,p.jump);
  burst(x,y-20,'#ffec68');tone(275,.3,1250);return
 }
}
function drawSpring([x,y]){
 at(x,y,1,()=>{
  box(-42,-13,84,16,'#67294e',7);box(-39,-12,78,10,'#ff5381',5);
  for(let i=0;i<2;i++){
   const h=-23-i*17+4*Math.sin(clock*5);
   poly('#542443',-24,h,-24,h-10,0,h-24,24,h-10,24,h,0,h-12);
   poly('#ffda34',-21,h-4,-21,h-9,0,h-21,21,h-9,21,h-4,0,h-16)
  }
 })
}
function scenery(){
 for(const a of level){
  const [x,y,w,h]=a;
  if(x+w<cam||x>cam+W||y>camY+H-worldY||y+h<camY-worldY)continue;
  if(h===220&&H-worldY>800)box(x,y+196,w,H-worldY-y,cavernColors[stage.theme]?.[0]||'#503750');
  if(a.origin!==undefined&&!run.revealed){
   if(a.travel)text('✦',x,y-8,28,'#fff37c','center',4);
   continue
  }
  if(a.gone){box(x,y,w,5,'#ffb34388',2);continue}
  land(a);drawSurface(a)
 }
 stage.springs?.forEach(drawSpring);
 stage.flags.forEach(([x,y],i)=>{
  box(x-4,y-112,8,110,'#754055');dot(x,y-112,8,'#ffc635');
  const sway=reducedMotion.matches?0:Math.sin(clock*4+i)*5;
  poly(i<checkpoint?'#ff437a':'#fffdeb',x,y-106,x+28,y-100+sway,x+60,y-87-sway,x+28,y-76+sway,x,y-67)
 });
 if(stage===stages[1]){
  // Mark the turns on the switchbacks and the exit to the ridge.
  for(const i of [3,6,9,12,15]){
   const [x,y,w]=climb[i];
   text(i===15?'Zum Sternentor  →':i%6?'↖':'↗',i===15?x+250:x+w/2,y-(i===15?190:80),i===15?23:38,'#ffec68','center',6)
  }
 }
 at(finish,stage.top,1,()=>{
  box(-53,-178,106,180,'#53355e',53);box(-47,-172,94,174,'#ffda43',47);
  box(-37,-160,74,164,gradient(-160,0,'#fffcc1','#ff87df','#834cfb'),37);
  if(gateLocked()){
   box(-37,-160,74,164,'#352545',37);
   box(-17,-104,34,41,'#ffd64b',15);box(-10,-97,20,30,'#352545',10);
   box(-24,-85,48,37,'#ffd64b',6);dot(0,-68,6,'#352545')
  }else{
   if(!reducedMotion.matches)for(let i=0;i<8;i++){
    const a=clock*1.6+i*Math.PI/4;
    dot(57*Math.sin(a),-90+98*Math.cos(a),3,'#fff686')
   }
   text('★',0,-145+Math.sin(clock*3)*6,72,'#ffdc34','center',8)
  }
 })
}
