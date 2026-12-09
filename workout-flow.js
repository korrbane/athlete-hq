(function(){
'use strict';
const STORE='athlete-hq-guided-workout-v1';
const PREP=[
 ['👟','Workout Clothes & Shoes','Get dressed and put on your training shoes.','clothes'],
 ['💨','Inhaler & Breathing Plan','Follow your prescribed plan and pack your inhaler if needed.','breathing'],
 ['💧','Water / Shaker','Fill your water bottle or shaker.','water'],
 ['🔋','Phone Battery','Check your charge and pack a charger if needed.','battery'],
 ['🎧','Headphones','Grab your headphones and check their charge.','headphones'],
 ['🔑','Keys & Phone','Grab your keys, phone, and gym access.','keys']
];
const LEGACY_PREP_IDS=['breathing','water','keys','headphones','clothes','battery'];
function restoreChecks(obj){
 return PREP.map(([, , ,id])=>obj?.byId?obj.byId[id]===true:Array.isArray(obj?.checked)&&obj.checked[LEGACY_PREP_IDS.indexOf(id)]===true);
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let key='',page='home',checked=Array(PREP.length).fill(false),notice='';
function currentKey(){return (state.demo?'demo':'real')+':'+date}
function load(){
 const k=currentKey();if(key===k)return;
 key=k;page='home';checked=Array(PREP.length).fill(false);notice='';
 try{const obj=JSON.parse(sessionStorage.getItem(STORE+':'+key)||'null');checked=restoreChecks(obj)}catch(e){}
}
function persist(){try{sessionStorage.setItem(STORE+':'+key,JSON.stringify({byId:Object.fromEntries(PREP.map((item,i)=>[item[3],checked[i]])),checked:LEGACY_PREP_IDS.map(id=>checked[PREP.findIndex(item=>item[3]===id)])}))}catch(e){}}
function getRec(){return (state.demo?state.sample:state.real)[date]||{sets:{},sprints:[],notes:{}}}
function hasWork(r){
 const hasSets=Object.values(r.sets||{}).some(a=>Array.isArray(a)&&a.some(s=>s&&(String(s.w??'').trim()!==''||String(s.r??'').trim()!=='')));
 const hasSprints=(r.sprints||[]).some(s=>s&&s.d&&s.t);
 const n=r.notes||{};
 const hasCardio=Object.keys(n).some(k=>k.startsWith('cardio:')&&(n[k]==='yes'||(n[k]!==''&&n[k]!==null&&n[k]!==undefined&&!k.startsWith('cardio:stage-'))));
 const hasDemo=Object.keys(n).some(k=>(k.startsWith('demo-step-')&&n[k]==='done')||(k.startsWith('demo:stage-run-')&&n[k]==='yes'));
 return hasSets||hasSprints||hasCardio||hasDemo||['demo:segments','demo:grip'].some(k=>{try{return JSON.parse(n[k]||'[]').length>0}catch(e){return false}})||!!window.AthleteExtra?.entries(r).length;
}
function finished(){return getRec().notes?.['session:completed']==='yes'}
function kind(){
 const rec=getRec(),exercise=Object.keys(rec.sets||{}).filter(k=>Array.isArray(rec.sets[k])&&rec.sets[k].some(s=>s&&((s.w??'')!==''||(s.r??'')!=='')));
 const combined=exercise.join(' ').toLowerCase();
 if(!state.demo&&window.AthleteCatalog?.definition())return {...window.AthleteCatalog.definition(),type:'Baseline workout',detail:'Record actual results; prioritize controlled technique.'};
 if(state.demo){const demo=window.AthleteCatalog?.definition();if(demo)return demo;return {emoji:'🧪',title:'Training Demo',type:'Demo workout',focus:'Choose a demo date to try the app.',detail:'Fictional entries only.'}}
 if(date==='2026-11-30'||Object.keys(rec.notes||{}).some(k=>k.startsWith('cardio:')))return {emoji:'🏃⚡',title:'Return to Running 01',type:'Speed-endurance day',focus:'Controlled running intervals, smooth breathing, steady mechanics, and relaxed recoveries.',detail:'Focus on consistent, repeatable effort rather than an all-out sprint. Return-to-running requires specific medical clearance while your hand is healing.'};
 if(exercise.length){
  const power=/clean|snatch|jump|power|plyo|push press|high pull|explosive/.test(combined);
  return {emoji:power?'🏋️⚡':'🏋️💪',title:power?'Explosive Strength Day':'Strength Training Day',type:power?'Power & speed strength':'Strength & technique',focus:exercise.slice(0,3).join(' · ')+(exercise.length>3?' · more':''),detail:'Review your recorded sets, reps, loads, and technique notes.'};
 }
 if((rec.sprints||[]).length)return {emoji:'🏃💨',title:'Speed Session',type:'Sprints & acceleration',focus:'Review recorded sprint distances, timing, and controlled technique.',detail:'See each timed effort and how it felt.'};
 return {emoji:'📅✨',title:'Workout Day',type:'Training session',focus:'Open your training plan when it is ready.',detail:'Prepare, then focus on completing and logging your session.'};
}
function isAvailable(){return !!window.AthleteCatalog?.definition()||state.demo||date==='2026-11-30'||hasWork(getRec())||finished()}
function currentPage(){load();return page}
function isWorkoutActive(){return currentPage()==='workout'}
function card(){
 const k=kind(),done=finished(),logged=hasWork(getRec());
 const status=done?'<span class="guided-badge done">✓ Completed</span>':logged?'<span class="guided-badge logged">● In progress / logged</span>':'<span class="guided-badge planned">'+(date===today()?'TODAY’S SESSION':date>today()?'UPCOMING SESSION':'PAST SESSION')+'</span>';
 return (state.demo?(window.AthleteCatalog?.picker()||''):'')+'<section class="guided-day-card'+(done?' guided-day-completed':'')+'">'+previewButton()+'<div class="guided-day-head">'+status+'</div>'+
 '<div class="guided-emoji" aria-hidden="true">'+k.emoji+'</div><h2>'+esc(k.title)+'</h2><p class="guided-card-focus">'+esc(k.focus)+'</p>'+
 '<div class="guided-day-actions">'+
 (done?'<button class="primary" type="button" onclick="AthleteFlow.openSaved()">✓ View Completed Workout</button><button type="button" onclick="AthleteFlow.edit()">Edit Workout</button>':
 '<button class="primary" type="button" onclick="AthleteFlow.start()">'+(logged?'Continue Session':'Start Session')+' <span aria-hidden="true">→</span></button>')+(state.demo?'<button type="button" class="guided-reset-button" onclick="AthleteFlow.resetDemo()">↻ Reset Demo Workout</button>':'')+'</div></section>'+
 (done?'<p class="guided-footnote">Saved locally. Any pending cloud sync is handled separately in your account.</p>':'');
}
function previewAvailable(){return !!(window.AthleteCatalog?.definition()?.plans?.length||window.AthleteCatalog?.timerConfig()?.stages?.length)}
function previewButton(){return previewAvailable()?'<button type="button" class="workout-preview-trigger" aria-label="Preview planned workout" title="Workout Preview" onclick="AthleteFlow.preview()"><span aria-hidden="true">i</span></button>':''}
function preview(){load();if(page!=='home'||!previewAvailable())return;page='preview';render()}
function closePreview(){load();if(page!=='preview')return;page='home';render();document.querySelector('.workout-preview-trigger')?.focus()}
function previewView(){
 const k=kind(),plans=window.AthleteCatalog?.definition()?.plans||[],cfg=window.AthleteCatalog?.timerConfig(),stages=cfg?.stages||[];
 const rows=plans.map((p,i)=>'<li><span class="preview-number">'+(i+1)+'</span><div><b>'+esc(p.name)+'</b><small>'+esc(p.sets===1?p.reps+' '+p.unit:p.sets+' × '+p.reps+' '+p.unit)+(p.weight!=null?' · '+esc(p.weight)+' lb':'')+(p.rest&&p.sets>1?' · '+esc(p.rest)+'s rest':'')+'</small></div></li>').concat(stages.map((s,i)=>'<li><span class="preview-number">'+(plans.length+i+1)+'</span><div><b>'+esc(s[1])+'</b><small>'+esc(s[2])+'</small></div></li>'));
 return '<section class="workout-preview"><button type="button" class="preview-back" onclick="AthleteFlow.closePreview()">← Workout Home</button><div class="preview-eyebrow">SESSION PREVIEW · '+esc(date)+'</div><h2>'+esc(k.title)+'</h2><p>'+esc(k.focus)+'</p><div class="preview-meta">'+rows.length+' planned activities · Read-only</div><ol>'+rows.join('')+'</ol><small>Viewing this plan does not start your workout or change your results.</small></section>';
}
function progressMark(){return '<div class="guided-steps" aria-label="Workout steps"><span class="guided-current">1 · Prepare</span><span>2 · Train</span><span>3 · Saved</span></div>'}
function footwear(def,cfg){
 const options={
 lifting:['🏋️👟','Lifting Shoes & Clothes','Pack your lifting shoes and workout clothes.','clothes','lifting'],
 running:['🏃👟','Running Shoes & Clothes','Pack your running shoes and workout clothes.','clothes','running'],
 both:['👟👟','BOTH Shoes & Clothes','Pack your lifting shoes, running shoes, and workout clothes.','clothes','both'],
 home:['👕','Workout Clothes','Get dressed in comfortable workout clothes.','clothes','home']
 };
 if(options[def?.footwear])return options[def.footwear];
 const names=[...(def?.plans||[]).map(p=>p.name),...(def?.exercises||[]),...(cfg?.stages||[]).map(s=>s[1])].map(n=>String(n).toLowerCase());
 const running=names.some(n=>/\b(run\w*|jog\w*|walk\w*|sprint\w*|treadmill|a-march|track drills?)\b/.test(n));
 const lifting=names.some(n=>/\b(press|curl|row|pulldown|deadlift|squat|dumbbell|barbell|calf raise|lunge|step up|clean|snatch)\b/.test(n));
 if(running&&lifting)return options.both;
 if(running)return options.running;
 if(lifting)return options.lifting;
 return PREP[0];
}
function prepItems(){return [footwear(window.AthleteCatalog?.definition(),window.AthleteCatalog?.timerConfig()),...PREP.slice(1)]}
function prep(){
 const k=kind(),count=checked.filter(Boolean).length,all=count===PREP.length;
 return '<section class="guided-prep-head">'+progressMark()+'<div class="guided-emoji small" aria-hidden="true">🎒✅</div><h2>Before You Go</h2><p>Get everything ready for '+esc(k.title)+'. Check every item before opening the workout.</p>'+
 '<div class="guided-prep-progress"><span id="guided-prep-count">'+count+' of '+PREP.length+' ready</span><span id="guided-prep-status">'+(all?'Ready to train':'Finish your checklist')+'</span></div>'+
 '<div class="guided-prep-track"><div id="guided-prep-fill" style="width:'+(count/PREP.length*100)+'%"></div></div></section>'+
 '<section class="guided-checklist">'+prepItems().map(([emoji,title,desc,id,variant],i)=>
 '<label class="guided-prep-row'+(checked[i]?' checked':'')+'" id="guided-prep-row-'+i+'"><input id="guided-prep-box-'+i+'" type="checkbox" '+(checked[i]?'checked ':'')+'onchange="AthleteFlow.check('+i+',this.checked)"><span class="guided-prep-emoji'+(variant?' footwear-emoji footwear-'+variant:'')+'" aria-hidden="true">'+emoji+'</span><span class="guided-prep-copy"><b>'+esc(title)+'</b><small>'+esc(state.demo?'Simulated check only — no action needed.':desc)+'</small></span></label>').join('')+'</section>'+
 '<div class="guided-actions"><button type="button" onclick="AthleteFlow.home()">← Back</button><button type="button" class="primary" id="guided-go" onclick="AthleteFlow.next()"'+(all?'':' disabled')+'>Continue to Workout →</button></div>'+
 '<p class="guided-footnote">Checklist confirmations are personal reminders, not medical advice. Follow your clinician’s guidance about medications and activity clearance.</p>';
}
function workout(){
 const k=kind();
 const body=window.AthleteCatalog?.definition()?window.AthleteCatalog.view():state.demo?(window.AthleteCatalog?.view()||demoWorkout()):(dayStatus(date)==='cardio'?(window.AthleteCardio?.view(date)||emptyWorkoutCard()):emptyWorkoutCard());
 return '<section class="guided-workout-header"><div class="guided-steps"><span>✓ Prepare</span><span class="guided-current">2 · Train</span><span>3 · Saved</span></div><div class="guided-emoji" aria-hidden="true">'+k.emoji+'</div><h2>'+esc(k.title)+'</h2><span class="guided-workout-kind">'+esc(k.type)+'</span><p>'+esc(k.detail)+'</p><div class="guided-focus"><b>Focus today</b><span>'+esc(k.focus)+'</span></div></section>'+
 body+(window.AthleteCatalog?.isGuided()?'' : (window.AthleteExtra?.view()||''))+(window.AthleteCatalog?.isGuided()&&!window.AthleteCatalog?.atReview()?'':(
 '<section class="guided-save-panel"><div class="guided-save-head"><span aria-hidden="true">💾</span><div><h3>Finish & save your session</h3><p>Your workout stays editable, even after you finish.</p></div></div>'+
 (notice?'<p class="guided-error" role="alert">'+esc(notice)+'</p>':'')+
 '<button type="button" class="primary" onclick="AthleteFlow.finish()">✓ Finish & Save Workout</button><button type="button" onclick="AthleteFlow.home()">Back to workout home</button><small>Records save locally as you log. Finishing marks the session complete; cloud sync may still be pending.</small></section>'));
}
function summary(){
 const rec=getRec(),notes=rec.notes||{},def=window.AthleteCatalog?.definition(),exerciseEntries=Object.entries(rec.sets||{}).filter(([name,items])=>Array.isArray(items)&&items.some(s=>s&&((s.w??'')!==''||(s.r??'')!=='')));
 const sets=exerciseEntries.flatMap(([_,items])=>items.filter(s=>s&&((s.w??'')!==''||(s.r??'')!=='')));
 const pairs=sets.filter(s=>s.w!==''&&s.w!==undefined&&s.r!==''&&s.r!==undefined&&Number.isFinite(Number(s.w))&&Number.isFinite(Number(s.r)));
 const sprintRows=(rec.sprints||[]).filter(x=>x&&x.d&&x.t),prefix=window.AthleteCatalog?.timerConfig()?.prefix||'cardio:stage-run-';
 const stageCount=Object.keys(notes).filter(key=>key.startsWith(prefix)&&notes[key]==='yes').length;
 const cardioMinutes=notes['cardio:minutes'],distance=notes['cardio:distance'],effort=notes['cardio:effort'];
 const kind=state.demo?def?.kind:date==='2026-11-30'||Object.keys(notes).some(k=>k.startsWith('cardio:'))?'timed':exerciseEntries.length?'strength':sprintRows.length?'sprint':'other';
 const metrics=[];
 if(kind==='strength'||kind==='mixed'){
  if(exerciseEntries.length)metrics.push([exerciseEntries.length,'Exercises']);
  if(sets.length)metrics.push([sets.length,'Sets logged']);
  if(pairs.length){
   const reps=pairs.reduce((sum,x)=>sum+Number(x.r),0),volume=pairs.reduce((sum,x)=>sum+Number(x.w)*Number(x.r),0);
   metrics.push([reps,'Reps logged'],[Number(volume.toFixed(1)),'Volume (lb × reps)']);
  }
  if(sprintRows.length)metrics.push([sprintRows.length,'Sprint entries']);
 }
 if(kind==='timed'||kind==='mixed'){
  if(stageCount)metrics.push([stageCount,'Intervals completed']);
  if(cardioMinutes!==undefined&&String(cardioMinutes).trim()!=='')metrics.push([cardioMinutes,'Cardio minutes']);
  if(distance!==undefined&&String(distance).trim()!=='')metrics.push([distance,'Miles recorded']);
  if(effort!==undefined&&String(effort).trim()!=='')metrics.push([effort+'/10','Effort rating']);
 }else if(kind==='sprint'){
  if(sprintRows.length)metrics.push([sprintRows.length,'Sprint entries']);
  const best=Math.min(...sprintRows.map(x=>Number(x.t)).filter(x=>Number.isFinite(x)&&x>0));
  if(Number.isFinite(best))metrics.push([best+' s','Fastest time']);
 }
 if(!metrics.length)metrics.push(['✓','Session completed']);
 return '<div class="guided-summary-stats">'+metrics.map(([value,label])=>'<div><b>'+esc(value)+'</b><small>'+esc(label)+'</small></div>').join('')+'</div>';
}
function saved(){
 const k=kind();
 return '<section class="guided-saved"><div class="guided-steps"><span>✓ Prepare</span><span>✓ Train</span><span class="guided-current">3 · Saved</span></div>'+
 '<div class="guided-saved-check" aria-hidden="true">✓</div><div class="guided-emoji small" aria-hidden="true">'+k.emoji+'</div>'+
 '<h2>Workout Saved!</h2><p>Your '+esc(k.title)+' is marked completed and stored on this device.</p>'+
 '<span class="guided-badge done">✓ Completed · '+esc(date)+'</span>'+summary()+(window.AthleteExtra?.summary(getRec())||'')+
 '<p class="guided-sync-note">✓ Local save verified. Cloud sync may still be pending—check your account’s sync status.</p>'+
 '<div class="guided-day-actions"><button class="primary" type="button" onclick="AthleteFlow.home()">← Workout Home</button><button type="button" onclick="AthleteFlow.edit()">Edit Workout</button>'+(state.demo?'<button type="button" class="guided-reset-button" onclick="AthleteFlow.resetDemo()">↻ Reset Demo Workout</button>':'')+'</div></section>';
}
function view(){
 load();
 if(!isAvailable())return emptyWorkoutCard();
 if(page==='preview')return previewAvailable()?previewView():card();
 if(page==='prep')return prep();
 if(page==='workout')return workout();
 if(page==='saved'&&finished())return saved();
 page='home';return card();
}
function start(){load();page=finished()?'saved':'prep';notice='';render()}
function check(i,value){
 if(page!=='prep'||!Number.isInteger(i)||i<0||i>=PREP.length)return;
 checked[i]=!!value;persist();
 const count=checked.filter(Boolean).length,all=count===PREP.length;
 const elem=document.getElementById('guided-prep-count'),stat=document.getElementById('guided-prep-status'),fill=document.getElementById('guided-prep-fill'),go=document.getElementById('guided-go'),row=document.getElementById('guided-prep-row-'+i);
 if(elem)elem.textContent=count+' of '+PREP.length+' ready';
 if(stat)stat.textContent=all?'Ready to train':'Finish your checklist';
 if(fill)fill.style.width=(count/PREP.length*100)+'%';
 if(go)go.disabled=!all;
 if(row)row.classList.toggle('checked',!!value);
}
function next(){load();if(page!=='prep')return;const boxes=PREP.map((_,i)=>document.getElementById('guided-prep-box-'+i));if(boxes.every(Boolean)){checked=boxes.map(b=>b.checked);persist()}if(!checked.every(Boolean))return;page='workout';try{render()}catch(e){page='prep';render();const el=document.getElementById('guided-go');if(el){const msg=document.createElement('p');msg.setAttribute('role','alert');msg.textContent='Workout could not open: '+(e.message||String(e));el.parentElement.after(msg)}}}
function backToPrep(){load();window.AthleteCatalog?.pauseGuided?.();window.AthleteTimer?.pause?.();page='prep';notice='';render()}
function home(){window.AthleteCatalog?.pauseGuided?.();page='home';notice='';window.AthleteTimer?.pause?.();render()}
function leave(next){if(next!=='Workout'||(typeof tab==='string'&&tab!=='Workout')){if(page==='workout'){window.AthleteCatalog?.pauseGuided?.();window.AthleteTimer?.pause?.();}page='home';notice=''}}
function edit(){page='workout';notice='';render()}
function openSaved(){page=finished()?'saved':'home';render()}
function finish(){
 if(page!=='workout')return;
 const rec=getRec();
 if(!hasWork(rec)){notice='Log at least one actual result or completed stage before marking the workout finished.';render();return}
 window.AthleteTimer?.pause?.();
 const entry=record();entry.notes=entry.notes||{};entry.notes['session:completed']='yes';entry.notes['session:completed_at']=new Date().toISOString();
 save();
 try{
  const persisted=JSON.parse(localStorage.getItem(KEY_FOR_RECORDS())||'null');
  const mode=state.demo?'sample':'real';
  if(!persisted||persisted[mode]?.[date]?.notes?.['session:completed']!=='yes')throw Error('Local save could not be verified');
 }catch(e){notice='We could not verify that the workout saved on this device. Please export a backup or check your browser storage before leaving.';render();return}
 notice='';page='saved';render();
}
function resetDemo(){
 load();
 if(!state.demo||!window.AthleteCatalog?.definition())return;
 const original=state.sample?.[date];
 if(!confirm('Reset this demo workout? This clears only the fictional entries, completion status, prep checks, and timer for '+date+'. Your real workouts and other demo days will stay unchanged.'))return;
 // A durable empty reset marker is required: deleting a day allows an older
 // Supabase record to be re-imported during the next cloud synchronization.
 const stamp=new Date().toISOString();
 state.sample[date]={sets:{},sprints:[],notes:{'demo:reset_at':stamp}};
 save();
 // Verify local persistence before changing timer or preparation state.
 try{
  const persisted=JSON.parse(localStorage.getItem('athlete-hq-v1')||'null');
  if(persisted?.sample?.[date]?.notes?.['demo:reset_at']!==stamp||
     persisted.sample[date].notes['session:completed']==='yes')throw Error('Not persisted');
 }catch(e){
  if(original)state.sample[date]=original;
  else delete state.sample[date];
  notice='Reset could not be saved. Your demo entries are still available.';
  page=original?.notes?.['session:completed']==='yes'?'saved':'home';render();return;
 }
 window.AthleteCatalog?.resetSteps?.();window.AthleteTimer?.clearDemoDay?.(date);if(typeof restStop==='function')restStop();if(typeof recoveryPage!=='undefined')recoveryPage='home';
 try{sessionStorage.removeItem(STORE+':'+key)}catch(e){try{sessionStorage.setItem(STORE+':'+key,'null')}catch(_){}}
 checked=Array(PREP.length).fill(false);
 page='home';notice='';render();
}
function KEY_FOR_RECORDS(){return 'athlete-hq-v1'}
window.AthleteFlow={view,preview,closePreview,start,check,next,backToPrep,home,leave,edit,openSaved,finish,resetDemo,isWorkoutActive,page:currentPage,debug:{kind,hasWork,prep:()=>checked.slice(),finished}};
if(typeof render==='function')render();
})();