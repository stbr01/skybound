
// Reuse a set's insignia at several scales on the garment and on its inventory tile.
function insignia(i,x,y,size){
 if(!i)return '';
 const {trim,dark}=outfits[i];
 const path=[
  '', 'M-10 3Q-11-3-6-3Q-3-12 3-5Q9-6 10 1Q11 5 5 5H-6Z',
  'M-7 7Q-11-5 8-9Q9 9-7 7L4-5Z',
  'M-8 6L-10-6L-4-1L0-9L5-1L10-6L8 6Z',
  'M-9 5L-9-5L10-10L4-3L9-4L2 2L5 2L-4 7Z',
  'M0-10L9-1L0 10L-9-1Z M0-6L-3 0L0 6L3 0Z',
  'M-9-5L-2-3L0-10L2-3L9-5L4 0L9 5L2 3L0 10L-2 3L-9 5L-4 0Z',
  'M1-11Q8-4 5 0L9-3C13 10-7 14-9 3Q-11-1-6-5L-5 0Q1-4 1-11Z',
  'M4-9A10 10 0 1 0 10 4A8 8 0 0 1 4-9Z',
  'M0-11L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4Z'
 ][i];
 return `<g transform="translate(${x} ${y}) scale(${size})"><path d="${path}" fill-rule="evenodd" fill="${trim}" stroke="${dark}" stroke-width="1.25"/><circle cx="-2" cy="-2" r="1.5" fill="#fff" opacity=".8"/></g>`
}

