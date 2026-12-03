(function(){
'use strict';
const KEY='athlete-hq-stage-timer-v1';
const DATE='2026-11-30';
const config=()=>window.AthleteCatalog?.timerConfig()||(!state.demo&&currentDate()===DATE?{stages:window.AthleteCardio?.stages||[],unit:'minutes',prefix:'cardio:stage-run-',mode:'real',date:DATE}:null);
const timerIdentity=()=>{const c=config();return c?c.mode+':'+c.date:''};
let activeIdentity='';
const pretty=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const currentDate=()=>typeof date==='string'?date:'';
const appVisible=()=>!document.hidden;
let timer={index:-1,remaining:0,running:false,deadline:0,pausedForBackground:false};
let interval=null;
let lastCueSecond=null;
let cueEnabled=false,audioContext=null,audioWarn='',cueVolume=35;
try{
 cueEnabled=localStorage.getItem('athlete-hq-timer-cues')==='on';
 const savedPercent=localStorage.getItem('athlete-hq-timer-volume-percent');
 if(savedPercent!==null&&Number.isFinite(Number(savedPercent)))cueVolume=Math.min(100,Math.max(1,Math.round(Number(savedPercent))));
 else{
  const legacy=Number(localStorage.getItem('athlete-hq-timer-volume'));
  if(legacy>=0.06&&legacy<=0.28)cueVolume=Math.round(legacy/0.28*100);
 }
}catch(e){}
function setCues(flag){
 cueEnabled=!!flag;try{localStorage.setItem('athlete-hq-timer-cues',cueEnabled?'on':'off')}catch(e){}
 lastCueSecond=null;
 if(cueEnabled)initAudio();
 audioWarn='';cueStatus();
}
function setVolume(value){
 const n=Number(value);if(!Number.isFinite(n))return;
 cueVolume=Math.min(100,Math.max(1,Math.round(n)));
 try{localStorage.setItem('athlete-hq-timer-volume-percent',String(cueVolume))}catch(e){}
 cueStatus();
}
function cueStatus(){
 const el=document.getElementById('cardio-audio-status');
 if(el)el.textContent=audioWarn||(cueEnabled?'Countdown sounds enabled. Tap Test Beep to verify your iPhone audio and music mix.':'Countdown sounds off. Enable them, then tap Test Beep to hear a sample.');
 const mode=document.getElementById('timer-audio-mode');if(mode)mode.value=audioMode;
 const toggle=document.getElementById('cardio-audio-toggle');if(toggle)toggle.checked=cueEnabled;
 const volume=document.getElementById('cardio-audio-volume');if(volume)volume.value=String(cueVolume);
 const volumeLabel=document.getElementById('cardio-audio-volume-label');if(volumeLabel)volumeLabel.textContent=cueVolume+'%';
}
let audioMode='ambient';
try{if(localStorage.getItem('athlete-hq-audio-mode')==='playback')audioMode='playback'}catch(e){}
function setAudioMode(mode){audioMode=mode==='playback'?'playback':'ambient';try{localStorage.setItem('athlete-hq-audio-mode',audioMode)}catch(e){}if(cueEnabled)initAudio();cueStatus()}
function initAudio(){
 if(!cueEnabled)return null;
 try{
  // Ambient requests mixing instead of exclusive playback, when supported.
  if(navigator.audioSession){try{navigator.audioSession.type=audioMode}catch(e){}}
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context){audioWarn='Audio is not supported by this browser.';cueStatus();return null}
  if(!audioContext||audioContext.state==='closed')audioContext=new Context();
  if(audioContext.state!=='running'&&typeof audioContext.resume==='function'){
   // Call resume() directly in a user's tap handler (not in a deferred promise)
   const promise=audioContext.resume();
   if(promise&&typeof promise.catch==='function')promise.catch(()=>{audioWarn='iPhone blocked audio. Try Test Beep with the app open.';cueStatus()});
  }
  return audioContext;
 }catch(e){audioWarn='This browser could not start audio. Try opening Athlete HQ in Safari.';cueStatus();return null}
}
function playCue(test=false){
 if(!cueEnabled||!appVisible())return false;
 try{
  const ctx=audioContext;
  if(!ctx||ctx.state!=='running'){if(test){audioWarn='Sound is still blocked. Check Silent Mode, media volume and your audio output, then tap Test Beep again.';cueStatus()}return false}
  // Gentle onset plus broader gain range (1-100%) improves audibility over music.
  // Web Audio gain is capped below 1 for a non-clipping two-tone cue.
  const t=ctx.currentTime;
  const outputGain=0.012+0.63*Math.pow(cueVolume/100,1.25);
  for(const [frequency,gainRatio] of [[880,1],[1175,0.38]]){
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type='sine';osc.frequency.value=frequency;
   gain.gain.setValueAtTime(0.0001,t);
   gain.gain.exponentialRampToValueAtTime(Math.max(0.0002,outputGain*gainRatio),t+0.02);
   gain.gain.exponentialRampToValueAtTime(0.0001,t+0.20);
   osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+0.21);
  }
  if(test){audioWarn='Test beep sent. If you did not hear it, try turning off Silent Mode and adjusting your phone/media volume.';cueStatus()}
  return true;
 }catch(e){audioWarn='Audio could not play on this device.';cueStatus();return false}
}
function testSound(){
 if(!cueEnabled)setCues(true);
 audioWarn='';
 const ctx=initAudio();
 if(!ctx)return;
 if(ctx.state==='running'){playCue(true);return}
 // iOS may need a tap to unlock or resume audio; do not claim success if blocked.
 if(typeof ctx.resume==='function'){
  Promise.resolve(ctx.resume()).then(()=>playCue(true)).catch(()=>{audioWarn='iPhone blocked the sample. Check Silent Mode and tap Test Beep again.';cueStatus()});
 }else{audioWarn='Your browser did not enable sound.';cueStatus()}
}
function cueTick(){if(!timer.running||!cueEnabled||!appVisible())return;const s=Math.ceil(left()/1000),key=timer.index+':'+s;if(s>=1&&s<=5&&key!==lastCueSecond){lastCueSecond=key;playCue()}}
function centerStage(i){if(!canShow()||!appVisible())return;const target=document.getElementById('cardio-stage-'+i)||document.getElementById('cardio-timer-'+i);if(target&&typeof target.scrollIntoView==='function')target.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'})}

let externalRunning=false;
const anyRunning=()=>timer.running||externalRunning;
const anyVisible=()=>canShow()||externalRunning;
let wakeSentinel=null,wakeRequest=null,wakeGeneration=0,wakeState='off';
function wakeMessage(){
 const e=document.getElementById('cardio-screen-awake');
 if(!e)return;
 e.textContent= wakeState==='active'?'☀️ Screen kept awake while the timer runs.':
 wakeState==='requesting'?'⏳ Requesting permission to keep the screen awake…':
 wakeState==='unsupported'?'⚠️ This iPhone/browser cannot keep the screen awake from the app. Your timer may pause if the screen locks.':
 wakeState==='denied'?'⚠️ iPhone did not allow screen awake mode. Check Low Power Mode, keep the app visible, and try again.':
 wakeState==='released'?'⚠️ Screen awake mode was interrupted by iOS. Keep the app open and check the countdown.':
 anyRunning()?'☀️ Timer active. Checking screen awake availability…':'Screen awake mode is off while the timer is paused.';
}
function releaseWake(){
 ++wakeGeneration;
 const previous=wakeSentinel;
 wakeSentinel=null;wakeState='off';
 if(previous&&typeof previous.release==='function')Promise.resolve(previous.release()).catch(()=>{});
 wakeMessage();
}
function acquireWake(){
 if(!anyRunning()||!anyVisible()||!appVisible())return;
 if(!navigator.wakeLock||typeof navigator.wakeLock.request!=='function'){
  wakeState='unsupported';wakeMessage();return;
 }
 if(wakeSentinel&&!wakeSentinel.released){wakeState='active';wakeMessage();return}
 if(wakeRequest)return;
 const generation=++wakeGeneration;wakeState='requesting';wakeMessage();
 const request=Promise.resolve().then(()=>navigator.wakeLock.request('screen')).then(sentinel=>{
  if(generation!==wakeGeneration||!anyRunning()||!anyVisible()||!appVisible()){
   if(sentinel&&typeof sentinel.release==='function')return Promise.resolve(sentinel.release()).catch(()=>{});
   return;
  }
  wakeSentinel=sentinel;wakeState='active';
  if(typeof sentinel.addEventListener==='function')sentinel.addEventListener('release',()=>{
   if(wakeSentinel!==sentinel)return;
   wakeSentinel=null;wakeState=anyRunning()?'released':'off';wakeMessage();
  });
 }).catch(()=>{if(generation===wakeGeneration)wakeState='denied'}).finally(()=>{
  if(wakeRequest===request)wakeRequest=null;
  wakeMessage();
 });
 wakeRequest=request;
}

function hydrateTimer(){
 const identity=timerIdentity();
 if(activeIdentity===identity)return;
 stopTick();releaseWake();activeIdentity=identity;
 timer={index:-1,remaining:0,running:false,deadline:0,pausedForBackground:false};
 if(!identity)return;
 try{let raw=sessionStorage.getItem(KEY+':'+identity);
  if(!raw&&identity==='real:'+DATE)raw=sessionStorage.getItem(KEY);
  const saved=JSON.parse(raw||'null');
  if(saved&&Number.isInteger(saved.index)&&saved.index>=0&&Number.isFinite(saved.remaining)&&saved.remaining>=0&&saved.index<stages().length){
   const running=!!saved.running&&Number.isFinite(saved.deadline)&&saved.deadline>0;
   timer={...timer,index:saved.index,remaining:saved.remaining,running,deadline:running?saved.deadline:0,pausedForBackground:!running&&(!!saved.running||!!saved.pausedForBackground)};
   if(running)beginTick();
  }
 }catch(e){}
}
function stages(){return config()?.stages||[]}
function ms(i){const c=config();return Number(stages()[i]?.[0]||0)*(c?.unit==='seconds'?1000:60000)}
function canShow(){return typeof state!=='undefined'&&!!config()&&typeof tab==='string'&&tab==='Workout'&&(!window.AthleteFlow||window.AthleteFlow.isWorkoutActive())}
function store(){try{if(activeIdentity)sessionStorage.setItem(KEY+':'+activeIdentity,JSON.stringify({index:timer.index,remaining:timer.remaining,running:timer.running,deadline:timer.deadline,pausedForBackground:timer.pausedForBackground}))}catch(e){}}
function left(){return timer.running?Math.max(0,timer.deadline-Date.now()):Math.max(0,timer.remaining)}
function selected(i){return timer.index===i}
function stopTick(){if(interval!==null){clearInterval(interval);interval=null}}
function beginTick(){stopTick();interval=setInterval(tick,250)}
function pause(background=false){
 if(!timer.running)return;
 timer.remaining=left();timer.running=false;timer.deadline=0;timer.pausedForBackground=background;stopTick();releaseWake();lastCueSecond=null;store();sync();
}
function start(i){
 hydrateTimer();if(!canShow()||!appVisible()||!Number.isInteger(i)||i<0||i>=stages().length)return;
 if(timer.running&&timer.index!==i)pause();
 if(timer.index!==i){timer.index=i;timer.remaining=ms(i)}
 else if(timer.remaining<=0){timer.remaining=ms(i)}
 timer.running=true;timer.pausedForBackground=false;
 timer.deadline=Date.now()+timer.remaining;
 lastCueSecond=null;initAudio();store();beginTick();acquireWake();sync();centerStage(i);
}
function toggle(i){
 hydrateTimer();if(!canShow())return;
 if(timer.index===i&&timer.running)pause();
 else start(i);
}
function reset(i){
 hydrateTimer();if(!canShow()||!Number.isInteger(i)||i<0||i>=stages().length)return;
 stopTick();releaseWake();lastCueSecond=null;
 timer={index:i,remaining:ms(i),running:false,deadline:0,pausedForBackground:false};
 store();sync();
}
function markComplete(i){
 if(!config())return;
 if(window.AthleteCatalog?.checkStage)window.AthleteCatalog.checkStage(i,true);
 else window.AthleteCardio?.check(i,true);
 const box=document.getElementById('cardio-stage-box-'+i);
 if(box)box.checked=true;
}
function tick(){
 hydrateTimer();if(!timer.running)return;
 if(!canShow()){pause(true);return}
 // iOS may suspend intervals while another app is visible. Keep the absolute
 // deadline, and settle any expired stages on return rather than freezing time.
 if(!appVisible()){store();return}
 let completed=0;
 while(timer.running&&timer.deadline<=Date.now()&&completed<stages().length){
  const done=timer.index,endedAt=timer.deadline;
  markComplete(done);completed++;
  const checks=typeof get==='function'?get().notes||{}:{};
  let next=-1;
  for(let i=done+1;i<stages().length;i++){if(checks[config().prefix+i]!=='yes'){next=i;break}}
  if(next===-1){
   stopTick();timer.index=done;timer.running=false;timer.remaining=0;timer.deadline=0;
   releaseWake();store();sync();
   const msg=document.getElementById('cardio-timer-notice');
   if(msg)msg.textContent='All timed stages finished. Review and save your workout log.';
   return;
  }
  timer.index=next;timer.remaining=ms(next);
  timer.deadline=endedAt+timer.remaining;
  timer.pausedForBackground=false;lastCueSecond=null;store();
 }
 timer.remaining=left();cueTick();store();sync();
 if(completed){centerStage(timer.index);acquireWake()}
}
function stage(i,block){
 hydrateTimer();const id='cardio-timer-'+i;
 const isCurrent=selected(i);
 const initial=isCurrent?left():ms(i);
 const label=isCurrent&&timer.running?'Pause':isCurrent&&timer.remaining<ms(i)?'Resume':'Start';
 return '<div class="timed-stage-controls" id="cardio-stage-'+i+'" data-timer-stage="'+i+'">'+
 '<div class="timed-stage-top"><span class="timed-stage-readout" id="'+id+'" role="timer" aria-live="off">'+pretty(initial)+'</span><span class="timed-stage-status" id="cardio-timer-status-'+i+'">'+(isCurrent?(timer.running?'Running':timer.pausedForBackground?'Paused when app was hidden':'Ready / paused'):'Ready')+'</span></div>'+
 '<div class="timed-stage-buttons"><button type="button" id="cardio-timer-play-'+i+'" class="timed-stage-main" onclick="AthleteTimer.toggle('+i+')">'+label+'</button><button type="button" onclick="AthleteTimer.reset('+i+')">Reset</button></div></div>';
}
function sync(){
 hydrateTimer();if(!canShow()){if(timer.running)pause(true);else if(wakeSentinel&&!externalRunning)releaseWake();cueStatus();return}
 for(let i=0;i<stages().length;i++){
  const readout=document.getElementById('cardio-timer-'+i);
  const button=document.getElementById('cardio-timer-play-'+i);
  const status=document.getElementById('cardio-timer-status-'+i);
  const wrapper=document.getElementById('cardio-stage-'+i);
  const active=selected(i);
  if(readout)readout.textContent=pretty(active?left():ms(i));
  if(button)button.textContent=active&&timer.running?'Pause':active&&timer.remaining<ms(i)&&timer.remaining>0?'Resume':'Start';
  if(status)status.textContent=active?(timer.running?'Running':timer.pausedForBackground?'Paused when app was hidden':timer.remaining===0?'Finished':'Ready / paused'):'Ready';
  if(wrapper)wrapper.classList.toggle('timed-stage-active',active);
 }
 const notice=document.getElementById('cardio-timer-notice');
 if(notice&&timer.pausedForBackground)notice.textContent='Timer paused because the app went into the background. Tap Resume when you are ready.';
 wakeMessage();cueStatus();
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){releaseWake();store();return}
 if(timer.running){tick();if(timer.running)acquireWake()}
 else sync();
 if(externalRunning)acquireWake();
});
window.addEventListener('pagehide',()=>{releaseWake();store()});
hydrateTimer();
function clearDemoDay(day){
 if(!state.demo||!/^\d{4}-\d{2}-\d{2}$/.test(day))return;
 const identity='demo:'+day;
 if(activeIdentity===identity){
  stopTick();releaseWake();lastCueSecond=null;
  timer={index:-1,remaining:0,running:false,deadline:0,pausedForBackground:false};
 }
 try{sessionStorage.removeItem(KEY+':'+identity)}catch(e){
  try{sessionStorage.setItem(KEY+':'+identity,'null')}catch(_){}
 }
 if(activeIdentity===identity)sync();
}
function externalWake(active){externalRunning=!!active;if(externalRunning){if(!wakeSentinel&&!wakeRequest&&wakeState!=='denied'&&wakeState!=='unsupported')acquireWake()}else if(!timer.running&&wakeSentinel)releaseWake();wakeMessage()}
window.AthleteTimer={setAudioMode,audioMode:()=>audioMode,externalWake,unlockAudio:initAudio,beep:playCue,stage,toggle,reset,clearDemoDay,sync,start,pause,setCues,setVolume,testSound,cueSettings:()=>cueEnabled,cueVolume:()=>cueVolume,debug:{get:()=>({...timer,remaining:left()}),tick,pause,cueTick,centerStage}};
if(typeof render==='function')render();
})();