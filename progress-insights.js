(function(){
'use strict';
// Progress dashboard: one category at a time; all trends derive from saved, dated logs.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const numeric=v=>{if(v===null||v===undefined||String(v).trim()==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=0?n:null};
const fmt=n=>Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString();
const dates=()=>Object.keys(state[state.demo?'sample':'real']||{}).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort();
const data=()=>state[state.demo?'sample':'real']||{};
const shortDate=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
const longDate=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const lower=s=>String(s||'').toLowerCase();
let category=null,selected=null,metric='max',showHistory=false,priorMode=null;
const bench=['Bench press','Incline bench press','Dumbbell bench press','Overhead press','Seated cable row','Pull-up','Lat pulldown'];
const legs=['Squat','Deadlift','Romanian deadlift','Leg press','Split squat','Lunge','Leg curl','Calf raise'];
const power=['Power clean','Hang clean','Power snatch','Clean & jerk','Box jump','Push press'];
const core=['Plank','Side plank','Dead bug','Bird dog','Reverse crunch','Cable crunch','Pallof press','Hollow hold','Hanging knee raise','Russian twist'];
const timedCore=name=>window.AthleteExtra?.meta(name)?.t==='hold'||/plank|hold|wall sit/.test(lower(name));
const group={
 upper:{emoji:'💪🏋️',title:'Upper Body',sub:'Pressing, pulling and upper-body strength'},
 lower:{emoji:'🦵🏋️',title:'Lower Body',sub:'Squats, hinges and leg strength'},
 power:{emoji:'⚡🏋️',title:'Power & Explosive',sub:'Olympic lifts, jumps and power'},
 core:{emoji:'🧱🔥',title:'Core & Abs',sub:'Core strength, stability and control'},
 cardio:{emoji:'🏃💨',title:'Cardio',sub:'Running intervals, distance and effort'},
 speed:{emoji:'🏁⚡',title:'Speed',sub:'Sprint distances and recorded times'},
 recovery:{emoji:'🌿💤',title:'Recovery',sub:'Sleep and energy check-ins'},
 history:{emoji:'📚✅',title:'Workout History',sub:'Saved sessions and detailed workout logs'}
};
function modeCheck(){const mode=state.demo?'demo':'real';if(priorMode!==mode){category=null;selected=null;metric='max';showHistory=false;priorMode=mode}}
function sortGroup(name){
 const known=window.AthleteExtra?.meta(name);if(known)return known.g;
 const s=lower(name);
 if(/clean|snatch|explosive|power|jump|plyo|jerk|high pull|throw/.test(s))return 'power';
 if(/plank|crunch|dead bug|bird dog|pallof|hollow|sit.up|knee raise|leg raise|russian twist|ab wheel|core|anti.rotation/.test(s))return 'core';
 if(/squat|deadlift|leg|lunge|calf|hamstring|glute|hip|quad|split squat|step.up|rdl/.test(s))return 'lower';
 return 'upper';
}
function namesFor(cat){
 const base=cat==='upper'?bench:cat==='lower'?legs:cat==='core'?core:power;
 const names=new Set(base);
 for(const d of dates())for(const name of Object.keys(data()[d]?.sets||{}))if(sortGroup(name)===cat)names.add(window.AthleteExtra?.canonical(name)||name);
 for(const d of dates())for(const x of window.AthleteExtra?.entries(data()[d])||[])if(x.g===cat)names.add(x.name);
 return [...names].sort((a,b)=>{
  const ia=base.findIndex(x=>lower(x)===lower(a)),ib=base.findIndex(x=>lower(x)===lower(b));
  if(ia!==-1||ib!==-1)return (ia===-1?999:ia)-(ib===-1?999:ib);
  return a.localeCompare(b);
 }).filter((name,i,arr)=>arr.findIndex(x=>lower(x)===lower(name))===i);
}
function strength(name){
 const out=[];
 for(const date of dates()){
  const sets=window.AthleteExtra?.sets(data()[date],name)||((data()[date]?.sets||{})[name]||[]);
  const valid=sets.map(s=>({w:numeric(s?.w),r:numeric(s?.r)})).filter(s=>s.w!==null&&s.r!==null&&s.r>0);
  if(valid.length)out.push({date,max:Math.max(...valid.map(s=>s.w)),volume:valid.reduce((sum,s)=>sum+s.w*s.r,0),reps:valid.reduce((sum,s)=>sum+s.r,0),sets:valid.length});
 }
 return out;
}
function coreResults(name){
 const out=[],hold=timedCore(name);
 for(const date of dates()){
  const sets=window.AthleteExtra?.sets(data()[date],name)||((data()[date]?.sets||{})[name]||[]);
  // Existing strength records store repetitions in r. For timed holds,
  // that same value represents seconds. Bodyweight sets need no weight.
  const valid=sets.map(set=>numeric(set?.r??set?.seconds)).filter(v=>v!==null&&v>0);
  if(!valid.length)continue;
  out.push({date,best:Math.max(...valid),total:valid.reduce((a,b)=>a+b,0),sets:valid.length,unit:hold?'sec':'reps'});
 }
 return out;
}
function distances(){
 const set=new Set(['10m','20m','30m','Flying 10m','100m','200m']);
 for(const date of dates())for(const r of (window.AthleteExtra?.sprintRows(data()[date])||data()[date]?.sprints||[]))if(r?.d)set.add(String(r.d));
 return [...set];
}
function sprints(distance){
 return dates().map(date=>{
  const times=(window.AthleteExtra?.sprintRows(data()[date])||data()[date]?.sprints||[]).filter(x=>String(x?.d)===distance).map(x=>numeric(x.t)).filter(x=>x!==null&&x>0);
  return times.length?{date,time:Math.min(...times),attempts:times.length}:null
 }).filter(Boolean);
}
function cardio(){
 return dates().map(date=>{
  const n=data()[date]?.notes||{};
  const extra=(window.AthleteExtra?.entries(data()[date])||[]).filter(x=>x.t==='cardio');const sum=(base,k)=>{const a=[numeric(base),...extra.map(x=>numeric(x[k]))].filter(x=>x!==null);return a.length?a.reduce((s,v)=>s+v,0):null};const minutes=sum(n['cardio:minutes'],'a'),distance=sum(n['cardio:distance'],'b'),effort=numeric(n['cardio:effort']);
  const intervals=Object.keys(n).filter(k=>(k.startsWith('cardio:stage-run-')||k.startsWith('demo:stage-run-'))&&n[k]==='yes').length;
  if(minutes===null&&distance===null&&effort===null&&!intervals)return null;
  return {date,minutes,distance,effort:effort!==null&&effort<=10?effort:null,intervals};
 }).filter(Boolean);
}
function recovery(){
 return dates().map(date=>{
  const n=data()[date]?.notes||{},sleep=numeric(n['Sleep hours']),energy=numeric(n.Energy);
  if(sleep===null&&energy===null)return null;
  return {date,sleep:sleep!==null&&sleep<=24?sleep:null,energy:energy!==null&&energy<=10?energy:null};
 }).filter(Boolean);
}
const progressEmojiPairs={
 upper:['💪','🏋️'],lower:['🦵','🏋️'],power:['⚡','🏋️'],core:['🧱','🔥'],
 cardio:['🏃','💨'],speed:['🏁','⚡'],recovery:['🌿','💤'],history:['📚','✅']
};
function tile(id,emoji,title,description,foot=''){
 const categoryId=id.startsWith('group:')?id.slice(6):'';
 const pair=progressEmojiPairs[categoryId];
 const icon=pair?'<span class="progress-tile-icon-stack"><span>'+pair[0]+'</span><span>'+pair[1]+'</span></span>':emoji;
 const special=categoryId==='history'?' progress-tile-history':categoryId==='recovery'?' progress-tile-recovery':'';
 return '<button type="button" class="progress-tile'+special+'" onclick="AthleteInsights.open(\''+esc(id)+'\')">'+
 '<span class="progress-tile-icon" aria-hidden="true">'+icon+'</span><span class="progress-tile-main"><b>'+esc(title)+'</b><small>'+esc(description)+'</small>'+
 (foot?'<span class="progress-tile-foot">'+esc(foot)+'</span>':'')+'</span><span class="progress-tile-arrow" aria-hidden="true">›</span></button>';
}
function nav(){
 return '<div class="progress-nav"><button type="button" onclick="AthleteInsights.back()">← '+(selected?'Back to '+esc(group[category]?.title||'category'):'All categories')+'</button><span class="pill">'+(state.demo?'DEMO':'REAL')+' MODE</span></div>';
}
function intro(title,description,emoji){
 return '<section class="progress-feature-head"><span aria-hidden="true" class="progress-feature-icon">'+emoji+'</span><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p></section>';
}
function overview(){
 let out=intro('Your progress, organized','Select a category to see your results. Nothing is plotted until you have actually logged it.','📈✨');
 out+='<div class="progress-category-grid">';
 for(const [id,g] of Object.entries(group)){
  let foot='';
  if(id==='upper'||id==='lower'||id==='power')foot=namesFor(id).filter(n=>strength(n).length).length+' lifts with results';
  if(id==='core')foot=namesFor('core').filter(n=>coreResults(n).length).length+' exercises with results';
  if(id==='cardio')foot=cardio().length+' logged days';
  if(id==='speed')foot=distances().filter(d=>sprints(d).length).length+' recorded distances';
  if(id==='recovery')foot=recovery().length+' check-in days';
  if(id==='history')foot='Browse saved sessions';
  out+=tile('group:'+id,g.emoji,g.title,g.sub,foot);
 }
 return out+'</div><p class="progress-guidance">Historical benchmarks are kept separate from your dated workout logs. Real Mode and Demo Mode never share progress.</p>';
}
function categoryView(){
 const g=group[category];if(!g){category=null;return overview()}
 let out=nav()+intro(g.title,g.sub,g.emoji);
 if(category==='upper'||category==='lower'||category==='power'||category==='core'){
  const names=namesFor(category);
  out+='<p class="progress-list-intro">'+(category==='core'?'Select a core exercise to review recorded reps or hold time. No results appear until logged.':'Choose a lift to view its best logged result, session history and a simple progress graph.')+'</p><div class="progress-lift-list">';
  for(const name of names){const simple=category==='core'||['hold','reps'].includes(window.AthleteExtra?.meta(name)?.t);const rows=simple?coreResults(name):strength(name),best=rows.length?(simple?fmt(Math.max(...rows.map(r=>r.best)))+(timedCore(name)?' sec':' reps'):fmt(Math.max(...rows.map(r=>r.max)))+' lb'):'Not logged yet';
   out+=tile((simple?'core:':'lift:')+name,category==='upper'?'🏋️':category==='lower'?'🦵':category==='core'?'🧱':'⚡',name,rows.length?rows.length+' dated session'+(rows.length===1?'':'s'):'No entries yet',best);
  }
  return out+'</div>';
 }
 if(category==='speed'){
  out+='<p class="progress-list-intro">Select a distance. Lower recorded sprint times are faster.</p><div class="progress-lift-list">';
  for(const d of distances()){const rows=sprints(d),best=rows.length?fmt(Math.min(...rows.map(x=>x.time)))+' sec best':'Not logged yet';
   out+=tile('sprint:'+d,'🏁',d,rows.length+' dated session'+(rows.length===1?'':'s'),best)}
  return out+'</div>';
 }
 if(category==='cardio'){
  out+='<div class="progress-lift-list">'+
   tile('cardio:minutes','⏱️','Session duration','Minutes logged for each cardio session')+
   tile('cardio:distance','📍','Distance','Recorded miles by day')+
   tile('cardio:effort','💨','Effort rating','Your logged effort out of 10')+
   tile('cardio:intervals','✅','Completed intervals','Timed stages checked off')+'</div>';
  return out;
 }
 if(category==='recovery')return out+'<div class="progress-lift-list">'+tile('recovery:sleep','🌙','Sleep','Hours of sleep recorded')+tile('recovery:energy','🔋','Energy','Daily energy rating')+'</div>';
 if(category==='history')return out+'<div class="progress-journal">'+(window.AthleteHistory?.render()||'<p>Workout history is unavailable.</p>')+'</div>';
 return out;
}
function stats(items){return '<div class="progress-stat-row">'+items.map(([label,value])=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join('')+'</div>'}
function chart(rows,key,unit,reverse=false){
 const points=rows.filter(r=>numeric(r[key])!==null).map(r=>({date:r.date,value:r[key]}));
 if(points.length<2)return '<div class="progress-no-trend">📈 <b>Not enough sessions for a trend yet.</b><p>Log this measurement on two different dates to see a graph. Your current result is still saved below.</p></div>';
 const W=570,H=226,p={l:49,r:17,t:20,b:49};
 const rawMin=Math.min(...points.map(x=>x.value)),rawMax=Math.max(...points.map(x=>x.value));
 const pad=Math.max((rawMax-rawMin)*.22,rawMax*.06,.5),min=Math.max(0,rawMin-pad),max=rawMax+pad;
 const X=i=>p.l+(W-p.l-p.r)*i/(points.length-1),Y=n=>p.t+(H-p.t-p.b)*(1-(n-min)/(max-min));
 const grid=[0,1,2].map(i=>{const v=min+(max-min)*i/2,y=Y(v);return '<line x1="'+p.l+'" y1="'+y+'" x2="'+(W-p.r)+'" y2="'+y+'" stroke="currentColor" opacity=".12"/><text x="'+(p.l-8)+'" y="'+(y+4)+'" fill="currentColor" text-anchor="end" font-size="11">'+esc(fmt(v))+'</text>'}).join('');
 const line=points.map((x,i)=>X(i)+','+Y(x.value)).join(' ');
 const dots=points.map((x,i)=>'<circle cx="'+X(i)+'" cy="'+Y(x.value)+'" r="5" stroke="var(--card)" stroke-width="2" fill="var(--accent)"><title>'+esc(longDate(x.date)+': '+fmt(x.value)+' '+unit)+'</title></circle>').join('');
 const move=points.at(-1).value-points[0].value;
 const progress=(move===0?'No change yet':reverse?(move<0?'Faster recently':'Slower recently'):(move>0?'Higher than first logged':'Lower than first logged'));
 return '<div class="progress-simple-chart"><h3>Progress over time</h3><small>Each dot is one recorded date. '+esc(progress)+'.</small><svg role="img" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" aria-label="'+esc(points.length+' logged values over time')+'">'+grid+'<polyline points="'+line+'" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+dots+
 '<text x="'+p.l+'" y="'+(H-10)+'" fill="currentColor" font-size="12">'+esc(shortDate(points[0].date))+'</text><text x="'+(W-p.r)+'" y="'+(H-10)+'" text-anchor="end" fill="currentColor" font-size="12">'+esc(shortDate(points.at(-1).date))+'</text></svg>'+
 '<small class="progress-chart-unit">Values are shown in '+esc(unit)+'. Hover or tap points where supported for dates.</small></div>';
}
function valuesSelector(keys){
 return '<div class="progress-metric-choices" role="group" aria-label="Choose a graph measurement">'+keys.map(([key,label])=>
 '<button type="button" class="'+(metric===key?'chosen':'')+'" aria-pressed="'+(metric===key)+'" onclick="AthleteInsights.metric(\''+key+'\')">'+esc(label)+'</button>').join('')+'</div>';
}
function listHistory(rows,format){
 return '<section class="progress-sessions"><button type="button" class="progress-disclosure" aria-expanded="'+showHistory+'" onclick="AthleteInsights.toggleHistory()"><b>Logged sessions</b><span>'+rows.length+' date'+(rows.length===1?'':'s')+' · '+(showHistory?'Hide −':'Show +')+'</span></button>'+
 (showHistory?'<div class="progress-entries">'+(rows.length?rows.slice().reverse().map(r=>'<div><span>'+esc(longDate(r.date))+'</span><b>'+esc(format(r))+'</b></div>').join(''):'<p>No recorded sessions yet.</p>')+'</div>':'')+'</section>';
}
function historical(name){
 if(state.demo)return '';
 const n=lower(name);
 if(n==='bench press')return '<p class="progress-historical">🏅 Historical reference: bench press 210 lb × 1 rep. This older benchmark is not part of your logged trend.</p>';
 if(n==='squat')return '<p class="progress-historical">🏅 Historical reference: squat 275 lb × 4 reps. This older benchmark is not part of your logged trend.</p>';
 return '';
}
function liftDetail(name){
 const rows=strength(name),latest=rows.at(-1),best=rows.length?Math.max(...rows.map(r=>r.max)):null;
 if(!['max','volume','reps'].includes(metric))metric='max';
 const definitions={
  max:['Heaviest set','lb','The highest weight logged for a completed set on each date.','weight'],
  volume:['Total weight moved','lb × reps','Each set’s weight × reps, added together for that session.','volume'],
  reps:['Total reps','reps','All completed repetitions you recorded for this lift on that date.','reps']
 };
 const [label,unit,explainer]=definitions[metric];
 return intro(name,'A clear view of your logged lift progress. No fictional or unrecorded results are included.','🏋️')+
 stats([['Best logged weight',best!==null?fmt(best)+' lb':'—'],['Latest weight',latest?fmt(latest.max)+' lb':'—'],['Days logged',rows.length]])+
 historical(name)+
 '<section class="progress-chart-panel"><h3>What would you like to track?</h3><p class="progress-metric-help">'+esc(explainer)+'</p>'+valuesSelector([['max','Heaviest set'],['volume','Total weight moved'],['reps','Repetitions']])+chart(rows,metric,unit)+'</section>'+
 listHistory(rows,r=>fmt(r.max)+' lb highest · '+r.sets+' sets · '+fmt(r.reps)+' reps');
}
function coreDetail(name){
 const rows=coreResults(name),hold=timedCore(name),unit=hold?'seconds':'reps',best=rows.length?Math.max(...rows.map(x=>x.best)):null;
 if(!['max','total'].includes(metric))metric='max';
 const options=hold?[['max','Longest hold'],['total','Total hold time']]:[['max','Most reps in a set'],['total','Total reps']];
 const text=metric==='max'?(hold?'Longest recorded hold on each date.':'Most repetitions in one set on each date.'):(hold?'Seconds held across all sets that day.':'Repetitions added across all sets that day.');
 return intro(name,'Track '+(hold?'hold duration in seconds':'repetitions')+' from your logged core sessions. No workout targets are assumed.','🧱')+
 stats([['Best '+(hold?'hold':'set'),best!==null?fmt(best)+' '+(hold?'sec':'reps'):'—'],['Days logged',rows.length]])+
 '<section class="progress-chart-panel"><h3>Your core progress</h3><p class="progress-metric-help">'+esc(text)+'</p>'+valuesSelector(options)+chart(rows,metric==='max'?'best':'total',unit)+'</section>'+
 listHistory(rows,r=>fmt(r.best)+' '+(hold?'sec best hold':'reps best set')+' · '+r.sets+' set'+(r.sets===1?'':'s'));
}
function sprintDetail(distance){
 const rows=sprints(distance),best=rows.length?Math.min(...rows.map(r=>r.time)):null;
 return intro(distance+' sprint times','Lower times mean faster performance; each dot represents the quickest logged attempt that day.','🏁')+
 stats([['Best time',best!==null?fmt(best)+' sec':'—'],['Days logged',rows.length]])+
 '<section class="progress-chart-panel">'+chart(rows,'time','seconds',true)+'</section>'+
 listHistory(rows,r=>fmt(r.time)+' sec best · '+r.attempts+' attempt'+(r.attempts===1?'':'s'));
}
function cardioDetail(key){
 const rows=cardio(),names={minutes:['Session duration','Minutes logged','minutes'],distance:['Distance','Distance you recorded','miles'],effort:['Effort rating','Your recorded effort on a scale from 0 to 10','/10'],intervals:['Completed intervals','Timed stages checked off on each date','stages']};
 const [label,description,unit]=names[key]||names.minutes;
 const meaningful=rows.filter(r=>numeric(r[key])!==null);
 const last=meaningful.at(-1);
 return intro(label,description,'🏃')+
 stats([['Dates logged',meaningful.length],['Latest',last?fmt(last[key])+' '+unit:'—']])+
 '<section class="progress-chart-panel">'+chart(rows,key,unit)+'</section>'+
 listHistory(meaningful,r=>fmt(r[key])+' '+unit);
}
function recoveryDetail(key){
 const rows=recovery(),names={sleep:['Sleep hours','Hours recorded in daily check-ins','hours'],energy:['Energy','Your daily energy rating','/10']};
 const [label,description,unit]=names[key]||names.sleep,valid=rows.filter(r=>numeric(r[key])!==null),last=valid.at(-1);
 return intro(label,description,'🌿')+
 stats([['Check-ins',valid.length],['Latest',last?fmt(last[key])+' '+unit:'—']])+
 '<section class="progress-chart-panel">'+chart(rows,key,unit)+'</section>'+
 listHistory(valid,r=>fmt(r[key])+' '+unit);
}
function detail(){
 let content='';
 if(selected.startsWith('lift:'))content=liftDetail(selected.slice(5));
 else if(selected.startsWith('core:'))content=coreDetail(selected.slice(5));
 else if(selected.startsWith('sprint:'))content=sprintDetail(selected.slice(7));
 else if(selected.startsWith('cardio:'))content=cardioDetail(selected.slice(7));
 else if(selected.startsWith('recovery:'))content=recoveryDetail(selected.slice(9));
 return nav()+content;
}
function renderProgress(){modeCheck();return selected?detail():category?categoryView():overview()}
function open(id){
 modeCheck();if(id.startsWith('group:')){category=id.slice(6);selected=null}
 else if(id.startsWith('lift:')||id.startsWith('core:')){selected=id;metric='max'}
 else if(id.startsWith('sprint:')){selected=id}
 else if(id.startsWith('cardio:')||id.startsWith('recovery:')){selected=id}
 showHistory=false;
 if(typeof render==='function')render();
}
function back(){
 if(selected){selected=null;showHistory=false}
 else{category=null}
 if(typeof render==='function')render();
}
function changeMetric(value){metric=value;if(typeof render==='function')render()}
function toggleHistory(){showHistory=!showHistory;if(typeof render==='function')render()}
function reset(){category=null;selected=null;showHistory=false;metric='max'}
window.AthleteInsights={render:renderProgress,open,back,metric:changeMetric,toggleHistory,reset,debug:{strength,coreResults,sprints,cardio,recovery,chart,sortGroup,namesFor}};
})();