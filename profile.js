(function(){
'use strict';
var OPTIONS={
 avatars:{bolt:'⚡',runner:'🏃',trophy:'🏆',mountain:'⛰️',star:'⭐',target:'🎯'},
 focus:{sprint:'100m / 200m sprint',speedstrength:'Speed + strength',allaround:'All-around athlete'},
 accents:{teal:'#5eead4',blue:'#75c8fb',violet:'#b6a1ff',amber:'#f2c278'}
};
var DEFAULT={display_name:'',avatar:'bolt',focus:'sprint',accent:'teal',motto:''};
var profile={...DEFAULT},owner=null,pending=false,message='',loading=false;
function html(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function key(userId){return 'athlete-hq-profile-v1-'+(userId||'guest')}
function fresh(raw){raw=raw||{};return {
 display_name:String(raw.display_name||'').slice(0,32),
 avatar:Object.hasOwn(OPTIONS.avatars,raw.avatar)?raw.avatar:'bolt',
 focus:Object.hasOwn(OPTIONS.focus,raw.focus)?raw.focus:'sprint',
 accent:Object.hasOwn(OPTIONS.accents,raw.accent)?raw.accent:'teal',
 motto:String(raw.motto||'').slice(0,100)
}}
function localLoad(id){try{var v=JSON.parse(localStorage.getItem(key(id)));if(v&&typeof v==='object')return {data:fresh(v.data),pending:!!v.pending}}catch(e){}return {data:{...DEFAULT},pending:false}}
function localSave(){try{localStorage.setItem(key(owner),JSON.stringify({data:profile,pending,updated:Date.now()}));return true}catch(e){message='This device cannot save profile preferences. Check browser storage.';return false}}
function status(text){message=text;var el=document.getElementById('profile-feedback');if(el)el.textContent=text}
function apply(){document.documentElement.style.setProperty('--accent',OPTIONS.accents[profile.accent]);var hero=document.getElementById('profile-welcome');if(hero)hero.innerHTML=greetingInner()}
function greetingInner(){var name=profile.display_name.trim();return '<span class="welcome-avatar" aria-hidden="true">'+html(OPTIONS.avatars[profile.avatar])+'</span><span><small>'+(name?'YOUR ATHLETE HQ':'WELCOME TO ATHLETE HQ')+'</small><b>'+(name?'Welcome back, '+html(name):'Your training space')+'</b><span class="welcome-focus">'+html(OPTIONS.focus[profile.focus])+'</span>'+(profile.motto?'<span class="welcome-motto">“'+html(profile.motto)+'”</span>':'')+'</span>'}
function greeting(){return '<section class="welcome-card" id="profile-welcome">'+greetingInner()+'</section>'}
function avatarChoice(k){return '<option value="'+k+'"'+(profile.avatar===k?' selected':'')+'>'+OPTIONS.avatars[k]+' '+({bolt:'Bolt',runner:'Runner',trophy:'Trophy',mountain:'Mountain',star:'Star',target:'Target'}[k])+'</option>'}
function selector(values,selected){return Object.entries(values).map(([k,v])=>'<option value="'+k+'"'+(selected===k?' selected':'')+'>'+html(v)+'</option>').join('')}
function settings(){return '<section class="profile-editor"><div class="profile-editor-header"><div class="profile-large-avatar" aria-hidden="true">'+html(OPTIONS.avatars[profile.avatar])+'</div><div><span class="tag">YOUR PROFILE</span><h2>Make Athlete HQ yours</h2><small>Private to your account. Only your display name appears in the Workout greeting.</small></div></div>'+
'<label for="profile-name">Display name / username</label><input id="profile-name" maxlength="32" autocomplete="nickname" placeholder="How you want to be greeted" value="'+html(profile.display_name)+'">'+
'<div class="profile-fields"><div><label for="profile-avatar">Avatar icon</label><select id="profile-avatar">'+Object.keys(OPTIONS.avatars).map(avatarChoice).join('')+'</select></div><div><label for="profile-accent">Accent color</label><select id="profile-accent">'+selector({teal:'Teal',blue:'Sky blue',violet:'Violet',amber:'Gold'},profile.accent)+'</select></div></div>'+
'<label for="profile-focus">Training focus</label><select id="profile-focus">'+selector(OPTIONS.focus,profile.focus)+'</select>'+
'<label for="profile-motto">Personal motto (optional)</label><input id="profile-motto" maxlength="100" placeholder="A reminder that motivates you" value="'+html(profile.motto)+'">'+
'<div class="profile-preview"><small>WORKOUT PREVIEW</small><strong>'+html(OPTIONS.avatars[profile.avatar])+' '+html(profile.display_name?'Welcome back, '+profile.display_name:'Your training space')+'</strong><small>'+html(OPTIONS.focus[profile.focus])+'</small></div>'+
'<div class="row"><button class="primary" type="button" onclick="AthleteProfile.save()">Save profile</button><button type="button" onclick="AthleteProfile.reset()">Reset appearance</button></div>'+
'<p id="profile-feedback" class="profile-feedback" role="status" aria-live="polite">'+html(message||(!owner?'Saved only on this device until you sign in.':pending?'Saved locally; cloud sync pending.':'Profile ready.'))+'</p></section>'}
function readForm(){var value=id=>document.getElementById(id)?.value??'';return fresh({display_name:value('profile-name').trim(),avatar:value('profile-avatar'),accent:value('profile-accent'),focus:value('profile-focus'),motto:value('profile-motto').trim()})}
function validate(data){if(data.display_name.length>32||data.motto.length>100)return 'Please shorten the display name or motto.';return null}
async function save(){var next=readForm(),err=validate(next);if(err){status(err);return false}profile=next;pending=!!owner;localSave();apply();status(owner?'Saved on this device. Updating your cloud profile…':'Saved on this device. Sign in to sync your profile.');if(owner)return await push();if(typeof render==='function')render();return true}
async function push(){var sdk=window.AthleteCloud?.getClient?.(),active=window.AthleteCloud?.getUser?.();if(!owner||!sdk||!active||active.id!==owner){status('Saved on this device; sign in to sync your profile.');return false}try{
 var payload={user_id:owner,display_name:profile.display_name||'Athlete',avatar:profile.avatar,focus:profile.focus,accent:profile.accent,motto:profile.motto,updated_at:new Date().toISOString()};
 var result=await sdk.from('athlete_profiles').upsert(payload,{onConflict:'user_id'}).select('user_id').single();
 if(result.error)throw result.error;pending=false;localSave();status('Profile saved locally and synced to cloud.');apply();if(typeof render==='function')render();return true;
}catch(e){status('Saved locally; cloud profile could not sync: '+String(e.message||e));return false}}
async function loadRemote(id){var sdk=window.AthleteCloud?.getClient?.(),active=window.AthleteCloud?.getUser?.();if(!sdk||!active||active.id!==id)return;if(loading)return;loading=true;try{
 var result=await sdk.from('athlete_profiles').select('display_name,avatar,focus,accent,motto').eq('user_id',id).maybeSingle();
 if(result.error)throw result.error;
 if(owner!==id)return;
 if(pending){await push();return}
 if(result.data){profile=fresh(result.data);localSave();status('Profile loaded from your account.');apply();if(typeof render==='function')render()}else{status('Choose your profile details, then save to sync them.')}
}catch(e){status('Showing saved local profile; cloud fetch unavailable: '+String(e.message||e))}finally{loading=false}}
function authChanged(user){var newOwner=user?.id||null;if(newOwner!==owner){owner=newOwner;var saved=localLoad(owner);profile=saved.data;pending=saved.pending;apply();if(typeof render==='function')render()}if(owner)loadRemote(owner);else status('Guest profile on this device.')}
function init(){authChanged(window.AthleteCloud?.getUser?.()||null);apply()}
function reset(){profile={...DEFAULT};pending=!!owner;localSave();apply();status('Appearance reset on this device. Save profile to sync the reset.');if(typeof render==='function')render()}
window.AthleteProfile={settings,greeting,init,authChanged,save,reset,profile:()=>({...profile}),getStatus:()=>message};
init();
})();