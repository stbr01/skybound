// The same vector puppet supplies the portraits and all gameplay poses.
function hero(t,pose='card'){
 const card=pose==='card', hair=t?'#492b24':'#71452f', shine=t?'#97603c':'#a87347', outfit=t?'#f7bdb7':'#ffdcbe', trim=t?'#f4cabd':'#ffe062', skin=t?'#f5ba95':'#ffcfaa';
 const stripe='#4b293d';
 // Left and right leg angles, then arms. Positive leg angles point forward.
 const angles=({card:[-12,12,22,-105],run:[-43,43,69,-69],stride:[43,-43,-69,69],
  rise:[-36,61,65,-118],apex:[-58,53,102,-96],fall:[-26,15,118,-116],
  land:[-31,31,43,-43],cast:[-36,15,53,-91],recover:[-22,13,25,-52],aircast:[-39,45,75,-91]})[pose]||[-12,12,19,-19];
 const limb=(side,arm)=>{
 const angle=t&&card&&arm?-side*46:angles[(side+1)/2+(arm?2:0)];
 return arm?`<g transform="translate(${110+side*22} 145) rotate(${angle})"><path fill="${t?outfit:side<0?'#fa8db4':outfit}" d="M-10 0Q0-10 10 0L11 29H-11Z"/>${t?`<path d="M-8 7H8M-9 15H9M-9 23H9" stroke="${stripe}" stroke-width="4"/>`:''}<rect x="-12" y="${t?25:20}" width="24" height="${t?7:10}" rx="4" fill="${t?trim:'#fff1d2'}"/><path fill="${skin}" d="M-9 30H9Q16 32 12 39Q13 49 0 48Q-14 48-9 30Z"/></g>`:
 `<g transform="translate(${110+side*13} 179) rotate(${-angle}) scale(${side} 1)"><rect x="-10" y="-6" width="21" height="47" rx="9" fill="${t?'#485a7a':'#493962'}"/><path d="M-12 26H12L13 36Q27 38 24 52H-13Z" fill="${t?'#754858':'#df427a'}"/><rect x="-14" y="22" width="28" height="9" rx="4" fill="${trim}"/><path fill="#fff8df" d="M-13 47H24V53H-13Z"/><path d="M7 36h7M8 41h7" stroke="#fff8df" stroke-width="3"/></g>`};
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 250"><g stroke="#37203a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 ${card?'<path stroke="none" fill="#fffce0" d="M22 48l5 14 12 5-12 4-5 14-4-14-13-4 13-5M194 18l4 10 10 4-10 4-4 11-4-11-10-4 10-4M181 176l5 14 13 5-13 4-5 14-5-14-13-4 13-5M35 185l3 9 9 3-9 3-3 9-3-9-9-3 9-3"/><ellipse cx="110" cy="234" rx="75" ry="8" stroke="none" fill="#602450" opacity=".23"/>':''}
 <path fill="${hair}" d="${t?'M46 69C44 1 159-17 176 50Q182 70 179 98C175 127 200 142 184 169Q178 182 187 189Q162 200 151 184Q137 202 118 188L76 188Q53 204 37 184Q49 181 41 163C24 131 45 131 43 102Z':'M57 54Q40 76 42 110Q45 141 24 143Q28 159 56 160Q40 171 33 168Q55 197 94 163L148 160Q181 176 190 139Q172 144 176 108L167 57Z'}"/>
 <path fill="none" stroke="${shine}" stroke-width="${t?4:6}" d="${t?'M52 93C61 127 25 139 57 173M169 93C163 125 198 139 173 167':'M51 83Q60 128 41 139'}"/>
 ${limb(-1,false)+limb(1,false)+(t?'':limb(-1,true)+limb(1,true))}
 <path fill="${outfit}" d="M90 131H133Q135 160 146 182Q113 194 74 182Q87 153 90 131Z"/>
 ${t?`<path fill="none" stroke="#dd958f" stroke-width="2" d="M97 146L92 179M104 146L102 181M112 146V182M120 146L122 181M127 146L132 179"/><path d="M91 130Q110 157 133 130" fill="${skin}" stroke="#854254" stroke-width="3"/><path d="M83 176Q110 185 139 176" fill="none" stroke="#bd7278" stroke-width="2"/>`:`<path fill="#fa8db4" stroke="none" d="M90 140Q105 156 99 164T108 184L77 181Z"/><path fill="#fffdf5" d="M82 126L111 164 141 126Z"/><path d="M111 165V185M81 135L111 165 142 135" stroke="#a36561" stroke-width="2" fill="none"/><rect x="108" y="162" width="6" height="9" fill="white" stroke-width="2"/>`}
 ${t?'':`<path d="M93 130Q67 104 69 137L105 157Z M130 130Q155 104 153 137L117 157Z" fill="#ffdfc5" stroke-width="3"/>`}
 <g transform="rotate(${card?(t?-4:-2):pose==='rise'?-7:pose==='fall'?8:2} 110 85)">
 <path fill="${hair}" d="M49 94C31 33 72 8 103 13Q144 1 169 44Q183 64 169 108Z"/>
 <path fill="${skin}" d="M57 82C33 70 41 111 64 107Q81 132 113 136Q145 134 164 106C187 108 187 71 166 81L150 31 77 31Z"/>
 <path fill="${hair}" d="${t?'M55 97C34 44 61 10 109 9Q177 6 175 76L166 96 157 55Q150 61 143 60L139 52 140 61 125 62 120 51 121 62 101 62 98 54 97 62 82 62 82 53 79 61Q72 62 65 58Z':'M56 96Q31 54 68 29C74 5 145-2 154 30Q188 40 166 92L154 51Q134 28 90 35Q63 43 56 96Z'}"/>
 <path d="${t?'M67 42L71 36M79 39L83 31M92 36L95 27M106 34V27M119 34L117 26M132 35L129 28M145 39L141 32M155 42L152 38':'M57 57Q59 45 68 41M79 28Q93 12 128 16M153 35Q169 43 166 53'}" stroke="${shine}" stroke-width="${t?4:7}" fill="none"/>
 ${t?`${[0,1].map(side=>`<g transform="${side?'translate(222 0) scale(-1 1)':''}"><path fill="${hair}" d="M61 49Q66 65 62 85C57 115 83 119 78 145C74 161 97 169 80 192Q81 181 68 175C44 161 68 151 51 129Q34 102 49 71"/><path d="M53 71C45 117 74 119 67 144S81 164 80 178" fill="none" stroke="${shine}" stroke-width="4"/><path d="M59 128Q70 137 63 152M71 160Q80 171 78 175" stroke="#c58b54" stroke-width="2" fill="none"/></g>`).join('')} `:`<path stroke="${hair}" stroke-width="3" d="M71 29Q83 40 116 31T154 34M83 31Q79 43 70 48M127 31Q144 51 149 42M56 98Q35 143 66 151M169 93Q176 111 156 120T150 134" fill="none"/>`}
 ${[86,139].map((x,i)=>`<g transform="translate(${x} 85) scale(${i?1:-1} 1)"><ellipse cx="7" cy="14" rx="13" ry="6" fill="#ff9987" stroke="none"/><path fill="none" stroke="${hair}" d="M-10-17Q0-23 11-17"/>
 ${t?'<path fill="white" d="M-12 3Q-4-12 13-4L16-6 13 1Q0 9-12 3Z" stroke-width="2.5"/><ellipse rx="7" ry="6" fill="#683c2b" stroke-width="1.7"/><circle r="4" fill="#2a1c24" stroke="none"/><circle r="2.5" cx="-2" cy="-2" fill="white" stroke="none"/>':`<path fill="white" d="M-12 2Q-5-14 13-4L16-6 13 1Q4 10-12 2Z" stroke-width="2.5"/><ellipse rx="7" ry="7.5" fill="#754531"/><circle r="4" stroke="none" fill="#311f2b"/><circle cx="-2" cy="-3" r="2.7" fill="white" stroke="none"/><path stroke="#bc7253" stroke-width="2.4" d="M-10 13h.1M-3 16h.1M1 12h.1M6 17h.1M11 13h.1M16 16h.1"/>`}</g>`).join('')}
 <path d="M109 97q4 3 7 0" fill="none" stroke="#df845f" stroke-width="2.6"/>
 <g transform="translate(113 108) scale(${t?'1.32 1.13':'1.08 .78'})"><path fill="#9c3253" d="M-18-3Q0 1 18-3Q10 14 0 14Q-10 14-18-3Z" stroke-width="2.4"/><path d="M-15-1Q0 2 15-1Q11 6 0 6Q-11 6-15-1" fill="#fffbea" stroke="none"/><path d="M0 6V${t?4:1}M-7 5V3M7 5V3" stroke="#a66759" stroke-width="1.3"/><path d="M-7 10Q0 6 7 10Q0 14-7 10" fill="#ff8291" stroke="none"/></g></g>${t?limb(-1,true)+limb(1,true):''}</g></svg>`;
}
