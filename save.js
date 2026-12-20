// A hero owns one campaign. Only commit the current run when the gate is reached.
const saveKey=i=>'skybound.v1.'+names[i];
let campaign,run;
// A free starter outfit can be selected before the first checkpoint exists.
function starterGear(i){
 try{
  const raw=JSON.parse(localStorage.getItem(saveKey(i)+'.starter'));
  return readGear(typeof raw==='number'?{outfit:raw}:raw,[])
 }
 catch{return defaultGear()}
}
function saveGear(){
 if(campaign.cleared)return saveProgress();
 try{
  localStorage.setItem(saveKey(choice)+'.starter',JSON.stringify(campaign.gear));
  return 'Gespeichert ✓'
 }catch{return 'Speichern nicht möglich'}
}
function newCampaign(){return {cleared:0,records:[],gear:starterGear(choice)}}
function freshHero(){
 return {maxHp:3,maxMp:100,xp:0,need:80,lv:1,spell:0,power:1,kills:0,speed:300,jump:750}
}
function saveProgress(){
 const {maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump}=p;
 const stats={maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump};
 try{
  localStorage.setItem(saveKey(choice),JSON.stringify({...campaign,stats,time:Date.now()}));
  return 'Gespeichert ✓'
 }catch{return 'Speichern nicht möglich'}
}
function loadProgress(i){
 try{
  const raw=localStorage.getItem(saveKey(i));
  if(!raw)return null;
  const {cleared,stats,time,records,legacy,gear:rawGear}=JSON.parse(raw);
  if(!Number.isInteger(cleared)||cleared<1||cleared>stages.length||!Number.isFinite(time))return null;
  // Old saves only counted kills. Reconcile that count against distinct enemies
  // on old stages before granting new XP, instead of locking out all replay XP.
  const history=records??stages.slice(0,cleared).map(()=>({stars:0,chest:false,best:0,clean:false,kills:0,credited:0}));
  const debt=records?legacy:{through:cleared,remaining:stats.kills};
  if(debt&&(!Number.isInteger(debt.through)||debt.through<0||debt.through>cleared||
     !Number.isInteger(debt.remaining)||debt.remaining<0||debt.remaining>stats.kills))return null;
  if(!Array.isArray(history)||history.length!==cleared)return null;
  for(const [j,r] of history.entries()){
   r.relay=!!stages[j].relay&&r.relay===true;
   r.silent=r.silent===true;
   r.times=readTimes(r);
   if(!Number.isInteger(r.stars)||r.stars<0||r.stars>7||typeof r.chest!=='boolean'||typeof r.clean!=='boolean'||
    !Number.isFinite(r.best)||r.best<0||!Number.isInteger(r.kills)||r.kills<0||r.kills>stages[j].enemies.length||
    !Number.isInteger(r.credited)||r.credited<0||r.credited>=(1<<stages[j].enemies.length))return null
  }
  const {maxHp,maxMp,xp,need,lv,kills,speed,jump,spell=stats.ranged?1:0,power=1}=stats;
  const bonus=history.filter(r=>r.chest).length*10;
  if(stats.spell===undefined&&typeof stats.ranged!=='boolean')return null;
  if(![maxHp,maxMp,xp,need,lv,kills].every(Number.isInteger)||lv<1||lv>totalEnemies||
     maxHp<3||maxHp>lv+2||maxMp<100+bonus||maxMp>100+bonus+(lv-1)*25||xp<0||xp>=need||
     need!==40*(lv+1)||kills<0||kills>totalEnemies||
     !Number.isInteger(power)||power<1||power>lv||!Number.isInteger(spell)||!spells[spell]||
     (spell!==0&&lv<spells[spell].level)||
     !Number.isFinite(speed)||speed<300||speed>1500||!Number.isFinite(jump)||jump<750||jump>2000)return null;
  return {cleared,time,records:history,legacy:debt,gear:readGear(rawGear,history),stats:{maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump}}
 }catch{return null}
}
function latestHero(){return (loadProgress(1)?.time||0)>(loadProgress(0)?.time||0)?1:0}
function refreshSave(){
 const save=loadProgress(choice),next=save&&stages[save.cleared];
 setLook(choice,save?.gear||starterGear(choice));
 $('#menuDifficulty').textContent=difficulties[difficultyFor(choice)].name;
 $('#new').hidden=!save;
 $('#map').hidden=!!save&&!next;
 $('#startLabel').textContent=next?`Weiter: ${save.cleared+1} · ${next.name}`:save?'★ Weltkarte':'Abenteuer starten';
}
function restoreCampaign(){
 const save=loadProgress(choice);
 campaign=save?{cleared:save.cleared,records:save.records,legacy:save.legacy,gear:save.gear}:newCampaign();
 p=save?save.stats:freshHero()
}
function continueGame(){
 restoreCampaign();
 if(stages[campaign.cleared])enterStage(stages[campaign.cleared]);else openMap()
}
function newGame(){
 if(!loadProgress(choice)||confirm(`Neues Spiel mit ${names[choice]}? Nach der ersten Etappe wird ihr bisheriger Spielstand ersetzt.`))start()
}
