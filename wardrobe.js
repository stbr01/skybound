// Browsing changes only the preview. Buying, wearing and upgrading are explicit.
let fitting,returnTo;
const slotOrder=['head','chest','arms','amulet','legs','feet'];
const setLabels=['Klassik','Himmel','Blattgold','Krone','Nacht','Prisma','Frost','Glut','Mond','Sterne'];
const slotLabel=slot=>slot==='amulet'?'Amulett':slots[slot].label;
const pieceName=(slot,i)=>slot==='amulet'?amulets[i]?.name||'Leer':slots[slot].items[i];
const pieceOwned=(slot,i)=>slot==='amulet'?amulets[i].unlocked(campaign.records):ownsPiece(campaign.gear,campaign.records,slot,i);
function gearIcon(slot,i,scope){
 if(slot!=='amulet')return hero(choice,slot,i,null,'-'+scope+'-'+slot+'-'+i);
 const gem=i===null?'<path d="M-17-15Q0 22 17-15M0 4L6 10L0 17L-6 10Z" fill="none" stroke="#a3c6e5" stroke-width="2.5" stroke-dasharray="4 2"/>':amuletArt(i);
 return `<svg aria-hidden="true" viewBox="-23 -23 46 46">${gem}</svg>`
}
function drawSlots(){
 const {gear}=campaign;
 for(const button of $('#slotList').children){
  const slot=button.dataset.slot,i=wornPiece(gear,slot);
  if(button.dataset.item!==String(i)){
   button.dataset.item=i;
   button.innerHTML=gearIcon(slot,i,'worn')+slotLabel(slot);
   button.setAttribute('aria-label',slotLabel(slot)+': '+pieceName(slot,i))
  }
  button.setAttribute('aria-pressed',slot===fitting.slot)
 }
}
function selectSlot(slot){
 const {gear}=campaign;
 fitting={slot,i:wornPiece(gear,slot)??0};
 const rack=$('#outfits'),charm=slot==='amulet';
 rack.classList.toggle('charms',charm);
 $('#slotTitle').textContent=charm?'Magische Amulette':slotLabel(slot);
 rack.replaceChildren(...(charm?amulets:outfits).map((item,i)=>{
  const b=document.createElement('button');
  b.className='piece';
  b.innerHTML=gearIcon(slot,i,'rack')+'<b>'+(charm?item.name:setLabels[i])+'</b><span aria-hidden="true"></span>';
  b.onclick=()=>{fitting.i=i;renderGear();tone(560)};
  return b
 }));
 renderGear()
}
function renderGear(message=''){
 const {gear,records}=campaign,{slot,i}=fitting;
 const charm=slot==='amulet',item=(charm?amulets:outfits)[i];
 const unlocked=pieceOwned(slot,i),equipped=wornPiece(gear,slot)===i;
 const coins=coinBalance(records,gear),price=charm?0:itemPrice(slot,i);
 const dust=dustLeft(records,gear.ranks),rank=charm?gear.ranks[i]:0;
 $('#gearCoins').textContent=coins;
 $('#gearCoins').setAttribute('aria-label',coins+' Münzen');
 $('#gearDust').textContent='✦ '+dust;
 $('#gearDust').setAttribute('aria-label',dust+' Sternstaub');
 const preview=charm?gear:{...gear,pieces:{...gear.pieces,[slot]:i}};
 $('#model').innerHTML=hero(choice,'idle',preview,charm?i:gear.amulet,'-preview');
 $('#modelName').textContent=names[choice];
 $('#modelTag').textContent=equipped?'Angelegt':'Vorschau';
 drawSlots();
 const tiles=Array.from($('#outfits').children);
 let owned=0;
 tiles.forEach((b,j)=>{
  const have=pieceOwned(slot,j),worn=wornPiece(gear,slot)===j;
  const cost=have||charm?0:itemPrice(slot,j);
  owned+=+have;
  b.classList.toggle('worn',worn);
  b.classList.toggle('locked',!have&&!cost);
  b.setAttribute('aria-pressed',i===j);
  b.setAttribute('aria-label',pieceName(slot,j)+(worn?', angelegt':have?', im Besitz':cost?', '+cost+' Münzen':', gesperrt'));
  if(charm&&have)b.dataset.rank=['','I','II','III'][gear.ranks[j]];
  b.lastElementChild.className=cost?'price':'';
  b.lastElementChild.textContent=cost||''
 });
 $('#ownedCount').textContent=owned+' / '+tiles.length+' im Besitz';
 $('#pieceName').textContent=pieceName(slot,i)+(charm?' · Rang '+rank+'/3':'');
 const use=$('#wear'),up=$('#enhance'),set=$('#wholeSet');
 set.hidden=charm||!wearSlots.every(s=>pieceOwned(s,i))||wearSlots.every(s=>wornPiece(gear,s)===i);
 up.hidden=!charm||!unlocked;
 if(!up.hidden){
  const cost=rankCost[rank+1]-rankCost[rank];
  up.disabled=rank===3||dust<cost;
  up.textContent=rank===3?'Max. Rang':'Aufwerten · '+cost+' ✦'
 }
 const selling=!unlocked&&price>0;
 use.disabled=selling?coins<price:!unlocked||(!charm&&equipped);
 use.textContent=selling?'Kaufen · '+price:!unlocked?'Gesperrt':equipped?(charm?'Ablegen':'Angelegt ✓'):'Anlegen';
 const detail=charm?item.effect(rank):item.name+' · Nur Aussehen';
 const progress=i===2?totalStars(records)+' / 3 Sterne':i===5?records.filter(r=>r.relay).length+' / 2 Prisma-Siegel':
  i===6?records.filter(r=>r.chest).length+' / 2 Truhen':'';
 const hint=selling?item.name+' · '+(coins<price?'Dir fehlen '+(price-coins)+' Münzen.':'Für '+price+' Münzen dauerhaft kaufen.'):item.hint;
 $('#pieceInfo').textContent=unlocked?detail:hint+(charm?' '+detail:progress?' · '+progress:'');
 $('#gearNote').textContent=message||(charm?'Jeder neue Stern gibt 1 ✦ Sternstaub. Ein Amulett kann aktiv sein.':
  'Münzen: +8 je Erstsieg · +2 je neuem Stern · +4 je neuer Truhe')
}
function openWardrobe(){
 returnTo=mode;
 if(returnTo==='menu')restoreCampaign();
 show('gear');
 $('#slotList').replaceChildren(...slotOrder.map(slot=>{
  const b=document.createElement('button');
  b.className='slotButton';b.dataset.slot=slot;
  b.onclick=()=>{selectSlot(slot);tone(460)};
  return b
 }));
 selectSlot('head');$('#slotList').firstElementChild.focus()
}
function applyGear(action){
 const {slot,i}=fitting;
 const purchasing=action==='wear'&&!pieceOwned(slot,i);
 const changed=purchasing?buyPiece(slot,i):action==='upgrade'?slot==='amulet'&&upgradeAmulet(i):
  equipItem(action==='set'?'outfit':slot,i);
 if(!changed)return;
 const status=saveGear();
 setLook(choice,campaign.gear);
 renderGear((purchasing?'Gekauft! Jetzt anlegen. · ':'')+status);
 tone(550,.2,action==='wear'?890:1440);
 if(document.activeElement?.disabled||document.activeElement?.hidden||document.activeElement===document.body){
  $('#outfits').children[i].focus()
 }
}
$('#wear').onclick=()=>applyGear('wear');
$('#wholeSet').onclick=()=>applyGear('set');
$('#enhance').onclick=()=>applyGear('upgrade');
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
 const tabs=[...$('#slotList').children],pieces=[...$('#outfits').children];
 const actions=[...document.querySelectorAll('#gearActions button:not(:disabled):not([hidden])')];
 const active=document.activeElement,vertical=e.code==='ArrowUp'||e.code==='ArrowDown';
 const tab=tabs.indexOf(active),index=pieces.indexOf(active),selected=pieces[fitting.i];
 let next;
 if(tab>=0){
  if(vertical)next=tabs[(tab+step+tabs.length)%tabs.length];
  else if(step>0)next=selected;
  else next=$('#closeGear')
 }else if(index>=0){
  const cols=pieces.length===3?3:5;
  if(vertical)next=pieces[index+step*cols]||(step>0?actions[0]:null);
  else if(step>0||index%cols!==0)next=pieces[index+step]
 }else if(actions.includes(active)){
  next=actions[actions.indexOf(active)+step]||selected
 }else next=selected;
 if(!next)next=tabs[slotOrder.indexOf(fitting.slot)];
 next.focus();
 if(tabs.includes(next)||pieces.includes(next))next.click()
})
