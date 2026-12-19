// Keep each finger independent of the keyboard and other fingers.
const pointers=new Map();
let pendingShot=false;
function held(code){
 if(keys.has(code))return true;
 for(const button of pointers.values())if(button.dataset.code===code)return true;
 return false
}
function release(id){
 const button=pointers.get(id);
 if(!button)return;
 pointers.delete(id);
 if(!held(button.dataset.code))button.classList.remove('pressed')
}
function resetTouches(){
 for(const id of pointers.keys())release(id);
 pendingShot=false;
 if(p)p.buffer=0
}
for(const button of document.querySelectorAll('#pad button')){
 button.onpointerdown=e=>{
  if(mode!=='play')return;
  e.preventDefault();button.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,button);button.classList.add('pressed');
  if(button.id==='dash')dash();
  if(button.id==='jump')p.buffer=jumpBuffer;
  if(button.id==='bolt')pendingShot=true
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>release(e.pointerId);
 button.oncontextmenu=e=>e.preventDefault()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
