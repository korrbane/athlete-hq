(function(){
'use strict';
/*
 * Athlete HQ workout catalog (v1)
 * Add future sessions here instead of rewriting the guided workout UI.
 * kind: 'timed' or 'strength'; stages use seconds for test sessions.
 * Demo definitions never write to Real Mode records.
 */
const demoDays={'2026-12-10':{emoji:'🧪📋',title:'Integrated Plan & Logging',type:'Fictional session',focus:'Compare planned and actual results in one place.',detail:'Software preview only. All targets are fictional.',kind:'strength',exercises:['Dumbbell curl','Seated cable row','Leg extension']}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function definition(){return state.demo?demoDays[date]||null:null}
function timerConfig(){
 const def=definition();
 if(['timed','mixed'].includes(def?.kind))return {stages:def.stages,unit:def.unit||'minutes',prefix:def.prefix,mode:'demo',date};
 if(!state.demo&&date==='2026-11-30'&&window.AthleteCardio?.stages)
  return {stages:window.AthleteCardio.stages,unit:'minutes',prefix:'cardio:stage-run-',mode:'real',date};
 return null;
}
function checkStage(i,done){
 const cfg=timerConfig();
 if(!cfg||!Number.isInteger(i)||i<0||i>=cfg.stages.length)return;
 if(cfg.mode==='real'){window.AthleteCardio?.check(i,done);return}
 const rec=record();rec.notes=rec.notes||{};rec.notes[cfg.prefix+i]=done?'yes':'no';save();
 const count=cfg.stages.filter((_,n)=>rec.notes[cfg.prefix+n]==='yes').length;
 const countEl=document.getElementById('cardio-count');if(countEl)countEl.textContent=count+' / '+cfg.stages.length+' stages recorded';
}
function timedView(def){
 const cfg=timerConfig();if(!cfg)return '';
 const notes=get().notes||{},count=cfg.stages.filter((_,i)=>notes[cfg.prefix+i]==='yes').length;
 const timer=window.AthleteTimer;
 return '<section class="demo-test-banner"><span class="pill">🧪 DEMO · FICTIONAL RUNNING</span><h3>15-second interval test</h3><p>Two short simulated stages test countdown and automatic next-stage behavior in 30 seconds. Nothing here is a real workout prescription.</p></section>'+
 '<section><h3>Timed workout stages</h3><small>Start a 15-second interval; its box checks itself and the next stage starts. Pause and Reset work as on Real Mode.</small>'+
 '<div class="cardio-sound-settings"><label class="cardio-sound-toggle"><input type="checkbox" id="cardio-audio-toggle" '+(timer?.cueSettings()?'checked ':'')+'onchange="AthleteTimer.setCues(this.checked)"><span><b>🔔 Gentle five-second countdown</b><small>Turn on to test five soft beeps at 5, 4, 3, 2, 1 seconds.</small></span></label><div class="cardio-sound-actions"><button type="button" onclick="AthleteTimer.testSound()">🔊 Test Beep</button><label for="cardio-audio-volume">Volume <b id="cardio-audio-volume-label">35%</b></label><input id="cardio-audio-volume" type="range" min="1" max="100" step="1" value="35" oninput="AthleteTimer.setVolume(this.value)"></div><small id="cardio-audio-status" class="cardio-audio-caption" role="status" aria-live="polite">Turn on the countdown sound and tap Test Beep. On iPhone, check Silent Mode and media volume if you do not hear it.</small></div>'+
 '<div class="cardio-progress" id="cardio-count">'+count+' / '+cfg.stages.length+' stages recorded</div>'+
 cfg.stages.map((stage,i)=>'<div class="cardio-step-card"><label class="cardio-step"><input type="checkbox" id="cardio-stage-box-'+i+'" '+(notes[cfg.prefix+i]==='yes'?'checked ':'')+'onchange="AthleteCatalog.checkStage('+i+',this.checked)"><span><b>'+(i+1)+'. '+esc(stage[1])+' · 15 sec</b><small>'+esc(stage[2])+'</small></span></label>'+(timer?.stage(i,stage)||'')+'</div>').join('')+
 '<p class="cardio-timer-hint" id="cardio-timer-notice">Try switching apps while the timer runs; the countdown catches up when you come back.</p>'+
 '<p class="cardio-timer-hint" id="cardio-screen-awake" role="status" aria-live="polite">The app will request that the screen stay on while the timer is visible.</p></section>'+
 '<section><h3>Log fictional cardio results</h3><div class="cardio-log-grid">'+
 [['minutes','Minutes completed','2.5'],['effort','Effort rating (0–10)','5'],['distance','Distance (optional)','0.2']].map(([key,title,placeholder])=>'<div><label for="demo-cardio-'+key+'">'+title+'</label><input type="number" id="demo-cardio-'+key+'" step="0.1" min="0" '+(key==='effort'?'max="10" ':'')+'placeholder="'+placeholder+'" value="'+esc(notes['cardio:'+key]||'')+'" oninput="AthleteCatalog.input(\''+key+'\',this.value)"></div>').join('')+
 '</div><label for="demo-cardio-notes">Notes (fictional)</label><textarea id="demo-cardio-notes" rows="2" oninput="AthleteCatalog.input(\'notes\',this.value)">'+esc(notes['cardio:notes']||'')+'</textarea></section>';
}
function input(key,value){if(!state.demo||!definition()||!['timed','mixed'].includes(definition().kind))return;const rec=record();rec.notes=rec.notes||{};rec.notes['cardio:'+key]=String(value).slice(0,400);save()}

const rests=new Map();
function clock(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function remaining(r){return r.end?Math.max(0,Math.ceil((r.end-Date.now())/1000)):r.left}
function restCard(j,seconds){const r=rests.get(j)||{total:seconds,left:seconds,end:0};rests.set(j,r);return '<div class="integrated-rest timer-polished" id="ir-card-'+j+'"><div><small>REST TIMER</small><strong id="ir-time-'+j+'">'+clock(remaining(r))+'</strong></div><div class="integrated-rest-actions"><button type="button" id="ir-start-'+j+'" onclick="AthleteCatalog.restToggle('+j+')">'+(r.end?'Pause':'Start')+'</button><button type="button" onclick="AthleteCatalog.restReset('+j+')">Reset</button></div><small id="ir-status-'+j+'" role="status">'+(r.end?'Running':'Ready')+'</small></div>'}
function refreshRest(j){const r=rests.get(j);if(!r)return;const n=remaining(r);if(r.end&&n>=1&&n<=5&&r.lastCue!==n&&!document.hidden){r.lastCue=n;window.AthleteTimer?.beep()}if(r.end&&n===0){r.end=0;r.left=0}const el=document.getElementById('ir-time-'+j);if(el)el.textContent=clock(n);const b=document.getElementById('ir-start-'+j);if(b)b.textContent=r.end?'Pause':n===0?'Restart':n===r.total?'Start':'Resume';const s=document.getElementById('ir-status-'+j);if(s)s.textContent=r.end?'Running':n===0?'Rest complete':n===r.total?'Ready':'Paused'}
function restToggle(j){if(!state.demo||!definition())return;const r=rests.get(j);if(!r)return;if(r.end){r.left=remaining(r);r.end=0}else{if(!r.left)r.left=r.total;r.end=Date.now()+r.left*1000;r.lastCue=null;window.AthleteTimer?.unlockAudio();document.getElementById('ir-card-'+j)?.scrollIntoView({behavior:'smooth',block:'center'});window.AthleteTimer?.externalWake(true)}refreshRest(j)}
function restReset(j){if(!state.demo)return;const r=rests.get(j);if(r){r.end=0;r.left=r.total;r.lastCue=null;refreshRest(j)}}
setInterval(()=>{if(!state.demo){rests.clear();window.AthleteTimer?.externalWake(false);return}const active=tab==='Workout'&&(!window.AthleteFlow||window.AthleteFlow.isWorkoutActive());for(const [j,r] of rests){if(!active&&r.end){r.left=remaining(r);r.end=0}refreshRest(j)}window.AthleteTimer?.externalWake(active&&[...rests.values()].some(r=>r.end))},250);
function historyCard(name){const p=previous(name);return '<div class="integrated-history"><div class="integrated-kicker">↶ PREVIOUS PERFORMANCE</div>'+(p?'<small>'+esc(p.d)+'</small><div class="integrated-history-rows">'+p.sets.map((s,i)=>'<div><small>Set '+(i+1)+'</small><b>'+esc(s.w)+' lb</b><span>'+esc(s.r)+' reps</span></div>').join('')+'</div>':'<p>No previous sample recorded.</p>')+'</div>'}

const plans=[{name:'Dumbbell curl',sets:2,reps:8,weight:10,rest:60},{name:'Seated cable row',sets:3,targets:[{weight:20,reps:10,rest:60},{weight:25,reps:8,rest:90},{weight:30,reps:6,rest:120}]},{name:'Leg extension',sets:2,reps:8,weight:15,rest:45}];
const total=plans.reduce((n,p)=>n+p.sets,0);
function planCard(p,j){const cells=values=>'<div class="integrated-targets">'+values.map(([v,l])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')+'</div>';return '<div class="integrated-plan"><div class="integrated-kicker">📋 YOUR PLAN · DEMO</div>'+(p.targets?'<h4>'+p.sets+' sets · Variable weight</h4>'+p.targets.map((t,i)=>'<div class="integrated-variable"><small>SET '+(i+1)+'</small>'+cells([[t.weight+' lb','Weight'],[t.reps,'Reps'],[clock(t.rest),'Rest']])+'</div>').join(''):cells([[p.sets,'Sets'],[p.reps,'Reps'],[p.weight+' lb','Weight'],[p.rest+' sec','Rest']])+restCard(j*100,p.rest))+'</div>'}
function restSettings(){const t=window.AthleteTimer;return '<section class="timer-preferences"><div class="integrated-kicker">🔔 TIMER AUDIO</div><h3>Sound & screen</h3><label class="timer-switch"><span><b>Countdown cues</b><small>Final five seconds</small></span><input type="checkbox" id="cardio-audio-toggle" '+(t?.cueSettings()?'checked':'')+' onchange="AthleteTimer.setCues(this.checked)"></label><div class="timer-volume"><label for="cardio-audio-volume">Volume <b id="cardio-audio-volume-label">'+(t?.cueVolume()||35)+'%</b></label><input type="range" id="cardio-audio-volume" min="1" max="100" value="'+(t?.cueVolume()||35)+'" oninput="AthleteTimer.setVolume(this.value)"></div><label for="timer-audio-mode">Audio priority</label><select id="timer-audio-mode" onchange="AthleteTimer.setAudioMode(this.value)"><option value="ambient" '+(t?.audioMode()!=='playback'?'selected':'')+'>Mix with music</option><option value="playback" '+(t?.audioMode()==='playback'?'selected':'')+'>Silent Mode playback</option></select><small>Music mixing may respect Silent Mode. Playback mode may interrupt other audio on iOS.</small><button class="timer-test" type="button" onclick="AthleteTimer.testSound()">♪ Test countdown sound</button><small id="cardio-audio-status"></small><div class="timer-awake"><small id="cardio-screen-awake">Screen awake mode activates with a running timer.</small></div></section>'}
function liftView(def){
 const rec=get(),notes=rec.notes||{};
 const count=plans.reduce((n,p)=>n+(rec.sets[p.name]||[]).filter(s=>s.w!==''&&s.r!==''&&s.w!=null&&s.r!=null).length,0);
 return '<section class="demo-test-banner"><span class="pill">🧪 FICTIONAL TARGETS</span><h3>Integrated Plan & Logging</h3><p>Compare sample planned values with your fictional actual results. No physical activity is needed.</p><b id="integrated-count">'+count+' / '+total+' entries logged</b></section>'+restSettings()+plans.map((p,j)=>'<section class="integrated-exercise"><small>EXERCISE '+(j+1)+' / '+plans.length+'</small><h3>'+esc(exerciseDisplayName(p.name))+'</h3>'+planCard(p,j)+historyCard(p.name)+'<h4 class="integrated-log-title">Actual results</h4><small>Record what was completed, not the target.</small><div class="set"><small>Set</small><small>Actual lb</small><small>Actual reps</small></div>'+Array.from({length:Math.max(p.sets,(rec.sets[p.name]||[]).length)},(_,i)=>(p.targets?.[i]?'<div class="integrated-actual-set"><small>Set '+(i+1)+' · Target '+p.targets[i].weight+' lb × '+p.targets[i].reps+'</small>':'')+'<div class="set"><span>'+(i+1)+'</span><input type="number" min="0" step="0.5" aria-label="Actual weight" value="'+esc(rec.sets[p.name]?.[i]?.w)+'" oninput="AthleteCatalog.actual('+j+','+i+',\'w\',this.value)"><input type="number" min="0" step="1" aria-label="Actual repetitions" value="'+esc(rec.sets[p.name]?.[i]?.r)+'" oninput="AthleteCatalog.actual('+j+','+i+',\'r\',this.value)"></div>'+(p.targets?.[i]?restCard(j*100+i+1,p.targets[i].rest)+'</div>':'')).join('')+'<label>Result status</label><select onchange="note(\'integrated:status:'+j+'\',this.value)">'+['Not recorded','Completed as planned','Modified','Skipped'].map(v=>'<option '+(notes['integrated:status:'+j]===v?'selected':'')+'>'+v+'</option>').join('')+'</select><label>Session notes</label><textarea oninput="note(\''+p.name+'\',this.value)">'+esc(notes[p.name])+'</textarea></section>').join('');
}
function actual(j,i,k,v){if(!state.demo||!definition())return;const name=definition().exercises[j];if(!name)return;setval(name,i,k,v);const count=definition().exercises.reduce((n,name)=>n+(get().sets[name]||[]).filter(s=>s.w!==''&&s.r!==''&&s.w!=null&&s.r!=null).length,0);const el=document.getElementById('integrated-count');if(el)el.textContent=count+' / '+total+' entries logged';}

function view(){const def=definition();if(!def)return '';return def.kind==='mixed'?timedView(def)+ '<section><h3>Fictional strength & core entries</h3><p>Enter sample values only. For plank, use the reps field as seconds.</p></section>'+def.exercises.map(name=>exercise(name)).join('')+restWidget()+sprint():def.kind==='timed'?timedView(def):liftView(def)}
function picker(){
 if(!state.demo)return '';
 return '<section class="demo-day-selector"><h3>🧪 Feature demo</h3><p>One fictional test session. Your Real Mode workouts are unaffected.</p><div class="demo-day-buttons">'+
 Object.entries(demoDays).map(([d,item])=>'<button type="button" class="'+(date===d?'demo-selected':'')+'" onclick="AthleteCatalog.choose(\''+d+'\')">'+item.emoji+' '+esc(item.title)+'<small>'+esc(d)+'</small></button>').join('')+'</div></section>';
}
function choose(d){if(!state.demo||!demoDays[d])return;window.AthleteTimer?.pause?.();date=d;window.AthleteFlow?.leave?.('Workout');tab='Workout';render()}
window.AthleteCatalog={demoDate:'2026-12-10',demoDays,definition,timerConfig,checkStage,input,view,picker,choose,actual,restToggle,restReset};
})();