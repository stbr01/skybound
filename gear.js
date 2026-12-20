// Unlocks and the dust budget come from the best results already in the save.
// Replaying a level cannot mint duplicate currency or spend a map star.
const outfits=[
 {name:'Klassisch',hint:'Von Beginn an verfügbar.',unlocked:()=>true},
 {name:'Himmelsblau',hint:'Von Beginn an verfügbar.',unlocked:()=>true,
  fabric:['#2450aa','#28a6e2','#93eeff','#3860bc'],trim:'#fff9d8',dark:'#203f83'},
 {name:'Blattgold',hint:'Sammle 3 Sterne.',unlocked:r=>totalStars(r)>=3,
  fabric:['#145751','#19a876','#99df72','#156b69'],trim:'#ffe171',dark:'#124148'},
 {name:'Kronenglanz',hint:'Besiege den König in Etappe 4.',unlocked:r=>r.length>=4,
  fabric:['#812550','#d73766','#ff8572','#94294e'],trim:'#ffdb5a',dark:'#641d45'},
 {name:'Nachtflug',hint:'Besiege die Sturmeule in Etappe 8.',unlocked:r=>r.length>=8,
  fabric:['#28266e','#785aca','#ab99ff','#352979'],trim:'#80fbff',dark:'#272052'},
 {name:'Prisma',hint:'Hol beide Prisma-Siegel in Etappe 9 und 10.',unlocked:r=>!!(r[8]?.relay&&r[9]?.relay),
  fabric:['#02688c','#18cabb','#fbecff','#af50cc'],trim:'#fff8af',dark:'#502485'},
 {name:'Frostlicht',hint:'Öffne 2 Truhen und erreiche jeweils das Tor.',unlocked:r=>r.filter(x=>x.chest).length>=2,
  fabric:['#346bc2','#89e9ff','#f2ffff','#758be8'],trim:'#eeffff',dark:'#374883'},
 {name:'Sonnenglut',prices:{head:8,chest:14,arms:9,legs:10,feet:9},unlocked:()=>false,
  fabric:['#be392d','#ff813d','#ffcd57','#e7452f'],trim:'#fff087',dark:'#802139'},
 {name:'Mondkatze',prices:{head:14,chest:22,arms:18,legs:16,feet:15},unlocked:()=>false,
  fabric:['#3e2e65','#9959bb','#ef89ce','#603c96'],trim:'#ffbadf',dark:'#331d55'},
 {name:'Sternwacht',hint:'Besiege den Prismagolem in Etappe 11.',unlocked:r=>r.length>=11,
  fabric:['#153d70','#386493','#67a8c8','#29538e'],trim:'#ffdb65',dark:'#162149'}
];

// Slots and set numbers are persistent save identifiers. Append new sets only.
const slots={
 head:{label:'Kopf',items:['Glücksspange','Wolkenmütze','Blattkranz','Rubinkrone','Nachtflügel','Prismadiadem','Eiskristalle','Sonnenreif','Katzenohren','Sternenkrone']},
 chest:{label:'Brust',items:['Lieblingspulli','Windjacke','Waldwams','Königsmantel','Nachtrobe','Prismakleid','Frostpanzer','Sonnenponcho','Mondweste','Sternenrüstung']},
 arms:{label:'Arme',items:['Kuschelärmel','Wolkenärmel','Rankenwickel','Rubinmanschetten','Schwingen','Prismaärmel','Eisstulpen','Glutwickel','Samtpfoten','Sternengarde']},
 legs:{label:'Beine',items:['Jeans','Pilotenhose','Waldläuferhose','Hofhose','Nachtseide','Prismaseide','Eisgamaschen','Gluthose','Samthose','Sternenschienen']},
 feet:{label:'Füße',items:['Sneaker','Wolkenläufer','Moosstiefel','Rubinstiefel','Flügelschuhe','Prismastiefel','Eisläufer','Funkenstiefel','Katzenpfoten','Sternentritte']}
};
const wearSlots=Object.keys(slots);
// Only first clears and unique collectibles pay out. Amulets keep their own budget.
function coinTotal(records){
 return records.length*8+totalStars(records)*2+records.filter(r=>r.chest).length*4
}
function itemPrice(slot,i){return outfits[i]?.prices?.[slot]||0}
function coinBalance(records,gear){
 return coinTotal(records)-(gear.bought||[]).reduce((sum,key)=>{
  const [slot,i]=key.split(':');
  return sum+itemPrice(slot,i)
 },0)
}
function ownsPiece(gear,records,slot,i){
 return wearSlots.includes(slot)&&Number.isInteger(i)&&!!outfits[i]&&
  (outfits[i].unlocked(records)||!!gear.bought?.includes(slot+':'+i))
}
function wornPiece(gear,slot){
 return slot==='amulet'?gear.amulet:gear.pieces?.[slot]??gear.outfit
}
function buyPiece(slot,i){
 const {records,gear}=campaign;
 if(!wearSlots.includes(slot)||!Number.isInteger(i)||ownsPiece(gear,records,slot,i))return false;
 const price=itemPrice(slot,i);
 if(!price||price>coinBalance(records,gear))return false;
 (gear.bought??=[]).push(slot+':'+i);
 return true
}

