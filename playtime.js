// One allowance for the entire browser profile on this origin, not one per save.
// Calendar time sets the reset boundary; elapsed time is independent of the physics cap.
const dailyTime={
 key:'skybound.v1.playtime',limit:20*60*1000,
 day:0,midnight:0,used:0,lastPlay:null,lastSync:0,seconds:null,unavailable:false,
 sync(playing,flush=false,read=false){
  const wall=Date.now(),now=performance.now();
  const elapsed=this.lastPlay===null?0:Math.max(0,now-this.lastPlay);
  const newDay=wall>=this.midnight;
  if(newDay){
   const date=new Date(wall);
   this.day=date.setHours(0,0,0,0);
   this.midnight=date.setHours(24,0,0,0);
   // A running stage may straddle midnight. Charge only today's fraction.
   this.used=Math.min(elapsed,wall-this.day)
  }else this.used=Math.min(this.limit,this.used+elapsed);
  const due=this.lastPlay!==null&&(now-this.lastSync>=1000||this.used>=this.limit);
  if(newDay||flush||read||due){
   try{
    const raw=localStorage.getItem(this.key),saved=raw===null?null:JSON.parse(raw);
    if(raw!==null&&(!Number.isFinite(saved?.day)||!Number.isFinite(saved?.used)||saved.used<0))throw Error('Invalid timer');
    // Never let an older tab reduce the amount already spent in another tab.
    if(saved&&saved.day>=this.day)this.used=Math.max(this.used,saved.used);
    this.used=Math.min(this.limit,this.used);
    if((flush&&playing)||(newDay||flush||due)&&(!saved||saved.day<this.day||saved.used<this.used)){
     localStorage.setItem(this.key,JSON.stringify({day:this.day,used:this.used}))
    }
    this.unavailable=false;this.lastSync=now
   }catch{
    // Do not accidentally grant unlimited play on every reload if storage is blocked.
    this.unavailable=true
   }
  }
  const seconds=Math.ceil((this.limit-this.used)/1000);
  if(seconds!==this.seconds){
   this.seconds=seconds;this.label=timeText(seconds);
   $('#timeLeft').textContent='Heute noch '+this.label
  }
  const allowed=!this.unavailable&&seconds>0;
  this.lastPlay=playing&&allowed?now:null;
  return allowed
 }
};
function checkPlayTime(read=false){
 const allowed=dailyTime.sync(mode==='play',false,read);
 if(!allowed&&mode!=='locked')show('locked');
 else if(allowed&&mode==='locked')show('menu')
}
function initPlayTime(){
 addEventListener('storage',e=>{if(e.key===dailyTime.key||e.key===null)checkPlayTime(true)});
 addEventListener('pagehide',()=>{if(mode==='play')pause()});
 addEventListener('pageshow',()=>checkPlayTime(true));
 addEventListener('focus',()=>checkPlayTime(true));
 checkPlayTime(true)
}
