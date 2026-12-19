// The DOM buttons keep the same map accessible by keyboard, mouse and touch.
const mapColors=['#32b6d5','#9a77df','#ef7664','#6439a2','#4956bc','#18a58f','#ec839b','#3e4296','#228ba3','#be4a48','#793eac'];
let mapPage=0;
function mapArt(i,boss){
 const color=mapColors[i];
 return `<svg viewBox="0 0 200 70" aria-hidden="true">
 <rect width="200" height="70" fill="${color}"/>
 ${i===10?'<circle cx="100" cy="32" r="29" fill="none" stroke="#f497ff" stroke-width="3"/>':'<circle cx="158" cy="21" r="13" fill="#ffefac"/>'}
 <path d="M0 65L40 17L85 67L138 31L200 63V70H0Z" fill="#fff" opacity=".22"/>
 <path d="M0 67L65 32L99 70L155 43L200 62V70H0Z" fill="#183554" opacity=".4"/>
 <path d="M53 51H145L133 65L111 64L100 70L65 64Z" fill="#503750"/>
 <rect x="51" y="46" width="96" height="10" rx="5" fill="${boss?'#ff8e4a':'#acf55a'}"/>
 ${i===10?`<path fill="#2d175b" d="M66 21L100 6L134 21L129 48L100 58L71 48Z"/>
 <path fill="#b093ff" d="M71 23L100 11L129 23L125 43L100 52L75 43Z"/>
 <rect fill="#20163f" x="76" y="23" width="48" height="13" rx="6"/>
 <path fill="#61ffff" d="M81 26L96 30L86 33ZM119 26L104 30L114 33Z"/>`:
 i===9?`<path fill="#54204b" d="M41 54L81 18H119L159 54Z"/>
 <path fill="#ffa52a" d="M68 30L81 18H119L135 32L112 26L103 51L96 29L70 43L84 26Z"/>
 <ellipse fill="#fff689" cx="100" cy="18" rx="19" ry="4"/>`:
 i===8?`<path fill="#411f60" d="M37 50L24 25L75 37L100 3L127 34L171 21L154 51Z"/>
 <path fill="#64fff6" d="M45 48L30 29L80 41L100 9L125 41L164 25L150 48Z"/>
 <path fill="#fff6c1" d="M100 9L100 48L80 41Z"/>`:boss?'<path fill="#ffda45" stroke="#573252" stroke-width="3" d="M78 42L71 13L90 25L100 6L112 25L130 13L122 42Z"/>':
 '<path d="M94 47V10" stroke="#253252" stroke-width="5"/><path d="M96 10L127 19L96 30Z" fill="#ffdc3c"/><path d="M64 46L75 24L86 46M120 46L128 32L136 46" fill="#165655"/>'}
 </svg>`
}
function openMap(page){
 mapPage=typeof page==='number'?page:campaign.cleared>=8?1:0;
 show('map');
 const offset=mapPage*8;
 $('#chapter').textContent=mapPage?'← 1–8 · Himmelsinseln':'9–11 · Kristallreich →';
 $('#atlas').classList.toggle('caverns',!!mapPage);
 $('#relayStats').hidden=!mapPage;
 $('#sealCount').textContent='◈ '+campaign.records.filter(r=>r.relay).length+'/2 Prisma-Siegel';
 const path=$('#islands');path.replaceChildren();
 const count=totalStars(campaign.records);
 $('#mapStats').textContent=`${names[choice]} · Stufe ${p.lv}  |  ★ ${count}/${stages.length*3}`;
 stages.forEach((s,i)=>{
  if(i<offset||i>=offset+8)return;
  const node=document.createElement('button'),r=campaign.records[i],locked=i>campaign.cleared;
  const boss=s.enemies.length===1;
  node.className=(r?.relay?'sealed ':'')+'island'+(i===campaign.cleared?' next':'');
  node.disabled=locked;node.dataset.index=i;
  const stars=starCount(r?.stars||0);
  const badge=locked?'Gesperrt':!r?'Weiter →':r.best?raceTime(r.best)+' · '+r.kills+'/'+s.enemies.length+(r.clean?' ✧':''):'Geschafft';
  node.innerHTML=mapArt(i,boss)+`<b>${i+1} · ${s.name}</b>
    <span class="rating">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></span>
    <small>${badge}${r?.chest?' · ◆':''}</small>`;
  node.setAttribute('aria-label',s.name+', '+badge+', '+stars+' Sterne'+(r?.chest?', Truhe geöffnet':'')+(r?.relay?', Prisma-Siegel':''));
  node.onclick=()=>{if(!locked)enterStage(s)};
  path.append(node)
 });
 const active=path.children[Math.min(campaign.cleared-offset,path.children.length-1)];
 (active||$('#chapter')).focus()
}
$('#chapter').onclick=()=>openMap(1-mapPage);
$('#map').onclick=()=>{restoreCampaign();openMap()};
$('#back').onclick=()=>show('menu');
addEventListener('keydown',e=>{
 if(mode!=='map')return;
 if(e.code==='Escape'){$('#back').click();return}
 const cols=matchMedia('(orientation:portrait)').matches?2:mapPage?3:4;
 const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols}[e.code];
 if(!step)return;
 e.preventDefault();
 const index=document.activeElement?.dataset?.index;
 if(index===undefined){openMap(mapPage);return}
 const i=Number(index)+step,first=mapPage*8;
 if(i<first)$('#back').focus();
 else if(i>=first+8||i>campaign.cleared||i>=stages.length)$('#chapter').focus();
 else $('#islands').children[i-first].focus()
})
