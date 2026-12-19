// Portraits and animated sprites share the same illustrated face and outfit.
function hero(t,pose='card',outfit=0,amulet=null,scope=''){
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
 ${gradient('jeans',outfit?[dark,fabric[0],dark]:['#25344a','#516888','#344862','#202b42'])}
 ${gradient('shoe',outfit?[dark,fabric[1],dark]:t?['#65364a','#aa5d73','#703347']:['#a33755','#f0788f','#b0495b'])}
 ${gradient('blush',['#ed7666','#ed766600'],true)}
 </defs>`;
 const sides=fn=>[-1,1].map(side=>`<g transform="scale(${side} 1)">${fn(side)}</g>`).join('');
 const hair=paint('hair'),lock=paint('lock'),face=paint('face'),shirt=paint('fabric');
 // Face coordinates are centered between the eyes, with the chin at y=25.
 const eyes=sides(side=>`<g transform="translate(10 0) scale(1 ${t?.85:1})">
  <path d="M-6-4Q-2-9 4-6L7-4Q2-6-2-5Z" fill="${t?'#523028':'#7a4835'}"/>
  <path d="M-5 0Q-1-4 5-1Q1 3-5 0" fill="#fff7ed"/>
  <ellipse cx="-.4" cy="-.5" rx="2.65" ry="2.35" fill="#49291d"/>
  <path d="M-2 0Q-.5 2 1 0" fill="none" stroke="#ac7140" stroke-width=".65"/>
  <circle cx="-.4" cy="-.65" r="1.55" fill="#25191b"/><circle cx="${-.4-side*.8}" cy="-1.3" r=".65" fill="white"/>
  <path fill="#3e2420" d="M-5.5.6Q-2-4.9 5-1.7L6.5-2.2 5-.5Q-1-3.5-5.5.6"/>
  <path d="M-4-3Q0-5 4-3M-3 2Q1 3.4 4 1.4" fill="none" stroke="#b86e52" stroke-width=".35"/>
 </g>`);
 const features=`${sides(()=>`<ellipse cx="20.5" cy="3.5" rx="3.9" ry="5.6" fill="#dd9072"/><path d="M21 2q4-3 1 3" fill="none" stroke="#b46550" stroke-width=".8"/>`)}
 <path fill="${face}" d="M-21-9C-21-33 20-34 21-9L20 6Q19 14 10 20Q4 25 0 25T-10 21Q-20 14-20 6Z"/>
 ${sides(()=>`<ellipse cx="13" cy="8" rx="8" ry="5.8" opacity=".55" fill="${paint('blush')}"/>`)}
 ${eyes}
 ${t?'':Array.from({length:34},(_,i)=>`<circle cx="${(i%2?1:-1)*(3+(i*3.79)%13)}" cy="${4+Math.sin(i*9.1)*1.8+(i%3)}" r="${.22+.1*(i%3)}" fill="#ad6448" opacity=".58"/>`).join('')}
 <path d="M1 0Q1 4 3.7 6Q2 8-1 7L-3.5 6Q.7 6 1 0" fill="#d28262" opacity=".48"/>
 <path d="M-3.4 6.3q.7-.5 1.6.1M1.8 6.4q1-.6 1.6-.1" fill="none" stroke="#a45b48" stroke-width=".65"/>
 <ellipse cy="5.3" rx="1.5" ry=".7" fill="#ffe1be"/>
 <g transform="translate(0 12) scale(${t?'1.06 1.08':'.94 .86'})">
  <path fill="#cf7968" d="M-8.7-1.2C-5 .3-2.6-1.1 0-.25C2.5-1.1 5.2 .1 8.6-1.6C5.9 1.7 3.9 4.2 .1 4.3C-3.6 4.4-6.2 1.8-8.7-1.2Z"/>
  <path fill="#853f38" d="M-8.7-1.2C-4 .8 4 .6 8.6-1.6C4.7 3.6-3.7 4.2-8.7-1.2Z"/>
  <path fill="#fff4df" d="M-6.1-.35Q0 1 6.2-.65C4 1.9-3.2 2.3-6.1-.35Z"/>
  <path d="M-3 2.9Q0 4 3.3 2.6" fill="none" stroke="#f09886" stroke-width=".85"/>
 </g>`;
 const fringe=t?`<path fill="${hair}" d="M-25 1C-28-20-18-32 0-32C20-32 28-14 24 1L20-12Q17-9 14-10L12-17 13-9 6-9 4-15 4-9-1-9-3-15-2-8-9-8-8-14-11-8-17-7-17-11-21-3Z"/>
 ${Array.from({length:19},(_,i)=>{const x=i*2-18;return `<path d="M${x*.54} -28 Q${x} -21 ${x+.8} ${-9+Math.sin(i)}" fill="none" stroke="${i%3?'#d2965d':'#2e1919'}" stroke-width=".55" opacity=".35"/>`}).join('')}`:
 `<path fill="${hair}" d="M-24 2Q-29-12-19-20C-15-32 14-38 19-21Q29-17 22 2L17-13Q11-23-8-21Q-20-18-21-1Z"/>
 <path fill="${lock}" d="M-16-18C-18-30 15-37 18-22Q14-24 7-22Q-7-24-16-18"/>
 <path d="M-15-22Q-5-32 12-27M-11-21Q-4-26 8-25M-23-7Q-23-16-17-18M18-19Q24-16 23-8" fill="none" stroke="#d9985c" stroke-width=".8" opacity=".72"/>
 <path d="M-8-22Q-11-18-14-18M5-22Q9-17 14-18M15-20Q22-13 20 1" stroke="#78462e" stroke-width=".5" fill="none"/>`;
 const locks=sides(side=>`<g transform="translate(0 ${side===1?1:0})">
 <path fill="${lock}" d="${t?'M19-14Q26-9 24 13C23 27 32 31 25 46S15 60 24 71Q7 67 15 49C21 35 14 30 19 18Q22 9 19-14':'M19-13C27-5 20 11 26 19Q33 32 22 37Q18 40 22 46C9 39 28 32 21 21Q17 15 20 7Z'}"/>
 <path d="${t?'M23 1C19 25 32 31 20 49Q13 61 19 65M20 17Q18 22 21 31':'M23-4Q20 9 25 21Q31 30 21 36'}" fill="none" stroke="#d39860" opacity=".54" stroke-width=".7"/>
 </g>`);
 const angle=card?(t?-5:3):pose==='rise'?-6:pose==='fall'?6:0;
 // Accessories follow head rotation and fit both portrait and in-game framing.
 const hat=[
  '',
  '<path fill="#278ddd" stroke="#1b397b" stroke-width="1.2" d="M-25-15Q-22-38 4-33Q27-33 25-16Q3-28-25-15Z"/><path fill="#fff9dc" d="M-26-16Q0-29 25-17L25-13Q0-22-26-12Z"/><circle fill="#ffce42" cx="16" cy="-24" r="4"/>',
  sides(()=>'<path d="M24-7Q13-13 9-27Q23-27 21-16L28-22Q30-11 24-7Z" fill="#61c84f" stroke="#216248"/><circle cx="21" cy="-12" r="3.5" fill="#ffe171"/>'),
  '<path fill="#ffcf31" stroke="#8c461d" stroke-width="1.4" d="M-17-20L-20-35L-8-28L0-39L8-28L20-35L17-20Q0-25-17-20Z"/><path fill="#ff477b" d="M0-34L5-29L0-24L-5-29Z"/>',
  sides(()=>'<path d="M14-15L30-32L29-21L24-17L29-18L22-8Z" fill="#a2fbff" stroke="#392866"/>')+'<path d="M-21-19L0-11L21-19L0-16Z" fill="#b9f5ff"/><path d="M0-23L5-16L0-9L-5-16Z" fill="#7c4cce" stroke="#a2fbff"/>',
  sides(()=>'<path d="M7-18L30-29L23-17L29-17L22-9Z" fill="#6fffea" stroke="#542178"/>')+'<path d="M-23-18L0-11L23-18L0-15Z" fill="#fff8af"/><path d="M0-31L8-21L0-10L-8-21Z" fill="#fb81dc" stroke="#fffaac"/><path d="M0-29L0-13L-6-21Z" fill="#73fffd"/>'
 ][outfit];
 const head=`<g transform="translate(110 42) rotate(${angle})">${features}${fringe}${locks}${hat}</g>`;
 const back=`<path fill="${hair}" d="M86 34Q87 12 109 11Q133 10 135 38C133 61 148 76 139 94Q128 ${t?134:97} 92 96Q72 89 83 63Z"/>`;
 // Shoulder, elbow and knee bends allow full-length limbs without changing the hitbox.
 const poses={idle:[-5,6,9,-10],card:[-9,8,15,-18],run:[-30,31,42,-30],stride:[6,-17,-18,28],rise:[-26,58,43,-125],apex:[-43,53,92,-86],fall:[-28,18,114,-116],land:[-20,20,47,-47],cast:[-13,12,39,-46],aircast:[-23,42,76,-46],recover:[-9,9,20,-26]};
 const angles=poses[pose]||poses.idle;
 const legs=[-1,1].map((s,i)=>{
  const a=angles[i],bend=pose==='stride'&&i===1?52:Math.abs(a)>25?(a>0?40:48):pose==='land'?14:0;
  return `<g transform="translate(${110+s*11} 139) rotate(${-a})">
   <path fill="${paint('jeans')}" d="M-12-6H12L9 43Q0 52-9 43Z"/>
   <g transform="translate(0 41) rotate(${bend})">
    <path d="M-9-3Q-2-7 9-3L7 40H-7Z" fill="${paint('jeans')}"/>
    <path d="M-6 7L-5 36M-7 2L5 0" stroke="#9ca3af" stroke-width="1" opacity=".6"/>
    <g transform="scale(${card?s:1} 1)"><path d="M-8 37H7Q11 44 19 45Q23 46 22 52H-9Z" fill="${paint('shoe')}"/>
    <path d="M-9 50H22V54H-9ZM-7 36H7V39H-7Z" fill="#fff1dc"/><path d="M6 41l5 1M9 44l5 1" stroke="white" stroke-width="1.6"/></g>
   </g></g>`
 }).join('');
 const arms=[-1,1].map((s,i)=>{
  const a=angles[i+2],bend=pose==='run'?-52:pose==='stride'?-55:card?s*20:0;
  const sleeve=outfit||t?shirt:s<0?'#ef91ab':'#ffd7bc';
  return `<g transform="translate(${110+s*20} 82) rotate(${a})">
   <path d="M-10 2Q-9-12 2-10Q11-8 10 4L9 30H-9Z" fill="${sleeve}"/>
   <g transform="translate(0 27) rotate(${bend})">
    <path fill="${face}" d="M-6 26L-6 35Q-5 43 2 42Q8 42 6 34Q11 39 8 32L5 26Z"/>
    <path fill="${sleeve}" d="M-9-2L9-2Q11 12 7 28H-7Q-11 20-9-2Z"/>
    ${outfit?`<path stroke="${trim}" stroke-width="3" d="M-9 13H9M-9 19H9"/>`:t?'<path stroke="#523041" stroke-linecap="butt" stroke-width="3.6" fill="none" d="M-9-7Q0-5 9-7M-9 1Q0 3 9 1M-9 9Q0 11 9 9M-8 17Q0 19 8 17"/>':''}
    <path d="M-7 22H8V28H-7Z" fill="${trim||(t?'#e7a9a4':'#fff0dc')}"/>
   </g></g>`
 });
 const body=`<path fill="${shirt}" d="M87 73L103 67H117L133 73L132 112Q139 136 135 145Q111 151 85 145Q82 135 88 112Z"/>
 ${outfit?`<path fill="${dark}" d="M90 73L103 67L110 103L117 67L130 73L110 116Z"/>
 <path fill="${dark}" stroke="${trim}" stroke-width="2" d="M87 128Q110 135 133 128L134 137Q110 145 86 137Z"/>
 <path d="M92 74L110 108L128 74M86 145L110 154L134 145" fill="none" stroke="${trim}" stroke-width="3"/>
 <path fill="${trim}" d="M110 125L117 135L110 143L103 135Z"/>`:t?`<g fill="none" stroke="#a4515a" opacity=".33" stroke-width=".65">${Array.from({length:11},(_,i)=>`<path d="M${90+i*4} 77q-1 40 0 65"/>`).join('')}</g>
 <path d="M96 70Q110 94 124 70M86 140Q109 145 134 140" fill="none" stroke="#d18b89" stroke-width="2.6"/>`:
 `<path d="M97 70L110 103 124 70Z" fill="#fff8ed"/><path d="M110 101V146M91 125L100 135M130 125L120 135" fill="none" stroke="#fff1dd" stroke-width="2"/>
 <path d="M100 65Q74 66 86 83L110 104Q94 77 100 65M121 65Q146 65 134 83L110 104Q127 76 121 65" fill="#ffdbc1" stroke="#ca8b78" stroke-width=".8"/>
 <rect x="108" y="102" width="4" height="7" fill="#ad8c79" rx="1"/>`}
 <path d="M103 57V67L99 70Q110 90 121 70L117 67V57Z" fill="#d9926d"/>`;
 const cape=outfit?`<path fill="${dark}" stroke="${trim}" stroke-width="3" d="M90 75L130 75L143 166L125 157L108 169L90 158L65 171Q83 145 90 75Z"/>`:'';
 const charm=amulet===null?'':`<path d="M97 74L110 98L123 74" fill="none" stroke="#ffe276" stroke-width="2.4"/><g transform="translate(110 101) scale(.59)">${amuletArt(amulet)}</g>`;
 // Closer framing on the cards keeps the smaller, natural features legible.
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${card?'57 4 106 120':'0 0 220 250'}">${defs}<g stroke-linejoin="round" stroke-linecap="round">
 ${cape}${card?'':'<ellipse cx="110" cy="144" rx="23" ry="9" fill="#243048"/>'+legs}
 ${back}${arms[1]}${pose==='stride'?body+arms[0]:arms[0]+body}${head}${charm}</g></svg>`;
}
