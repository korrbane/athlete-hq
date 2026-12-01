(function(){
'use strict';
const SESSION_DATE='2026-11-30';
const STAGES=[
 [5,'Warm-up','Easy, flat treadmill walking. Settle into a comfortable pace.'],
 [5,'Brisk walk 1','Walk firmly at moderate effort; use a gentle incline if comfortable and cleared.'],
 [2,'Easy recovery 1','Lower the incline and settle your breathing.'],
 [5,'Brisk walk 2','Return to brisk walking, a small pace or incline increase only if stable.'],
 [2,'Easy recovery 2','Easy, flat walking. Check how your hand and balance feel.'],
 [6,'Brisk finish','Sustained brisk walking at controlled 5–6/10 effort; no sprinting.'],
 [5,'Cool-down','Gradually reduce speed and incline to an easy walk.']
];
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function current(){return get().notes||{}}
function input(k,value){if(state.demo)return;record().notes['cardio:'+k]=String(value).slice(0,400);save()}
function check(i,value){input('stage-'+i,value?'yes':'no');const el=document.getElementById('cardio-count');if(el)el.textContent=STAGES.filter((_,n)=>current()['cardio:stage-'+n]==='yes').length+' / 7 stages recorded'}
function status(d){return d===SESSION_DATE?'cardio':null}
function view(d){
 if(d!==SESSION_DATE||state.demo)return '';
 const notes=current();
 return '<section class="cardio-hero"><span class="pill">🚶 REAL MODE · STARTER CARDIO</span><h2>Cardio Comeback 01</h2><p>Incline walking · 30 minutes · aim for RPE 5–6 out of 10</p><div class="cardio-metrics"><span>🕒 30 minutes</span><span>🌿 More sustained brisk walking</span><span>✋ No gripping</span></div></section>'+
 '<section class="caution"><b>Only perform this if your treating clinician has cleared treadmill cardio.</b><p>A healing hand can still be injured by a fall. Avoid running, sprinting, weights, or gripping the rails. Stop if you feel unwell or your hand hurts or swells. You can test the app using imaginary entries without exercising.</p></section>'+
 '<section><h3>If it feels too easy</h3><p>This version increases brisk-walking time from 11 to 16 minutes and total time from 25 to 30 minutes. Keep the harder parts at a controlled 5–6/10 effort. If you are steady and have medical clearance, choose a small increase in pace OR incline, not both. Do not chase exhaustion, run, or sprint on this first session back. If symptoms appear or you feel unsteady, return to easy walking or stop.</p></section>'+ '<section><h3>Cardio stages</h3><small>Check each stage once completed. For software-only testing, use fictional entries.</small><div class="cardio-progress" id="cardio-count">'+STAGES.filter((_,n)=>notes['cardio:stage-'+n]==='yes').length+' / 7 stages recorded</div>'+
 STAGES.map((b,i)=>'<label class="cardio-step"><input type="checkbox" '+(notes['cardio:stage-'+i]==='yes'?'checked ':'')+'onchange="AthleteCardio.check('+i+',this.checked)"><span><b>'+(i+1)+'. '+safe(b[1])+' · '+b[0]+' min</b><small>'+safe(b[2])+'</small></span></label>').join('')+'</section>'+
 '<section><h3>Log your session</h3><small>Fields save automatically to Real Mode. Use Notes to label fictional software tests.</small><div class="cardio-log-grid">'+
 [['minutes','Minutes completed','number','30'],['effort','Effort (RPE 0–10)','number','5'],['distance','Distance in miles (optional)','number','1.2']].map(([k,title,type,placeholder])=>'<div><label for="cardio-'+k+'">'+safe(title)+'</label><input id="cardio-'+k+'" type="'+type+'" min="0" max="'+(k==='effort'?'10':'120')+'" step="0.1" inputmode="decimal" value="'+safe(notes['cardio:'+k]||'')+'" placeholder="'+placeholder+'" oninput="AthleteCardio.input(\''+k+'\',this.value)"></div>').join('')+
 '<div><label for="cardio-feeling">How was the effort?</label><select id="cardio-feeling" onchange="AthleteCardio.input(\'feeling\',this.value)"><option value="">Select</option>'+
 ['Comfortable','Challenging but controlled','Too hard','Stopped early'].map(v=>'<option'+(notes['cardio:feeling']===v?' selected':'')+'>'+safe(v)+'</option>').join('')+'</select></div></div>'+
 '<label for="cardio-notes">Notes / symptoms</label><textarea id="cardio-notes" rows="3" placeholder="Breathing, hand symptoms, balance, and how you felt" oninput="AthleteCardio.input(\'notes\',this.value)">'+safe(notes['cardio:notes']||'')+'</textarea></section>'+
 (window.AthleteCloud?.saveWidget()||'<section><button class="primary" onclick="save()">Save workout locally</button></section>');
}
function planTitle(d){return d===SESSION_DATE?'Cardio Comeback 01 · clearance needed':null}
function progress(){if(state.demo)return '';const rows=Object.keys(state.real||{}).filter(d=>Object.keys(state.real[d]?.notes||{}).some(k=>k.startsWith('cardio:'))).sort().reverse();return '<section><h3>🚶 Cardio history</h3>'+(rows.length?rows.map(d=>'<p><b>'+safe(d)+'</b> · '+safe(state.real[d].notes['cardio:minutes']||'—')+' min · effort '+safe(state.real[d].notes['cardio:effort']||'—')+'/10</p>').join(''):'<p>No cardio results yet.</p>')+'</section>'}
window.AthleteCardio={status,view,input,check,progress,planTitle};
if(typeof render==='function')render();
})();