// Original eight-bar themes. Each digit is a scale degree on an eighth-note
// grid; dots leave space for the accompaniment. The last four bars answer the first.
const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],dorian=[0,2,3,5,7,9,10];
const scores=[
 {bpm:108,key:48,scale:major,roots:'05340534',lead:['2.4.5.42','0..212..','3.5.7.65','4..1..4.','2.457..6','5.20.2..','3..5.432','1.4.0...']},
 {bpm:88,pad:true,key:50,scale:dorian,roots:'03640360',lead:['0..1.24.','5..432..','3.2.1..3','4...2...','0.124..7','8.7.5..4','3..1..2.','0.......']},
 {bpm:114,reed:true,key:45,scale:minor,roots:'05630563',lead:['4.7.42.1','2.0..52.','3..4.631','5.32..1.','4.72.47.','9..7.52.','6.34.61.','3.2.0...']},
 {bpm:136,key:47,scale:minor,roots:'00530064',lead:['0.0.24.2','1..07.4.','5.52.50.','3..2.10.','0.42.70.','4..24.79','6.31.63.','4.1.4...'],boss:true},
 {bpm:78,pad:true,key:52,scale:minor,roots:'05230560',lead:['7...4.2.','5..20...','2.4..62.','3...5...','7..9.42.','5..7.52.','3..61...','0.......']},
 {bpm:118,reed:true,key:50,scale:major,roots:'03045340',lead:['0.2.4.2.','5.3..53.','4..20.21','4.1.64..','5.2.7.52','3..5.32.','1.4.6..1','2.0.....']},
 {bpm:125,key:48,scale:major,roots:'03453540',lead:['2.47.427','5..38.53','4.61.46.','7.52..0.','3.57.85.','7..952..','6.4.1..4','7.......']},
 {bpm:148,key:50,scale:minor,roots:'06340564',lead:['7.40.24.','6.31.36.','5..3.753','4.14..1.','7.42.479','5.27..52','6.3.16.3','4..14...'],boss:true},
 {bpm:96,key:54,scale:dorian,pad:true,roots:'02530463',lead:['7..4.2..','1.24..6.','5..9..75','3.20....','7.94..2.','4.67..8.','6..42..1','3.2.0...']},
 {bpm:132,key:45,scale:minor,reed:true,roots:'04063564',lead:['0.24.20.','4..676.4','0.24.20.','6..431..','3.57.53.','5.82.75.','6.46.142','4.31.0..']},
 {bpm:156,key:46,scale:dorian,roots:'02260354',lead:['0.047..4','2.246..2','2.247.96','6..431..','0.047.42','3.358.53','5.579.75','4.21.40.'],boss:true}
];
let audio,master,scorePlayer=null,sound=true,musicEnabled=true;
try{
 sound=localStorage.getItem('skybound.sound')!=='off';
 musicEnabled=localStorage.getItem('skybound.music')!=='off'
}catch{} // Audio is still usable if storage is disabled.

