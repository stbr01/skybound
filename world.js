const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
let W,H,worldY;
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
 if(!w||!h)return;
 H=touch?Math.max(820,620/ratio):Math.max(720,760/ratio);W=H*ratio;
 worldY=Math.max(0,H*.69-590);
 const scale=Math.min(touch?1.6:2,devicePixelRatio)*h/H;
 canvas.width=W*scale;canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0);
 const css=document.documentElement.style;
 const portrait=matchMedia('(orientation:portrait)').matches;
 css.setProperty('--atlas',Math.min(w/(portrait?565:1020),h/(portrait?1020:555),1.25));
 css.setProperty('--scale',Math.min(w/(touch&&ratio<1?605:775),h/(touch?720:735)));
 css.setProperty('--panel',Math.min(w/620,h/(touch&&h<=500?420:510),1.25));
}
resize();addEventListener('resize',resize);
function box(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,color,ry=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,7);c.fill()}
function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
function at(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
function text(str,x,y,size,color='#fff',align='center',outline=0){c.textAlign=align;c.font=`900 ${size}px "Segoe UI",system-ui,sans-serif`;c.lineJoin='round';if(outline){c.strokeStyle='#173450';c.lineWidth=outline;c.strokeText(str,x,y)}c.fillStyle=color;c.fillText(str,x,y)}
function gradient(y,end,...colors){const g=c.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function rand(n){const k=Math.sin(n*78.23+24)*43521;return k-Math.floor(k)}
function cloud(x,y,s){at(x,y,s,()=>{
 for(const [dy,col] of [[12,'#bdeefc'],[0,'#fffef3']]){
 box(-117,dy-22,234,25,col,14);
 for(const [i,j,r] of [[-71,26,26],[-31,44,43],[18,30,30],[54,25,22],[86,18,14]])dot(i,dy-j,r,col);
 }box(75,21,65,6,'#fffef3',3);box(-156,7,30,5,'#fffef3',3)
})}
function pine(x,y,s,dark=false){at(x,y,s,()=>{
 box(-6,-56,12,56,dark?'#235567':'#34797b');
 for(let i=0;i<3;i++){let a=41-i*8,b=-15-i*30;poly(dark?'#136466':'#269790',-a,b,0,b-65,a,b,0,b-6);poly(dark?'#26896e':'#55b883',-a,b-5,0,b-65,8,b-27,-5,b-34,-11,b-18,-18,b-23)}
})}
function island(x,y,s){at(x,y,s,()=>{
 poly('#4a9297',-88,0,81,0,57,51,30,55,18,92,-21,77,-52,36,-70,38);poly('#71bcaa',-80,0,-12,0,-21,55,-42,25,-61,24);
 box(18,0,23,162,gradient(0,162,'#edffff','#afffff00'));pine(-33,0,.85);pine(4,0,.55);pine(53,0,.38);box(-91,-8,177,19,'#269980',10);box(-90,-10,175,10,'#b3ec62',6);dot(67,66,8,'#66ada2');dot(-60,67,5,'#66ada2')
})}
function bush(x,y,s){at(x,y,s,()=>{for(let i=0;i<8;i++){const a=i*18-63,b=-Math.sin(i*.45)*30;dot(a,b,25,'#197e68');dot(a-3,b-9,21,'#43ac60');dot(a-8,b-18,11,'#8bd948',6)}})}
const palettes={
 storm:{sky:['#09133e','#205595','#af7dd8'],grass:['#3152ba','#797bff','#afedff']},
 sunset:{sky:['#823db4','#ff829b','#ffca78'],grass:['#af4654','#f38339','#ffd649']},
 night:{sky:['#171944','#403487','#8a78d2'],grass:['#3259ac','#41b5dd','#a6fcff']},
 forest:{sky:['#17aaa7','#acf9d0','#fffca4'],grass:['#188260','#52d362','#ddfb48']},
 dawn:{sky:['#7365d7','#ffadc6','#fff89e'],grass:['#8541a5','#ea79b5','#ffe674']}
};
function sky(cam,time,menu,altitude=null,theme){
 if(cavernColors[theme])return cavernSky(cam,time,theme);
 const palette=palettes[theme],night=theme==='night'||theme==='storm';
 const dusk=altitude!==null||!!palette&&theme!=='forest';
 const lift=altitude||0;
 box(0,0,W,H,palette?gradient(0,H*.86,...palette.sky):dusk?gradient(0,H*.86,'#6052b9','#cb91e3','#ffbc9b','#ffe096'):gradient(0,H*.8,'#33b4f4','#89e6fd','#fff5b4'));
 if(dusk){
  const x=W*.76-cam*.024,y=H*(.24+lift*.18);
  dot(x,y,104,'#fff2b529');dot(x,y,80,'#fffac83d');dot(x,y,61,night?'#d8fbff':'#fff7c0');
  if(night){
   dot(x-23,y,13,'#b1ddee');dot(x+22,y+26,8,'#b1ddee');dot(x+9,y-30,10,'#b1ddee');
   for(let i=0;i<36;i++)text('✦',rand(i+40)*W,rand(i+70)*H*.47,12+5*Math.sin(time*2+i),'#fffddf')
  }
 }
 for(let i=0;i<42;i++)dot(rand(i)*W,rand(i+60)*H*.56,rand(i+4)*2,'#ffffff8a');
 c.save();if(night)c.globalAlpha=.22;
 for(let i=0;i<10;i++){
 let x=((i*.37*W+time*5-cam*.08)%(W+480)+W+480)%(W+480)-210;
 cloud(x,H*(.14+rand(i+11)*.4+lift*.16),.45+rand(i)*1.12)
 }
 c.restore();
 for(let l=0;l<2;l++){
 const step=215+l*55,shift=cam*(.13+l*.1);
 for(let i=Math.floor(shift/step)-1;i<=(W+shift)/step+1;i++){
 let x=i*step-shift,y=H*(.4+l*.15+.21*rand(i+9*l)+lift*.16),b=H*(.93+lift*.22);
 poly(dusk?(l?'#856fb2':'#c399cb'):l?'#58beba':'#81d6df',x-300,b,x-85,y+114,x-65,y+105,x-12,y,x+12,y,x+81,y+111,x+109,y+124,x+300,b);
 poly(dusk?(l?'#605891':'#a882ba'):l?'#3ea8af':'#68c7d7',x,b,x-22,y+135,x+12,y+4,x+81,y+111,x+109,y+124,x+300,b);
 if(!l)poly('#eafff6',x-53,y+82,x-12,y,x+12,y,x+65,y+86,x+22,y+56,x+7,y+78,x-16,y+43)
 }}
 if(dusk){
  if(night)box(0,H*.3,W,H*.7,gradient(H*.3,H,'#21195500','#22135fcd'));
  box(0,H*.66,W,H*.34,gradient(H*.66,H,'#ffc7f300','#8773b8','#59569a'));
  for(let i=0;i<8;i++)cloud(i*300-100-cam*.2,H*(.87+.09*rand(i)),1.6);
  return
 }
 if(menu){island(W*.135,H*.455,.83);island(W*.86,H*.38,.67)}else for(let i=0;i<6;i++)island(i*590+420-cam*.32,260+i%2*74,.64);
 box(0,H*.62,W,H*.38,gradient(H*.62,H,'#a4efff00','#a1f2e7','#56c4c6'));
 for(let i=-1;i<W/52+2;i++){let k=i+Math.floor(cam*.45/52);pine(i*52-cam*.45%52,H*.89,.64+rand(k+5)*.8)}
 if(menu){for(let side of [0,1]){
 const x=side?W:0,d=side?-1:1;
 pine(x+d*160,H*.85,1.53,true);pine(x+d*74,H*.85,2.4,true);pine(x+d*7,H*.83,2,true);
 for(let j=0;j<4;j++)bush(x+j*d*95,H*.86+j*12,1.5-j*.15)
 }
 box(0,H*.87,W,H*.14,gradient(H*.87,H,'#c7ee47','#57b835'));
 for(let i=0;i<120;i++){let x=W*rand(i),y=H*(.88+rand(i+27)*.12);poly('#409c3e88',x-8,y,x-13,y-8,x,y-3,x+4,y-12,x+7,y)}
 for(let i=0;i<24;i++)daisy(rand(i)*W,H*(.89+rand(i+7)*.13),.55+rand(i+2),i%3);
 }
}
function daisy(x,y,s,pink){at(x,y,s,()=>{box(-2,-15,4,19,'#288546');dot(6,-4,7,'#288546',3);for(let i=0;i<5;i++)dot(Math.sin(i*1.257)*7,-19+Math.cos(i*1.257)*7,5,pink?'#ff739b':'#fffde1');dot(0,-19,5,'#ffb617')})}
function land([x,y,w,h]){
 if(cavernColors[stage.theme])return cavernLand(x,y,w,h,stage.theme);
 box(x,y,w,h,'#503750',14);box(x+4,y+5,w-8,h-10,'#975449',11);
 for(let j=0;j<(h-52)/30;j++)for(let i=0;i<(w-40)/40;i++){let a=x+18+i*40+rand(i+j)*12,b=y+40+j*30;poly(rand(i*j+j)>.5?'#b76b48':'#784044',a-11,b,a,b-8,a+14,b,a,b+12)}
 for(let i=0;i<w-19;i+=17)box(x+i,y,20,19+rand(i)*13,'#316d46',9);
 const [edge,turf,tip]=palettes[stage.theme]?.grass||['#369d48','#90dc37','#d7f44d'];
 box(x-3,y-2,w+6,21,edge,10);box(x-3,y-4,w+6,14,turf,7);box(x,y-4,w,6,tip,3);
 for(let i=23;i<w-10;i+=47){poly(turf,x+i-5,y,x+i-11,y-13,x+i,y-5,x+i+5,y-16,x+i+6,y);if(rand(x+i)>.7)daisy(x+i,y,.7,i%2)}
}
