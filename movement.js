// Response times are relative to run speed, so upgrades don't make turns sluggish.
const groundMotion={accelerate:.135,reverse:.06,brake:.08};
const airMotion={accelerate:.18,reverse:.095,brake:.21};
const iceMotion={accelerate:.26,reverse:.19,brake:.46};
const mudMotion={accelerate:.23,reverse:.05,brake:.045};
const jumpBuffer=.15,coyoteTime=.115;
function dash(){
 if(mode!=='play'||p.lv<8||p.dashCool>0)return;
 const direction=+held('ArrowRight')-held('ArrowLeft');
 p.dir=direction||p.dir;p.dashTime=.135;p.dashCool=1.35;
 p.vy=0;p.jumpControl=false;p.wallLock=0;
 dust(p.x,p.y,8);tone(730,.14,170)
}
function moveHorizontal(dt){
 const maxSpeed=p.speed*run.bonus.speed;
 const input=+held('ArrowRight')-held('ArrowLeft');
 const surface=p.ground&&p.tile?.surface;
 const motion=!p.ground?airMotion:surface==='ice'?iceMotion:surface==='mud'?mudMotion:groundMotion;
 const reversing=input*p.vx<0,speed=Math.min(1,Math.abs(p.vx)/maxSpeed);
 p.dashCool-=dt;p.wallLock-=dt;
 if(p.dashTime>0){
  p.dashTime-=dt;p.vx=p.dir*Math.max(965,maxSpeed*1.35);
  dust(p.x,p.y-25,1)
 }else if(p.wallLock<=0){
  if(p.ground&&reversing&&speed>.65&&input!==p.dir)dust(p.x,p.y,6);
  if(input)p.dir=input;
  p.braking=p.ground&&(!input||reversing);
  const rate=!input?1/motion.brake:reversing?1/motion.reverse:(1.55-.85*speed)/motion.accelerate;
  const step=maxSpeed*rate*dt,target=input*maxSpeed*(surface==='mud' ? .74 : 1);
  p.vx+=Math.max(-step,Math.min(step,target-p.vx))
 }
 p.x+=p.vx*dt;
 if(p.x<20||p.x>finish+40){p.x=Math.max(20,Math.min(finish+40,p.x));p.vx=0}
 if(p.dashTime<=0&&Math.abs(p.vx)>maxSpeed)p.vx=Math.sign(p.vx)*maxSpeed;
 return input
}
// Slide on the outside of a ledge when steering into it while descending.
// Tops stay one-way, so the existing vertical routes still work from below.
function wallContact(input,oldX){
 if(!input||p.ground||p.vy<0||p.dashTime>0||p.wallLock>0)return 0;
 for(const a of level){
  const [x,y,w,h]=a,edge=input>0?x-12:x+w+12;
  // Do not catch the underside of an overhead path during an ordinary jump.
  if(a.gone||p.floor-y>135||p.y<=y+3||p.y>y+h+44)continue;
  if((oldX-edge)*input<=3&&(p.x-edge)*input>=-4){
   p.x=edge;p.vx=0;p.vy=Math.min(p.vy,115);return -input
  }
 }
 return 0
}
function movePlayer(dt){
 updateTerrain(dt);
 const oldX=p.x,input=moveHorizontal(dt);
 const wall=wallContact(input,oldX);
 const airJump=p.lv>=6&&!p.airUsed&&!p.ground&&p.grace<=0;
 if(p.buffer>0&&p.dashTime<=0&&(p.grace>0||wall||airJump)){
  let strength=1;
  if(wall){
   p.dir=wall;p.vx=wall*Math.min(360,p.speed);p.wallLock=.13;
   dust(p.x,p.y-24,8)
  }else if(p.grace<=0){
   p.airUsed=true;strength=.9;burst(p.x,p.y,'#a4fcff')
  }
  dust(p.x,p.y,8);p.vy=-p.jump*strength;p.grace=p.buffer=0;p.jumpControl=true;tone(260,.16,610)
 }
 p.buffer-=dt;p.grace-=dt;
 if(p.jumpControl&&!held('ArrowUp')){p.vy*=.85;p.jumpControl=false}
 const last=p.y;
 p.vy=p.dashTime>0?0:Math.min(1150,p.vy+(p.vy>0?2450:1830)*dt);
 if(p.vy>=0)p.jumpControl=false;
 p.y+=p.vy*dt;p.ground=false;p.tile=null;
 for(const a of level){
  const [x,y,w]=a;
  if(a.gone||p.x<=x-11||p.x>=x+w+11||last>y||p.y<y)continue;
  if(p.vy>220){p.land=.14;dust(p.x,y,12)}
  p.y=y;p.vy=0;p.grace=coyoteTime;p.ground=true;p.airUsed=false;p.tile=a
 }
 return last
}
