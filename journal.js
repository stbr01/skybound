// The journal can be opened from either menu without committing an unfinished run.
let journalOrigin,goalIndex,selectedTrial;
function openJournal(){
 journalOrigin=mode;
 if(mode==='menu')restoreCampaign();
 goalIndex=Math.max(0,campaign.cleared-1);
 if(mode==='map'&&!mapPage)goalIndex=Math.min(goalIndex,7);
 if(mode==='map'&&mapPage&&campaign.cleared===8)goalIndex=8;
 selectedTrial='';
 show('journal');
 const list=achievements(campaign.records);
 $('#journalHero').textContent=names[choice];
 $('#awardsTab').textContent='Erfolge · '+list.filter(a=>a.done).length+'/'+list.length;
 $('#awards').innerHTML=list.map(a=>`<div class="award${a.done?' achieved':''}">
  <span aria-hidden="true">${a.icon}</span>
  <div><strong>${a.name}</strong><small>${a.goal}</small></div>
  <b>${a.done?'✓ ':''}${a.value}/${a.max}</b>
  <i style="width:${100*a.value/a.max}%"></i>
 </div>`).join('');
 journalTab(false);$('#goalsTab').focus()
}
function journalTab(awards){
 $('#awards').hidden=!awards;$('#missions').hidden=awards;
 $('#awardsTab').setAttribute('aria-pressed',awards);
 $('#goalsTab').setAttribute('aria-pressed',!awards);
 if(!awards)renderGoals()
}
function renderGoals(){
 const i=goalIndex,record=campaign.records[i],difficulty=difficultyFor(choice);
 const goal=stages[i],times=readTimes(record||{}),best=times[difficulty];
 $('#missionTitle').textContent=(i+1)+' · '+goal.name;
 $('#previousGoal').disabled=i===0;
 $('#nextGoal').disabled=i>=Math.min(campaign.cleared,stages.length-1);
 $('#goalBest').textContent='Bestzeit · '+difficulties[difficulty].name+': '+(best?raceTime(best):'–');
 $('#difficultyNote').textContent=difficulties[difficulty].detail;
 for(const [j,button] of [...$('#difficulty').children].entries())button.setAttribute('aria-pressed',difficulty===j);
 $('#objectives').innerHTML=stageGoals(i,record).map(([icon,name,value,done])=>
  `<div class="objective${done?' achieved':''}"><span aria-hidden="true">${icon}</span>
  <strong>${name}</strong><small>${done?'✓ ':''}${value}</small></div>`).join('');
 for(const b of $('#trials').children){
  b.disabled=!!b.value&&!record;
  b.setAttribute('aria-pressed',selectedTrial===b.value)
 }
 const replay=selectedTrial==='race',toggle=$('#ghostToggle'),enabled=ghostEnabled();
 toggle.hidden=!replay;
 toggle.textContent=enabled?'Geist: An':'Geist: Aus';
 toggle.setAttribute('aria-pressed',enabled);
 const ghost=replay&&enabled&&loadGhost(i,difficulty);
 const hint=ghost?'Dein Geist: '+raceTime(ghost.time):enabled?'Dein erster Zeitlauf zeichnet den Geist auf.':'Keine Aufnahme.';
 $('#trialNote').textContent=!record?'Schließe die Etappe ab, um beide Prüfungen freizuschalten.':
  selectedTrial==='silent'?'Zauber sind gesperrt. Springe auf Gegner, um sie zu besiegen.':
  replay?'Ziel: '+targetTimes[i]+' s · '+hint:
  'Ziele zählen auf jeder Schwierigkeit. Bestzeiten werden getrennt gespeichert.';
 $('#beginGoal').textContent=(selectedTrial?'Prüfung':'Etappe '+(i+1))+' starten'
}
$('#goals').onclick=$('#mapGoals').onclick=openJournal;
$('#closeJournal').onclick=()=>{
 if(journalOrigin==='map')openMap(mapPage);else show('menu');
 $(journalOrigin==='map'?'#mapGoals':'#goals').focus()
};
$('#goalsTab').onclick=()=>journalTab(false);
$('#awardsTab').onclick=()=>journalTab(true);
function stepGoal(step){
 goalIndex+=step;selectedTrial='';renderGoals()
}
$('#previousGoal').onclick=()=>stepGoal(-1);
$('#nextGoal').onclick=()=>stepGoal(1);
for(const [i,d] of difficulties.entries()){
 const button=document.createElement('button');button.textContent=d.name;
 button.onclick=()=>{chooseDifficulty(i);renderGoals();tone(510+i*78)};
 $('#difficulty').append(button)
}
for(const button of $('#trials').children){
 button.onclick=()=>{selectedTrial=button.value;renderGoals();tone(610)}
}
$('#ghostToggle').onclick=()=>{toggleGhost();renderGoals()};
$('#beginGoal').onclick=()=>enterStage(stages[goalIndex],selectedTrial);
addEventListener('keydown',e=>{
 if(mode!=='journal')return;
 if(e.code==='Escape'){$('#closeJournal').click();return}
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.code];
 if(!step)return;
 e.preventDefault();
 const buttons=[...document.querySelectorAll('#journal button:enabled')].filter(b=>!b.closest('[hidden]'));
 const next=(buttons.indexOf(document.activeElement)+step+buttons.length)%buttons.length;
 buttons[next].focus()
})
