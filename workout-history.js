(function(){
'use strict';
let screen='recent',selected='',lastMode=null;
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
const fmt=v=>{const n=Number(v);return Number.isFinite(n)?Number(n.toFixed(2)).toString():String(v)};
const records=()=>state[state.demo?'sample':'real']||{};
const hasValue=v=>v!==null&&v!==undefined&&String(v).trim()!=='';
const cardioKeys=['minutes','effort','distance','feeling','notes'];
function extract(d,record){
 const sets=Object.entries(record.sets||{}).map(([name,items])=>({
  name,sets:Array.isArray(items)?items.map((s,i)=>({number:i+1,w:hasValue(s?.w)?s.w:null,r:hasValue(s?.r)?s.r:null})).filter(s=>s.w!==null||s.r!==null):[]
 })).filter(x=>x.sets.length);
 const sprints=(record.sprints||[]).filter(x=>hasValue(x.d)&&hasValue(x.t)).map(x=>({d:x.d,t:x.t}));
 const notes=record.notes||{};
 const stages=Object.keys(notes).filter(k=>(k.startsWith('cardio:stage-')||k.startsWith('demo-step-')||k.startsWith('demo:stage-run-'))&&(notes[k]==='yes'||notes[k]==='done')).length;
 const cardio=cardioKeys.filter(k=>hasValue(notes['cardio:'+k])).map(k=>({key:k,value:notes['cardio:'+k]}));
 const done=notes['session:completed']==='yes';
 const extras=window.AthleteExtra?.entries(record)||[];
 const hasTraining=extras.length>0||sets.length>0||sprints.length>0||stages>0||cardio.length>0||done;
 if(!hasTraining)return null;
 const exerciseCount=sets.length,setCount=sets.reduce((n,x)=>n+x.sets.length,0);
 const isCardio=cardio.length>0||Object.keys(notes).some(k=>k.startsWith('cardio:stage-'));
 const title=state.demo&&d==='2026-12-02'?'Return to Running · Demo':state.demo&&d==='2026-12-01'?'Strength Lab · Demo':isCardio?'Return to Running 01':exerciseCount?'Strength training':sprints.length?'Sprint session':state.demo?'Guided demo session':'Workout session';
 const chips=[];if(extras.length)chips.push(extras.length+' extra entries');
 if(setCount)chips.push(setCount+' set'+(setCount===1?'':'s')+' · '+exerciseCount+' exercise'+(exerciseCount===1?'':'s'));
 if(sprints.length)chips.push(sprints.length+' sprint time'+(sprints.length===1?'':'s'));
 if(hasValue(notes['cardio:minutes']))chips.push(notes['cardio:minutes']+' min cardio');
 if(stages)chips.push(stages+' checklist steps');
 if(!chips.length)chips.push('Session marked finished');
 return {date:d,title,done,extras,sets,sprints,cardio,stages,notes,summary:chips.slice(0,3).join(' · '),exerciseCount,setCount};
}
function entries(){const out=[];for(const [d,record] of Object.entries(records())){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!record||typeof record!=='object')continue;const row=extract(d,record);if(row)out.push(row)}return out.sort((a,b)=>b.date.localeCompare(a.date))}
function updateMode(){const mode=state.demo?'sample':'real';if(mode!==lastMode){screen='recent';selected='';lastMode=mode}}
function card(row){return '<button type="button" class="history-card" onclick="AthleteHistory.open(\''+row.date+'\')"><span class="history-icon" aria-hidden="true">'+(row.title.startsWith('Cardio')?'🚶':row.title.includes('Sprint')?'⚡':'🏋️')+'</span><span class="history-card-info"><span class="history-card-meta">'+escape(fmtDate(row.date))+' <span class="history-status '+(row.done?'finished':'logged')+'">'+(row.done?'✓ Finished':'Logged')+'</span></span><b>'+escape(row.title)+'</b><small>'+escape(row.summary)+'</small></span><span class="history-arrow" aria-hidden="true">›</span></button>'}
function recent(){
 const rows=entries(),recent=rows.slice(0,3);
 return '<section class="history-panel"><div class="history-heading"><div><div class="tag">🗓 TRAINING JOURNAL</div><h2>Workout history</h2><p>Your latest logged sessions, with every date just a tap away.</p></div><button type="button" class="history-viewall" onclick="AthleteHistory.all()">View all dates →</button></div>'+
 (recent.length?'<div class="history-stack">'+recent.map(card).join('')+'</div>':'<div class="history-empty">No logged workouts yet. When you record a set, sprint time, or cardio session, it will show up here.</div>')+
 '<small class="history-footnote">Only sessions with workout entries appear. “Finished” means you marked the session complete; “Logged” means you entered results without marking it finished.</small></section>';
}
function all(){
 const rows=entries();return '<section class="history-panel"><div class="history-heading"><div><div class="tag">🗓 ALL HISTORY</div><h2>All workout dates</h2><p>'+rows.length+' logged session'+(rows.length===1?'':'s')+' · newest first</p></div><button class="history-viewall" type="button" onclick="AthleteHistory.back()">← Recent</button></div>'+
 (rows.length?'<div class="history-stack">'+rows.map(card).join('')+'</div>':'<div class="history-empty">No workout history yet for this mode.</div>')+'</section>';
}
function noteRow(label,value){return '<div class="history-detail-row"><span>'+escape(label)+'</span><strong>'+escape(value)+'</strong></div>'}
function detail(){
 const row=entries().find(x=>x.date===selected);
 if(!row)return '<section class="history-panel"><button onclick="AthleteHistory.back()">← Back to history</button><p>This date has no workout entries in the current mode.</p></section>';
 const otherNotes=Object.entries(row.notes).filter(([k,v])=>hasValue(v)&&!k.startsWith('cardio:')&&!k.startsWith('demo-step-')&&!k.startsWith('session:')&&!k.startsWith('extra:')&&k!=='day-status');
 const completePairs=row.sets.flatMap(x=>x.sets).filter(s=>s.w!==null&&s.r!==null&&Number.isFinite(Number(s.w))&&Number.isFinite(Number(s.r)));
 const volume=completePairs.reduce((sum,s)=>sum+Number(s.w)*Number(s.r),0),reps=completePairs.reduce((sum,s)=>sum+Number(s.r),0);
 return '<section class="history-panel history-detail"><div class="history-detail-header"><button type="button" class="history-viewall" onclick="AthleteHistory.back()">← '+(screen==='detail-all'?'All dates':'Recent sessions')+'</button><span class="pill">'+(state.demo?'DEMO':'REAL')+' MODE</span></div>'+
 '<div class="history-detail-title"><h2>'+escape(row.title)+'</h2><small>'+escape(fmtDate(row.date))+'</small><p>'+escape(row.summary)+'</p></div>'+
 '<div class="history-metrics"><div><small>Strength exercises</small><b>'+row.exerciseCount+'</b></div><div><small>Sets logged</small><b>'+row.setCount+'</b></div><div><small>Sprint times</small><b>'+row.sprints.length+'</b></div></div>'+(completePairs.length?'<div class="history-metrics"><div><small>Logged reps</small><b>'+reps+'</b></div><div><small>Training volume</small><b>'+fmt(volume)+'</b><small>lb × reps</small></div><div><small>Max logged load</small><b>'+fmt(Math.max(...completePairs.map(s=>Number(s.w))))+' lb</b></div></div>':'')+
 (row.sets.length?'<section class="history-subsection"><h3>🏋️ Strength results</h3>'+row.sets.map(x=>'<div class="history-exercise"><b>'+escape(x.name)+'</b>'+x.sets.map(s=>noteRow('Set '+s.number,(s.w===null?'—':s.w+' lb')+' × '+(s.r===null?'—':s.r+' reps'))).join('')+'</div>').join('')+'</section>':'')+
 (row.sprints.length?'<section class="history-subsection"><h3>⚡ Sprint times</h3>'+row.sprints.map((x,i)=>noteRow((i+1)+'. '+x.d,x.t+' s')).join('')+'</section>':'')+
 (row.cardio.length||row.stages?'<section class="history-subsection"><h3>🚶 Cardio results</h3>'+row.cardio.map(x=>noteRow(({minutes:'Time completed',effort:'Effort (0–10)',distance:'Distance (miles)',feeling:'Session feeling',notes:'Cardio notes'})[x.key]||x.key,x.value)).join('')+(row.stages?noteRow('Stages checked',row.stages+' recorded'):'')+'</section>':'')+
 (row.extras.length?'<section class="history-subsection"><h3>Extra training</h3>'+row.extras.map(x=>noteRow(x.name,window.AthleteExtra.describe(x))).join('')+'</section>':'')+
 (otherNotes.length?'<section class="history-subsection"><h3>📝 Session notes</h3>'+otherNotes.map(([k,v])=>'<div class="history-note"><b>'+escape(k)+'</b><p>'+escape(v)+'</p></div>').join('')+'</section>':'')+
 '<div class="history-footer"><span class="history-status '+(row.done?'finished':'logged')+'">'+(row.done?'✓ Marked finished':'Results logged')+'</span><button type="button" onclick="AthleteHistory.goToWorkout(\''+row.date+'\')">Open workout date</button></div></section>';
}
function renderHistory(){updateMode();return screen==='all'?all():screen.startsWith('detail')?detail():recent()}
function onlyHistory(){updateMode();return screen!=='recent'}
function open(d){const old=screen;selected=d;screen=old==='all'?'detail-all':'detail-recent';if(typeof render==='function')render()}
function viewAll(){screen='all';selected='';if(typeof render==='function')render()}
function back(){screen=screen==='detail-all'?'all':'recent';selected='';if(typeof render==='function')render()}
function goToWorkout(d){date=d;tab='Workout';screen='recent';selected='';if(typeof render==='function')render()}
function finishButton(){
 const record=(records()[date]||{sets:{},sprints:[],notes:{}}),row=extract(date,record);
 if(!row)return '';
 const done=row.done;
 return '<section class="history-finish"><div><h3>'+ (done?'✓ Session marked finished':'Finish this session')+'</h3><small>'+(done?'You can undo this label if you marked it by mistake.':'Mark as finished when you are done logging. If this is a software test, mark the entries as fictional in your notes.')+'</small></div><button type="button" onclick="AthleteHistory.finish('+(!done)+')">'+(done?'Undo finished':'Mark finished')+'</button></section>';
}
function finish(flag){const rec=record();rec.notes=rec.notes||{};rec.notes['session:completed']=flag?'yes':'no';if(flag)rec.notes['session:completed_at']=new Date().toISOString();else delete rec.notes['session:completed_at'];save();if(typeof render==='function')render()}
window.AthleteHistory={render:renderHistory,onlyHistory,open,all:viewAll,back,goToWorkout,finishButton,finish,debug:{entries,extract}};
})();