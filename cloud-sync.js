(function(){
'use strict';
var PROJECT_URL='https://yfeckiftqlrwicdpktjn.supabase.co';
var PUBLIC_KEY='sb_publishable_ejFDXS9fRA4kK6-kEHATSw_NBrztwwe';
var client=null,user=null,baseline={},conflicts={},busy=false,enabled=false,lastSync='',issue='',queue=null,authMessage='',authInFlight=false;
function escHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function idFor(mode,day){return mode+'|'+day}

/* Baseline-aware, field-by-field merge prevents distinct exercise edits
   from colliding merely because they share a date. */
var MISSING={missing:true};
var syncPending=false;
function cloneValue(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x))}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function baselineStorageKey(){return user?'athlete-hq-sync-baseline-v2-'+user.id:''}
function readBaseline(){try{baseline=JSON.parse(localStorage.getItem(baselineStorageKey()))||{}}catch(e){baseline={}}}
function writeBaseline(){try{if(user)localStorage.setItem(baselineStorageKey(),JSON.stringify(baseline))}catch(e){notice('Synced, but this device could not store its comparison history. Export a backup.');}}
function updateBaseline(k,payload){baseline[k]=cloneValue(payload);writeBaseline()}
function mergeFields(base,local,remote,conflict,path){
 if(same(local,remote))return cloneValue(local);
 if(base!==undefined){
  if(same(local,base))return cloneValue(remote);
  if(same(remote,base))return cloneValue(local);
 }else{
  if(local===undefined)return cloneValue(remote);
  if(remote===undefined)return cloneValue(local);
 }
 if(local===undefined||remote===undefined){
  conflict.push(path||'root');return cloneValue(local);
 }
 if(Array.isArray(local)&&Array.isArray(remote)){
  if(path.endsWith('/sprints')){
   var all=[...remote];
   for(var entry of local)if(!all.some(v=>same(v,entry)))all.push(cloneValue(entry));
   return all;
  }
  var len=Math.max(local.length,remote.length,Array.isArray(base)?base.length:0),merged=[];
  for(var i=0;i<len;i++)merged[i]=mergeFields(Array.isArray(base)?base[i]:undefined,local[i],remote[i],conflict,path+'/'+i);
  return merged;
 }
 if(local&&remote&&typeof local==='object'&&typeof remote==='object'&&!Array.isArray(local)&&!Array.isArray(remote)){
  var combined={},keys=new Set([...Object.keys(local),...Object.keys(remote),...Object.keys(base&&typeof base==='object'&&!Array.isArray(base)?base:{})]);
  for(var k of keys){var x=mergeFields(base?.[k],local[k],remote[k],conflict,path+'/'+k);if(x!==undefined)combined[k]=x}
  return combined;
 }
 conflict.push(path||'root');
 return cloneValue(local);
}
function dayLabel(m,d){return m+' · '+d}

function snapshot(x){return JSON.stringify(x==null?null:x)}
function dataPresent(x){return !!x&&typeof x==='object'&&(Object.keys(x.sets||{}).length>0||(x.sprints||[]).length>0||Object.keys(x.notes||{}).length>0)}
function status(){profile();var problem=issue?('Cloud sync issue: '+issue):Object.keys(conflicts).length?('Cloud sync needs attention: '+Object.keys(conflicts).length+' day conflict(s). Open Settings to review.'):'';var alertBox=document.getElementById('global-error');if(alertBox){alertBox.hidden=!problem;alertBox.textContent=problem}var e=document.getElementById('syncstatus');if(!e)return;var label=!client?'Cloud unavailable · saved on this device only':!user?'Local save only · sign in to sync':!enabled?'Local save only · enable cloud sync':Object.keys(conflicts).length?'Saved locally · review '+Object.keys(conflicts).length+' cloud conflict(s)':busy?'Saving to cloud…':issue?'Saved locally · cloud error: '+issue:syncPending?'Saved locally · waiting for cloud':lastSync?'Cloud up to date · '+lastSync:'Cloud ready · not yet synced';var good=user&&enabled&&!busy&&!syncPending&&!!lastSync&&!issue&&!Object.keys(conflicts).length;e.innerHTML='<span class="syncdot '+(good?'online':issue||Object.keys(conflicts).length?'warn':'')+'"></span><span>'+escHtml(label)+'</span>'}
function notice(s){issue=String(s);authMessage=issue;var e=document.getElementById('notice');if(e)e.textContent=issue;var a=document.getElementById('auth-feedback');if(a)a.textContent=issue;status()}
function passwordToggle(){var input=document.getElementById('cloud-pass'),btn=document.getElementById('show-password');if(!input)return;var showing=input.type==='password';input.type=showing?'text':'password';if(btn){btn.textContent=showing?'Hide':'Show';btn.setAttribute('aria-pressed',String(showing))}}
function authFeedback(text){authMessage=text;var a=document.getElementById('auth-feedback'),n=document.getElementById('notice');if(a)a.textContent=text;if(n)n.textContent=text}
async function retrieve(){var response=await client.from('athlete_entries').select('mode,day,payload,modified_at').limit(3000);if(response.error)throw response.error;return response.data||[]}

