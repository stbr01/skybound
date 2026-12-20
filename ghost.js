// A ghost is only a timed path through world coordinates. It has no physics,
// inputs, equipment bonuses or collision hitbox. Keep these optional recordings
// outside the campaign so a damaged recording cannot invalidate a save.
const ghostPoses=['idle','run','stride','rise','apex','fall','cast','aircast'];
const ghostLimit=900,ghostPreference=[];
function ghostEnabled(){
 if(ghostPreference[choice]!==undefined)return ghostPreference[choice];
 try{
  const saved=localStorage.getItem(saveKey(choice)+'.showGhost');
  if(saved==='on'||saved==='off')return saved==='on'
 }catch{}
 return !reducedMotion.matches
}
function toggleGhost(){
 const enabled=!ghostEnabled();
 ghostPreference[choice]=enabled;
 try{localStorage.setItem(saveKey(choice)+'.showGhost',enabled?'on':'off')}catch{}
}
function ghostKey(i,d){return saveKey(choice)+'.ghost.'+i+'.'+d}
function loadGhost(i,d){
 try{
  const raw=localStorage.getItem(ghostKey(i,d));
  if(!raw||raw.length>48000)return null;
  const {time,frames,splits}=JSON.parse(raw);
  if(!Number.isFinite(time)||time<=0||!Array.isArray(frames)||frames.length<2||frames.length>ghostLimit+1||
   !Array.isArray(splits)||splits.length>stages[i].flags.length||
   !splits.every((s,j)=>Number.isFinite(s)&&s>0&&s<=time&&(!j||s>splits[j-1])))return null;
  let previous=-1;
  for(const frame of frames){
   if(!Array.isArray(frame)||frame.length!==5||!frame.every(Number.isInteger))return null;
   const [ms,x,y,pose,warp]=frame;
   if(ms<=previous||x<0||x>stages[i].finish+60||Math.abs(y)>5000||
      !ghostPoses[Math.abs(pose)-1]||(warp!==0&&warp!==1))return null;
   previous=ms
  }
  if(frames[0][0]!==0||previous!==Math.round(time*1000)||frames.at(-1)[1]<stages[i].finish)return null;
  return {time,frames,splits}
 }catch{return null}
}
function startGhost(){
 if(run.trial!=='race'||!ghostEnabled())return;
 run.ghost=loadGhost(run.index,run.difficulty);
 run.track={frames:[],splits:[],interval:.1,next:0,warp:false};
 sampleGhost()
}
function sampleGhost(final=false){
 const path=run.track;
 if(!path||!final&&run.time+1e-8<path.next)return;
 const {frames}=path;
 const pose=p.castTime>.17?(p.ground?7:8):!p.ground?(p.vy<-185?4:p.vy>185?6:5):
  Math.abs(p.vx)>30?(Math.sin(p.x*.073)>0?2:3):1;
 const ms=Math.round(run.time*1000);
 if(frames.at(-1)?.[0]===ms)path.warp=!!frames.pop()[4]||path.warp;
 frames.push([ms,Math.round(p.x),Math.round(p.y),p.dir*pose,+path.warp]);
 path.warp=false;
 // Longer runs gradually reduce sample density rather than growing indefinitely.
 // Carry the teleport marker across each discarded sample.
 if(!final&&frames.length>ghostLimit){
  path.frames=frames.filter((frame,i)=>{
   if(i%2)return false;
   if(i&&frames[i-1][4])frame[4]=1;
   return true
  });
  path.interval*=2
 }
 path.next+=path.interval
}
function ghostCheckpoint(){
 if(!run.track)return 'Kontrollpunkt!';
 const prior=run.ghost?.splits[run.track.splits.length];
 run.track.splits.push(run.time);
 return prior?'Vergleich: '+ghostDelta(run.time-prior):'Kontrollpunkt!'
}
function ghostDelta(delta){
 return (delta<0?'−':'+')+Math.abs(delta).toFixed(1).replace('.',',')+' s'
}
function saveGhost(){
 if(!run.track||p.x<finish||!p.ground||gateLocked()||run.time<=0)return '';
 sampleGhost(true);
 const {index,difficulty,time,track:{frames,splits}}=run;
 // Recheck local storage in case another tab just set a faster time.
 const previous=loadGhost(index,difficulty);
 if(previous&&previous.time<=time+1e-8)return 'Geist: '+ghostDelta(time-previous.time);
 try{
  localStorage.setItem(ghostKey(index,difficulty),JSON.stringify({time,frames,splits}));
  return previous?'Geist überholt!':'Geist gespeichert'
 }catch{return 'Geist nicht gespeichert'}
}
function ghostAt(path,time){
 if(!path||time<0||time>path.time)return null;
 const ms=time*1000,frames=path.frames;
 let lo=0,hi=frames.length-1;
 while(hi-lo>1){
  const mid=(lo+hi)>>1;
  if(frames[mid][0]<=ms)lo=mid;else hi=mid
 }
 const a=frames[lo],b=frames[hi];
 const t=ms>=b[0]||time===path.time?1:b[4]?0:(ms-a[0])/(b[0]-a[0]);
 const pose=t<.5?a[3]:b[3];
 return {x:a[1]+(b[1]-a[1])*t,y:a[2]+(b[2]-a[2])*t,dir:Math.sign(pose),pose:ghostPoses[Math.abs(pose)-1]}
}
function drawGhost(){
 const ghost=ghostAt(run.ghost,run.time);
 if(!ghost||ghost.x<cam-55||ghost.x>cam+W+55)return;
 const distance=Math.hypot(ghost.x-p.x,ghost.y-p.y);
 if(distance<24)return;
 at(ghost.x,ghost.y,1,()=>{
  c.globalAlpha=Math.min(.57,(distance-24)/100);
  dot(0,-43,32,'#53ffef77',46);
  if(distance>80)text('Geist',0,-100,16,'#a8fff6','center',4);
  c.scale(ghost.dir,1);
  // Keep the original eight saved pose codes. Never advance the player's springs here.
  const air=+['aircast','rise','apex','fall'].includes(ghost.pose);
  const moving=+['run','stride'].includes(ghost.pose);
  const motion={phase:ghost.x/100,run:moving,air,lift:ghost.pose==='rise'?-1:ghost.pose==='fall'?1:0,
   skid:0,wall:0,dash:0,hit:0,lean:.2*moving,wind:moving*ghost.dir};
  c.scale(heroScale,heroScale);
  drawPuppet(motion,ghost.dir,+ghost.pose.endsWith('cast'),run.time)
 })
}
