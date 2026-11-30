(function(){
'use strict';
var OPTIONS={
 avatars:{bolt:'⚡',runner:'🏃',trophy:'🏆',mountain:'⛰️',star:'⭐',target:'🎯',flame:'🔥',rocket:'🚀',medal:'🥇',crown:'👑',wolf:'🐺',lion:'🦁',eagle:'🦅',dumbbell:'🏋️',soccer:'⚽',basketball:'🏀',wave:'🌊',compass:'🧭',heart:'💚',leaf:'🌿',sun:'☀️',moon:'🌙',diamond:'💎',firework:'✨'},
 focus:{sprint:'100m / 200m sprint',speedstrength:'Speed + strength',allaround:'All-around athlete',acceleration:'Acceleration & starts',maxvelocity:'Top-end sprint speed',sprintendurance:'Speed endurance (100m / 200m)',explosivepower:'Explosive power',strength:'Strength development',mobility:'Mobility & movement',recovery:'Recovery & return to sport',jumping:'Jumps & plyometrics',conditioning:'General conditioning',football:'Football performance',track:'Track & field',multisport:'Multi-sport performance'},
 accents:{teal:'#5eead4',blue:'#75c8fb',violet:'#b6a1ff',amber:'#f2c278',coral:'#ff927e',rose:'#ff83b6',mint:'#87e8af',lime:'#c5e779',cyan:'#6ce8f0',indigo:'#929dff',magenta:'#e39af6',orange:'#ffb16c'},
 themes:{midnight:'Midnight Navy',ocean:'Deep Ocean',forest:'Evergreen',sunset:'Sunset Glow',lavender:'Purple Night',frost:'Frost Light',charcoal:'Graphite'}
};
var DEFAULT={display_name:'',avatar:'bolt',focus:'sprint',accent:'teal',theme:'midnight',motto:''};
var profile={...DEFAULT},owner=null,pending=false,message='',loading=false;
function html(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function key(userId){return 'athlete-hq-profile-v1-'+(userId||'guest')}
function fresh(raw){raw=raw||{};return {
 display_name:String(raw.display_name||'').slice(0,32),
 avatar:Object.hasOwn(OPTIONS.avatars,raw.avatar)?raw.avatar:'bolt',
 focus:Object.hasOwn(OPTIONS.focus,raw.focus)?raw.focus:'sprint',
 accent:Object.hasOwn(OPTIONS.accents,raw.accent)?raw.accent:'teal',
 theme:Object.hasOwn(OPTIONS.themes,raw.theme)?raw.theme:'midnight',
 motto:String(raw.motto||'').slice(0,100)
}}
function localLoad(id){try{var v=JSON.parse(localStorage.getItem(key(id)));if(v&&typeof v==='object')return {data:fresh(v.data),pending:!!v.pending}}catch(e){}return {data:{...DEFAULT},pending:false}}
function localSave(){try{localStorage.setItem(key(owner),JSON.stringify({data:profile,pending,updated:Date.now()}));return true}catch(e){message='This device cannot save profile preferences. Check browser storage.';return false}}
function status(text){message=text;var el=document.getElementById('profile-feedback');if(el)el.textContent=text}
function apply(){document.body.setAttribute('data-theme',profile.theme);document.documentElement.style.setProperty('--profile-accent',OPTIONS.accents[profile.accent]);var hero=document.getElementById('profile-welcome');if(hero)hero.innerHTML=greetingInner()}
function greetingInner(){var name=profile.display_name.trim();return '<span class="welcome-avatar" aria-hidden="true">'+html(OPTIONS.avatars[profile.avatar])+'</span><span><small>'+(name?'YOUR ATHLETE HQ':'WELCOME TO ATHLETE HQ')+'</small><b>'+(name?'Welcome back, '+html(name):'Your training space')+'</b><span class="welcome-focus">'+html(OPTIONS.focus[profile.focus])+'</span>'+(profile.motto?'<span class="welcome-motto">“'+html(profile.motto)+'”</span>':'')+'</span>'}
function greeting(){return '<section class="welcome-card" id="profile-welcome">'+greetingInner()+'</section>'}

function avatarChoice(k){return '<option value="'+k+'"'+(profile.avatar===k?' selected':'')+'>'+OPTIONS.avatars[k]+' '+k[0].toUpperCase()+k.slice(1)+'</option>'}
function selector(values,selected){return Object.entries(values).map(([k,v])=>'<option value="'+k+'"'+(selected===k?' selected':'')+'>'+html(v)+'</option>').join('')}
function previewContent(data){return '<small>WORKOUT PREVIEW</small><strong>'+html(OPTIONS.avatars[data.avatar])+' '+html(data.display_name?'Welcome back, '+data.display_name:'Your training space')+'</strong><small>'+html(OPTIONS.focus[data.focus])+'</small>'+(data.motto?'<em>'+html(data.motto)+'</em>':'')}
function avatarButtons(selected){return Object.entries(OPTIONS.avatars).map(([key,emoji])=>'<button class="avatar-option'+(key===selected?' selected':'')+'" type="button" aria-label="'+html(key)+' avatar" aria-pressed="'+(key===selected)+'" onclick="AthleteProfile.chooseAvatar(\''+key+'\')">'+html(emoji)+'</button>').join('')}
function themeButtons(selected){return Object.entries(OPTIONS.themes).map(([key,name])=>'<button class="theme-option'+(key===selected?' selected':'')+'" type="button" aria-pressed="'+(key===selected)+'" onclick="AthleteProfile.chooseTheme(\''+key+'\')"><span class="theme-thumbnail theme-'+key+'"><i></i><i></i><i></i></span><span>'+html(name)+'</span></button>').join('')}
function colorButtons(selected){return Object.entries(OPTIONS.accents).map(([key,color])=>'<button type="button" class="color-option'+(key===selected?' selected':'')+'" aria-label="'+html(key)+' accent" title="'+html(key)+'" aria-pressed="'+(key===selected)+'" style="--swatch:'+color+'" onclick="AthleteProfile.chooseAccent(\''+key+'\')"><span></span></button>').join('')}
function settings(){return '<section class="profile-editor"><div class="profile-editor-header"><div class="profile-large-avatar" aria-hidden="true">'+html(OPTIONS.avatars[profile.avatar])+'</div><div><span class="tag">YOUR PROFILE</span><h2>Make Athlete HQ yours</h2><small>Your choices stay private and sync to your signed-in devices.</small></div></div>'+
'<label for="profile-name">Display name / username</label><input id="profile-name" maxlength="32" autocomplete="nickname" placeholder="How you want to be greeted" oninput="AthleteProfile.preview()" value="'+html(profile.display_name)+'">'+
'<label for="profile-avatar">Avatar emoji</label><select id="profile-avatar" onchange="AthleteProfile.preview()">'+Object.keys(OPTIONS.avatars).map(avatarChoice).join('')+'</select><div id="avatar-choices" class="avatar-grid" role="group" aria-label="Avatar emoji options">'+avatarButtons(profile.avatar)+'</div>'+
'<label for="profile-focus">Training focus</label><select id="profile-focus" onchange="AthleteProfile.preview()">'+selector(OPTIONS.focus,profile.focus)+'</select><small class="field-hint">This is a profile label—not an automatic training prescription.</small>'+
'<label for="profile-theme">App theme</label><select id="profile-theme" onchange="AthleteProfile.preview()">'+selector(OPTIONS.themes,profile.theme)+'</select><div id="theme-choices" class="theme-grid" role="group" aria-label="App theme options">'+themeButtons(profile.theme)+'</div>'+
'<label for="profile-accent">Accent color</label><select id="profile-accent" onchange="AthleteProfile.preview()">'+selector({teal:'Teal',blue:'Sky blue',violet:'Violet',amber:'Gold',coral:'Coral',rose:'Rose pink',mint:'Mint',lime:'Lime',cyan:'Cyan',indigo:'Indigo',magenta:'Magenta',orange:'Orange'},profile.accent)+'</select><div id="color-choices" class="color-grid" role="group" aria-label="Accent color options">'+colorButtons(profile.accent)+'</div>'+
'<label for="profile-motto">Personal motto (optional)</label><input id="profile-motto" maxlength="100" oninput="AthleteProfile.preview()" placeholder="A reminder that motivates you" value="'+html(profile.motto)+'">'+
'<div class="profile-preview" id="profile-preview">'+previewContent(profile)+'</div>'+
'<div class="row"><button class="primary" type="button" onclick="AthleteProfile.save()">Save profile & theme</button><button type="button" onclick="AthleteProfile.reset()">Reset appearance</button></div>'+
'<p id="profile-feedback" class="profile-feedback" role="status" aria-live="polite">'+html(message||(!owner?'Saved only on this device until you sign in.':pending?'Saved locally; cloud sync pending.':'Profile ready.'))+'</p></section>'}
function preview(){var data=readForm(),p=document.getElementById('profile-preview');if(p)p.innerHTML=previewContent(data);var avatar=document.querySelectorAll?.('.avatar-option')||[];avatar.forEach((node,i)=>{var selected=Object.keys(OPTIONS.avatars)[i]===data.avatar;node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',String(selected))});var tiles=document.querySelectorAll?.('.theme-option')||[];tiles.forEach((node,i)=>{var selected=Object.keys(OPTIONS.themes)[i]===data.theme;node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',String(selected))});var colors=document.querySelectorAll?.('.color-option')||[];colors.forEach((node,i)=>{var selected=Object.keys(OPTIONS.accents)[i]===data.accent;node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',String(selected))})}
function chooseAvatar(value){var e=document.getElementById('profile-avatar');if(e&&Object.hasOwn(OPTIONS.avatars,value)){e.value=value;preview()}}
function chooseTheme(value){var e=document.getElementById('profile-theme');if(e&&Object.hasOwn(OPTIONS.themes,value)){e.value=value;preview()}}
function chooseAccent(value){var e=document.getElementById('profile-accent');if(e&&Object.hasOwn(OPTIONS.accents,value)){e.value=value;preview()}}
function readForm(){var value=id=>document.getElementById(id)?.value??'';return fresh({display_name:value('profile-name').trim(),avatar:value('profile-avatar'),accent:value('profile-accent'),theme:value('profile-theme'),focus:value('profile-focus'),motto:value('profile-motto').trim()})}
function validate(data){if(data.display_name.length>32||data.motto.length>100)return 'Please shorten the display name or motto.';return null}
async function save(){var next=readForm(),err=validate(next);if(err){status(err);return false}profile=next;pending=!!owner;localSave();apply();status(owner?'Saved on this device. Updating your cloud profile…':'Saved on this device. Sign in to sync your profile.');if(owner)return await push();if(typeof render==='function')render();return true}
async function push(){var sdk=window.AthleteCloud?.getClient?.(),active=window.AthleteCloud?.getUser?.();if(!owner||!sdk||!active||active.id!==owner){status('Saved on this device; sign in to sync your profile.');return false}try{
 var payload={user_id:owner,display_name:profile.display_name||'Athlete',avatar:profile.avatar,focus:profile.focus,accent:profile.accent,theme:profile.theme,motto:profile.motto,updated_at:new Date().toISOString()};
 var result=await sdk.from('athlete_profiles').upsert(payload,{onConflict:'user_id'}).select('user_id').single();
 if(result.error)throw result.error;pending=false;localSave();status('Profile saved locally and synced to cloud.');apply();if(typeof render==='function')render();return true;
}catch(e){status('Saved locally; cloud profile could not sync: '+String(e.message||e));return false}}
async function loadRemote(id){var sdk=window.AthleteCloud?.getClient?.(),active=window.AthleteCloud?.getUser?.();if(!sdk||!active||active.id!==id)return;if(loading)return;loading=true;try{
 var result=await sdk.from('athlete_profiles').select('display_name,avatar,focus,accent,theme,motto').eq('user_id',id).maybeSingle();
 if(result.error)throw result.error;
 if(owner!==id)return;
 if(pending){await push();return}
 if(result.data){profile=fresh(result.data);localSave();status('Profile loaded from your account.');apply();if(typeof render==='function')render()}else{status('Choose your profile details, then save to sync them.')}
}catch(e){status('Showing saved local profile; cloud fetch unavailable: '+String(e.message||e))}finally{loading=false}}
function authChanged(user){var newOwner=user?.id||null;if(newOwner!==owner){owner=newOwner;var saved=localLoad(owner);profile=saved.data;pending=saved.pending;apply();if(typeof render==='function')render()}if(owner)loadRemote(owner);else status('Guest profile on this device.')}
function init(){authChanged(window.AthleteCloud?.getUser?.()||null);apply()}
function reset(){profile={...DEFAULT};pending=!!owner;localSave();apply();status('Appearance reset on this device. Save profile to sync the reset.');if(typeof render==='function')render()}
window.AthleteProfile={settings,greeting,init,authChanged,save,reset,preview,chooseAvatar,chooseTheme,chooseAccent,profile:()=>({...profile}),getStatus:()=>message};
init();
})();