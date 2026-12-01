(function(){
'use strict';
const SESSION_DATE='2026-11-30';
const STAGES=[
 [6,'Easy jog warm-up','Comfortable light jogging to gradually settle your breathing. Do not start fast.'],
 [2,'Controlled run 1','Steady running effort around 6/10, not a sprint.'],
 [2,'Easy jog recovery 1','Return to a relaxed jogging pace.'],
 [2,'Controlled run 2','Smooth running effort around 6–7/10 if you feel stable.'],
 [2,'Easy jog recovery 2','Relaxed jog, breathing should settle.'],
 [2,'Controlled run 3','Controlled 6–7/10 run only if breathing and balance feel good.'],
 [2,'Easy jog recovery 3','Very easy jog.'],
 [2,'Controlled run 4','Last controlled 6–7/10 run; no final sprint.'],
 [2,'Easy jog recovery 4','Recover with comfortable jogging.'],
 [3,'Cool-down jog','Very light jog, slowing down progressively.']
];
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function current(){return get().notes||{}}
function input(k,value){if(state.demo)return;record().notes['cardio:'+k]=String(value).slice(0,400);save()}
function check(i,value){input('stage-run-'+i,value?'yes':'no');const el=document.getElementById('cardio-count');if(el)el.textContent=STAGES.filter((_,n)=>current()['cardio:stage-run-'+n]==='yes').length+' / '+STAGES.length+' stages recorded'}
function status(d){return d===SESSION_DATE?'cardio':null}
function view(d){
 if(d!==SESSION_DATE||state.demo)return '';
 const notes=current();
 const guided=!!window.AthleteFlow?.isWorkoutActive();
 return (guided?'':'<section class="cardio-hero"><span class="pill">🏃 REAL MODE · RETURN TO RUNNING</span><h2>Return to Running 01</h2><p>Running intervals · 25 minutes · controlled RPE 6–7/10</p><div class="cardio-metrics"><span>🕒 25 minutes</span><span>🏃 Running intervals</span><span>✋ No gripping</span></div></section>'+
 '<section class="caution"><b>Only perform this if your treating clinician has specifically cleared running with your healing hand.</b><p>Running increases the risk of falls and aggravating a healing hand. If you are only cleared for walking or have not been cleared for running, do not perform this session. Avoid sprinting, all-out effort, weights, and gripping treadmill rails. Stop for pain, swelling, dizziness, poor balance, or feeling unwell. You can still test the logging interface without exercising.</p></section>'+
 '<section><h3>If it feels too easy</h3><p>This version replaces walking with easy jogging and four short controlled running intervals, with jogging between them. The harder efforts should feel challenging but repeatable (6–7/10), not maximal. Because it is your first run back, do not add extra intervals or sprint at the end. If your running form or balance deteriorates, reduce the intensity or end the session.</p></section>')+
 '<section><h3>Timed workout stages</h3><small>Each stage has Start, Pause, and Reset. On completion it checks off and starts the next stage. For software-only testing, use fictional entries.</small><div class="cardio-sound-settings"><label class="cardio-sound-toggle"><input type="checkbox" id="cardio-audio-toggle" '+(window.AthleteTimer?.cueSettings()?"checked ":"")+'onchange="AthleteTimer.setCues(this.checked)"><span><b>🔔 Gentle five-second countdown</b><small>Optional soft beeps at 5, 4, 3, 2, 1. Off by default.</small></span></label><div class="cardio-sound-actions"><button type="button" onclick="AthleteTimer.testSound()">🔊 Test Beep</button><label for="cardio-audio-volume">Volume <b id="cardio-audio-volume-label">35%</b></label><input id="cardio-audio-volume" type="range" min="1" max="100" step="1" value="35" oninput="AthleteTimer.setVolume(this.value)"></div><small id="cardio-audio-status" class="cardio-audio-caption" role="status" aria-live="polite">Turn on the countdown sound and tap Test Beep. On iPhone, check Silent Mode and media volume if you do not hear it.</small></div><div class="cardio-progress" id="cardio-count">'+STAGES.filter((_,n)=>notes['cardio:stage-run-'+n]==='yes').length+' / '+STAGES.length+' stages recorded</div>'+
 STAGES.map((b,i)=>'<div class="cardio-step-card"><label class="cardio-step"><input type="checkbox" id="cardio-stage-box-'+i+'" '+(notes['cardio:stage-run-'+i]==='yes'?'checked ':'')+'onchange="AthleteCardio.check('+i+',this.checked)"><span><b>'+(i+1)+'. '+safe(b[1])+' · '+b[0]+' min</b><small>'+safe(b[2])+'</small></span></label>'+(window.AthleteTimer?.stage(i,b)||'')+'</div>').join('')+'<p class="cardio-timer-hint" id="cardio-timer-notice">Start any stage to begin its timer. When it ends, the stage checks off and the next timer begins automatically. Pause or reset at any time. Timers pause if you leave or lock the app.</p><p class="cardio-timer-hint" id="cardio-screen-awake" role="status" aria-live="polite">Screen awake mode activates automatically when a timer starts, if your phone supports it.</p></section>'+
 '<section><h3>Log your session</h3><small>Fields save automatically to Real Mode. Use Notes to label fictional software tests.</small><div class="cardio-log-grid">'+
 [['minutes','Minutes completed','number','25'],['effort','Effort (RPE 0–10)','number','6'],['distance','Distance in miles (optional)','number','1.2']].map(([k,title,type,placeholder])=>'<div><label for="cardio-'+k+'">'+safe(title)+'</label><input id="cardio-'+k+'" type="'+type+'" min="0" max="'+(k==='effort'?'10':'120')+'" step="0.1" inputmode="decimal" value="'+safe(notes['cardio:'+k]||'')+'" placeholder="'+placeholder+'" oninput="AthleteCardio.input(\''+k+'\',this.value)"></div>').join('')+
 '<div><label for="cardio-feeling">How was the effort?</label><select id="cardio-feeling" onchange="AthleteCardio.input(\'feeling\',this.value)"><option value="">Select</option>'+
 ['Comfortable','Challenging but controlled','Too hard','Stopped early'].map(v=>'<option'+(notes['cardio:feeling']===v?' selected':'')+'>'+safe(v)+'</option>').join('')+'</select></div></div>'+
 '<label for="cardio-notes">Notes / symptoms</label><textarea id="cardio-notes" rows="3" placeholder="Breathing, hand symptoms, balance, and how you felt" oninput="AthleteCardio.input(\'notes\',this.value)">'+safe(notes['cardio:notes']||'')+'</textarea></section>'+
 (window.AthleteFlow?.isWorkoutActive()?'':(window.AthleteCloud?.saveWidget()||'<section><button class="primary" onclick="save()">Save workout locally</button></section>'));
}
function planTitle(d){return d===SESSION_DATE?'Return to Running 01 · clearance needed':null}
function progress(){if(state.demo)return '';const rows=Object.keys(state.real||{}).filter(d=>Object.keys(state.real[d]?.notes||{}).some(k=>k.startsWith('cardio:'))).sort().reverse();return '<section><h3>🚶 Cardio history</h3>'+(rows.length?rows.map(d=>'<p><b>'+safe(d)+'</b> · '+safe(state.real[d].notes['cardio:minutes']||'—')+' min · effort '+safe(state.real[d].notes['cardio:effort']||'—')+'/10</p>').join(''):'<p>No cardio results yet.</p>')+'</section>'}
window.AthleteCardio={status,view,input,check,progress,planTitle,stages:STAGES};
if(typeof render==='function')render();
})();