async function upload(mode,day,payload){
 var response=await client.from('athlete_entries').upsert({
  user_id:user.id,mode:mode,day:day,payload:payload,modified_at:new Date().toISOString()
 },{onConflict:'user_id,mode,day'});
 if(response.error)throw response.error;
 updateBaseline(idFor(mode,day),payload);
}
async function sync(){
 if(!client||!user||!enabled)return {ok:false,reason:'cloud not enabled'};
 if(busy){syncPending=true;return {ok:false,reason:'a sync is already running'};}
 try{
  var authCheck=await client.auth.getSession();
  if(!authCheck.data?.session?.access_token){notice('Your sign-in session is missing. Sign in again before syncing.');return {ok:false,reason:'session missing'}}
 }catch(e){notice('Session check failed. Sign in again.');return {ok:false,reason:'session error'}}
 busy=true;syncPending=false;issue='';status();
 var sent=0,received=0,mergedCount=0,hadConflict=false;
 try{
  var remote=await retrieve(),byKey={};
  remote.forEach(function(r){byKey[idFor(r.mode,r.day)]=r});
  for(var m of ['real','sample']){
   for(var entry of Object.entries(state[m]||{})){
    var d=entry[0],local=cloneValue(entry[1]),key=idFor(m,d);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!dataPresent(local))continue;
    var theirs=byKey[key];
    if(!theirs){await upload(m,d,local);sent++;delete conflicts[key];continue}
    // Demo reset is an intentional whole-session replacement. Normal field-level
    // merge would otherwise resurrect old completed stages and session:completed.
    // Compare reset generations; a newer explicit reset supersedes prior content.
    if(m==='sample'&&local.notes?.['demo:reset_at']){
     var localReset=String(local.notes['demo:reset_at']);
     var remoteReset=String(theirs.payload?.notes?.['demo:reset_at']||'');
     if(localReset>remoteReset){
      var latest=cloneValue(state[m][d]);
      if(latest?.notes?.['demo:reset_at']===localReset){
       if(!same(latest,theirs.payload)){await upload(m,d,latest);sent++;}
       else updateBaseline(key,latest);
       delete conflicts[key];
       continue;
      }
      syncPending=true;
      continue;
     }
     if(remoteReset>localReset){
      // A different device made a more recent explicit reset. Apply it as
      // a whole-session snapshot rather than restoring older checklist values.
      if(same(state[m][d],local)){state[m][d]=cloneValue(theirs.payload);received++;}
      else syncPending=true;
      updateBaseline(key,theirs.payload);
      delete conflicts[key];
      continue;
     }
    }
    var base=baseline[key],issues=[];
    var joined=mergeFields(base,local,theirs.payload,issues,'');
    if(issues.length){
     var oppositeIssues=[];var mergedCloudPreferred=mergeFields(base,theirs.payload,local,oppositeIssues,'');
     conflicts[key]={mode:m,day:d,remote:theirs.payload,mergedDevice:joined,mergedCloud:mergedCloudPreferred,paths:issues};
     hadConflict=true;continue;
    }
    delete conflicts[key];
    if(!same(joined,theirs.payload)){
     // Preserve merged content in both places; never replace remote wholesale
     // unless the merge found no individual field conflicts.
     await upload(m,d,joined);sent++;mergedCount++;
    }else{
     updateBaseline(key,joined);
    }
    if(!same(local,joined)){
     if(!same(state[m][d],local)){
      // A field changed while the upload was in progress; preserve the newer edit.
      var midflightIssues=[];
      var fresh=mergeFields(local,state[m][d],joined,midflightIssues,'');
      if(midflightIssues.length){conflicts[key]={mode:m,day:d,remote:joined,paths:midflightIssues};hadConflict=true;}
      else {state[m][d]=fresh;syncPending=true;}
     }else{state[m][d]=joined;}
     received++;
    }
   }
  }
  for(var r of remote){
   var key=idFor(r.mode,r.day);
   if(!state[r.mode][r.day]){
    state[r.mode][r.day]=r.payload;
    updateBaseline(key,r.payload);
    received++;
   }
  }
  // Sync never replaces records on conflict; unsaved local data is retained.
  localStorage.setItem(KEY,JSON.stringify(state));
  lastSync=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  var pending=Object.keys(conflicts).length;
  var el=document.getElementById('notice');
  if(el)el.textContent=pending?'Saved locally; '+pending+' date(s) need conflict review. No conflicting day was overwritten.':'Saved locally and synced to cloud. '+sent+' day(s) uploaded, '+received+' received.';
  if(tab==='Progress'||tab==='Settings')render();
  return {ok:pending===0,uploaded:sent,downloaded:received,conflicts:pending};
 }catch(e){
  issue=String(e.message||e);
  var el=document.getElementById('notice');
  if(el)el.textContent='Saved locally; cloud sync failed: '+issue;
  return {ok:false,reason:issue};
 }finally{
  busy=false;status();
  // An edit made during the network operation must never be dismissed.
  if(syncPending){syncPending=false;setTimeout(sync,500);}
 }
}
function changed(){
 syncPending=true;status();
 if(!enabled||!user||!client)return;
 clearTimeout(queue);queue=setTimeout(sync,1700);
}
async function saveNow(){
 try{
  var current=document.activeElement;
  if(current&&typeof current.blur==='function')current.blur();
  // Save may be called while a text input still has focus.
  localStorage.setItem(KEY,JSON.stringify(state));
  var el=document.getElementById('notice');
  if(el)el.textContent='Saved on this device.';
  syncPending=true;status();
  if(user&&enabled)return await sync();
  return {ok:false,reason:'Saved on device; cloud is not enabled'};
 }catch(e){notice('Could not save locally: '+String(e.message||e));return {ok:false,reason:'local write failed'}}
}
function saveWidget(){
 return '<section class="save-panel"><div class="save-row"><div><h3>Save your session</h3><small>Values save as you type. Tap Save workout to check cloud sync.</small></div><button type="button" class="primary" onclick="AthleteCloud.saveNow()">Save workout</button></div><div class="save-explainer">The status near the top distinguishes device storage from cloud storage. If a conflict appears, export a backup before choosing a version.</div></section>'
}
async function activate(){if(!user){notice('Sign in to enable sync.');return}enabled=true;state.cloudEnabled=true;localStorage.setItem(KEY,JSON.stringify(state));await sync();render()}
async function login(action){if(!client){notice('The cloud connection did not load. Try reopening the app online.');return}if(authInFlight)return;authInFlight=true;authFeedback(action==='signup'?'Creating your account…':'Checking your sign-in…');var email=(document.getElementById('cloud-email')?.value||'').trim();var password=document.getElementById('cloud-pass')?.value||'';if(!email||password.length<6){authInFlight=false;notice('Please enter an email address and a password with at least six characters.');return}
try{var result=action==='signup'?await client.auth.signUp({email:email,password:password,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword({email:email,password:password});if(result.error)throw result.error;user=result.data.user||user;if(user)readBaseline();window.AthleteProfile?.authChanged(user);if(action==='signup'&&!result.data.session){authFeedback('Account created. Check your email to confirm, then sign in.')}else{authFeedback('Signed in. Enable sync below to merge your records.')}authInFlight=false;render();status()}catch(e){authInFlight=false;var msg=String(e.message||e);if(/email not confirmed/i.test(msg))notice('Email not confirmed. Please check your inbox and spam folder for the confirmation email, open the verification link, then sign in again.');else notice('Sign-in issue: '+msg)}}
async function logout(){if(!client)return;var result=await client.auth.signOut();if(result.error){notice(result.error.message);return}user=null;enabled=false;state.cloudEnabled=false;baseline={};conflicts={};window.AthleteProfile?.authChanged(null);localStorage.setItem(KEY,JSON.stringify(state));render()}
async function resolve(mode,day,side){var key=idFor(mode,day),x=conflicts[key];if(!x)return;try{var chosen=side==='cloud'?(x.mergedCloud||x.remote):(x.mergedDevice||state[mode][day]);await upload(mode,day,chosen);state[mode][day]=chosen;localStorage.setItem(KEY,JSON.stringify(state));delete conflicts[key];issue='';render();status()}catch(e){notice('Could not resolve conflict: '+e.message)}}
function profile(){var e=document.getElementById('profile-status');if(!e)return;e.innerHTML=user?'<span class="profile-avatar" aria-hidden="true">●</span><span><b>Signed in</b><small>'+escHtml(user.email||'Your account')+'</small></span><button type="button" onclick="tab=\'Settings\';render()">Profile</button>':'<span class="profile-avatar" aria-hidden="true">○</span><span><b>Guest mode</b><small>Records saved on this device</small></span><button type="button" onclick="tab=\'Settings\';render()">Sign in</button>'}
function settings(){var h='<section><h2>Cloud sync</h2><p>Sync private workout records across your iPhone and computer. Your current records stay on this device until you enable the first merge.</p>';if(!user){h+='<div class="auth-box"><label>Email</label><input id="cloud-email" type="email" autocomplete="email" placeholder="Email address"><label for="cloud-pass">Password</label><div class="password-field"><input id="cloud-pass" type="password" autocomplete="current-password" placeholder="Password · 6+ characters" aria-describedby="auth-feedback"><button id="show-password" type="button" aria-label="Show password" aria-pressed="false" onclick="AthleteCloud.passwordToggle()">Show</button></div><div id="auth-feedback" class="auth-feedback" role="status" aria-live="polite>'+escHtml(authMessage)+'</div><div class="row"><button type="button" class="primary" onclick="AthleteCloud.login(\'signin\')">Sign in</button><button type="button" onclick="AthleteCloud.login(\'signup\')">Create account</button></div></div><p><small>If you register, confirm your email before signing in. Use an original password.</small></p>'}else{h+='<p>Account: <b>'+escHtml(user.email||'Signed-in account')+'</b></p><div class="row">'+(enabled?'<button class="primary" onclick="AthleteCloud.sync()">Sync now</button>':'<button class="primary" onclick="AthleteCloud.activate()">Enable sync and merge device data</button>')+'<button onclick="AthleteCloud.logout()">Sign out</button></div><p><small>'+(enabled?'Cloud sync is enabled. Changes are checked automatically while this app is open.':'Your existing local records have not been transferred yet.')+'</small></p>'}
Object.values(conflicts).forEach(function(x){h+='<div class="conflict"><b>Conflicting records · '+escHtml(x.day)+' ('+escHtml(x.mode)+')</b><p>Conflicting field(s): '+escHtml((x.paths||[]).slice(0,3).join(', ')||'this date')+'. Other entries will be combined. Export a JSON backup first.</p><div class="row"><button onclick="AthleteCloud.resolve(\''+x.mode+'\',\''+x.day+'\',\'device\')">Keep this device</button><button onclick="AthleteCloud.resolve(\''+x.mode+'\',\''+x.day+'\',\'cloud\')">Keep cloud</button></div></div>'});return h+'</section>'}
async function init(){try{if(!window.supabase||!window.supabase.createClient){notice('Cloud library did not load. Offline mode is still available.');return}client=window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});var response=await client.auth.getSession();user=response.data?.session?.user||null;enabled=!!state.cloudEnabled&&!!user;client.auth.onAuthStateChange(function(event,session){var old=user?.id||null,newId=session?.user?.id||null;user=session?.user||null;if(old&&newId!==old){baseline={};conflicts={};enabled=false;state.cloudEnabled=false;localStorage.setItem(KEY,JSON.stringify(state))}status();if(old!==newId)window.AthleteProfile?.authChanged(user);if(old!==newId&&!authInFlight&&tab==='Settings')render()});readBaseline();status();window.AthleteProfile?.authChanged(user);render();if(enabled)await sync()}catch(e){notice('Cloud connection failed: '+(e.message||e))}}
window.AthleteCloud={changed:changed,sync:sync,activate:activate,login:login,logout:logout,resolve:resolve,settings:settings,init:init,passwordToggle:passwordToggle,saveNow:saveNow,saveWidget:saveWidget,getClient:()=>client,getUser:()=>user,status:status,reportError:notice};
window.addEventListener('online',function(){if(enabled)sync()});setInterval(function(){if(enabled&&navigator.onLine)sync()},30000);init();
})();