function audioProvider(){return window.AudioContext||window.webkitAudioContext}
function enableAudio(){
 if(!sound||!audioProvider()||document.hidden||navigator.userActivation?.hasBeenActive===false)return false;
 try{
  if(!audio){
   const Audio=audioProvider();
   audio=new Audio();
   master=audio.createGain();master.connect(audio.destination)
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  return true
 }catch{return false}
}
function voice(bus,wave,freq,at,duration,volume,end=freq,attack=.012){
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(freq,at);
 if(freq!==end)osc.frequency.exponentialRampToValueAtTime(end,at+duration);
 gain.gain.setValueAtTime(0,at);
 gain.gain.linearRampToValueAtTime(volume,at+Math.min(attack,duration/3));
 gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(gain);gain.connect(bus);
 osc.start(at);osc.stop(at+duration+.01)
}
function tone(freq,duration=.09,end=freq*1.35){
 if(enableAudio())voice(master,'triangle',freq,audio.currentTime,duration,.115,end)
}
function enemyCue(e,defeated){
 if(!enableAudio())return;
 const [wave,low,high]={
  slime:['sine',180,490],bee:['triangle',760,245],sprout:['sine',370,900],
  crab:['square',145,80],king:['triangle',100,55],owl:['sine',650,220],
  bat:['sine',1030,485],lantern:['triangle',250,72],golem:['square',92,41]
 }[e.kind];
 const t=audio.currentTime;
 voice(master,wave,low,t,.16,wave==='square' ? .043 : .105,high);
 if(defeated){
  voice(master,'sine',high,t+.09,.19,.085,high*1.5);
  if(e.boss)for(const [i,n] of [392,494,587,784].entries())voice(master,'triangle',n,t+.14*i,.62,.085)
 }
}
function pitch(song,degree){
 const midi=song.key+song.scale[degree%7]+12*Math.floor(degree/7);
 return 440*2**((midi-69)/12)
}
function playStep(player,phase){
 const {song,step,at,bus}=player,bar=Math.floor(step/8)%8,beat=step%8;
 const d=30/song.bpm,root=Number(song.roots[bar]),note=song.lead[bar][beat];
 const bass=pitch(song,root)/2;
 if(beat===0||beat===4)voice(bus,'triangle',beat?bass*1.5:bass,at,4*d,.13);
 if(song.pad&&beat===0){
  for(const n of [root+2,root+4]){
   const f=pitch(song,n);
   voice(bus,'sine',f,at,10*d,.038,f,.65)
  }
 }
 if(beat%2===1){
  const chord=pitch(song,root+[0,4,2,4][(beat-1)/2]);
  voice(bus,'sine',chord,at,2.4*d,.062)
 }
 if(note!=='.'){
  const f=pitch(song,Number(note))*2;
  voice(bus,song.boss||song.reed?'triangle':'sine',f,at,2.8*d,.103);
  voice(bus,'sine',f*2,at,d,.024)
 }
 // Boss music builds from downbeats to an insistent pulse as HP falls.
 if(song.boss){
  if(beat%4===0||phase>=2&&beat===6)voice(bus,'sine',145,at,.21,.23,43);
  if(beat%4===2||phase===3&&beat%2)voice(bus,'triangle',960,at,.065,.044,360)
 }
 player.step++;player.at+=d
}
function stopScore(){
 if(!scorePlayer)return;
 // Fade the entire old bus, including any notes already scheduled ahead.
 const {bus,at,step,song,session}=scorePlayer;
 bus.gain.setTargetAtTime(0,audio.currentTime,.015);
 // Skip notes already heard, but not queued future notes. A retry gets a fresh run.
 const queued=Math.max(0,Math.floor((at-audio.currentTime)*song.bpm/30));
 session.musicStep=Math.max(0,step-queued);
 scorePlayer=null
}
function syncScore(){
 const song=mode==='play'&&sound&&musicEnabled&&!document.hidden?scores[run.index]:null;
 if(!song||song.boss&&!gateLocked()){stopScore();return}
 if(scorePlayer?.session===run)return;
 stopScore();
 if(!enableAudio())return;
 const bus=audio.createGain();bus.gain.value=.5;bus.connect(master);
 scorePlayer={song,bus,session:run,at:audio.currentTime+.04,step:run.musicStep||0};
 pumpScore()
}
function pumpScore(){
 if(!scorePlayer)return;
 const boss=scorePlayer.song.boss&&enemies.find(e=>e.boss&&!e.dead);
 if(scorePlayer.song.boss&&!boss){stopScore();return}
 // Schedule on the audio clock, not the physics tick. Never replay a backlog.
 const now=audio.currentTime;
 if(scorePlayer.at<now)scorePlayer.at=now+.01;
 while(scorePlayer.at<now+.35)playStep(scorePlayer,boss?bossPhase(boss):1)
}
function audioControls(){
 const speaker=$('#sound'),music=$('#music');
 speaker.hidden=music.hidden=!audioProvider();
 function reflect(){
  speaker.setAttribute('aria-pressed',String(sound));
  speaker.title=sound?'Ton ausschalten':'Ton einschalten';
  $('#waves').setAttribute('d',sound?'M16 8q4 4 0 8M19 4q7 8 0 16':'M16 9l6 6M16 15l6-6');
  music.disabled=!sound;
  music.setAttribute('aria-pressed',String(musicEnabled));
  music.title=musicEnabled?'Musik ausschalten (M)':'Musik einschalten (M)'
 }
 function apply(){
  reflect();
  if(master)master.gain.setTargetAtTime(sound?1:0,audio.currentTime,.01);
  syncScore();
  try{
   localStorage.setItem('skybound.sound',sound?'on':'off');
   localStorage.setItem('skybound.music',musicEnabled?'on':'off')
  }catch{}
 }
 speaker.onclick=()=>{sound=!sound;apply();tone(660)};
 music.onclick=()=>{musicEnabled=!musicEnabled;apply()};
 reflect()
}
