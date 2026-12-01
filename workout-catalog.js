(function(){
'use strict';
/*
 * Athlete HQ workout catalog (v1)
 * Add future sessions here instead of rewriting the guided workout UI.
 * kind: 'timed' or 'strength'; stages use seconds for test sessions.
 * Demo definitions never write to Real Mode records.
 */
const demoDays={
 '2026-12-01':{
  emoji:'🏋️💪',title:'Strength Lab · Demo',type:'Strength & technique test',
  focus:'Practice sets, weights, reps, rest controls, and saving fictional results.',
  detail:'Software-only lifting example: enter made-up numbers to test the logging workflow. This is not an exercise prescription.',
  kind:'strength',
  exercises:['Bench press','Squat','Seated cable row','Leg curl','Calf raise']
 },
 '2026-12-02':{
  emoji:'🏃⚡',title:'Return to Running · Demo',type:'Running interval timer test',
  focus:'Test a full running-session flow with 15-second intervals and the final five-second sound cues.',
  detail:'These 15-second segments simulate the real running plan so you can try prep, timers, audio, and completion without exercising.',
  kind:'timed',unit:'seconds',prefix:'demo:stage-run-',
  stages:[
   [15,'Easy jog warm-up','Fictional test interval; no running required'],
   [15,'Controlled run 1','Simulated running effort'],
   [15,'Easy jog recovery 1','Simulated easy interval'],
   [15,'Controlled run 2','Simulated running effort'],
   [15,'Easy jog recovery 2','Simulated easy interval'],
   [15,'Controlled run 3','Simulated running effort'],
   [15,'Easy jog recovery 3','Simulated easy interval'],
   [15,'Controlled run 4','Simulated running effort'],
   [15,'Easy jog recovery 4','Simulated easy interval'],
   [15,'Cool-down jog','Simulated cool-down']
  ]
 }
};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function definition(){return state.demo?demoDays[date]||null:null}
function timerConfig(){
 const def=definition();
 if(def?.kind==='timed')return {stages:def.stages,unit:def.unit||'minutes',prefix:def.prefix,mode:'demo',date};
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
 return '<section class="demo-test-banner"><span class="pill">🧪 DEMO · FICTIONAL RUNNING</span><h3>15-second interval test</h3><p>Ten short simulated stages let you test the full countdown and automatic next-stage behavior in under three minutes. Nothing here is a real workout prescription.</p></section>'+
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
function input(key,value){if(!state.demo||!definition()||definition().kind!=='timed')return;const rec=record();rec.notes=rec.notes||{};rec.notes['cardio:'+key]=String(value).slice(0,400);save()}
function liftView(def){
 return '<section class="demo-test-banner"><span class="pill">🧪 DEMO · FICTIONAL LIFTING</span><h3>Lift day test</h3><p>Practice logging fictional weight and repetitions, checking the demo checklist, and saving the day. Do not perform these lifts while recovering unless medically cleared.</p></section>'+
 stepChecklist()+def.exercises.map(name=>exercise(name)).join('')+restWidget()+sprint();
}
function view(){const def=definition();if(!def)return '';return def.kind==='timed'?timedView(def):liftView(def)}
function picker(){
 if(!state.demo)return '';
 return '<section class="demo-day-selector"><h3>🧪 Demo workout days</h3><p>Choose a fictional test session. Your Real Mode workouts are unaffected.</p><div class="demo-day-buttons">'+
 Object.entries(demoDays).map(([d,item])=>'<button type="button" class="'+(date===d?'demo-selected':'')+'" onclick="AthleteCatalog.choose(\''+d+'\')">'+item.emoji+' '+esc(item.kind==='timed'?'Run timers · 15 sec':'Lift & log')+'<small>'+esc(d)+'</small></button>').join('')+'</div></section>';
}
function choose(d){if(!state.demo||!demoDays[d])return;window.AthleteTimer?.pause?.();date=d;window.AthleteFlow?.leave?.('Workout');tab='Workout';render()}
window.AthleteCatalog={demoDays,definition,timerConfig,checkStage,input,view,picker,choose};
})();