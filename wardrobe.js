// Browse any look without equipping it. Only explicit actions change the save.
let fitting,returnTo;
function outfitIcon(i){
 const {fabric,trim='#fff1da',dark='#a94877'}=outfits[i];
 const cloth=fabric?fabric[1]:choice?'#ebaba1':'#fb9cbb';
 return `<svg viewBox="0 0 90 76" aria-hidden="true">
 <g stroke-linejoin="round" stroke-width="3" stroke="#1b3655">
 <path fill="${dark}" d="M29 12L60 12L75 70L47 63L15 69Z"/>
 <path fill="${cloth}" d="M32 9L17 16L4 43L19 51L25 40L23 62Q45 74 67 62L65 40L71 51L86 43L73 16L58 9Z"/>
 <path fill="${dark}" stroke="${trim}" d="M30 10L45 40L60 10L53 5H37Z"/>
 <path fill="none" stroke="${trim}" d="M9 35L22 42M82 35L68 42M25 51Q45 58 65 51"/>
 <path fill="${trim}" stroke="${dark}" d="M45 42L53 53L45 64L37 53Z"/>
 </g></svg>`
}
function gearButton(slot,item,i){
 const b=document.createElement('button');
 const unlocked=item.unlocked(campaign.records);
 b.className='piece'+(unlocked?'':' locked');
 b.dataset.slot=slot;b.dataset.index=i;
 const icon=slot==='outfit'?outfitIcon(i):`<svg viewBox="-23 -23 46 46" aria-hidden="true">${amuletArt(i)}</svg>`;
 const label=slot==='outfit'?['Klassik','Himmel','Wald','Krone','Nacht','Prisma'][i]:item.name;
 b.innerHTML=icon+'<b>'+label+'</b>'+(unlocked?'':'<span aria-hidden="true">⌑</span>');
 b.setAttribute('aria-label',item.name+(unlocked?'':'. Gesperrt: '+item.hint));
 b.onclick=()=>{fitting={slot,i};renderGear();tone(560)};
 return b
}
function renderGear(message=''){
 const {gear,records}=campaign,{slot,i}=fitting;
 const charm=slot==='amulet',item=(charm?amulets:outfits)[i];
 const unlocked=item.unlocked(records),equipped=gear[slot]===i;
 const outfit=charm?gear.outfit:i,amulet=charm?i:gear.amulet;
 const dust=dustLeft(records,gear.ranks),rank=charm?gear.ranks[i]:0;
 $('#gearDust').textContent='✦ '+dust+' Sternstaub';
 $('#model').innerHTML=hero(choice,'idle',outfit,amulet,'-preview');
 $('#modelName').textContent=names[choice]+' · '+outfits[outfit].name;
 $('#modelTag').textContent=equipped?'Angelegt':'Vorschau';
 for(const button of document.querySelectorAll('.piece')){
  const index=Number(button.dataset.index),type=button.dataset.slot;
  button.classList.toggle('worn',gear[type]===index);
  button.setAttribute('aria-pressed',type===slot&&index===i);
  if(type==='amulet'&&amulets[index].unlocked(records)){
   button.dataset.rank=['','I','II','III'][gear.ranks[index]]
  }
 }
 $('#pieceName').textContent=item.name+(charm?' · Rang '+rank+'/3':'');
 const detail=charm?item.effect(rank)+(rank<3&&unlocked?' → '+item.effect(rank+1):''):'Nur Aussehen · keine Statusänderung';
 $('#pieceInfo').textContent=unlocked?detail:item.hint+(charm?' '+item.effect(1):'');
 const use=$('#wear'),up=$('#enhance');
 use.disabled=!unlocked||(!charm&&equipped);
 use.textContent=!unlocked?'Gesperrt':equipped?(charm?'Ablegen':'Angelegt ✓'):'Anlegen';
 up.hidden=!charm||!unlocked;
 if(!up.hidden){
  const cost=rankCost[rank+1]-rankCost[rank];
  up.disabled=rank===3||dust<cost;
  up.textContent=rank===3?'Max. Rang':'Aufwerten · '+cost+' ✦'
 }
 $('#gearNote').textContent=message||'Jeder neue Stern gibt 1 ✦ Sternstaub. Deine Sterne bleiben erhalten.'
}
function openWardrobe(){
 returnTo=mode;
 if(returnTo==='menu')restoreCampaign();
 show('gear');
 fitting={slot:'outfit',i:campaign.gear.outfit};
 $('#outfits').replaceChildren(...outfits.map((item,i)=>gearButton('outfit',item,i)));
 $('#amulets').replaceChildren(...amulets.map((item,i)=>gearButton('amulet',item,i)));
 renderGear();$('#outfits').children[fitting.i].focus()
}
function applyGear(upgrade){
 const {slot,i}=fitting;
 const changed=upgrade?slot==='amulet'&&upgradeAmulet(i):equipItem(slot,i);
 if(!changed)return;
 const status=saveGear();
 setLook(choice,campaign.gear);renderGear(status);tone(550,.2,upgrade?1440:890);
 if(document.activeElement?.disabled||document.activeElement===document.body){
  $(slot==='amulet'?'#amulets':'#outfits').children[i].focus()
 }
}
$('#wear').onclick=()=>applyGear(false);
$('#enhance').onclick=()=>applyGear(true);
$('#equipment').onclick=$('#mapGear').onclick=openWardrobe;
$('#closeGear').onclick=()=>{
 if(returnTo==='map')openMap(mapPage);else show('menu');
 $(returnTo==='map'?'#mapGear':'#equipment').focus()
};
addEventListener('keydown',e=>{
 if(mode!=='gear')return;
 if(e.code==='Escape'){$('#closeGear').click();return}
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.code];
 if(!step)return;
 e.preventDefault();
 const pieces=[...document.querySelectorAll('.piece')];
 const actions=[...document.querySelectorAll('#gearActions button:not(:disabled):not([hidden])')];
 const active=document.activeElement,selected=$('.piece[aria-pressed=true]');
 const group=pieces.includes(active)?pieces:actions;
 if(active===$('#closeGear')){selected.focus();return}
 if(e.code==='ArrowUp'||e.code==='ArrowDown'){
  if(group===actions){selected.focus();return}
  (step>0&&actions.length?actions[0]:$('#closeGear')).focus();return
 }
 const next=group[(group.indexOf(active)+step+group.length)%group.length];
 if(next){next.focus();if(next.dataset.slot)next.click()}
})
