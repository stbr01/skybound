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
 flags:[[1100,590],[2860,590],[3950,565],[4800,590]]
},{
 name:'Wolkenstieg',finish:4400,top:summit,enemies:peakEnemies,
 platforms:[...climb,...peakPath],flags:[[90,climb[6][1]],[85,climb[12][1]],[760,summit],[2415,summit],[3880,summit]]
}];
const totalEnemies=stages.reduce((n,s)=>n+s.enemies.length,0);
let stage,level,finish,checkpoint,camY,entryStats;
function enterStage(next){
 stage=next;level=stage.platforms;finish=stage.finish;
 Object.assign(p,{x:100,y:590,vx:0,vy:0,dir:1,hp:p.maxHp,mp:p.maxMp,immune:0,land:0,cool:0,grace:.1,buffer:0,ground:true,floor:590});
 entryStats={...p};cam=camY=checkpoint=0;shots=[];fx=[];
 enemies=spawnEnemies(stage.enemies);
 show('play');tone(400,.25,900)
}
function retry(){p={...entryStats};enterStage(stage)}
function completeStage(){
 tone(450,.6,1600);
 if(stage===stages[0]){
  dialog('cleared','Etappe 1 geschafft!',`Weiter zum Wolkenstieg · Stufe ${p.lv} bleibt erhalten`,[['Etappe 2 starten',()=>enterStage(stages[1])],menuAction]);
 }else dialog('won','Beide Etappen geschafft!',`${names[choice]} · Stufe ${p.lv} · ${p.kills} von ${totalEnemies} Gegnern besiegt`,[['Nochmal spielen',start],menuAction])
}
function climbing(){return stage===stages[1]&&checkpoint<3}
function progress(){
 if(stage===stages[0])return Math.min(1,p.x/finish);
 return climbing()?Math.min(.5,(590-p.floor)/(590-summit)*.5):.5+.5*Math.min(1,Math.max(0,(p.x-760)/(finish-760)))
}
function trackCamera(blend){
 const x=Math.max(0,Math.min(finish+230-W,p.x-W*(climbing() ? .48 : .35)));
 // Follow landings rather than bobbing with every jump. Look down after a miss.
 const y=Math.min(0,Math.max(stage.top-590,Math.max(p.floor,p.y-110)-505));
 cam+=(x-cam)*blend;camY+=(y-camY)*blend
}
function checkFlag(){
 if(!p.ground)return;
 p.floor=p.y;
 const flag=stage.flags[checkpoint];
 if(!flag)return;
 const [x,y]=flag;
 if(climbing()?p.y>y:p.x<x)return;
 checkpoint++;burst(p.x,p.y-80,'#fff78a','Kontrollpunkt!');tone(650)
}
function respawn(){
 const [x,y]=stage.flags[checkpoint-1]||[100,590];
 Object.assign(p,{x,y:y-32,floor:y,vx:0,vy:0,grace:0,ground:false});
 trackCamera(1)
}
function scenery(){
 for(const a of level){
  const [x,y,w,h]=a;
  if(x+w<cam||x>cam+W||y>camY+H-worldY||y+h<camY-worldY)continue;
  if(h===220&&H-worldY>800)box(x,y+196,w,H-worldY-y,'#503750');
  land(a)
 }
 stage.flags.forEach(([x,y],i)=>{
  box(x-4,y-112,8,110,'#754055');dot(x,y-112,8,'#ffc635');
  poly(i<checkpoint?'#ff437a':'#fffdeb',x,y-106,x+60,y-87,x,y-67)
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
  text('★',0,-145+Math.sin(clock*3)*6,72,'#ffdc34','center',8)
 })
}
