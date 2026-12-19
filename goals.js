// The setting belongs to the heroine, not the current checkpoint. In particular,
// choosing a difficulty before stage one must not create or replace a campaign.
const difficulties=[
 {name:'Entspannt',health:-1,mana:2,detail:'Gegner −1 LP (mind. 1), Bosse −3 LP · +2 MP/s'},
 {name:'Standard',health:0,mana:0,detail:'Ursprüngliche Gegnerstärke und Mana-Regeneration'},
 {name:'Meister',health:1,mana:0,detail:'Gegner +1 LP · Bosse +3 LP'}
];
const sessionDifficulty=[];
function difficultyFor(i){
 if(sessionDifficulty[i]!==undefined)return sessionDifficulty[i];
 try{
  const saved=localStorage.getItem(saveKey(i)+'.difficulty');
  if(saved==='0'||saved==='2')return Number(saved)
 }catch{}
 return 1
}
function chooseDifficulty(i){
 if(!Number.isInteger(i)||!difficulties[i])return;
 sessionDifficulty[choice]=i;
 try{localStorage.setItem(saveKey(choice)+'.difficulty',String(i))}catch{}
}
// Seconds of live play, in campaign order. A missed time goal never blocks the gate.
const targetTimes=[35,65,32,28,34,32,35,34,34,36,32];
function meetsTime(i,time){return time>0&&time<=targetTimes[i]+1e-8}
// Round up to tenths so that finishing just over the target never looks like a tie.
function raceTime(time){
 const tenths=Math.ceil(time*10-1e-7);
 return timeText(tenths/10)+','+tenths%10
}
function readTimes(record){
 // V1.20 had exactly one difficulty. Do not copy subsequent easy times to Standard.
 const times=Array.isArray(record.times)?record.times:[null,record.best,null];
 return difficulties.map((_,i)=>Number.isFinite(times[i])&&times[i]>0?times[i]:null)
}
function recordGoals(old){
 const times=readTimes(old||{}),{time,difficulty,trial}=run;
 if(time>0)times[difficulty]=Math.min(time,times[difficulty]||Infinity);
 return {times,silent:!!old?.silent||trial==='silent'}
}
function stageGoals(i,record){
 const count=stages[i].enemies.length;
 return [
  ['◷','Zeitlimit',timeText(targetTimes[i]),meetsTime(i,record?.best)],
  ['✧','Makellos','Kein Treffer',!!record?.clean],
  ['⚔','Alle besiegt',(record?.kills||0)+' / '+count,record?.kills===count],
  ['☾','Ohne Magie','Prüfung',!!record?.silent]
 ]
}
// All counters derive from durable stage records, never from attempts. This also
// awards old saves everything the old records can actually prove.
function achievements(records){
 const count=fn=>records.filter(fn).length;
 return [
  ['⚑','Aufbruch','Etappe abschließen',records.length,1],
  ['♛','Gipfelsieg','Bosse besiegen',count((_,i)=>stages[i].enemies.length===1),3],
  ['★','Sternenmeer','Sterne sammeln',totalStars(records),stages.length*3],
  ['◆','Schatzsuche','Truhen öffnen',count(r=>r.chest),stages.length],
  ['◈','Prismalicht','Prisma-Siegel',count(r=>r.relay),2],
  ['✧','Unberührt','Etappen ohne Treffer',count(r=>r.clean),3],
  ['◷','Windeseile','Zeitlimits schaffen',count((r,i)=>meetsTime(i,r.best)),5],
  ['⚔','Freie Bahn','Alle Gegner · ohne Bosse',count((r,i)=>r.kills>1&&r.kills===stages[i].enemies.length),3],
  ['☾','Stille Pfade','Prüfungen ohne Magie',count(r=>r.silent),3],
  ['✦','Meisterklasse','Etappen auf Meister',count(r=>r.times?.[2]>0),3]
 ].map(([icon,name,goal,value,max])=>({icon,name,goal,value:Math.min(max,value),max,done:value>=max}))
}
function challengeLabel(){
 if(run.trial==='silent')return 'Ohne Magie';
 if(run.trial==='race')return run.time>targetTimes[run.index]+1e-8?'Zeit abgelaufen':'Zeit: '+raceTime(Math.max(0,targetTimes[run.index]-run.time));
 return ''
}
function challengeResult(){
 if(run.trial==='silent')return 'Ohne Magie ✓';
 if(run.trial==='race')return meetsTime(run.index,run.time)?'Zeitlimit ✓':'Zeitlimit verpasst';
 return ''
}
