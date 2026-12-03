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
function liftView(def){
 const plans=[{name:'Dumbbell curl',sets:2,reps:8,weight:10,rest:60},{name:'Seated cable row',sets:2,reps:10,weight:25,rest:60},{name:'Leg extension',sets:2,reps:8,weight:15,rest:60}];
 const rec=get(),notes=rec.notes||{};
 const count=plans.reduce((n,p)=>n+(rec.sets[p.name]||[]).filter(s=>s.w!==''&&s.r!==''&&s.w!=null&&s.r!=null).length,0);
 return '<section class="demo-test-banner"><span class="pill">🧪 FICTIONAL TARGETS</span><h3>Integrated Plan & Logging</h3><p>Compare sample planned values with your fictional actual results. No physical activity is needed.</p><b id="integrated-count">'+count+' / 6 entries logged</b></section>'+plans.map((p,j)=>'<section><small>EXERCISE '+(j+1)+' / '+plans.length+'</small><h3>'+esc(exerciseDisplayName(p.name))+'</h3><div class="cardio-step-card"><b>Sample plan</b><p>'+p.sets+' sets · '+p.reps+' reps · '+p.weight+' lb · '+p.rest+' sec rest</p><small>Illustrative data, not a personal training prescription.</small></div><p><b>Previous result:</b> '+esc(previous(p.name)?.sets?.map(s=>s.w+' lb × '+s.r).join(' / ')||'No previous sample')+'</p><div class="set"><small>Set</small><small>Actual lb</small><small>Actual reps</small></div>'+Array.from({length:Math.max(p.sets,(rec.sets[p.name]||[]).length)},(_,i)=>'<div class="set"><span>'+(i+1)+'</span><input type="number" min="0" step="0.5" aria-label="Actual weight" value="'+esc(rec.sets[p.name]?.[i]?.w)+'" oninput="AthleteCatalog.actual('+j+','+i+',\'w\',this.value)"><input type="number" min="0" step="1" aria-label="Actual repetitions" value="'+esc(rec.sets[p.name]?.[i]?.r)+'" oninput="AthleteCatalog.actual('+j+','+i+',\'r\',this.value)"></div>').join('')+'<label>Result status</label><select onchange="note(\'integrated:status:'+j+'\',this.value)">'+['Not recorded','Completed as planned','Modified','Skipped'].map(v=>'<option '+(notes['integrated:status:'+j]===v?'selected':'')+'>'+v+'</option>').join('')+'</select><label>Session notes</label><textarea oninput="note(\''+p.name+'\',this.value)">'+esc(notes[p.name])+'</textarea></section>').join('')+'<section><h3>Session review</h3><p>Original sample targets remain unchanged when you log actual results.</p><button onclick="render()">Refresh summary</button></section>';
}
function actual(j,i,k,v){if(!state.demo||!definition())return;const name=definition().exercises[j];if(!name)return;setval(name,i,k,v);const count=definition().exercises.reduce((n,name)=>n+(get().sets[name]||[]).filter(s=>s.w!==''&&s.r!==''&&s.w!=null&&s.r!=null).length,0);const el=document.getElementById('integrated-count');if(el)el.textContent=count+' / 6 entries logged';}

function view(){const def=definition();if(!def)return '';return def.kind==='mixed'?timedView(def)+ '<section><h3>Fictional strength & core entries</h3><p>Enter sample values only. For plank, use the reps field as seconds.</p></section>'+def.exercises.map(name=>exercise(name)).join('')+restWidget()+sprint():def.kind==='timed'?timedView(def):liftView(def)}
function picker(){
 if(!state.demo)return '';
 return '<section class="demo-day-selector"><h3>🧪 Feature demo</h3><p>One fictional test session. Your Real Mode workouts are unaffected.</p><div class="demo-day-buttons">'+
 Object.entries(demoDays).map(([d,item])=>'<button type="button" class="'+(date===d?'demo-selected':'')+'" onclick="AthleteCatalog.choose(\''+d+'\')">'+item.emoji+' '+esc(item.title)+'<small>'+esc(d)+'</small></button>').join('')+'</div></section>';
}
function choose(d){if(!state.demo||!demoDays[d])return;window.AthleteTimer?.pause?.();date=d;window.AthleteFlow?.leave?.('Workout');tab='Workout';render()}
window.AthleteCatalog={demoDate:'2026-12-10',demoDays,definition,timerConfig,checkStage,input,view,picker,choose,actual};
})();