const amulets=[
 {name:'Windfeder',color:'#69efbd',hint:'Schließe Etappe 1 ab.',unlocked:r=>r.length>=1,
  effect:rank=>'+'+rank*5+' % Lauftempo'},
 {name:'Mondstein',color:'#6bdcff',hint:'Öffne eine Truhe und beende die Etappe.',unlocked:r=>r.some(record=>record.chest),
  effect:rank=>'+'+formatDamage(rank*.5)+' MP pro Sekunde'},
 {name:'Sonnenherz',color:'#ff827c',hint:'Sammle 6 Sterne.',unlocked:r=>totalStars(r)>=6,
  effect:rank=>rank+' Schutzladung'+(rank>1?'en':'')+' pro Etappe'}
];
// Cumulative costs: 2 dust for rank II and another 6 for rank III.
// 24 distinct stars suffice for all three amulets at maximum rank.
const rankCost=[0,0,2,8];
function totalStars(records){return records.reduce((n,r)=>n+starCount(r.stars),0)}
function dustLeft(records,ranks){return totalStars(records)-ranks.reduce((n,rank)=>n+rankCost[rank],0)}
function defaultGear(outfit=0){return {outfit,amulet:null,ranks:[1,1,1]}}
function readGear(raw,records){
 const gear=defaultGear();
 if(!raw)return gear;
 const {outfit,amulet,ranks}=raw;
 // Reconstruct purchases from known IDs only; never trust a stored balance.
 if(Array.isArray(raw.bought)){
  const bought=[];
  for(const slot of wearSlots)for(const i of outfits.keys()){
   const key=slot+':'+i;
   if(itemPrice(slot,i)&&raw.bought.includes(key))bought.push(key)
  }
  if(bought.length&&coinBalance(records,{bought})>=0)gear.bought=bought
 }
 if(wearSlots.every(slot=>ownsPiece(gear,records,slot,outfit)))gear.outfit=outfit;
 for(const slot of wearSlots){
  const i=raw.pieces?.[slot];
  if(i!==gear.outfit&&ownsPiece(gear,records,slot,i))(gear.pieces??={})[slot]=i
 }
 if(Number.isInteger(amulet)&&amulets[amulet]?.unlocked(records))gear.amulet=amulet;
 if(Array.isArray(ranks)&&ranks.length===amulets.length&&
    ranks.every((rank,i)=>Number.isInteger(rank)&&rank>=1&&rank<=3&&(rank===1||amulets[i].unlocked(records)))&&
    dustLeft(records,ranks)>=0)gear.ranks=ranks.slice();
 return gear
}
function equipItem(slot,index){
 const {gear,records}=campaign;
 if(!Number.isInteger(index))return false;
 if(slot==='outfit'&&wearSlots.every(s=>ownsPiece(gear,records,s,index))){
  gear.outfit=index;delete gear.pieces
 }else if(ownsPiece(gear,records,slot,index)){
  (gear.pieces??={})[slot]=index
 }else if(slot==='amulet'&&amulets[index]?.unlocked(records))gear.amulet=gear.amulet===index?null:index;
 else return false;
 return true
}
function upgradeAmulet(i){
 const {gear,records}=campaign,rank=gear.ranks[i];
 if(!Number.isInteger(i)||!amulets[i]?.unlocked(records)||rank>=3||
    dustLeft(records,gear.ranks)<rankCost[rank+1]-rankCost[rank])return false;
 gear.ranks[i]++;
 return true
}
function gearBonuses(gear){
 const {amulet,ranks}=gear;
 return {speed:amulet===0?1+.05*ranks[0]:1,mana:amulet===1 ? .5*ranks[1] : 0,shield:amulet===2?ranks[2]:0}
}
function amuletArt(i){
 const gem=amulets[i].color;
 const shape=[
  '<path d="M-11 13Q-18-11 12-17L15-9L5-4L13-5L8 3L-2 5L5 8Q0 14-11 13Z"/><path d="M-15 17L8-10" fill="none"/>',
  '<path d="M0-17L14-5L10 9L0 17L-10 9L-14-5Z"/><path d="M-13-5H13M0-16L-6-5L0 16L6-5Z" fill="none"/>',
  '<path d="M0 16C-32-3-10-24 0-10C10-24 32-3 0 16Z"/><path d="M-10-4L-6-8" fill="none"/>'
 ][i];
 return `<g stroke="#3b2852" stroke-width="2.4" stroke-linejoin="round" fill="${gem}">${shape}<path d="M-6-8v6m-3-3h6" stroke="white" stroke-width="2"/></g>`
}