// Portraits and animated sprites share the same illustrated face and outfit.
function hero(t,pose='card',gear=0,amulet=null,scope=''){
 const piece=slot=>typeof gear==='number'?gear:wornPiece(gear,slot);
 const headId=piece('head'),outfit=piece('chest'),armId=piece('arms'),legId=piece('legs'),footId=piece('feet');
 const arms=outfits[armId],trousers=outfits[legId],feet=outfits[footId];
 const card=pose==='card',id=(t?'theresa':'clara')+scope;
 const {fabric,trim,dark}=outfits[outfit];
 const paint=name=>`url(#${id}-${name})`;
 const gradient=(name,colors,radial=false)=>{
  const tag=radial?'radialGradient':'linearGradient';
  return `<${tag} id="${id}-${name}" ${radial?'cx="42%" cy="39%" r="64%"':'x2="90%" y2="35%"'}>${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</${tag}>`
 };
 const defs=`<defs>
 ${gradient('face',t?['#ffe2c3','#f8c298','#df936c']:['#ffe8ce','#ffceac','#e49a79'],true)}
 ${gradient('hair',t?['#815037','#533123','#2e1a1b']:['#aa7047','#77472e','#47251f'],true)}
 ${gradient('lock',t?['#341c1b','#814932','#42241e','#2f1e20']:['#593020','#a3673e','#72402a','#46251d'])}
 ${gradient('fabric',fabric||(t?['#bf777b','#f4bab2','#ffd2c5','#cb8283']:['#de7497','#fcabc1','#ffdfc5','#e7ad92']))}
 ${gradient('berry',['#c44179','#ff9fb2','#eb518a'])}
 ${gradient('peach',['#d56b67','#ffebc6','#f4ac81'])}
 ${gradient('element',t?['#a8ffff','#26c3ff','#1d4de5']:['#fff779','#ffad0a','#ff4619'],true)}
 <radialGradient id="${id}-aura"><stop stop-color="#fffad1"/><stop offset="1" stop-color="${t?'#7fffff':'#ffce24'}" stop-opacity="0"/></radialGradient>
 ${gradient('knit',['#bf777b','#f4bab2','#ffd2c5','#cb8283'])}
 ${armId?gradient('sleeve',arms.fabric):''}
 ${gradient('jeans',legId?[trousers.dark,trousers.fabric[1],trousers.dark]:['#25344a','#516888','#344862','#202b42'])}
 ${gradient('shoe',footId?[feet.dark,feet.fabric[1],feet.dark]:t?['#65364a','#aa5d73','#703347']:['#a33755','#f0788f','#b0495b'])}
 ${gradient('iris',t?['#321e25','#653327','#a95530']:['#402228','#75402b','#c47a39'],true)}
 <radialGradient id="${id}-blush"><stop stop-color="#f27363"/><stop offset="1" stop-color="#f27363" stop-opacity="0"/></radialGradient>
 </defs>`;
 const sides=fn=>[-1,1].map(side=>`<g transform="scale(${side} 1)">${fn(side)}</g>`).join('');
 const hair=paint('hair'),lock=paint('lock'),face=paint('face'),shirt=paint('fabric');
 // Work in face-local coordinates: eyes at y=0, nose at 6, chin at 24.
 const eyes=(closed,focus=false)=>sides(side=>`<g transform="translate(8.9 0) scale(1 ${t?.87:1})">
  <path transform="rotate(${focus?-12:0} 0 -6)" d="M-5.1-5.7Q-1.6-10.1 5.9-6.2Q.6-7.7-4.1-5.1Q-5.7-4.6-5.1-5.7" fill="${t?'#523028':'#824831'}"/>
  ${closed?'<path d="M-5 1Q0-3 5 1" stroke="#43212a" stroke-width="1.25" fill="none"/>':`<g class="eyelid">
  <path d="M-5 .9C-4.3-4.3 3.2-5 5.1-.9Q4 3.1-.3 3Q-3.1 3-5 .9" fill="#fffaf1"/>
  <circle cx="-.3" cy="-.3" r="3.3" fill="${paint('iris')}"/>
  <path d="M-2.5 1Q-.4 3.6 1.9 1" stroke="#ffba59" opacity=".8" stroke-width=".58" fill="none"/>
  <circle cx="-.3" cy="-.6" r="2.05" fill="#281923"/>
  <circle cx="${-.3-side*1.15}" cy="-1.65" r=".93" fill="white"/>
  <circle cx="${-.3+side*1.35}" cy=".7" r=".42" fill="#ffedc5"/>
  <path fill="#42222a" d="M-5.1 1.1C-5-3.4.6-5.4 4.4-2.4Q5.5-1.9 6.5-2.9Q6-1.4 4.8-.9L4.9.4C2.8-3.9-3.1-3.5-5.1 1.1"/>
  <path d="M1 2.8Q3.9 2.2 4.78.12" fill="none" stroke="#a15840" stroke-width=".42"/>
  </g>`}
 </g>`);
 const nose=`<g transform="translate(0 6) scale(${t?1:.92})">
  <ellipse rx="4" ry="2.9" fill="${paint('blush')}" opacity=".37"/>
  <path d="M.6-2.4C.8-.9 2-.8 2.1.1Q1.8 1.7-.7 1.45Q-2.3 1.1-2.45.25Q.4.95.6-2.4" fill="#d97857" opacity=".52"/>
  <path d="M-1.7.7Q-.8 1.6.4 1Q-.4 2.2-1.7.7" fill="#b65c45"/>
  <ellipse cx="-.48" cy="-.43" rx=".9" ry=".46" fill="#ffeac8" opacity=".88"/>
 </g>`;
 // Theresa's open laugh and Clara's smaller, slightly lopsided smile.
 const smile=t?`<g transform="translate(0 12)">
  <path d="M-7.8-.9C-4.8.7 4.9.7 7.8-1C6.5 3.4 3 6 0 6C-3.9 6-7 2.8-7.8-.9" fill="#dc7667"/>
  <path d="M-7.8-.6Q-8.3-1.7-7.1-1.3Q-.3 1 7.1-1.4Q8.3-1.8 7.8-.7C5.4 6.6-5.1 6.9-7.8-.6" fill="#712c35"/>
  <path d="M-3.9 3.3Q-.4 1.1 3.8 3.4Q.1 5.7-3.9 3.3" fill="#f7847c"/>
  <path d="M-6.4-.7Q-.4 1.1 6.4-.8Q5.7 1.2 4.4 1.5Q0 2.5-4.3 1.5Q-5.8 1.1-6.4-.7" fill="#fff9ee"/>
 </g>`:`<g transform="translate(0 12.5)">
  <path d="M-6.5-.6Q-1 1.7 6.6-1.1C4.8 4.5-3.4 5.3-6.5-.6" fill="#df7a6a"/>
  <path d="M-6.9-.5Q-7.3-1.4-6.3-1Q-.4 1.3 6.4-1.6Q7.4-1.9 6.9-1C3.9 3.3-3.4 3.9-6.9-.5" fill="#893e3b"/>
  <path d="M-5-.1Q.1 1.4 5.2-.6C3.6 1.5-2.6 2-5-.1" fill="#fff9ee"/>
  <path d="M-1.9 2.8Q-.3 3.2 1.2 2.7" fill="none" stroke="#ffb196" stroke-width=".55"/>
 </g>`;
 const cheeks=sides(side=>`<ellipse cx="12" cy="7.5" rx="8.6" ry="5.6" opacity=".6" fill="${paint('blush')}"/>
 ${t?'':[[5,5.5],[7.5,6.7],[9.3,5.1],[11.3,7.3],[13,5.8],[14.5,7.6],[15.2,5.4]].map(([x,y],i)=>`<circle cx="${x}" cy="${y+side*(i%3-1)*.52}" r="${.28+.07*(i%3)}" fill="#b45d3f" opacity=".59"/>`).join('')}`);
 const features=`
 <path fill="${face}" d="M-21-9C-21-33 20-34 21-9L20.5 4${t?'C20 14 8.5 24.5 0 24.5S-20 14-20.5 4':'C21 15 8.7 23.8 0 23.8S-21 15-20.5 4'}Z"/>
 ${cheeks}${nose}`;
 const fringe=t?`<path fill="${hair}" d="M-25 1C-28-20-18-32 0-32C20-32 28-14 24 1Q21-9 17-11Q17-15 14-18Q16-13 15-10Q10-8 7-9Q8-13 5-18Q7-12 5-8.8Q.5-8-3-9.2Q-4-12-3-16Q-5-12-4.8-8.7Q-8-8-12-9L-11-14Q-13-9-17-8L-17-13Q-21-9-21 1Z"/>
 <path d="M-11-26Q-17-21-18-15M-7-28Q-13-22-14-13M-4-26Q-8-21-8-14M-.8-28Q-2-22 .4-14M2-28Q7-23 9-14M6-27Q11-23 13-16M12-25Q18-19 19-14" stroke="#cf8650" stroke-width=".76" opacity=".48" fill="none"/>
 <path d="M-6-25Q-11-16-9-10M-2-24Q-5-14-2-8M2-24Q5-18 4-11M9-24Q16-15 14-9" stroke="#381f1d" stroke-width=".54" opacity=".75" fill="none"/>`:
 `<path fill="${hair}" d="M-24 2Q-29-12-19-20C-15-32 14-38 19-21Q29-17 22 2Q21-18 9-19Q-1-18-8-21Q-18-20-21-1Z"/>
 <path fill="${lock}" d="M-16-18C-18-30 15-37 18-22Q14-24 7-22Q-7-24-16-18"/>
 <path d="M-15-22Q-5-32 12-27M-11-21Q-4-26 8-25M-23-7Q-23-16-17-18M18-19Q24-16 23-8" fill="none" stroke="#d9985c" stroke-width=".8" opacity=".72"/>
 <path d="M-8-22Q-11-18-14-18M5-22Q9-17 14-18M15-20Q22-13 20 1" stroke="#78462e" stroke-width=".5" fill="none"/>`;
 const curl=`<path fill="${lock}" stroke="#3b1b20" stroke-width=".55" d="${t?
 'M18-13Q27-8 25 10C23 24 33 33 26 47S15 60 24 71Q7 67 15 49C24 32 12 30 18 14Q21 3 18-13':
 'M18-13C28-5 20 9 27 18Q35 31 22 37Q18 40 22 46C8 39 28 32 21 21Q16 14 19 6Q21-4 18-13Z'}"/>
 <path d="${t?'M22-4C18 23 32 32 20 49Q13 61 19 65M20 17Q18 22 21 31':'M23-4Q20 9 25 21Q31 30 21 36'}" fill="none" stroke="#f8be74" opacity=".58" stroke-width=".85"/>
 <path d="${t?'M24 13C22 23 36 39 25 52Q20 60 24 63':'M26 14Q38 25 26 36'}" stroke="#623027" stroke-width=".68" fill="none"/>`;
 const locks=sides(()=>`<g class="tress">${curl}</g>`);
 const crownLight=`<path d="${t?'M-22-14C-17-35 12-36 21-16Q14-29 1-29Q-14-29-22-14':'M-22-13Q-17-22-13-24Q-6-34 11-29Q-3-31-12-22Q-19-20-22-13'}" fill="#ffca81" opacity=".65"/>
 <path d="${t?'M-15-21l-1 2M-12-22l-1 2M-9-23l-.7 1.8M5-23l1 2M8-22l1 1.5':'M-11-25l-1 1.5M-8-26l-.7 1.6M-5-27l-.6 1.5'}" stroke="#ffda91" stroke-width="1" opacity=".52"/>`;
 const pin=`<g transform="translate(-19 -13) rotate(-23)">
 <path d="M-5 1L4-2M-4 3L4 0" fill="none" stroke="#ffd679" stroke-width="1.25"/>
 ${t?'<path fill="#92faff" d="M1-6Q-2-1 0 2T5 2Q8 0 1-6Z" stroke="#27457d"/><path d="M1-3L0 0 2-1Z" fill="white"/>':
 '<path d="M2-6L4-2L8-1L4.5 2L5 6L1 3.5L-3 5L-2 1L-5-2L0-2Z" fill="#ffce49" stroke="#9e4122" stroke-width=".75"/><circle cx="1" cy="-.5" r="1.8" fill="#fff9cd"/>'}
 </g>`;
 // Accessories follow head rotation and fit both portrait and in-game framing.
 const hat=[
  '',
  '<path fill="#278ddd" stroke="#1b397b" stroke-width="1.2" d="M-25-15Q-22-38 4-33Q27-33 25-16Q3-28-25-15Z"/><path fill="#fff9dc" d="M-26-16Q0-29 25-17L25-13Q0-22-26-12Z"/><circle fill="#ffce42" cx="16" cy="-24" r="4"/>',
  sides(()=>'<path d="M24-7Q13-13 9-27Q23-27 21-16L28-22Q30-11 24-7Z" fill="#61c84f" stroke="#216248"/><circle cx="21" cy="-12" r="3.5" fill="#ffe171"/>'),
  '<path fill="#ffcf31" stroke="#8c461d" stroke-width="1.4" d="M-17-20L-20-35L-8-28L0-39L8-28L20-35L17-20Q0-25-17-20Z"/><path fill="#ff477b" d="M0-34L5-29L0-24L-5-29Z"/>',
  sides(()=>'<path d="M14-15L30-32L29-21L24-17L29-18L22-8Z" fill="#a2fbff" stroke="#392866"/>')+'<path d="M-21-19L0-11L21-19L0-16Z" fill="#b9f5ff"/><path d="M0-23L5-16L0-9L-5-16Z" fill="#7c4cce" stroke="#a2fbff"/>',
  sides(()=>'<path d="M7-18L30-29L23-17L29-17L22-9Z" fill="#6fffea" stroke="#542178"/>')+'<path d="M-23-18L0-11L23-18L0-15Z" fill="#fff8af"/><path d="M0-31L8-21L0-10L-8-21Z" fill="#fb81dc" stroke="#fffaac"/><path d="M0-29L0-13L-6-21Z" fill="#73fffd"/>',
  sides(()=>'<path d="M22-12L27-31L17-24L12-34L9-20L0-15L0-12Z" stroke="#344981" fill="#bffbff"/><path d="M19-16L25-27L17-21Z" fill="#57bced"/>')+insignia(6,0,-18,.93),
  '<path d="M-25-20Q0-33 25-20L22-14Q0-23-23-14Z" fill="#ef5628" stroke="#943729"/><path d="M-23-17Q0-28 23-17" stroke="#ffd14c" stroke-width="2.5" fill="none"/>'+insignia(7,0,-24,1.1),
  sides(()=>'<path d="M4-28L22-38Q29-29 23-15L6-23Z" fill="#603684" stroke="#351746" stroke-width="1.6"/><path d="M11-27L21-34L22-23Z" fill="#ff9ec7"/>')+'<path d="M-23-15Q0-28 23-15" stroke="#bc78d4" fill="none" stroke-width="3"/>'+insignia(8,-16,-18,.8),
  sides(()=>'<path d="M0-17L15-20L31-30L26-17L29-18L21-8Z" fill="#255585" stroke="#fdd263" stroke-width="2"/><path d="M16-15L26-22" stroke="white" stroke-width="1.6"/>')+insignia(9,0,-21,1.12)
 ][headId];

 const head=mood=>{
  const mouth=mood==='hurt'?'<ellipse cy="12" rx="2.9" ry="3.1" fill="#853948"/>':
   mood==='focus'?'<path d="M-5 12Q0 15 5 10.5" stroke="#863438" fill="none" stroke-width="1.25"/>':smile;
  return `${features}${mouth}${eyes(mood==='blink'||mood==='hurt',mood==='focus')}${fringe}${crownLight}${hat||pin}`
 };
 const back=`<path fill="${hair}" stroke="#3c202a" stroke-width="1.2" d="M-25 3C-28-39 24-39 26 1C25 24 40 36 29 53Q25 60 33 ${t?70:52}Q18 ${t?79:62} 3 55Q-11 65-19 53Q-24 57-33 53Q-28 48-31 38C-36 25-26 20-25 3Z"/>
 ${sides(()=>`<path d="M23 10C19 27 37 34 27 48Q26 42 23 38Q25 47 17 51C21 42 15 34 23 10" fill="${lock}"/>
 <path d="M26 17Q35 35 31 43" stroke="#e39451" stroke-width=".8" fill="none"/>`)}`;

 const line=dark||'#893f52',pants=paint('jeans'),seam=arms.dark||'#893f52';
 const thigh=`<path fill="${pants}" stroke="#21213e" stroke-width="1.6" d="M-12 0Q-10-12 11-5Q14 15 10 42Q9 52-1 52T-11 41Z"/>
 <path d="M-8 9L-7 39M-6 28L4 33" stroke="#d4e5ff" fill="none" stroke-width="1.3" opacity=".47"/>
 ${legId?`<path d="${legId%2?'M-10 12L9 18M-10 18L9 24':'M-9 12L0 22L10 12M-9 20L0 30L10 20'}" fill="none" stroke="${trousers.trim}" stroke-width="2.5"/>
 ${insignia(legId,0,20,.75)}`:''}`;
 const shin=`<path fill="${pants}" stroke="#21213e" stroke-width="1.4" d="M-10 0Q-9-10 9-5Q12 6 8 40H-8Z"/>
 <path d="M-6 7L-5 36M-7 3L6 0" stroke="#bccbe2" stroke-width="1.5" opacity=".65"/>
 ${legId?`<path d="M-9 1Q0-8 9 1L7 ${legId>=6?24:10}L0 ${legId>=6?30:15}L-7 ${legId>=6?24:10}Z" fill="${trousers.fabric[1]}" stroke="${trousers.trim}" stroke-width="1.6"/>`:''}`;

 const bootDetail=[
  '','<path d="M-11 0L-17-8L-7-5L0 6Z" fill="#fff" stroke="#2d73bb"/>',
  '<path d="M-9-10Q-20-12-17-20Q-6-20-9-10M5-11Q4-20 13-21Q15-12 5-11" fill="#86d750" stroke="#15493b"/>',
  '<path d="M-12-12L-14-21L-6-17L-1-23L4-17L11-21L9-12Z" fill="#ffcc47" stroke="#8d4220"/>',
  '', '<path d="M-11-8L-18-15L-12-19L-6-13M7-10L10-20L15-14Z" fill="#ee7adc" stroke="#543273"/>',
  '<path d="M-13-13L-12-21L-5-17L0-21L6-17L11-21L11-13L1-10Z" fill="#e6ffff" stroke="#5591db"/>',
  '<path d="M-10 8L-19-7L-12-5L-13-15L-1 0Z" fill="#ffb02d" stroke="#c44227"/>',
  '<path d="M7 9Q5 3 10 3Q13-1 16 4Q22 4 22 9Z" fill="#ffbddd"/>',''
 ][footId];
 const boot=footId>=2,sole=feet.trim||'#fff0d9';
 const shoe=`<path fill="${paint('shoe')}" stroke="#382039" stroke-width="1.8" d="M-10-7H8Q9 3 18 5Q25 6 24 14L-11 15Z"/>
 ${boot?`<path d="M-11 4L-12-15H10L8 0L2 6Z" fill="${paint('shoe')}" stroke="${feet.dark}" stroke-width="1.4"/>
 <path d="M-12-17H10V-12L0-9L-12-12Z" fill="${sole}"/>
 ${footId===4||footId===9?`<path d="M-4-7L-21-14L-14-6H-19L-8 2Z" fill="${sole}" stroke="${feet.dark}"/>`:''}
 ${insignia(footId,-2,-4,.71)}`:`<path d="M-10-6H9V-1H-10Z" fill="${sole}"/>`}
 ${bootDetail}
 <path fill="${sole}" d="M-11 10Q11 12 23 9V15Q6 17-11 15Z"/>
 <path d="M6 3l5-1M10 6l5-1" stroke="#fff9dc" stroke-width="2.2" fill="none"/>`;
 // Local origins are the shoulder and elbow. The cuffs overlap to hide the seam.
 const sleeve=s=>armId?paint('sleeve'):t?paint('knit'):s<0?paint('berry'):paint('peach');
 const upper=s=>`<path d="M-11 2C-10-14 8-13 11 2L10 28Q10 38 0 38T-10 28Z" fill="${sleeve(s)}" stroke="${seam}" stroke-width="1.4"/>
 <path d="M-7 14Q-9-3 2-6Q-5 0-5 9Z" fill="#fff5ce" opacity=".53"/>
 <path d="M-8 24L6 20L0 25L10 23L6 29Z" fill="#522148" opacity=".18"/>
 ${armId>=3?`<path d="M-13 6Q-11-17 1-12Q13-13 13 6L0 13Z" fill="${arms.fabric[0]}" stroke="${arms.trim}" stroke-width="1.5"/>`:''}
 ${armId===4||armId===9?`<path d="M-11 0L-17-12L0-6L17-12L11 0L0 7Z" fill="${arms.fabric[2]}" stroke="${seam}"/>`:''}
 ${armId===6?'<path d="M-12 5L-9-15L0-9L9-15L12 5L0 12Z" fill="#94e3ff" stroke="#374883"/>':''}
 ${insignia(armId,0,1,.85)}`;
 const hand=`<path fill="${face}" stroke="#994e40" stroke-width="1.1" d="M-6 25L-7 35Q-5 44 2 42Q8 42 6 34Q11 39 9 32L5 25Z"/>
 <path d="M-3.5 38L-3 41M0 39L.4 41" stroke="#ca7755" stroke-width=".8"/>`;
 const cuff=s=>`<path fill="${sleeve(s)}" d="M-10-3Q0-8 10-3Q12 12 8 27H-8Q-12 16-10-3Z"/>
 <path d="M-10-2Q-12 16-8 27H8Q12 12 10-2" stroke="${seam}" stroke-width="1.4" fill="none"/>
 ${armId?`<path stroke="${arms.trim}" stroke-width="3" d="${armId%2?'M-10 12H10M-9 18H9':'M-10 5L9 14M-10 12L9 21'}"/>`:t?'<path stroke="#532743" stroke-linecap="butt" stroke-width="3.6" fill="none" d="M-10-2Q0 1 10-2M-10 5Q0 8 10 5M-10 12Q0 15 10 12M-9 19Q0 22 9 19"/>':''}
 <path d="M-9 21Q-1 24 9 21V28Q0 30-9 28Z" stroke="${seam}" fill="${arms.trim||(t?'#e7a9a4':'#fff0dc')}"/>
 <path d="M-6 23L-6 26M-3 23L-3 27M0 24V27M3 23V27M6 23V26" stroke="${seam}" opacity=".36"/>`;

 // Each collection has its own cut, drawn in torso space behind the amulet.
 const tailoring=[
  '',
  '<path d="M92 79L99 97L89 88M128 79L121 97L131 88" fill="#c6fcff"/><path d="M95 121L101 126M125 121L119 126" stroke="#fdffe5" stroke-width="3"/>',
  '<path d="M86 89Q88 118 105 122Q83 127 86 89M134 89Q132 118 115 122Q137 127 134 89" fill="#a2e65f" stroke="#145247"/><path d="M89 119L131 83" stroke="#714932" stroke-width="5"/>',
  '<path d="M86 75L102 99L99 82M134 75L118 99L121 82" fill="#fff1d2"/><path d="M94 111V124M126 111V124" stroke="#ffd04c" stroke-dasharray="1 5" stroke-width="3"/>',
  '<path d="M87 104L102 119L86 112L95 122L86 119L91 126M133 104L118 119L134 112L125 122L134 119L129 126" fill="#87efff"/>',
  '<path d="M89 108L103 122L94 123ZM131 108L117 122L126 123Z" fill="#fc84da"/><path d="M91 135L82 155L109 144L138 155L127 135L110 149Z" fill="#93fbff" stroke="#6b3f84"/>',
  '<path d="M84 91L110 105L136 91L131 116L110 129L89 116Z" fill="#93deff" stroke="#e9ffff" stroke-width="3"/><path d="M84 91L110 105L89 116M136 91L110 105L131 116" fill="#478fda"/>',
  '<path d="M87 73L79 112L91 109L88 122L99 117L110 129L121 117L132 122L129 109L141 112L133 73L110 99Z" fill="#e24f26" stroke="#ffe05e" stroke-width="2"/><path d="M85 101L110 117L135 101" stroke="#ffb434" stroke-width="5" fill="none"/>',
  '<path d="M88 79L103 98L92 119L86 114ZM132 79L117 98L128 119L134 114Z" fill="#482352" stroke="#eb97d3"/><path d="M91 136L86 151L101 144M129 136L134 151L119 144" fill="#ffaee3"/>',
  '<path d="M87 88L110 105L133 88L134 112L110 128L86 112Z" fill="#1e3c66" stroke="#ffd85c" stroke-width="2.5"/><path d="M89 98L98 108L89 104L100 117M131 98L122 108L131 104L120 117" fill="#ffdb65"/>'
 ][outfit];
 const body=`<path fill="${shirt}" stroke="${line}" stroke-width="1.6" d="M87 73L103 67H117L133 73L132 112Q139 136 135 145Q111 151 85 145Q82 135 88 112Z"/>
 ${outfit?`<path fill="${dark}" d="M90 73L103 67L110 103L117 67L130 73L110 116Z"/>
 <path fill="${dark}" stroke="${trim}" stroke-width="2" d="M87 128Q110 135 133 128L134 137Q110 145 86 137Z"/>
 <path d="M92 74L110 108L128 74M86 145L110 154L134 145" fill="none" stroke="${trim}" stroke-width="3"/>
 <path fill="${trim}" d="M110 125L117 135L110 143L103 135Z"/>
 ${tailoring}${insignia(outfit,110,amulet===null?113:119,amulet===null?1.06:.71)}`:t?`<g fill="none" stroke="#a4515a" opacity=".33" stroke-width=".65">${Array.from({length:11},(_,i)=>`<path d="M${90+i*4} 77q-1 40 0 65"/>`).join('')}</g>
 <path d="M96 70Q110 94 124 70M86 140Q109 145 134 140" fill="none" stroke="#d18b89" stroke-width="2.6"/>`:
 `<path d="M97 70L110 103 124 70Z" fill="#fff8ed"/><path d="M110 101V146M91 125L100 135M130 125L120 135" fill="none" stroke="#fff1dd" stroke-width="2"/>
 <path d="M100 65Q74 66 86 83L110 104Q94 77 100 65M121 65Q146 65 134 83L110 104Q127 76 121 65" fill="#ffdbc1" stroke="#ca8b78" stroke-width=".8"/>
 <rect x="108" y="102" width="4" height="7" fill="#ad8c79" rx="1"/>`}
 <path d="M103 57V67L99 70Q110 90 121 70L117 67V57Z" fill="#d9926d"/>`;
 const cape=outfit?`<path fill="${dark}" stroke="${trim}" stroke-width="3" d="M90 75L130 75L143 166L125 157L108 169L90 158L65 171Q83 145 90 75Z"/>`:'';
 const charm=amulet===null?'':`<path d="M97 74L110 98L123 74" fill="none" stroke="#ffe276" stroke-width="2.4"/><g transform="translate(110 101) scale(.59)">${amuletArt(amulet)}</g>`;

 const glint=`<path d="M0-4L1-1L3 0L1 1L0 4L-1 1L-3 0L-1-1Z" fill="#fff9c9"/>`;
 const embroidery=outfit?'':t?`<g transform="translate(110 111)">
 <path d="M-19-7Q0-3 19-7M-19 9Q0 13 19 9" stroke="#b65a6d" stroke-dasharray="1 3" fill="none"/>
 ${[-14,0,14].map(x=>`<g transform="translate(${x} 1)">${glint}</g>`).join('')}</g>`:
 `<g fill="none" stroke="#fff4cc" stroke-width="1.8"><path d="M95 91Q98 98 96 114M125 91Q122 98 124 110"/><circle cx="96" cy="114" r="1.6"/><circle cx="124" cy="110" r="1.6"/></g>`;
 const torso=`<g transform="translate(-110 -82)">${body}${embroidery}
 <path d="M87 95Q93 117 101 118L90 116L94 138L86 135ZM133 103L129 117L134 139L122 142Q131 132 122 129Q132 126 133 103" fill="#38203d" opacity=".16"/>
 <path d="M87 143Q111 149 134 143" stroke="#fff8d9" stroke-width="1.6" opacity=".68" fill="none"/></g>`;
 const cloak=outfit?`<g transform="translate(-110 -82)">${cape}
 <path d="M103 89L90 152L108 169L112 104L125 157L133 161L120 84" fill="${shirt}" opacity=".58"/></g>`:'';
 const necklace=amulet===null?'':`<g transform="translate(-110 -82)">${charm}</g>`;
 const svg=(attrs,art)=>`<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${defs}<g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`;

 // Draw thumbnails from the same shapes as the puppet, with scoped paint IDs.
 if(wearSlots.includes(pose)){
  if(pose==='head')return svg(`viewBox="${headId?'-35 -45 70 46':'-31 -26 22 22'}"`,hat||pin);
  if(pose==='chest')return svg('viewBox="-50 -31 100 126"',cloak+torso);
  if(pose==='arms')return svg('viewBox="-38 -17 76 80"',sides(s=>`<g transform="translate(12 0) rotate(-13)">${upper(s)}<g transform="translate(0 28)">${cuff(s)}</g></g>`));
  if(pose==='legs')return svg('viewBox="-37 -12 74 97"',`<path d="M-23-6H23V12H-23Z" fill="${pants}"/>`+
   sides(()=>`<g transform="translate(11 0) rotate(-5)">${thigh}<g transform="translate(0 41)">${shin}</g></g>`));
  return svg('viewBox="-25 -26 54 48"',`<g transform="rotate(-12)">${shoe}</g>`)
 }

 if(pose==='atlas'){
  const parts={back,head:head(),blink:head('blink'),hurt:head('hurt'),focus:head('focus'),curl,cloak,torso,necklace,thigh,shin,shoe,
   left:upper(-1),right:upper(1),leftCuff:hand+cuff(-1),rightCuff:hand+cuff(1)};
  const cells={},size=144,scale=2,width=size*4;
  const art=Object.entries(parts).map(([name,part],i)=>{
   const x=i%4*size,y=Math.floor(i/4)*size;
   if(!part)return '';
   cells[name]=[x*scale,y*scale,size*scale,size*scale,-72,-46,size,size];
   return `<g transform="translate(${x+72} ${y+46})">${part}</g>`
  }).join('');
  return {cells,source:svg(`width="${width*scale}" height="${width*scale}" viewBox="0 0 ${width} ${width}"`,art)}
 }
 // Mirror both legs around the hips, not the SVG origin.
 const legs=`<g class="legs" transform="translate(110 139)">${sides(()=>`<g transform="translate(11 0) rotate(-5)">${thigh}
 <g transform="translate(0 41) rotate(3)">${shin}<g transform="translate(0 38) rotate(2)">${shoe}</g></g></g>`)}</g>`;
 const arm=s=>`<g transform="translate(${110+s*21} 82) rotate(${-s*(card?32:14)})">${upper(s)}
 <g transform="translate(0 28) rotate(${s*(card?68:20)})">${hand}${cuff(s)}</g></g>`;
 const spell=card?`<g transform="translate(154 57)"><g class="wisp">
 <circle r="23" fill="${paint('aura')}"/>
 ${t?`<path d="M1-13C-1-7-10 0-9 5C-8 15 9 15 9 4Q10 0 1-13" fill="${paint('element')}" stroke="#1364ae" stroke-width="1.2"/>
 <path d="M-5 2Q-8 9 1 9Q-4 7-5 2" fill="white"/><circle cx="3" cy="1" r="2" fill="white"/>`:
 `<path fill="${paint('element')}" stroke="#c23e25" stroke-width="1.2" d="M-2-14C7-10 4-2 7-5C15 9 4 14-4 11Q-14 7-8-4Q-4 3-2-14"/>
 <path fill="#fffac2" d="M0-4C-1 2-7 5-3 9Q0 13 4 8Q6 4 0-4"/>`}
 <g transform="translate(-10 -10) scale(.8)">${glint}</g><g transform="translate(10 10) scale(.65)">${glint}</g>
 </g></g>`:'';
 const palm=`<g transform="translate(131 82) rotate(-38)">${upper(1)}
 <g transform="translate(0 28) rotate(-128)">${cuff(1)}</g></g>
 <path d="M148 81Q144 80 142 76Q140 72 143 72Q145 72 147 75Q149 76 153 75L161 71Q164 70 163 73Q168 70 166 75L162 80Q160 82 158 83L157 85Q151 85 147 82Z" fill="${face}" stroke="#a75243" stroke-width="1.1"/>
 <path d="M154 77L163 73M157 79L164 75M147 75Q151 76 152 78" stroke="#d97d55" fill="none"/>`;
 const portraitHead=`<g transform="translate(110 42) rotate(${t?-4:3}) scale(${card?1.32:1.25})">
 <g class="nod">${features}${smile}${eyes(false)}${fringe}${crownLight}${locks}${hat||pin}</g></g>`;
 return svg(`viewBox="${card?'49 -11 122 134':'0 -10 220 260'}" aria-hidden="true"`,
  `<g transform="translate(110 82)">${cloak}</g>${card?'':legs}
   <g class="breathe">
   <g transform="translate(110 42) scale(1.25)">${back}</g>
   ${arm(-1)}${card?'':arm(1)}<g transform="translate(110 82)">${torso}${necklace}</g>
   ${portraitHead}${card?palm:''}${spell}</g>`);
}
