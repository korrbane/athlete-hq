(function(){
'use strict';
const html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{if(v===null||v===undefined||String(v).trim()==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=0?n:null};
const pretty=v=>Number.isInteger(v)?String(v):Number(v.toFixed(2)).toString();
let selected=null,metric='max',distance='20m';
const modes=()=>state.demo?'sample':'real';
const data=()=>state[modes()]||{};
const days=()=>Object.keys(data()).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
const dateText=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}catch(e){return d}};
const longDate=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}catch(e){return d}};
function exercises(){
 const all=new Set(typeof DEMO_STRENGTH!=='undefined'?DEMO_STRENGTH.map(x=>x.name):[]);
 for(const d of days())for(const key of Object.keys(data()[d]?.sets||{}))all.add(key);
 return [...all];
}
function strength(name){
 const arr=[];
 for(const d of days()){
  const sets=(data()[d]?.sets||{})[name]||[];
  const good=sets.map(s=>({w:num(s?.w),r:num(s?.r)})).filter(s=>s.w!==null&&s.r!==null&&s.r>0);
  if(!good.length)continue;
  arr.push({date:d,max:Math.max(...good.map(s=>s.w)),volume:good.reduce((n,s)=>n+s.w*s.r,0),reps:good.reduce((n,s)=>n+s.r,0),sets:good.length,raw:good});
 }
 return arr;
}
function sprintDistances(){const set=new Set(['10m','20m','30m','Flying 10m','100m','200m']);for(const d of days())for(const item of data()[d]?.sprints||[])if(item?.d)set.add(String(item.d));return [...set]}
function sprints(dist){
 const rows=[];
 for(const d of days()){
  const times=(data()[d]?.sprints||[]).filter(s=>String(s?.d)===dist).map(s=>num(s.t)).filter(t=>t!==null&&t>0);
  if(times.length)rows.push({date:d,time:Math.min(...times),attempts:times.length,times});
 }
 return rows;
}
function cardio(){
 return days().map(d=>{
  const n=data()[d]?.notes||{};
  const minutes=num(n['cardio:minutes']),effort=num(n['cardio:effort']),distance=num(n['cardio:distance']);
  const checked=Object.entries(n).filter(([k,v])=>k.startsWith('cardio:stage-')&&v==='yes').length;
  if(minutes===null&&effort===null&&distance===null&&!checked)return null;
  return {date:d,minutes,effort:effort!==null&&effort<=10?effort:null,distance,stages:checked};
 }).filter(Boolean);
}
function recovery(){
 return days().map(d=>{
  const n=data()[d]?.notes||{};
  const sleep=num(n['Sleep hours']);
  const energy=num(n.Energy);
  if(sleep===null&&energy===null)return null;
  return {date:d,sleep:sleep!==null&&sleep<=24?sleep:null,energy:energy!==null&&energy<=10?energy:null};
 }).filter(Boolean);
}
function chart(rows,key,label,unit,reverse=false){
 const values=rows.filter(x=>num(x[key])!==null).map(r=>({date:r.date,value:Number(r[key])}));
 if(values.length<2)return '<div class="insight-empty">📈 Add results on at least <b>two different dates</b> to see your trend. Your existing entries will appear here automatically.</div>';
 const W=620,H=236,p={l:47,r:20,t:23,b:49},minRaw=Math.min(...values.map(v=>v.value)),maxRaw=Math.max(...values.map(v=>v.value)),span=Math.max(maxRaw-minRaw,Math.abs(maxRaw)*.1,1);
 const ymin=Math.max(0,minRaw-span*.15),ymax=maxRaw+span*.15;
 const X=i=>p.l+(W-p.l-p.r)*i/(values.length-1),Y=v=>p.t+(H-p.t-p.b)*(1-(v-ymin)/(ymax-ymin));
 const grid=[0,1,2,3].map(i=>{const v=ymin+(ymax-ymin)*i/3,y=Y(v);return '<line x1="'+p.l+'" y1="'+y+'" x2="'+(W-p.r)+'" y2="'+y+'" stroke="currentColor" opacity=".17"/><text x="'+(p.l-8)+'" y="'+(y+4)+'" text-anchor="end" fill="currentColor" opacity=".8" font-size="12">'+html(pretty(v))+'</text>'}).join('');
 const coords=values.map((d,i)=>X(i)+','+Y(d.value)).join(' ');
 const dots=values.map((d,i)=>'<circle cx="'+X(i)+'" cy="'+Y(d.value)+'" r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="2"><title>'+html(longDate(d.date)+': '+pretty(d.value)+' '+unit)+'</title></circle>').join('');
 const labels='<text x="'+p.l+'" y="'+(H-12)+'" text-anchor="start" fill="currentColor" opacity=".75" font-size="12">'+html(dateText(values[0].date))+'</text><text x="'+(W-p.r)+'" y="'+(H-12)+'" text-anchor="end" fill="currentColor" opacity=".75" font-size="12">'+html(dateText(values[values.length-1].date))+'</text>';
 const first=values[0].value,last=values[values.length-1].value,change=last-first,delta=change>0?'+':'';
 let trend=reverse?change<0?'Faster':change>0?'Slower':'Unchanged':change>0?'Increased':change<0?'Decreased':'Unchanged';
 return '<div class="insight-chart"><div class="insight-chart-header"><b>'+html(label)+'</b><small>'+html(trend)+' · '+delta+pretty(change)+' '+html(unit)+' since first entry</small></div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+html(label)+' progress chart showing '+values.length+' recorded dates" preserveAspectRatio="xMidYMid meet">'+grid+'<polyline points="'+coords+'" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'+dots+labels+'</svg></div>';
}
const card=(id,emoji,title,headline,sub,graphStats)=>'<button type="button" class="insight-card" onclick="AthleteInsights.open(\''+html(id)+'\')"><div class="insight-icon" aria-hidden="true">'+emoji+'</div><div class="insight-card-main"><strong>'+html(title)+'</strong><span class="insight-primary">'+html(headline)+'</span><small>'+html(sub)+'</small></div><span class="insight-chevron" aria-hidden="true">›</span></button>';
function overview(){
 let out='<section class="insight-intro"><span class="pill">📈 '+(state.demo?'DEMO DATA':'REAL TRAINING HISTORY')+'</span><h2>Your performance dashboard</h2><p>Choose a category to explore graphs, best results, and a date-by-date history. Demo results never mix with Real Mode.</p></section>';
 if(!state.demo)out+='<section class="insight-benchmarks"><div class="insight-section-title"><h3>🏅 Historical benchmarks</h3><small>Earlier personal reference results</small></div><div class="insight-stats"><div><small>Bench press</small><b>210 lb</b><small>1 rep · historical</small></div><div><small>Squat</small><b>275 lb</b><small>4 reps · historical</small></div></div><small>These are previously supplied historical benchmarks, not new app logs. Graphs below only use recorded entries.</small></section>';

 let count=0;
 const exercisesList=exercises(),sprintNames=sprintDistances().filter(d=>sprints(d).length);
 out+='<div class="insight-section-title"><h3>🏋️ Strength</h3><small>Maximum recorded weight by session</small></div><div class="insight-grid">';
 for(const name of exercisesList){const rows=strength(name),best=rows.length?Math.max(...rows.map(r=>r.max)):null;out+=card('strength:'+name,'🏋️',name,best!==null?pretty(best)+' lb':'No results yet',rows.length+' logged session'+(rows.length===1?'':'s'));count+=rows.length}
 out+='</div><div class="insight-section-title"><h3>⚡ Sprint speed</h3><small>Lower times mean faster results</small></div><div class="insight-grid">';
 for(const d of sprintNames){const rows=sprints(d),best=Math.min(...rows.map(r=>r.time));out+=card('sprint:'+d,'⚡',d,pretty(best)+' s best',rows.length+' timed session'+(rows.length===1?'':'s'))}
 if(!sprintNames.length)out+=card('sprints','🏁','Sprint history','No times yet','Open to see distances and time trends');
 out+='</div><div class="insight-section-title"><h3>🚶 Cardio & recovery</h3><small>Endurance, effort, and daily check-ins</small></div><div class="insight-grid">';
 const c=cardio(),r=recovery();out+=card('cardio','🚶','Cardio sessions',c.length?c.length+' recorded':'No sessions yet','Minutes, distance, and perceived effort');
 out+=card('recovery','🌿','Recovery',r.length?r.length+' check-ins':'No check-ins yet','Sleep and energy trends');
 out+='</div>';
 out+='<section class="insight-note"><small>Historical records are shown as logged, not as prescribed targets. Graphs require entries on two different dates. No results are invented or estimated.</small></section>';
 return out;
}
const stats=items=>'<div class="insight-stats">'+items.map(([k,v])=>'<div><small>'+html(k)+'</small><b>'+html(v)+'</b></div>').join('')+'</div>';
const history=(rows,render)=>'<div class="insight-history"><h3>Session history</h3>'+(rows.length?rows.slice().reverse().map(render).join(''):'<p>No results recorded yet.</p>')+'</div>';
const row=(date,detail)=>'<div class="insight-history-row"><span>'+html(longDate(date))+'</span><strong>'+html(detail)+'</strong></div>';
function strengthDetail(name){
 const rows=strength(name),last=rows.at(-1),best=rows.length?Math.max(...rows.map(r=>r.max)):null;
 const valid=['max','volume','reps'];if(!valid.includes(metric))metric='max';
 const labels={max:['Maximum weight','lb'],volume:['Total session volume','lb × reps'],reps:['Total reps','reps']};
 return stats([['Best recorded weight',best!==null?pretty(best)+' lb':'—'],['Latest session',last?pretty(last.max)+' lb':'—'],['Sessions logged',rows.length]])+
 '<div class="insight-control"><label for="insight-metric">Graph metric</label><select id="insight-metric" onchange="AthleteInsights.metric(this.value)">'+valid.map(v=>'<option value="'+v+'"'+(v===metric?' selected':'')+'>'+html(labels[v][0])+'</option>').join('')+'</select></div>'+
 chart(rows,metric,labels[metric][0],labels[metric][1])+history(rows,x=>row(x.date,pretty(x.max)+' lb max · '+pretty(x.volume)+' lb × reps · '+x.sets+' set(s)'));
}
function sprintDetail(dist){
 if(dist==='sprints'){
  const opts=sprintDistances();return '<div class="insight-control"><label for="insight-distance">Sprint distance</label><select id="insight-distance" onchange="AthleteInsights.open(\'sprint:\'+this.value)">'+opts.map(x=>'<option>'+html(x)+'</option>').join('')+'</select></div><div class="insight-empty">Choose a distance to view its results.</div>';
 }
 const rows=sprints(dist),times=rows.flatMap(r=>r.times),best=times.length?Math.min(...times):null;
 return stats([['Fastest recorded',best!==null?pretty(best)+' s':'—'],['Attempts',times.length],['Days timed',rows.length]])+
 '<div class="insight-note"><small>Lower sprint times mean faster performance. Each date is plotted using the fastest logged time for that distance.</small></div>'+
 chart(rows,'time','Fastest time','s',true)+history(rows,x=>row(x.date,pretty(x.time)+' s best · '+x.attempts+' attempt(s)'));
}
function cardioDetail(){
 const rows=cardio();const keys=['minutes','distance','effort'];if(!keys.includes(metric))metric='minutes';
 const labels={minutes:['Minutes','min'],distance:['Distance','miles'],effort:['Perceived effort','/10']};
 const total=rows.reduce((n,r)=>n+(r.minutes||0),0);
 return stats([['Sessions',rows.length],['Total minutes logged',pretty(total)],['Last effort',rows.at(-1)?.effort!==null&&rows.at(-1)?.effort!==undefined?pretty(rows.at(-1).effort)+'/10':'—']])+
 '<div class="insight-control"><label for="insight-metric">Graph metric</label><select id="insight-metric" onchange="AthleteInsights.metric(this.value)">'+keys.map(k=>'<option value="'+k+'"'+(metric===k?' selected':'')+'>'+html(labels[k][0])+'</option>').join('')+'</select></div>'+
 chart(rows,metric,labels[metric][0],labels[metric][1])+history(rows,r=>row(r.date,(r.minutes===null?'—':pretty(r.minutes))+' min · '+(r.effort===null?'—':pretty(r.effort))+'/10 RPE'));
}
function recoveryDetail(){
 const rows=recovery();if(!['sleep','energy'].includes(metric))metric='sleep';
 const keys={sleep:['Sleep hours','hours'],energy:['Energy check-in','/10']},latest=rows.at(-1);
 return stats([['Check-ins',rows.length],['Latest sleep',latest?.sleep!==null&&latest?.sleep!==undefined?pretty(latest.sleep)+' h':'—'],['Latest energy',latest?.energy!==null&&latest?.energy!==undefined?pretty(latest.energy)+'/10':'—']])+
 '<div class="insight-control"><label for="insight-metric">Graph metric</label><select id="insight-metric" onchange="AthleteInsights.metric(this.value)">'+Object.entries(keys).map(([k,v])=>'<option value="'+k+'"'+(metric===k?' selected':'')+'>'+v[0]+'</option>').join('')+'</select></div>'+
 chart(rows,metric,keys[metric][0],keys[metric][1])+history(rows,r=>row(r.date,(r.sleep===null?'—':pretty(r.sleep))+' h sleep · energy '+(r.energy===null?'—':pretty(r.energy))+'/10'));
}
function detail(){
 const [kind,...rest]=selected.split(':'),name=rest.join(':'),title=kind==='strength'?name:kind==='sprint'?name:kind==='sprints'?'Sprint history':kind==='cardio'?'Cardio sessions':'Recovery';
 const content=kind==='strength'?strengthDetail(name):kind==='sprint'||kind==='sprints'?sprintDetail(name||'sprints'):kind==='cardio'?cardioDetail():recoveryDetail();
 return '<div class="insight-detail-top"><button type="button" class="insight-back" onclick="AthleteInsights.back()">← All progress</button><span class="pill">'+(state.demo?'DEMO':'REAL')+' MODE</span></div><section class="insight-detail"><h2>'+html(title)+'</h2>'+content+'</section>';
}
function renderProgress(){return selected?detail():overview()}
function open(id){selected=String(id);metric=id==='cardio'?'minutes':id==='recovery'?'sleep':'max';if(typeof render==='function')render()}
function back(){selected=null;metric='max';if(typeof render==='function')render()}
function changeMetric(value){metric=value;if(typeof render==='function')render()}
function reset(){selected=null;metric='max'}
window.AthleteInsights={render:renderProgress,open,back,metric:changeMetric,reset,debug:{strength,sprints,cardio,recovery,chart}};
})();