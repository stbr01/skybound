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
  fabric:['#02688c','#18cabb','#fbecff','#af50cc'],trim:'#fff8af',dark:'#502485'}
];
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
 if(Number.isInteger(outfit)&&outfits[outfit]?.unlocked(records))gear.outfit=outfit;
 if(Number.isInteger(amulet)&&amulets[amulet]?.unlocked(records))gear.amulet=amulet;
 if(Array.isArray(ranks)&&ranks.length===amulets.length&&
    ranks.every((rank,i)=>Number.isInteger(rank)&&rank>=1&&rank<=3&&(rank===1||amulets[i].unlocked(records)))&&
    dustLeft(records,ranks)>=0)gear.ranks=ranks.slice();
 return gear
}
function equipItem(slot,index){
 const {gear,records}=campaign;
 if(!Number.isInteger(index))return false;
 if(slot==='outfit'&&outfits[index]?.unlocked(records))gear.outfit=index;
 else if(slot==='amulet'&&amulets[index]?.unlocked(records))gear.amulet=gear.amulet===index?null:index;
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
