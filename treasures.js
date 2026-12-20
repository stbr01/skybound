// Stars are anchored to ledges. Negative indices refer to the secret sky path.
// In arenas, use airborne stars instead, reachable by an unupgraded jump.
const starSpots=[
 [[-2,80],[10,76],[17,105]],
 [[6,140],[-2,80],[25,120]],
 [[12,185],[14,96],[-2,80]],
 null,
 [[13,150],[-2,80],[16,160]],
 [[11,62],[-2,80],[15,108]],
 [[14,90],[-2,80],[17,172]],
 null,
 [[12,95],[-2,90],[14,90]],
 [[13,85],[-2,90],[16,92]]
];
function beginRun(trial,difficulty){
 const index=stages.indexOf(stage),prior=campaign.records[index];
 if(!prior||!['race','silent'].includes(trial))trial='';
 run={index,trial,difficulty,relay:!!prior?.relay,rings:0,deadline:0,bonus:gearBonuses(campaign.gear),stars:prior?.stars||0,chest:!!prior?.chest,credited:prior?.credited||0,
  legacy:campaign.legacy&&{...campaign.legacy},kills:0,hits:0,time:0,spots:starSpots[index],revealed:false};
 run.bonus.mana+=difficulties[difficulty].mana;
 startGhost();
 enemies.forEach((e,i)=>e.credit=1<<i)
}
function starCount(mask){return (mask&1)+((mask>>1)&1)+((mask>>2)&1)}
function timeText(seconds){
 return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}
function treasureSpot(i){
 if(!run.spots)return {x:finish*[.23,.54,.87,.64][i],y:i===3?590:430};
 const [index,offset]=i===3?[-1,stage.relay?105:72]:run.spots[i];
 const tile=level.at(index);
 if(tile.gone||index<0&&!run.revealed)return null;
 return {x:tile[0]+offset,y:tile[1]-(i===3?0:44)}
}
// Only the medal persists, and only on stage completion. The countdown uses
// the run clock, so pause and level-up screens consume no challenge time.
function checkRings(){
 if(!stage.relay||run.relay||!run.revealed)return;
 if(run.rings&&run.time>run.deadline){
  run.rings=0;burst(p.x,p.y-78,'#ffd875','Zeit um · zurück zu Ring 1')
 }
 const tile=level.at(stage.relay[run.rings]);
 if(tile.gone||Math.abs(p.x-tile[0]-tile[2]/2)>47||Math.abs(p.y-tile[1])>65)return;
 if(!run.rings)run.deadline=run.time+4;
 run.rings++;tone(540+run.rings*140,.29,1450);
 if(run.rings===3){
  run.relay=true;burst(p.x,p.y-64,'#64ffea','Prisma-Siegel!')
 }
}
function drawRings(){
 if(!stage.relay||run.relay||!run.revealed)return;
 stage.relay.forEach((index,i)=>{
  const tile=level.at(index);
  if(tile.gone||i<run.rings)return;
  const x=tile[0]+tile[2]/2,y=tile[1]-49,active=i===run.rings;
  c.save();
  c.lineWidth=9;c.strokeStyle='#251848';c.beginPath();c.arc(x,y,39,0,Math.PI*2);c.stroke();
  c.lineWidth=5;c.strokeStyle=active?'#51fff3':'#ab99ed';c.stroke();c.restore();
  text(i+1,x,y-50,21,active?'#70fff8':'#fff','center',5)
 })
}
function collectTreasure(){
 if(run.spots&&!run.revealed){
  const [x,y,w]=level.at(-2);
  if(Math.abs(p.x-x-w/2)<400&&p.y<y+225){
   run.revealed=true;burst(x+w/2,y-58,'#b3ffff','Geheimpfad!')
  }
 }
 checkRings();
 for(let i=0;i<4;i++){
  const spot=treasureSpot(i);
  if(!spot||Math.abs(p.x-spot.x)>34)continue;
  if(i===3){
   if(run.chest||Math.abs(p.y-spot.y)>47)continue;
   run.chest=true;p.maxMp+=10;p.mp=Math.min(p.maxMp,p.mp+10);
   burst(spot.x,spot.y-57,'#ffec68','+10 max. MP')
  }else{
   if(run.stars&(1<<i)||Math.abs(p.y-40-spot.y)>44)continue;
   run.stars|=1<<i;burst(spot.x,spot.y,'#ffec68','★ '+starCount(run.stars)+'/3')
  }
  tone(720+i*90,.25,1600)
 }
}
function drawTreasure(){
 drawRings();
 for(let i=0;i<4;i++){
  const spot=treasureSpot(i);
  if(!spot||spot.x<cam-40||spot.x>cam+W+40)continue;
  const {x,y}=spot;
  if(i===3){
   box(x-27,y-36,54,36,'#472444',6);box(x-23,y-31,46,26,'#ba5631',4);
   box(x-27,y-(run.chest?47:44),54,run.chest?9:21,'#ffc635',6);
   box(x-23,y-8,46,5,'#ffce42',2);
   if(!run.chest){box(x-7,y-29,14,16,'#fff37c',3);dot(x,y-22,3,'#421e3e')}
  }else if(!(run.stars&(1<<i))){
   const h=y+4*Math.sin(clock*4+i);
   dot(x,h,28,'#fff5a350');text('★',x,h+13,42,'#ffdd36','center',6);
   text('✦',x+14,h-9,16)
  }
 }
}
function finishRun(){
 const {index,stars,chest,kills,credited,hits,time}=run,old=campaign.records[index];
 const best=time>0?Math.min(old?.best||Infinity,time):old?.best||0;
 const priorTime=old?.times?.[run.difficulty];
 const improved=priorTime&&time>0&&time<priorTime-1e-8;
 const before=achievements(campaign.records),coinsBefore=coinTotal(campaign.records);
 const rewards=[...outfits,...amulets].filter(item=>!item.unlocked(campaign.records));
 campaign.records[index]={...recordGoals(old),stars,chest,credited,best,relay:run.relay,clean:!!old?.clean||hits===0,kills:Math.max(kills,old?.kills||0)};
 campaign.legacy=run.legacy;
 campaign.cleared=Math.max(campaign.cleared,index+1);
 const coins=coinTotal(campaign.records)-coinsBefore;
 const unlocked=rewards.filter(item=>item.unlocked(campaign.records)).map(item=>item.name);
 const earned=achievements(campaign.records).filter((a,i)=>a.done&&!before[i].done);
 return [`★ ${starCount(stars)}/3`,`${kills}/${stage.enemies.length} Gegner`,raceTime(time),
  challengeResult(),improved&&'Neue Bestzeit!',hits===0&&'Makellos!',run.relay&&'◈ Prisma-Siegel',saveProgress(),saveGhost(),
  coins&&'+'+coins+' Münzen',unlocked.length&&'Neu: '+unlocked.join(', '),
  earned.length&&(earned.length===1?'Erfolg: '+earned[0].name:earned.length+' neue Erfolge!')
 ].filter(Boolean).join(' · ')
}
