// One autosave per hero. Only persistent attributes cross a stage boundary.
const saveKey=i=>'skybound.v1.'+names[i];
function saveProgress(cleared){
 const {maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump}=p;
 const stats={maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump};
 try{
  localStorage.setItem(saveKey(choice),JSON.stringify({cleared,stats,time:Date.now()}));
  return 'Gespeichert ✓'
 }catch{return 'Speichern nicht möglich'}
}
function loadProgress(i){
 try{
  const raw=localStorage.getItem(saveKey(i));
  if(!raw)return null;
  const {cleared,stats,time}=JSON.parse(raw);
  if(!Number.isInteger(cleared)||cleared<1||cleared>stages.length||!Number.isFinite(time))return null;
  // Before Nova, saves only stored a melee/ranged toggle.
  const {maxHp,maxMp,xp,need,lv,kills,speed,jump,spell=stats.ranged?1:0,power=1}=stats;
  if(stats.spell===undefined&&typeof stats.ranged!=='boolean')return null;
  if(![maxHp,maxMp,xp,need,lv,kills].every(Number.isInteger)||lv<1||lv>totalEnemies||
     maxHp<3||maxHp>lv+2||maxMp<100||maxMp>100+(lv-1)*25||xp<0||xp>=need||
     need!==40*(lv+1)||kills<0||kills>totalEnemies||
     !Number.isInteger(power)||power<1||power>lv||!Number.isInteger(spell)||!spells[spell]||
     (spell!==0&&lv<spells[spell].level)||
     !Number.isFinite(speed)||speed<300||speed>1500||!Number.isFinite(jump)||jump<750||jump>2000)return null;
  return {cleared,time,stats:{maxHp,maxMp,xp,need,lv,spell,power,kills,speed,jump}}
 }catch{return null}
}
function latestHero(){return (loadProgress(1)?.time||0)>(loadProgress(0)?.time||0)?1:0}
function refreshSave(){
 const save=loadProgress(choice),next=save&&stages[save.cleared];
 $('#new').hidden=!next;
 $('#result').hidden=!save||!!next;
 $('#startLabel').textContent=next?`Weiter: ${save.cleared+1} · ${next.name}`:save?'Neues Spiel':'Abenteuer starten';
 if(save&&!next)$('#result').textContent=`★ Alle ${save.cleared} Etappen · Stufe ${save.stats.lv} · ${save.stats.kills} Siege`
}
function continueGame(){
 const save=loadProgress(choice);
 if(!save||!stages[save.cleared]){newGame();return}
 p=save.stats;enterStage(stages[save.cleared])
}
function newGame(){
 if(!loadProgress(choice)||confirm(`Neues Spiel mit ${names[choice]}? Nach der ersten Etappe wird ihr bisheriger Spielstand ersetzt.`))start()
}
