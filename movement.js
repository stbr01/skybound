// Response times are relative to run speed, so upgrades don't make turns sluggish.
const groundMotion={accelerate:.135,reverse:.06,brake:.08};
const airMotion={accelerate:.18,reverse:.095,brake:.21};
const jumpBuffer=.15,coyoteTime=.115;
function moveHorizontal(dt){
 const input=+held('ArrowRight')-held('ArrowLeft');
 const motion=p.ground?groundMotion:airMotion;
 const reversing=input*p.vx<0,speed=Math.min(1,Math.abs(p.vx)/p.speed);
 if(p.ground&&reversing&&speed>.65&&input!==p.dir)dust(p.x,p.y,6);
 if(input)p.dir=input;
 p.braking=p.ground&&(!input||reversing);
 // Push hard off the line, then ease into cruising speed. Brake before reversing.
 const rate=!input?1/motion.brake:reversing?1/motion.reverse:(1.55-.85*speed)/motion.accelerate;
 const step=p.speed*rate*dt;
 p.vx+=Math.max(-step,Math.min(step,input*p.speed-p.vx));
 p.x+=p.vx*dt;
 if(p.x<20||p.x>finish+40){p.x=Math.max(20,Math.min(finish+40,p.x));p.vx=0}
}
function movePlayer(dt){
 moveHorizontal(dt);
 if(p.buffer>0&&p.grace>0){
  dust(p.x,p.y,8);p.vy=-p.jump;p.grace=p.buffer=0;p.jumpControl=true;tone(260,.16,610)
 }
 p.buffer-=dt;p.grace-=dt;
 // A short tap cuts only a voluntary jump, never a spring, stomp or knockback.
 if(p.jumpControl&&!held('ArrowUp')){p.vy*=.85;p.jumpControl=false}
 const last=p.y;
 p.vy=Math.min(1150,p.vy+(p.vy>0?2450:1830)*dt);
 if(p.vy>=0)p.jumpControl=false;
 p.y+=p.vy*dt;p.ground=false;
 for(const [x,y,w] of level)if(p.x>x-11&&p.x<x+w+11&&last<=y&&p.y>=y){
  if(p.vy>220){p.land=.14;dust(p.x,y,12)}
  p.y=y;p.vy=0;p.grace=coyoteTime;p.ground=true
 }
 return last
}
