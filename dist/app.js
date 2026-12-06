import {dnaSkills,ensureDna,analyzeDna,renderDnaRadar,strengthReason,topMistakes} from './dna.js';
import {appConfig,missingReleaseFields,readRuntimeAppInfo} from './config.js';
import {showRewardedAd,shouldTriggerInterstitial,showInterstitialAd,STORE_PACKS,applyStorePack,HINT_AD_REWARD} from './ads.js';
import {buildDefaultState,migrateState,sanitizeBackupPayload,syncActiveIntoRegistry,switchLocalProfile,createLocalProfile,deleteLocalProfile,rankTitleFor,ageGroups,profiles,ageFromDob,ageGroupFromAge,effectiveReminderTime,applyProfilePreset} from './profiles.js';
import {renderSettingsView,subpageTitles,professionOptions} from './settings-ui.js';
import {buildNotificationPlan} from './notifications.js';
import {streakInfo,reconcileStreakShields,buyStreakShield,canRecoverStreak,SHIELD_COST,MAX_SHIELDS} from './streak.js';
import {ruleText,equalJumpExample} from './rules.js';
import {supportsNotes,nextHole,computeElapsed,createGameSession,buildSessionSnapshot,computeHint,applyBoardMove,completeGame,sampleSolution} from './controller.js';
import {worlds,categories,tints,worldIcons,icon} from './ui.js';
import {mechanics,fresh,hash,levelPlan} from './engine.js';
const $=s=>document.querySelector(s), main=$('#main'),dialog=$('#dialog');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,t,i='',c='secondary')=>'<button class="'+c+'" data-act="'+a+'">'+(i?icon(i):'')+t+'</button>';
const themes=[
 {id:'classic',name:'Classic Light',cost:0,preview:['#f9f9fc','#7048da','#d5efdf'],desc:'Crisp studio white and lavender.'},
 {id:'mint',name:'Pastel Mint',cost:25,preview:['#f1faf5','#1b8a60','#c6edd9'],desc:'Calm sage greens and fresh mint.'},
 {id:'paper',name:'Warm Paper',cost:25,preview:['#fbf6ec','#b45309','#fde6bd'],desc:'Cozy cream notebook contrast.'},
 {id:'midnight',name:'Midnight Dark',cost:40,preview:['#161523','#8b6cf6','#254a3a'],desc:'Low-glare night mode for dark rooms.'},
 {id:'neon',name:'Neon Arcade',cost:60,preview:['#0f1021','#00d2ff','#1c4356'],desc:'Electric cyan and synthwave glow.'}
];
const avatars=['stars','castle','tree','crown','bulb','shapes'];
const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const defaultReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaults=buildDefaultState(dateKey(),defaultReduced);
let state=migrateState(null,dateKey(),defaultReduced);
try{const old=JSON.parse(localStorage.getItem('mindfinity.v1')||'{}');state=migrateState(old,dateKey(),defaultReduced)}catch{}
const initialShieldsUsed=reconcileStreakShields(state,dateKey());
if(initialShieldsUsed>0){try{localStorage.setItem('mindfinity.v1',JSON.stringify(state))}catch{}}
let page='home',settingsSub=null,world=0,mapFilter=-1,mode='adventure',game=null,returnGame=null,setup={world:0,mechanic:0,difficulty:1,timed:false,guided:true},campaign=[],audioCtx,musicTick,melody=0,flashes=0,toastTimeout,storageOK=true,dnaShowBaseline=false,wakeLockRef=null,wrongFlash=false,wrongTimer=null,cachedAssetCount=0,tourStep=0,onboardStep=0,onboardCelebrating=false,celebrateTimer=null;
let runtimeInfoCache={name:appConfig.appName,id:appConfig.packageId,version:appConfig.fallbackVersion,build:appConfig.fallbackBuild,platform:'Web / PWA',dynamic:false},lastWinSummary=null,pendingInterstitial=false,interstitialAbort=null;
const total=()=>Object.keys(state.stars).length,unlocked=()=>Math.min(1200,total()+1),starCount=()=>Object.values(state.stars).reduce((a,b)=>a+b,0);
const completeIn=w=>Object.keys(state.stars).filter(i=>Math.floor((i-1)/100)===w).length;
function save(){try{syncActiveIntoRegistry(state,dateKey(),defaultReduced);localStorage.setItem('mindfinity.v1',JSON.stringify(state));storageOK=true}catch{storageOK=false;toast('Browser storage is full. Export your progress in Settings.')}style()}
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').style.display='none',3000)}
const statusColors={classic:'#ffffff',mint:'#f1faf5',paper:'#fbf6ec',midnight:'#161523',neon:'#0f1021'};
const capPlugins=()=>typeof window!=='undefined'?window.Capacitor?.Plugins:null;
function effectiveTheme(){
 const app=state.settings.appearance||'light';
 const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
 const darkWanted=app==='dark'||(app==='system'&&sysDark);
 if(darkWanted){
  if(state.theme==='midnight'||state.theme==='neon')return state.theme;
  return state.lastDarkTheme||'midnight';
 }
 if(app==='light'&&(state.theme==='midnight'||state.theme==='neon'))return state.lastLightTheme||'classic';
 if(app==='system'&&!sysDark&&(state.theme==='midnight'||state.theme==='neon'))return state.lastLightTheme||'classic';
 return state.theme||'classic';
}
async function syncWakeLock(){
 try{
  const want=!!state.settings.keepAwake&&page==='game'&&game&&!game.paused&&!game.finished&&typeof document!=='undefined'&&!document.hidden;
  if(want&&!wakeLockRef&&typeof navigator!=='undefined'&&navigator.wakeLock?.request){
   wakeLockRef=await navigator.wakeLock.request('screen').catch(()=>null);
   wakeLockRef?.addEventListener?.('release',()=>{wakeLockRef=null});
  }else if(!want&&wakeLockRef){
   await wakeLockRef.release().catch(()=>{});wakeLockRef=null;
  }
 }catch{}
}
function buildAppNotifPlan(now=new Date()){
 const focusIdx=Number.isFinite(Number(state.player?.focusWorld))?Number(state.player.focusWorld):0;
 const hardest=topMistakes(state,1)[0];
 return buildNotificationPlan({
  state,
  todaySolved:!!state.playedDays?.[dateKey(now)],
  streakCount:streakInfo(state.playedDays,dateKey(now)).current,
  focusName:categories[focusIdx]||categories[0],
  hardestMech:hardest?mechanics[hardest.world]?.[hardest.mechanic]||'':'',
  rank:rankTitleFor(total()),
  now
 });
}
async function syncNotifications(notifyUser=false){
 const s=state.settings,ln=capPlugins()?.LocalNotifications,plan=buildAppNotifPlan();
 if(!ln){
  if(notifyUser){
   if(!plan.previews.length){toast('Enable Streak Saver or Daily reminders first to test alerts.');return}
   if(typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
   const p=plan.previews[0];
   toast(p.title+' — '+p.body);
  }
  return;
 }
 try{
  await ln.cancel({notifications:[{id:101},{id:102},{id:103},{id:104}]}).catch(()=>{});
  if(!plan.notifications.length){if(notifyUser)toast('All reminders are off.');return}
  const perm=await ln.checkPermissions();
  if(perm.display!=='granted'){
   const req=await ln.requestPermissions();
   if(req.display!=='granted'){if(notifyUser)toast('Notification permission was declined.');return}
  }
  await ln.schedule({notifications:plan.notifications});
  if(notifyUser)toast('Scheduled '+plan.notifications.length+' smart reminder'+(plan.notifications.length>1?'s':'')+(plan.shifted?' (Quiet Hours applied).':'.'));
 }catch{}
}
function style(){
 const s=state.settings,eff=effectiveTheme();
 document.body.classList.toggle('reduced',!!s.reduced);
 document.body.classList.toggle('high',!!s.high);
 document.body.classList.toggle('symbols',!!s.symbols);
 document.body.classList.toggle('largeText',!!s.largeText);
 document.body.classList.toggle('largeTargets',!!s.largeTargets);
 document.body.classList.toggle('cv-deut',s.colorVision==='deut');
 document.body.classList.toggle('cv-trit',s.colorVision==='trit');
 document.body.classList.toggle('inGame',page==='game');
 document.body.classList.toggle('inOnboarding',page==='home'&&(needsOnboarding()||onboardCelebrating));
 document.documentElement?.style?.setProperty?.('--fontScale',String(s.fontScale||(s.largeText?1.15:1)));
 for(const t of themes)document.body.classList.toggle('theme-'+t.id,eff===t.id);
 $('meta[name="theme-color"]')?.setAttribute?.('content',statusColors[eff]||'#7048da');
 const st=capPlugins()?.StatusBar;
 if(st){const dark=eff==='midnight'||eff==='neon';st.setStyle({style:dark?'DARK':'LIGHT'}).catch(()=>{});st.setBackgroundColor({color:statusColors[eff]||'#ffffff'}).catch(()=>{})}
 syncWakeLock();
}
function applyProfile(id){
 if(applyProfilePreset(state,id))save();
}
function speak(text){
 if(!state.settings.tts||typeof window==='undefined'||!('speechSynthesis' in window))return;
 try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=Number(state.settings.ttsRate||(state.profile==='elder'?.92:1));window.speechSynthesis.speak(u)}catch{}
}
function vibrate(pattern){if(!state.settings.haptics)return;const hap=capPlugins()?.Haptics;if(hap)hap.impact({style:Array.isArray(pattern)?'MEDIUM':'LIGHT'}).catch(()=>{});if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'){try{navigator.vibrate(pattern)}catch{}}}
const worldRoots=[261.6,293.7,329.6,349.2,392.0,440.0,493.9,523.3,587.3,659.3];
const scaleRatios=[1,9/8,5/4,3/2,5/3,2];
function worldTone(step=0,len=.08,type='sine'){const root=worldRoots[(game?.world??0)%worldRoots.length];tone(root*scaleRatios[Math.abs(step)%scaleRatios.length],len,type)}
function tone(f=420,length=.07,type='sine',music=false){const s=state.settings;if(s.mute||!(music?s.music:s.effects))return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const now=audioCtx.currentTime,peak=Math.max(.00011,(music?s.musicVolume:s.effectsVolume)*.0008),o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(peak,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+length);o.connect(g).connect(audioCtx.destination);o.start(now);o.stop(now+length);if(!music&&type==='sine'&&f>=220){const h=audioCtx.createOscillator(),hg=audioCtx.createGain();h.type='triangle';h.frequency.value=f*2;hg.gain.setValueAtTime(.0001,now);hg.gain.exponentialRampToValueAtTime(Math.max(.00011,peak*.22),now+.01);hg.gain.exponentialRampToValueAtTime(.0001,now+Math.min(length,.12));h.connect(hg).connect(audioCtx.destination);h.start(now);h.stop(now+Math.min(length,.12))}}catch{}}
function music(){clearInterval(musicTick);musicTick=null;if(state.settings.music&&!state.settings.mute)musicTick=setInterval(()=>{if(!document.hidden)tone([261.6,329.6,392,523.3,440,349.2,293.7,392][melody++%8],1.4,'sine',true)},1100)}
const experiences=['Beginner','Intermediate','Pro','Skip'],expText=["I'm new to brain puzzles.","I have played puzzle games before.","I love challenging brain puzzles.","Let me explore on my own."];
const experienceOptions=(current,includeBlank=false)=>(includeBlank?'<option value="" '+(!current?'selected':'')+'>Select skill level…</option>':'')+experiences.map((x)=>'<option value="'+x+'" '+(current===x?'selected':'')+'>'+x+'</option>').join('');
function setExperience(value){state.experience=value;state.settings.tutorial=value!=='Pro'&&value!=='Skip';save()}
const playStreak=()=>{if(reconcileStreakShields(state,dateKey())>0)save();return streakInfo(state.playedDays,dateKey(),state.shieldedDays);};
const badges=[
 ['Three in a Row','Finish a puzzle on three consecutive days.',3,()=>playStreak().best,'calendar',25],
 ['Weekly Regular','Finish a puzzle on seven consecutive days.',7,()=>playStreak().best,'calendar',50],
 ['Monthly Master','Reach a 30-day play streak.',30,()=>playStreak().best,'crown',100],
 ['First Step','Complete your first campaign level.',1,total,'flag'],['Curious Mind','Solve ten practice puzzles.',10,()=>state.practice,'bulb'],['Perfect Start','Earn ten three-star ratings.',10,()=>Object.values(state.stars).filter(x=>x===3).length,'stars'],['Number Ninja','Complete Number Kingdom.',100,()=>completeIn(0),'castle'],['Memory Master','Complete Memory Forest.',100,()=>completeIn(4),'tree'],['Word Wizard','Complete Word Meadow.',100,()=>completeIn(10),'book'],['Focus Master','Complete Focus Peak.',100,()=>completeIn(11),'clock'],['No Help Needed','Solve ten campaign levels without hints.',10,()=>Object.keys(state.clean).length,'bulb'],['Halfway Hero','Complete 600 campaign levels.',600,total,'award'],['Puzzle Legend','Finish all twelve worlds.',1200,total,'map'],['Mastermind','Earn every campaign star.',3600,starCount,'crown']];
function nav(){
 const tab=page==='worlds'?'worlds':page==='achievements'?'achievements':page==='settings'?'settings':(page==='setup'&&mode==='daily')?'daily':'home';
 $('nav').innerHTML=[['home','Play','game'],['worlds','Worlds','map'],['daily','Daily','calendar'],['achievements','Progress','award'],['settings','Settings','gear']].map(([a,t,i])=>btn(a,t,i,tab===a?'active':'')).join('');
 const bw=$('.brandWrap');
 if(page==='game'&&game){
  const label=game.id?'Level '+game.id:game.mode==='workout'?'Workout '+(game.workoutStep+1)+'/3':modeName(game.mode);
  if(bw)bw.innerHTML=btn('back','','back','iconBtn')+'<span class="topTitle">'+esc(label)+'</span>';
  $('.tools').innerHTML=(game.timed&&state.settings.showTimer?'<span id="timer" class="pill">'+timeText()+'</span>':'')+(state.settings.tts?tool('speak','Read puzzle aloud','sound'):'')+tool('rules','Puzzle rules','book')+tool('pause','Pause game','pause');
 }else if(page==='setup'&&mode!=='daily'){
  if(bw)bw.innerHTML=btn('home','','back','iconBtn')+'<span class="topTitle">'+esc(modeName(mode))+'</span>';
  $('.tools').innerHTML=stats()+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else if(page==='settings'&&settingsSub){
  if(bw)bw.innerHTML=btn('settingsBack','','back','iconBtn')+'<span class="topTitle">'+esc(subpageTitles[settingsSub]||'Settings')+'</span>';
  $('.tools').innerHTML=tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else if(page==='home'&&(needsOnboarding()||onboardCelebrating)){
  if(bw)bw.innerHTML='<span class="brand"><img src="./icon.svg" alt="">Mindfinity</span>';
  $('.tools').innerHTML=(onboardCelebrating?'':'<span class="stepBadge">Step '+(onboardStep+1)+' / 4</span>')+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else{
  if(bw)bw.innerHTML='<button class="brand" data-act="home" aria-label="Mindfinity home"><img src="./icon.svg" alt="">Mindfinity</button>';
  $('.tools').innerHTML=stats()+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }
}
function tool(a,label,i){return '<button class="iconBtn" data-act="'+a+'" title="'+label+'" aria-label="'+label+'">'+icon(i)+'</button>'}
function screen(name){page=name;flashes++;if(name!=='game'&&main.dataset)main.dataset.gameSig='';if(name!=='settings')settingsSub=null;style();nav();window.scrollTo(0,0);if(dialog.open)dialog.close()}
function stats(){return '<div class="stats"><span class="pill" title="Total stars">'+icon('star')+starCount()+'</span><button class="pill pillBtn" data-act="openStore" title="Open Store · '+state.coins+' coins" aria-label="Open Mindfinity Store, '+state.coins+' coins">'+icon('coin')+state.coins+'</button></div>'}
function todayWorkout(){const k=dateKey();return state.workout?.[k]||{done:0,bonus:false}}
function needsOnboarding(){
 const pl=state.player;
 return !state.experience||(!pl?.onboardingDone&&!pl?.name&&!pl?.dob&&!total());
}
function captureOnboardingInputs(){
 state.player??={...defaults.player};
 const nameEl=$('#playerName');
 if(nameEl&&typeof nameEl.value==='string'&&!(state.player.nameLocked&&state.player.name))state.player.name=nameEl.value.trim().slice(0,24);
 const dobEl=$('#playerDob');
 if(dobEl?.value){
  const dAge=ageFromDob(dobEl.value);
  if(dAge!=null){
   state.player.dob=dobEl.value;
   const agObj=ageGroups.find(x=>x.id===ageGroupFromAge(dAge));
   if(agObj){state.player.ageGroup=agObj.id;applyProfile(agObj.profile)}
  }
 }
 const profEl=$('#playerProfession');if(profEl&&profEl.value!=null)state.player.profession=profEl.value;
 const favEl=$('#favCategory');if(favEl&&favEl.value!=null)state.player.focusWorld=Number(favEl.value)||0;
 const expEl=$('#experience');if(expEl&&expEl.value)state.player.pendingExp=expEl.value;
 const streakChk=$('#onboardStreakNotif');
 if(streakChk&&typeof streakChk.checked==='boolean'){state.settings.notifStreakSaver=streakChk.checked;if(streakChk.checked)state.settings.notifDaily=true}
}
function markFieldError(sel,msg){
 const el=$(sel);
 if(el){el.classList?.add('inputError');el.focus?.();}
 toast(msg);
 return false;
}
function validateOnboardingStep(step){
 const pl=state.player||defaults.player;
 if(step===0){
  if((pl.name||'').trim().length<2)return markFieldError('#playerName','Please enter your name (at least 2 characters).');
 }else if(step===1){
  if(!(pl.profession||'').trim())return markFieldError('#playerProfession','Please select your profession / stage.');
 }else if(step===2){
  if(!(pl.pendingExp||'').trim())return markFieldError('#experience','Please select your skill level to calibrate.');
 }
 return true;
}
function completeOnboardingWizard(){
 captureOnboardingInputs();
 const pl=state.player;
 if(pl.name&&pl.name.trim())pl.nameLocked=true;
 const chosen=pl.pendingExp||'Beginner';
 setExperience(state.profile==='kids'||state.profile==='elder'?'Beginner':chosen);
 pl.onboardingDone=true;pl.tourDone=false;tourStep=0;onboardCelebrating=true;
 save();syncNotifications();
 tone(523,.1);setTimeout(()=>tone(659,.12),90);setTimeout(()=>tone(784,.22),180);vibrate([12,24,18]);
 home();
 clearTimeout(celebrateTimer);
 if(!state.settings.reduced)celebrateTimer=setTimeout(()=>{if(onboardCelebrating)action('onbEnterHub')},2400);
}
 function home(){screen('home');game=null;returnGame=null;const id=Math.min(state.last,unlocked()),w=Math.floor((id-1)/100),newbie=needsOnboarding();
  const pl=state.player||defaults.player,todayCount=state.dailySolved?.[dateKey()]||0,goalTarget=pl.dailyGoal||3,goalPct=Math.min(100,Math.round(100*todayCount/goalTarget));
  const wo=todayWorkout(),prof=state.profile?profiles[state.profile]:null;
  const favIdx=Number.isFinite(Number(pl.focusWorld))?Number(pl.focusWorld):0;
  if(onboardCelebrating){
   const ageLbl=(ageGroups.find(a=>a.id===pl.ageGroup)||ageGroups[2]).short;
   const displayName=esc(pl.name||'Explorer');
   const focusName=esc(categories[favIdx]);
   const expLbl=esc(state.experience||'Beginner');
   main.innerHTML='<section id="onboardCelebrate" class="wizardCelebrate" aria-live="polite"><div class="celebAura"><span class="celebRing r1"></span><span class="celebRing r2"></span><div class="celebBadge"><img src="./icon.svg" alt=""></div></div><span class="badge">'+icon('stars')+'Profile Configured</span><h2>Welcome, '+displayName+'</h2><p class="lead">Everything is calibrated for your cognitive training space.</p><ul class="celebSteps"><li class="c1">'+icon('check')+'<span>'+ageLbl+' comfort'+(pl.profession?' · '+esc(pl.profession):'')+' calibrated</span></li><li class="c2">'+icon('check')+'<span>'+focusName+' · '+expLbl+' track ready</span></li><li class="c3">'+icon('check')+'<span>Interactive workspace tour ready</span></li></ul><div class="wizardActions single">'+btn('onbEnterHub',pl.startAt==='category'?'Continue · '+esc(categories[favIdx].split(' ')[0]):'Enter Mindfinity','play','primary')+'</div></section>';
   return;
  }
  if(newbie){
   const step=Math.max(0,Math.min(3,onboardStep));
   const derived=ageFromDob(pl.dob);
   const startAt=pl.startAt==='category'?'category':'campaign';
   const expSelVal=pl.pendingExp||'';
   const ageObj=ageGroups.find(a=>a.id===pl.ageGroup)||ageGroups[2];
   let stepBody='';
   if(step===0){
    const avatarStrip='<div class="avatarRow" role="group" aria-label="Choose avatar">'+avatars.map(av=>'<button class="avatarBtn '+(pl.avatar===av?'on':'')+'" data-act="avatar:'+av+'" aria-label="Avatar '+av+'">'+icon(av)+'</button>').join('')+'</div>';
    const nameField=(pl.nameLocked&&pl.name)
     ?'<div class="onboardField"><span class="fieldLabel">Your name (locked)</span><input id="playerName" class="appInput lockedInput" type="text" value="'+esc(pl.name)+'" readonly aria-label="Your name"></div>'
     :'<label class="onboardField"><span class="fieldLabel">Your name</span><input id="playerName" class="appInput" type="text" maxlength="24" placeholder="Enter your name" value="'+esc(pl.name)+'" aria-label="Your name"><small class="fieldHint">Once confirmed, your profile name locks to keep your journey yours.</small></label>';
    const dobField='<label class="onboardField"><span class="spread"><span class="fieldLabel">Date of birth</span>'+(derived!=null?'<em class="ageBadge">'+(derived)+' yrs · '+esc(ageObj.short)+'</em>':'')+'</span><input id="playerDob" class="appInput" type="date" max="'+dateKey()+'" value="'+esc(pl.dob||'')+'" aria-label="Date of birth"></label>';
    const ageRow='<div class="onboardField"><span class="spread"><span class="fieldLabel">Age level</span><small class="fieldHint">Update once later in Settings</small></span><div class="ageGrid" role="group" aria-label="Select age group">'+ageGroups.map(ag=>'<button class="segBtn '+(pl.ageGroup===ag.id?'on':'')+'" data-act="age:'+ag.id+'">'+ag.label+'</button>').join('')+'</div></div>';
    stepBody='<h2>Create your profile</h2><p>Choose an emblem, your display name, and age details for tailored comfort.</p>'+avatarStrip+nameField+dobField+ageRow;
   }else if(step===1){
    const profField='<label class="onboardField"><span class="fieldLabel">Profession / Stage</span><select id="playerProfession" class="appSelect" aria-label="Profession">'+professionOptions(pl.profession||'')+'</select></label>';
    const favField='<label class="onboardField"><span class="fieldLabel">Best or favorite category</span><select id="favCategory" class="appSelect" aria-label="Favorite puzzle category">'+categories.map((c,i)=>'<option value="'+i+'" '+(favIdx===i?'selected':'')+'>'+esc(c)+' ('+esc(worlds[i])+')</option>').join('')+'</select></label>';
    const goalRow='<div class="onboardField"><span class="fieldLabel">Daily goal</span><div class="goalRow" role="group" aria-label="Daily puzzle goal">'+[1,3,5].map(g=>'<button class="segBtn '+(goalTarget===g?'on':'')+'" data-act="goal:'+g+'">'+g+'/day</button>').join('')+'</div></div>';
    stepBody='<h2>Personalize your routine</h2><p>Select your background, favorite puzzle domain, and daily target.</p>'+profField+favField+goalRow;
   }else if(step===2){
    const startPathRow='<div class="onboardField"><span class="fieldLabel">Where to start</span><div class="seg twoCol">'+btn('startAt:campaign','Campaign Level 1','',startAt==='campaign'?'on':'')+btn('startAt:category','Focus Category','',startAt==='category'?'on':'')+'</div><small id="startSummary" class="fieldHint">'+(startAt==='category'?'Opens '+esc(categories[favIdx])+' tuned to '+esc(expSelVal)+' challenge.':'Starts at Level 1'+(expSelVal==='Beginner'?' with friendly beginner pacing.':' and adapts as you progress.'))+'</small></div>';
    stepBody='<h2>Calibrate difficulty</h2><p>New solvers begin smoothly with guided hints; experienced players can raise the pace.</p><label class="onboardField"><span class="fieldLabel">Skill level</span><select id="experience" class="appSelect" aria-label="Puzzle experience">'+experienceOptions(expSelVal,true)+'</select></label>'+startPathRow;
   }else{
    const summary='<div class="wizardSummary"><div class="kvRow"><span>Name</span><strong>'+esc(pl.name||'Explorer')+'</strong></div><div class="kvRow"><span>Age level</span><strong>'+esc(ageObj.label)+(derived!=null?' ('+derived+' yrs)':'')+'</strong></div>'+(pl.profession?'<div class="kvRow"><span>Profession</span><strong>'+esc(pl.profession)+'</strong></div>':'')+'<div class="kvRow"><span>Favorite category</span><strong>'+esc(categories[favIdx])+'</strong></div><div class="kvRow"><span>Starting path</span><strong>'+esc(expSelVal)+' · '+(startAt==='category'?'Focus Category':'Campaign Level 1')+'</strong></div></div>';
    const streakOpt='<label class="onboardCheck"><input id="onboardStreakNotif" type="checkbox" '+(state.settings.notifStreakSaver?'checked':'')+'><span><strong>Smart Streak Saver</strong><small>Evening alert before midnight if today’s puzzle isn’t done yet</small></span></label>';
    stepBody='<h2>Ready to begin</h2><p>Review your preferences and turn on optional evening streak protection.</p>'+summary+streakOpt;
   }
   const footerBtns=(step>0?btn('onbPrev','Back','','secondary'):'')+(step<3?btn('onbNext','Next','right','primary'):btn('onbFinish','Complete & Launch','stars','primary'));
   main.innerHTML='<section id="onboardWizard" class="wizardCard"><div class="wizardHead"><div class="spread"><span class="badge">'+icon('flag')+'Setup</span><small class="meta">Step '+(step+1)+' of 4</small></div><div class="wizardProgress"><i style="width:'+((step+1)*25)+'%"></i></div></div><div class="wizardStepPane" key="'+step+'">'+stepBody+'</div><div class="wizardActions '+(step===0?'single':'')+'">'+footerBtns+'</div></section>';
   return;
  }
  const greeting='Hi, '+esc(pl.name||'Explorer');
  const circ=100.5,ringOff=(circ*(1-goalPct/100)).toFixed(1);
  const rankLbl=rankTitleFor(total());
  const subMeta=[pl.profession||rankLbl,todayCount>=goalTarget?'Daily goal met':null].filter(Boolean).join(' · ');
  const tourCard=pl.tourDone?'':tourMarkup();
  const spot=()=>'';
  const goalCard='<section class="goalBar'+spot('goal')+'"><div class="avatarBadge">'+icon(pl.avatar||'stars')+'</div><div class="grow"><div class="spread"><strong>'+greeting+'</strong><small class="goalMeta">'+esc(subMeta)+'</small></div><div class="progress"><i style="width:'+goalPct+'%"></i></div></div><div class="goalRight" title="Daily goal '+todayCount+' of '+goalTarget+'"><svg class="goalRing" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="ringBg"/><circle cx="20" cy="20" r="16" class="ringFg" stroke-dasharray="'+circ+'" stroke-dashoffset="'+ringOff+'"/></svg><span class="goalNum">'+todayCount+'/'+goalTarget+'</span></div>'+(prof?'<button class="profileChip" data-act="settings" title="Open Settings">'+esc(prof.short)+'</button>':'')+'</section>';
  const woNames=['Memory','Words','Logic'];
  const woDots='<div class="workoutDots" aria-hidden="true">'+woNames.map((n,i)=>'<span class="woDot '+(i<wo.done?'done':i===wo.done&&wo.done<3?'next':'')+'">'+(i<wo.done?icon('check'):'<b>'+(i+1)+'.</b>')+n+'</span>').join('')+'</div>';
  const workoutCard='<section class="workoutCard"><div class="grow"><div class="row woBadges"><span class="badge">'+icon('stars')+'5-Min Brain Walk</span><span class="coinTag">'+icon('coin')+'+30</span></div><h3>'+(wo.done>=3?'Workout complete':'Daily Workout · '+wo.done+' / 3')+'</h3><p>'+(wo.done>=3?'Today’s 3-pillar session is complete — replay anytime.':'Three quick rounds across Memory, Words & Logic')+'</p>'+woDots+'</div>'+btn('workout',wo.done>=3?'Replay':wo.done>0?'Continue ('+wo.done+'/3)':'Start','play','primary')+'</section>';
  const wDone=completeIn(w),wStarsHome=Object.entries(state.stars).filter(([i])=>Math.floor((i-1)/100)===w).reduce((s,[,v])=>s+v,0);
  const favNouns=['Numbers','Patterns','Sudoku','Logic','Memory','Shapes','Links','Mazes','Sorting','Mastermind','Words','Focus'];
  const favCta=btn('practiceSkill:'+favIdx,'Practice '+(favNouns[favIdx]||'Focus'),'bulb','secondary');
  const masteredW=worlds.filter((_,i)=>completeIn(i)===100).length,totalPct=Math.round(100*total()/1200);
  main.innerHTML=tourCard+goalCard+'<section class="hero compactHero'+spot('hero')+'" style="--tint:'+tints[w]+'"><div class="heroOrb" aria-hidden="true">'+icon(worldIcons[w])+'</div><div class="heroCopy"><div class="heroTop"><span class="badge">'+icon('flag')+'World '+(w+1)+' of 12</span><small class="meta">Level '+id+' / 1,200</small></div><h2>'+worlds[w]+'</h2><div class="heroProg"><div class="spread"><small>'+wDone+' / 100 levels</small><small>★ '+wStarsHome+' / 300</small></div><div class="progress"><i style="width:'+wDone+'%"></i></div></div><div class="heroActions">'+btn('continue',total()||state.session?'Continue playing':'Start Level 1','play','primary heroPrimary')+'<div class="heroDual">'+favCta+btn('expert','Expert Sums','','secondary')+'</div></div></div></section>'+workoutCard+'<section class="modes"><div class="sectionHead"><h2>Quick modes</h2><span class="meta">Pick a training style</span></div><div class="cards">'+[['practice','Practice','Guided or solo drills across 84 mechanics.','#e1f2e8','#bfdbcd'],['daily','Daily','One curated puzzle each day · +25 coins.','#fff0db','#ead5b8'],['endless','Endless','Continuous mixed runs — timed or relaxed.','#e4edfc','#c8d6ee']].map(([key,title,desc,bg,dot])=>'<button class="modeCard" data-act="'+key+'"><div class="cardArt" style="--tint:'+bg+';--dot:'+dot+'"><img src="./art/'+key+'.svg" alt=""></div><div class="cardBody"><h3>'+title+'</h3><p>'+desc+'</p><span class="go">'+icon('right')+'</span></div></button>').join('')+'</div></section>'+streakPanel().replace('<section class="streakStrip"','<section class="streakStrip'+spot('streak')+'"')+'<section class="journey'+spot('settings')+'"><div class="sectionHead"><h2>Your adventure</h2><span class="meta">'+masteredW+' / 12 worlds</span></div><div class="journeyPanel"><span class="worldIcon" style="background:'+tints[w]+'">'+icon('map')+'</span><div class="grow"><div class="spread"><strong>All 12 Worlds</strong><small>'+total()+' / 1,200 levels</small></div><div class="progress"><i style="width:'+totalPct+'%"></i></div></div>'+btn('worlds','Explore','right')+'</div></section>';
  if(!pl.tourDone)positionTour(true);
}
const tourStops=[
 {selector:'.heroCopy [data-act="continue"]',title:'Start your campaign',body:'Play your next campaign stage cleanly to earn up to 3★ and unlock new worlds.'},
 {selector:'.heroCopy [data-act="expert"]',title:'Challenge Expert Sums',body:'Tackle high-precision Cross Sums grids where every row and column must balance cleanly.'},
 {selector:'.modeCard[data-act="practice"]',title:'Focused Practice mode',body:'Train any mechanic untimed with guided next-step breakdowns and unlimited hints.'},
 {selector:'nav [data-act="achievements"]',title:'Track your Mind DNA',body:'Open Progress to inspect your 6-axis cognitive profile, rank badges, and mistake reviews.'}
];
function tourMarkup(){
 const stop=tourStops[tourStep];
 return '<aside id="appTour" class="tourCoach" aria-labelledby="tourHeading"><div class="spread"><small>Quick tour · '+(tourStep+1)+'/4</small>'+btn('tourFinish','Skip tour','','subtle compactBtn')+'</div><h3 id="tourHeading" tabindex="-1">'+stop.title+'</h3><p>'+stop.body+'</p><div class="actions">'+(tourStep?btn('tourPrev','Back','','secondary compactBtn'):'')+btn(tourStep===3?'tourFinish':'tourNext',tourStep===3?'Done':'Next','','primary compactBtn')+'</div></aside><div id="tourRing" aria-hidden="true"></div>';
}
function positionTour(reveal=false){
 const card=document.getElementById?.('appTour');
 if(!card)return;
 const target=document.querySelector(tourStops[tourStep].selector),ring=document.getElementById('tourRing');
 if(!target||!ring)return;
 if(reveal && !target.closest('nav'))target.scrollIntoView({block:'center',behavior:'instant'});
 const r=target.getBoundingClientRect(),h=card.offsetHeight,w=card.offsetWidth;
 const above=r.top>innerHeight-r.bottom;
 const top=above?r.top-h-10:r.bottom+10;
 card.style.top=Math.max(6,Math.min(innerHeight-h-6,top))+'px';
 card.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';
 Object.assign(ring.style,{left:(r.left-3)+'px',top:(r.top-3)+'px',width:(r.width+6)+'px',height:(r.height+6)+'px'});
 if(reveal)card.querySelector('h3').focus({preventScroll:true});
}
function changeTour(delta){
 tourStep=Math.max(0,Math.min(tourStops.length-1,tourStep+delta));
 const card=document.getElementById?.('appTour');
 if(!card){home();return}
 const next=document.createElement('template');next.innerHTML=tourMarkup();
 card.innerHTML=next.content.firstElementChild.innerHTML;
 positionTour(true);
}
window.addEventListener('resize',()=>positionTour());
window.addEventListener('scroll',()=>positionTour(),{passive:true});
const levelsPerPage=20;
let levelPage=0;

function openWorld(index, focusLevel=unlocked()){
 world=index;
 mapFilter=-1;
 const local=focusLevel-world*100-1;
 levelPage=local>=0 && local<100?Math.floor(local/levelsPerPage):0;
 map();
}

function levelTile(id,next){
 const plan=levelPlan(id),name=mechanics[plan.world][plan.mechanic];
 const stars=state.stars[id]||0,locked=id>next,current=id===next&&!stars;
 const status=locked?'locked':current?'next level':stars+(stars===1?' star':' stars');
 const marker=locked?icon('lock'):current?icon('play'):'★'.repeat(stars);
 return `<button data-act="level:${id}" class="${locked?'lockedCell':current?'current':'completedCell'}" ${locked?'disabled':''} ${current?'aria-current="step"':''} aria-label="Level ${id}, ${esc(name)}, ${status}" title="${esc(name)}"><span class="lvlNum">${id}</span><small class="${stars?'lvlStars':'levelMarker'}">${marker}</small></button>`;
}

function map(){
 if(page!=='worlds')screen('worlds');
 else if(dialog.open)dialog.close();
 const next=unlocked(),nextPlan=levelPlan(next),done=completeIn(world);
 const worldMechs=mechanics[world];
 const ids=Array.from({length:100},(_,i)=>world*100+i+1).filter(id=>mapFilter<0||levelPlan(id).mechanic===mapFilter);
 const start=levelPage*levelsPerPage,visible=ids.slice(start,start+levelsPerPage);
 const filtered=mapFilter>=0;
 const range=filtered?`Matches ${start+1}–${start+visible.length} of ${ids.length}`:`Levels ${visible[0]}–${visible.at(-1)}`;
 const worldOptions=worlds.map((name,i)=>`<option value="${i}" ${i===world?'selected':''}>${i+1}. ${esc(name)}${i>nextPlan.world?' (locked)':''}</option>`).join('');
 const filterOptions=worldMechs.map((name,i)=>`<option value="${i}" ${i===mapFilter?'selected':''}>${esc(name)}</option>`).join('');
 const playLabel=(state.stars[next]?'Replay':'Play')+' Level '+next+' · '+mechanics[nextPlan.world][nextPlan.mechanic];
 main.innerHTML=`<section class="levelPanel levelMap">
   <div class="worldHead mapSummary" style="--tint:${tints[world]}">
     <div class="spread"><span class="mapWorldIndex">${icon(worldIcons[world])} World ${world+1} of ${worlds.length}</span>
     <label class="worldPicker">Change world<select id="mapWorld" aria-label="Change world">${worldOptions}</select></label></div>
     <h1 class="pageTitle">${esc(worlds[world])}</h1>
     <div class="mapProgress"><progress value="${done}" max="100" aria-label="World completion"></progress><span>${done} of 100 complete</span></div>
     ${world>nextPlan.world?`<p class="mapLock">${icon('lock')} Complete Level ${world*100} to unlock this world.</p>`:''}
     ${btn('level:'+next,esc(playLabel),'play','primary mapPlay')}
   </div>
   <label class="mapFilter">Puzzle type<select id="mapMechanic"><option value="-1">All puzzles</option>${filterOptions}</select></label>
   <div class="mapPaging"><h2 aria-live="polite">${range}</h2><div>
     <button class="iconBtn" data-act="mapPrev" aria-label="Previous levels" ${start===0?'disabled':''}>${icon('back')}</button>
     <button class="iconBtn" data-act="mapNext" aria-label="Next levels" ${start+visible.length>=ids.length?'disabled':''}>${icon('right')}</button>
   </div></div>
   <div class="levels">${visible.map(id=>levelTile(id,next)).join('')}</div>
   ${filtered?btn('practiceMech:'+world+':'+mapFilter,'Practice '+esc(worldMechs[mapFilter]),'play','secondary mapPractice'):''}
 </section>`;
}

document.addEventListener('change',event=>{
 if(event.target.id==='mapWorld'){
  openWorld(Number(event.target.value));
  $('#mapWorld').focus();
 }else if(event.target.id==='mapMechanic'){
  mapFilter=Number(event.target.value);
  const local=unlocked()-world*100-1;
  levelPage=mapFilter<0 && local>=0 && local<100?Math.floor(local/levelsPerPage):0;
  map();
  $('#mapMechanic').focus();
 }
});
function streakPanel(){
 const {current,best,today,week}=playStreak();
 const shields=Math.max(0,Math.floor(Number(state.streakShields)||0));
 const rec=current===0?canRecoverStreak(state.playedDays,state.shieldedDays,dateKey()):{canRecover:false};
 const recoverBtn=rec.canRecover?btn('recoverStreakAd','Recover Streak · Watch Ad','play','primary shieldBuyBtn'):'';
 const cells=week.map(({key,played,shielded},i)=>{
   const date=new Date(key+'T12:00:00Z');
   const label=i===6?'Today':date.toLocaleDateString('en',{weekday:'short',timeZone:'UTC'});
   const cls=played?'hit':shielded?'shieldHit':'';
   const mark=played?icon('check'):shielded?icon('shield'):date.getUTCDate();
   return '<li aria-label="'+key+(played?', completed':shielded?', protected by Streak Shield':', no completion')+'"><span>'+label+'</span><b class="'+cls+'">'+mark+'</b></li>';
 }).join('');
 const shieldBtn=shields>=MAX_SHIELDS
   ?'<span class="shieldBadge full">'+icon('shield')+' '+shields+'/'+MAX_SHIELDS+' Shields Max</span>'
   :'<button class="secondary shieldBuyBtn" data-act="buyShield">'+icon('shield')+' Buy Shield ('+SHIELD_COST+' '+icon('coin')+')</button>';
 return '<section class="streakStrip" aria-label="Daily play streak"><div class="streakCopy"><h2>'+current+'-day streak</h2><p>'+(today?'Today’s streak goal is complete. Return tomorrow to extend it.':'Solve one puzzle in any mode today to '+(current?'extend':'start')+' your streak.')+'</p><div class="streakMetaRow"><small>Personal best · '+best+' days</small><span class="shieldBadge">'+icon('shield')+' '+shields+'/'+MAX_SHIELDS+' Shields</span>'+shieldBtn+recoverBtn+'</div></div><ul>'+cells+'</ul></section>';
}
function formatDuration(sec){if(!sec)return '0m';const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=sec%60;return h?h+'h '+m+'m':m?m+'m '+s+'s':s+'s'}
function statsDashboard(){
 const completed=total(),stars3=Object.values(state.stars).filter(x=>x===3).length;
 const rate=completed?Math.round(100*stars3/completed):0;
 const st=state.stats||defaults.stats;
 const totalSolved=Math.max(completed+state.practice+Object.keys(state.days).length,st.solved||0);
 const cards=[
  ['Puzzles solved',String(totalSolved),'All modes combined','flag'],
  ['3-star mastery',rate+'%',stars3+' of '+completed+' levels','star'],
  ['No-hint solves',String(Object.keys(state.clean).length),'Pure logic wins','bulb'],
  ['Fastest 3★',st.bestTime!=null?st.bestTime+'s':'—','Personal speed record','clock'],
  ['Total play time',formatDuration(st.totalTime||0),'Across solved boards','game'],
  ['Best streak',playStreak().best+' days','Daily consistency','calendar']
 ];
 return '<section class="statsDash"><h2>Player statistics</h2><div class="statsGrid">'+cards.map(([label,val,sub,ic])=>'<div class="statCard"><div class="statHead"><small>'+label+'</small><span class="statIco">'+icon(ic)+'</span></div><strong>'+val+'</strong><span>'+sub+'</span></div>').join('')+'</div></section>';
}
function skillProfile(){
 const dna=analyzeDna(state);
 return '<section class="skillsCard"><h2>Brain skills</h2><div class="skillList">'+dna.items.map(s=>{
  const maxStars=s.worlds.length*300;
  const earnedStars=s.worlds.reduce((sum,w)=>sum+Object.entries(state.stars).filter(([i])=>Math.floor((i-1)/100)===w).reduce((a,[,v])=>a+v,0),0);
  const pct=Math.max(0,Math.min(100,Math.round(100*earnedStars/maxStars)));
  const dnaPill=s.score?'<span class="dnaMini">DNA '+s.score+'</span>':'';
  return '<div class="skillRow"><div class="spread"><span class="skillName"><i class="skillDot" style="color:'+s.color+';background:'+s.color+'1a">'+icon(s.icon)+'</i><strong>'+s.name+'</strong></span><small>'+dnaPill+'★ '+earnedStars+' / '+maxStars+'</small></div><div class="progress"><i style="width:'+pct+'%;background:'+s.color+'"></i></div></div>';
 }).join('')+'</div></section>';
}
function mindDnaCard(){
 const dna=analyzeDna(state),top=dna.top,focus=dna.focusArea;
 const calLabel=dna.calibrated?('Index '+dna.avg):(dna.activeCount+' / 6 skills');
 const trendToggle=dna.hasTrend?btn('dnaCompare',dnaShowBaseline?'Hide baseline':'Compare trend','clock','subtle dnaToggle'):'';
 const legend=dnaShowBaseline&&dna.hasTrend?'<div class="dnaLegend"><span><i class="legCur"></i>Now</span><span><i class="legBase"></i>Baseline ('+esc(state.dna.baseline.date)+')</span></div>':'';
 const deltaText=dna.deltas.length
  ?dna.deltas.slice(0,3).map(d=>'<span class="dnaDelta '+(d.delta>0?'up':'down')+'">'+(d.delta>0?'▲ +':'▼ ')+d.delta+' '+d.short+'</span>').join('')
  :'<span class="muted">'+(dna.calibrated?'Keep solving daily & practice rounds to track your trend over time.':'Solve puzzles across more categories to sharpen your 6-axis Mind DNA.')+'</span>';
 const topHtml='<div class="dnaBox good"><small>Top strength</small><strong>'+(top?top.name:'Keep exploring')+'</strong><span>'+(top?top.score+'/100 · '+strengthReason(top):'Finish a puzzle to highlight strengths')+'</span></div>';
 const focusHtml='<div class="dnaBox focus"><small>'+(focus.score?'Next focus':'Unexplored area')+'</small><strong>'+focus.name+'</strong><span>'+(focus.score?'Index '+focus.score+'/100 · Room to grow':'0 solved · Try a starter round')+'</span>'+btn('practiceSkill:'+focus.worlds[0],'Practice '+focus.short,'play','secondary dnaCta')+'</div>';
 const mistakes=topMistakes(state,3);
 const reviewHtml=mistakes.length?'<div class="dnaReview"><div class="spread"><small>Learn from mistakes</small>'+btn('reviewMistake:'+mistakes[0].world+':'+mistakes[0].mechanic,'Fix tricky ('+mistakes.length+')','bulb','secondary dnaCta')+'</div><div class="mistakeChips">'+mistakes.map(m=>'<button class="mistakeChip" data-act="reviewMistake:'+m.world+':'+m.mechanic+'">'+esc(mechanics[m.world][m.mechanic])+'</button>').join('')+'</div></div>':'';
 return '<section class="dnaCard"><div class="spread"><div><small class="meta">Personal Skill Profile</small><h2>Mind DNA</h2></div><div class="row"><span class="badge">'+icon('stars')+calLabel+'</span>'+trendToggle+'</div></div><div class="dnaChartWrap">'+renderDnaRadar(dna,dnaShowBaseline)+legend+'</div><div class="dnaInsights">'+topHtml+focusHtml+'</div>'+reviewHtml+'<div class="dnaTrend"><small>Progress over time</small><div class="dnaDeltaRow">'+deltaText+'</div></div><p class="dnaNote">Built from your in-game accuracy, hint use, difficulty and pace — for fun and learning only, not an IQ or clinical test.</p></section>';
}
function rankBanner(earnedCount,badgeTotal){
 const done=total(),stars=starCount(),pct=Math.round(100*done/1200);
 const rank=done>=900?'Mindfinity Grandmaster':done>=500?'Logic Architect':done>=200?'Pattern Scholar':done>=50?'Puzzle Explorer':'Curious Beginner';
 return '<section class="rankHero"><div class="rankTop"><span class="rankEmblem">'+icon(done>=200?'crown':'stars')+'</span><div class="grow"><small class="meta">Brain Rank</small><h2>'+rank+'</h2></div><span class="badge">'+earnedCount+' / '+badgeTotal+' badges</span></div><div class="rankMetrics"><div><strong>'+done+'</strong><small>/ 1,200 levels</small></div><div><strong>'+stars+'</strong><small>/ 3,600 ★</small></div><div><strong>'+state.coins+'</strong><small>Coins</small></div></div><div class="progress"><i style="width:'+pct+'%"></i></div></section>';
}
function achievements(){
 screen('achievements');
 const all=badges.map(([title,desc,goal,get,ic,reward=15])=>({title,desc,goal,progress:Math.min(goal,get()),ic,reward,earned:!!state.badges[title]}));
 const earned=all.filter(b=>b.earned),pending=all.filter(b=>!b.earned).sort((a,b)=>b.progress/b.goal-a.progress/a.goal || a.goal-b.goal);
 function card(b){
   return '<article class="panel"><div class="spread"><span class="medal '+(b.earned?'earned':'')+'">'+icon(b.ic)+'</span><span class="reward">'+icon('coin')+b.reward+' coins</span></div><h3>'+b.title+'</h3><p>'+b.desc+'</p><div class="spread"><small>'+b.progress+' / '+b.goal+'</small><small>'+(b.earned?'Reward collected':b.progress>=b.goal?'Collect on next finish':'In progress')+'</small></div><progress aria-label="'+b.title+' progress" max="'+b.goal+'" value="'+b.progress+'"></progress></article>';
 }
 const group=(name,items)=>items.length?'<section><h2>'+name+'</h2><div class="achGrid">'+items.map(card).join('')+'</div></section>':'';
 main.innerHTML='<div class="sectionHead"><h1 class="pageTitle">Progress</h1><span class="meta">'+earned.length+' / '+all.length+' badges</span></div>'+rankBanner(earned.length,all.length)+mindDnaCard()+skillProfile()+statsDashboard()+group('Next milestone',pending.slice(0,1))+group('Earned badges',earned)+group('More milestones',pending.slice(1));
}
function configure(m,w=0,k=0){mode=m;setup={world:w,mechanic:k,difficulty:state.experience==='Pro'?3:state.experience==='Intermediate'?2:1,timed:false,guided:state.settings.tutorial};setupScreen()}
const modeName=m=>({practice:'Practice',endless:'Endless',daily:'Daily Challenge',adventure:'Adventure',workout:'Brain Workout'}[m]);
function streak(){const d=new Date();if(!state.days[dateKey(d)])d.setDate(d.getDate()-1);let n=0;while(state.days[dateKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function dailyPlan(){const date=dateKey(),s=hash(date),w=s%12;return {date,w,k:hash(date+'type')%mechanics[w].length,d:1+(Math.floor(Date.UTC(...date.split('-').map((n,i)=>Number(n)-(i===1?1:0)))/86400000)%3)}}
function dailyCalendar(){
 const now=new Date(),y=now.getFullYear(),m=now.getMonth(),todayNum=now.getDate();
 const firstDay=new Date(y,m,1).getDay(),daysInMonth=new Date(y,m+1,0).getDate();
 const monthTitle=now.toLocaleDateString('en',{month:'long',year:'numeric'});
 const monthPrefix=y+'-'+String(m+1).padStart(2,'0')+'-';
 let solvedMonth=0;
 const cells=[];
 for(let i=0;i<firstDay;i++)cells.push('<span class="calBlank"></span>');
 for(let day=1;day<=daysInMonth;day++){
  const k=monthPrefix+String(day).padStart(2,'0'),hit=!!state.days[k],isToday=day===todayNum,future=day>todayNum;
  if(hit)solvedMonth++;
  cells.push('<span class="calDay '+(hit?'hit':'')+(isToday?' today':'')+(future?' future':'')+'" aria-label="'+k+(hit?', completed':isToday?', today':'')+'">'+(hit?icon('check'):day)+'</span>');
 }
 const heads=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>'<i>'+w+'</i>').join('');
 return '<section class="dailyCalendar"><div class="spread"><div><small class="meta">Monthly Tracker</small><h2>'+monthTitle+'</h2></div><span class="badge">'+icon('calendar')+solvedMonth+' / '+daysInMonth+' solved</span></div><div class="calWeek">'+heads+'</div><div class="calGrid">'+cells.join('')+'</div></section>';
}
function setupScreen(){screen('setup');const daily=mode==='daily',pr=mode==='practice',d=dailyPlan(),diffLabel=['','Beginner','Intermediate','Advanced'][d.d];
 const modeHead=!daily?'<div class="setupHead"><span class="setupIco">'+icon(pr?'book':'infinity')+'</span><div><h1 class="pageTitle">'+(pr?'Practice Mode':'Endless Run')+'</h1><p class="lead">'+(pr?'Targeted drills across any mechanic with optional step hints.':'Solve continuous mixed puzzles — relaxed or against the clock.')+'</p></div></div>':'';
 const prMistakes=pr?topMistakes(state,3):[];
 const reviewStrip=prMistakes.length?'<div class="reviewStrip"><small>Quick review · recent tricky puzzles</small><div class="mistakeChips">'+prMistakes.map(m=>'<button class="mistakeChip" data-act="reviewMistake:'+m.world+':'+m.mechanic+'">'+icon('bulb')+esc(mechanics[m.world][m.mechanic])+'</button>').join('')+'</div></div>':'';
 main.innerHTML='<div class="setup">'+(daily?'<h1 class="pageTitle">Daily Challenge</h1><p class="lead">One curated puzzle each day to strengthen your streak.</p>':modeHead)+reviewStrip+'<div class="panel '+(daily?'dailyHero':'setupPanel')+'"'+(daily?' style="--tint:'+tints[d.w]+'"':'')+'>'+(daily?'<div class="spread"><span class="badge">'+icon('calendar')+d.date+'</span><span class="streakPill">'+icon('stars')+streak()+'-day streak</span></div><div class="dailyFeature"><span class="worldIcon">'+icon(worldIcons[d.w])+'</span><div class="grow"><h2>'+mechanics[d.w][d.k]+'</h2><p class="dailyMeta">'+categories[d.w]+' · '+diffLabel+' · +25 coins</p></div></div>':'<label class="field">Category<select id="category">'+(!pr?'<option value="-1" '+(setup.world===-1?'selected':'')+'>Mixed puzzles</option>':'')+categories.map((n,i)=>'<option value="'+i+'" '+(i===setup.world?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+(pr?'<label class="field">Puzzle mechanic<select id="mechanic">'+mechanics[setup.world].map((n,i)=>'<option value="'+i+'" '+(i===setup.mechanic?'selected':'')+'>'+n+'</option>').join('')+'</select></label>':'')+'<div class="field">Difficulty<div class="seg threeCol">'+['Beginner','Intermediate','Advanced'].map((n,i)=>btn('difficulty:'+(i+1),n,'',setup.difficulty===i+1?'on':'')).join('')+'</div></div><div class="field">'+(pr?'Learning style':'Session')+'<div class="seg twoCol">'+(pr?btn('guided:1','Guided practice','',setup.guided?'on':'')+btn('guided:0','Independent','',!setup.guided?'on':''):btn('timed:0','Relaxed','',!setup.timed?'on':'')+btn('timed:1','Timed','',setup.timed?'on':''))+'</div></div>')+btn('begin',daily?(state.days[d.date]?'Replay today’s challenge':'Play today’s challenge'):pr?'Start practice':'Start endless','play','primary')+(returnGame?btn('returnGame','Resume adventure','flag'):'')+'</div>'+(daily?dailyCalendar()+'<h2>Challenge history</h2><div class="history">'+(Object.keys(state.days).length?Object.keys(state.days).sort().reverse().map(k=>'<span class="tag">'+icon('check')+k+'</span>').join(''):'<p class="muted">Your completed daily challenges will appear here.</p>')+'</div>':'')+'</div>'}

import {pathStep,tangramView,tangramCanPlace} from './late.js';
function modal(title,body,actions){if(dialog.open)dialog.close();dialog.innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div>';dialog.showModal()}
function introExample(){
 return '<p>Find the missing number. In this example each step adds 2.</p><div class="miniSequence" aria-label="Example sequence: 2, missing number, 6"><b>2</b><b class="missing">?</b><b>6</b></div><p>Tap the number that fits the question mark.</p><div class="actions">'+[3,4,5].map(n=>btn('example:'+n,String(n),'','choice')).join('')+'</div><p id="demoFeedback" role="status"></p>';
}
function openExpert(seed=randomSeed()){
 mode='endless';setup.timed=false;
 startGame(mode,{world:0,mechanic:'expert',difficulty:3,seed,puzzle:fresh(0,'expert',3,seed)});
}
function startGame(m,entry,resume=false){
 mode=m;
 const res=createGameSession(m,entry,{setup,state,resume});
 game=res.game;resume=res.resumed;
 if(main.dataset)main.dataset.gameSig='';
 screen('game');renderGame();const tutorialKey=entry.puzzle.rule==='crossSums'?'expert-cross-sums':entry.world+'/'+entry.mechanic;
 if((game.guided||(state.settings.tutorial&&!state.seen[tutorialKey]))&&!resume){pauseClock();state.seen[tutorialKey]=true;save();modal('How to play',entry.id===1?introExample():'<div class="modalBody"><div class="modalChip">'+icon(worldIcons[entry.world])+esc(entry.puzzle.title)+'</div><p class="modalLead">'+esc(entry.puzzle.objective)+'</p>'+(entry.puzzle.kind==='sequence'?'':'<p class="modalTip">'+esc(ruleText(game)[1])+'</p>')+'</div>',(game.guided||entry.id===1?btn('tutorialStart',game.guided?'Show first step':'Play puzzle','play','primary')+btn('resume','Skip'):btn('resume','Play puzzle','play','primary')))}
 else activateBoard();
}
async function level(id,resume=false){const origin=page;if(!campaign.length)await campaignReady;if(page!==origin)return;if(!campaign.length){toast('Campaign data is unavailable. Reconnect once and refresh to cache the levels.');return}if(id>unlocked()||id<1||id>1200)return;state.last=id;save();startGame('adventure',campaign[id-1],resume)}
let randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function adaptiveDifficultyFor(w,k,baseD){
 if(!state.settings.adaptiveDifficulty)return baseD;
 const hasMistake=!!state.mistakes?.[w+':'+k];
 if(hasMistake||state.profile==='kids'||state.profile==='elder')return Math.max(1,baseD-1);
 const skill=analyzeDna(state).items.find(s=>s.worlds.includes(w));
 if(skill&&skill.stat.solved>=4){
  if(skill.score<52)return Math.max(1,baseD-1);
  if(skill.score>=86&&baseD<3)return Math.min(3,baseD+1);
 }
 return baseD;
}
function begin(){let w,k,d,seed,date;if(mode==='daily'){const plan=dailyPlan();({w,k,d,date}=plan);seed=hash(date)}else{seed=randomSeed();w=setup.world<0?seed%12:setup.world;k=mode==='practice'?setup.mechanic:hash(seed+'type')%mechanics[w].length;d=adaptiveDifficultyFor(w,k,setup.difficulty)}
 try{const puzzle=fresh(w,k,d,seed,campaign,{allowExpert:mode!=='daily'});startGame(mode,{world:w,mechanic:k,difficulty:d,puzzle,date})}catch{toast('This puzzle could not be loaded. Please try another mechanic.')}}
function elapsed(){return computeElapsed(game)}
function persist(){if(!state.settings.autoSave)return;if(game?.mode==='adventure'&&!game.finished){state.session=buildSessionSnapshot(game);save()}}
function pauseClock(){if(!game||game.paused||game.finished)return;game.elapsed=elapsed();game.paused=true;flashes++;game.flash=-1;game.busy=false;game.board.open=[];syncWakeLock();persist()}
function resumeClock(){if(game?.paused){game.paused=false;game.start=Date.now();syncWakeLock()}}
function activateBoard(){if(game?.puzzle.kind==='memory'&&!game.board.route.length)demonstrate();else renderGame()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function demonstrate(){const local=++flashes,g=game;if(!g||g.paused)return;g.busy=true;g.hint='Watch the highlighted tiles.';renderGame();await wait(450);for(const i of g.puzzle.answer.slice(g.board.route.length)){if(local!==flashes||page!=='game')return;g.flash=i;renderGame();await wait(620);if(local!==flashes)return;g.flash=-1;renderGame();await wait(180)}if(local!==flashes)return;g.hint=g.board.route.length?'Continue from step '+(g.board.route.length+1)+'.':'Your turn. Repeat the sequence.';g.busy=false;renderGame()}
function hint(free=false){
 const g=game;
 if(!g||g.busy||g.paused||g.finished)return;
 const res=computeHint(g,state,free);
 if(!res.valid){
  if(res.needAd){promptHintRefill();return;}
  renderGame();return;
 }
 if(res.changedState)save();
 persist();renderGame();
}
function promptHintRefill(){
 pauseClock();
 modal('Out of Free Hints','<p>You have used your 3 free hints. Watch a short ad to unlock <b>+'+HINT_AD_REWARD+' more hints</b> and keep solving.</p>',btn('watchHintAd','Watch Ad (+'+HINT_AD_REWARD+' Hints)','play','primary')+btn('openStore','Hint & Ad-Free Packs','coin')+btn('resume','Back to puzzle','back'));
}
function openStore(){
 const packsHtml=STORE_PACKS.map(p=>{
  const owned=p.id==='remove_ads'&&state.adsRemoved;
  return '<div class="storePack">'
   +'<div class="spInfo"><div class="spHead"><strong>'+esc(p.title)+'</strong>'+(p.badge?'<span class="spBadge">'+esc(p.badge)+'</span>':'')+'</div><p>'+esc(p.desc)+'</p></div>'
   +(owned?'<span class="spOwned">Owned</span>':'<button class="primary spBuy" data-act="buyPack:'+p.id+'">'+esc(p.price)+'</button>')
   +'</div>';
 }).join('');
 const statusPill='<div class="storeBal"><span>'+icon('coin')+' '+state.coins+' Coins</span><span>'+icon('bulb')+' '+(state.hintBalance??3)+' Hints</span><span>'+icon('shield')+' '+(state.streakShields||0)+' Shields</span></div>';
 modal('Mindfinity Store',statusPill+'<div class="storeGrid">'+packsHtml+'</div><p class="storeNote">Test/Preview mode active until Google Play Billing is connected.</p>',btn('resume','Close','back'));
}
const swatches={Mint:'#a0dfbb',Lilac:'#bc9cdb',Coral:'#f48270',Gold:'#efc440',Azure:'#579fe4',Rose:'#e788b0',Lime:'#b1d851',Peach:'#ffbf99',Teal:'#47a6a1',Amber:'#e99a28'};
function pigment(value){return 'ink'+(hash(value)%8)}
function relBadge(p,i){
 const rels=p.gridRule?.relations;if(!rels?.length)return '';
 const rel=rels.find(r=>r.a===i||r.b===i);if(!rel)return '';
 if(rel.sum!==undefined)return Math.min(rel.a,rel.b)===i?'<i class="relTag">Σ'+rel.sum+'</i>':'<i class="relTag relPair">↔</i>';
 return Math.min(rel.a,rel.b)===i?'<i class="relTag relCmp">'+(rel.a<rel.b?'&lt;':'&gt;')+'</i>':'';
}
function clockSvg(hhmm){
 const [hh,mm]=hhmm.split(':').map(Number),hDeg=(hh%12)*30+mm*.5,mDeg=mm*6;
 return '<span class="clockFace"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11.5"/><line x1="14" y1="14" x2="'+(14+5.8*Math.sin(hDeg*Math.PI/180)).toFixed(1)+'" y2="'+(14-5.8*Math.cos(hDeg*Math.PI/180)).toFixed(1)+'" class="clkH"/><line x1="14" y1="14" x2="'+(14+8.8*Math.sin(mDeg*Math.PI/180)).toFixed(1)+'" y2="'+(14-8.8*Math.cos(mDeg*Math.PI/180)).toFixed(1)+'" class="clkM"/><circle cx="14" cy="14" r="1.4" class="clkDot"/></svg><b>'+esc(hhmm)+'</b></span>';
}
const stroopColors={Mint:'#168a52',Coral:'#d93829',Azure:'#1c64d9',Gold:'#b57b00',Lilac:'#7f44c7',Rose:'#c92e75',Teal:'#0d7a78',Amber:'#cc6000'};
function tileFace(p,b,i,label){
 const value=String(b.tiles[i]??'');
 if(p.rule==='clockMath'&&/^\d{2}:\d{2}$/.test(String(label)))return clockSvg(String(label));
 if(p.rule==='stroop'&&p.inks?.[i])return '<span class="stroopText" style="color:'+(stroopColors[p.inks[i]]||'#333')+'">'+esc(label)+'</span>';
 if(p.rule==='water'||p.rule==='stackSort')return '<span class="tokens">'+(value==='◇'?'◇':[...value].map(x=>'<i class="'+pigment(x)+'">'+esc(x)+'</i>').join(''))+'</span>';
 if(p.rule==='pairsPath'&&/^[A-Z]/.test(value)){const id=value[0],order=Number(value.split(':')[1]);let links='';for(const [dx,dy,side] of [[1,0,'east'],[-1,0,'west'],[0,1,'south'],[0,-1,'north']]){const x=i%p.columns+dx,j=i+dx+dy*p.columns;if(x<0||x>=p.columns)continue;const [letter,seq]=String(b.tiles[j]).split(':');if(letter===id&&Math.abs(Number(seq)-order)===1)links+='<i class="linkLine '+side+'"></i>'}return '<span class="linked '+pigment(id)+'">'+links+'<b>'+esc(id)+'</b></span>'}
 if((p.rule==='fit'||p.rule==='escape')&&/[A-Z]/.test(value))return '<span class="blockFace '+(p.rule==='escape'&&value==='A'?'heroBlock':pigment(value.slice(-1)))+'">'+esc(label)+'</span>';
 if(p.rule==='escape'&&i===2*p.columns+p.columns-1&&label==='·')return '<span class="exitDot" aria-hidden="true">→</span>';
 if(Object.hasOwn(swatches,label))return '<span class="swatch" style="--cell:'+swatches[label]+';--text:#565060"></span>'+esc(label);
 return esc(label)+relBadge(p,i)
}
function tangramBoard(p,b,mark){
 const view=tangramView(p,{cells:b.tiles,selected:b.selected});
 const points=poly=>poly.map(([x,y])=>x+','+y).join(' ');
 const silhouette=view.silhouette.map(poly=>'<polygon points="'+points(poly)+'" fill="var(--tangramGhost,#d6cfdf)" stroke="var(--accentBorder,#a996cf)" stroke-width=".03"/>').join('');
 const pieces=view.pieces.filter(s=>s.placed).map(s=>'<polygon class="'+pigment(s.id)+'" points="'+points(s.points)+'" fill="var(--cell)" stroke="var(--text)" stroke-width=".025"/>').join('');
 const anchors=Array.from({length:p.area},(_,i)=>{const ok=b.selected>=p.area&&tangramCanPlace(p,{cells:b.tiles,selected:b.selected},i);return '<button data-act="tile:'+i+'" aria-label="Anchor row '+(1+Math.floor(i/p.columns))+', column '+(1+i%p.columns)+'" class="'+(mark===i?'mark':'')+(ok?' valid':'')+'"></button>'}).join('');
 const tray=view.pieces.map((s,k)=>{const x=Math.min(...s.points.map(v=>v[0])),y=Math.min(...s.points.map(v=>v[1])),i=p.area+k;return '<button class="piece '+pigment(s.id)+(b.selected===i?' on':'')+(mark===i?' mark':'')+'" data-act="tile:'+i+'" aria-label="Piece '+esc(s.id)+'"><svg viewBox="'+x+' '+y+' 4 4"><polygon points="'+points(s.points)+'" fill="var(--cell)" stroke="var(--text)" stroke-width=".09"/></svg>'+esc(s.id)+'</button>'}).join('');
 return '<div class="tangram"><svg viewBox="0 0 5 5" role="img" aria-label="Tangram silhouette with placed pieces">'+silhouette+pieces+'</svg><div class="anchors">'+anchors+'</div></div><div class="actions">'+tray+'</div>';
} 
function renderGame(){const g=game;if(!g||page!=='game')return;const p=g.puzzle,b=g.board;const previousFocus=document.activeElement?.dataset?.act;let missing=0;
 const activeHole=p.kind==='fill'?(b.selected>=0?b.selected:nextHole(p,b)):-1;
 const holePositions=p.kind==='fill'?p.tiles.map((t,idx)=>t===null?idx:-1).filter(idx=>idx>=0):[];
 const activeTile=activeHole>=0?holePositions[activeHole]:-1;
 const jump=equalJumpExample(p);
 const showJump=jump && g.hint===jump.clue;
 const blankProgress=activeHole>=0?'Blank '+(activeHole+1)+' of '+holePositions.length:'';
 const counts=new Map();
 if(p.kind==='fill'&&(p.gridRule||p.rule==='crossSums')){let k=0;for(const v of p.tiles){const val=v===null?b.filled[k++]:v;if(val!=null)counts.set(val,(counts.get(val)||0)+1)}}
 const tilesData=b.tiles.map((v,i)=>{let label=v,cl='',notesHtml='';if(p.kind==='fill'){if(v===null){const noteList=b.notes?.[missing];if(b.filled[missing]!=null){label=b.filled[missing];cl='done'}else{label=noteList?.length?noteList.join(','):'?';if(noteList?.length){cl='hasNotes';notesHtml='<span class="notesGrid" aria-hidden="true">'+noteList.map(n=>'<i>'+esc(n)+'</i>').join('')+'</span>'}cl+=(cl?' ':'')+(missing===activeHole?'active':'empty')}missing++}else cl='given'}
 else if(p.kind==='pairs'){const seen=b.matched.includes(i)||b.open.includes(i);label=seen?v:'?';cl=b.matched.includes(i)?'done':seen?'active':''}
 else if(p.kind==='path'){cl=v==='#'?'wall':b.route.at(-1)===i?'active':b.route.includes(i)?'done':'';label=v==='#'?'':v==='.'?'·':v}
 else if(p.kind==='rotate')label=(p.glyphs||['↑','→','↓','←'])[Number(v)]??v;
 else if(p.kind==='slide'&&v===''){cl='empty';label=''}
 else if(b.route.includes(i))cl='done';
 if(p.kind!=='fill'&&b.selected===i)cl+=' active';if(g.flash===i)cl+=' flash';if(g.mark===i)cl+=' mark';
 if(showJump && (i===jump.start || i===jump.end))cl+=' jumpEndpoint';
 if(showJump && i>=jump.start && i<jump.end)cl+=' jumpFrom';
 if(p.rule==='escape'&&i===2*p.columns+p.columns-1)cl+=' escapeGoal';
 if(p.gridRule?.relations?.some(r=>r.a===i||r.b===i))cl+=' hasRel';
 if(activeTile>=0&&i!==activeTile&&(p.gridRule||p.binaryRule||p.rule==='crossSums')){
  const r0=Math.floor(activeTile/p.columns),c0=activeTile%p.columns,r1=Math.floor(i/p.columns),c1=i%p.columns;
  const br=p.gridRule?.boxRows,bc=p.gridRule?.boxCols;
  if(r0===r1||c0===c1||(br&&bc&&Math.floor(r0/br)===Math.floor(r1/br)&&Math.floor(c0/bc)===Math.floor(c1/bc)))cl+=' peer';
 }
 const rule=p.gridRule,sub=rule?.boxRows&&rule?.boxCols?' style="'+((i%p.columns+1)%rule.boxCols===0&&i%p.columns!==p.columns-1?'border-right:3px solid #9276b1;':'')+((Math.floor(i/p.columns)+1)%rule.boxRows===0?'border-bottom:3px solid #9276b1;':'')+'"':'';
 return {cl:cl.trim(),sub,aria:'Position '+(i+1)+', '+(label||'empty'),disabled:(p.kind==='fill'&&v!==null)||g.busy,face:notesHtml||tileFace(p,b,i,label)}});
 const cap=p.gridRule?p.gridRule.size:p.rule==='crossSums'?1:0;
 const choiceCls='actions choiceGrid'+(p.choices.length>=7?' compactChoices':'');
 const choice=p.kind==='fill'?'<p class="answerPrompt">'+(g.notesMode?'Notes mode · tap candidates':g.id===1?'Tap the missing number.':(p.source?.world===0&&[3,5].includes(p.source.mechanic)&&activeTile>=0?'Find '+p.tiles[activeTile-2]+(p.source.mechanic===5?' × ':' + ')+p.tiles[activeTile-1]+' = ?':'Choose an answer'))+'</p><div class="'+choiceCls+'">'+p.choices.map((v,i)=>btn('choice:'+i,esc(v),'','choice'+(cap&&counts.get(v)>=cap?' usedChoice':'')+(g.notesMode?' noteChoice':''))).join('')+'</div>':(p.kind==='memory'&&!g.busy?'<p class="answerPrompt">Tap step <span class="stepPill">'+(b.route.length+1)+' / '+p.answer.length+'</span></p>':'');
 const bestBadge=g.mode==='adventure'&&state.stars[g.id]?'★'.repeat(state.stars[g.id])+' · ':'';
 const movesText=bestBadge+b.moves+(b.moves===1?' move':' moves')+(p.limit?' · '+Math.max(0,p.limit-(b.route.length-1))+' left':'');
 const hintsLeft=state.hintBalance==null?3:Math.max(0,Math.floor(Number(state.hintBalance)||0));
 const hintLabel=g.mode==='practice'?'Hint':hintsLeft>0?'Hint ('+hintsLeft+')':'Hint · Ad';
 const dockInner='<div class="feedbackSlot" role="status">'+(g.hint?'<div class="hintBox">'+esc(g.hint)+'</div>':'')+'</div>'+choice+'<div class="boardTools">'+(supportsNotes(p)?btn('notes',g.notesMode?'Notes · On':'Notes','grid',g.notesMode?'secondary on':'secondary'):'')+btn('hint',hintLabel,'bulb')+(g.mode==='practice'&&p.kind==='memory'?btn('watch','Watch','play'):'')+btn('undo','Undo','undo')+btn('restart','Reset','restart')+(g.mode==='practice'?btn('explain','Answer','book'):g.mode==='adventure'?btn('learn','Practice','book'):'')+'</div>';
 const sig=g.mode+':'+(g.id||0)+':'+p.title+':'+p.tiles.length+':'+(p.rule||'');
 const boardTiles=g.renderedTiles && typeof main.querySelectorAll==='function'&&p.rule!=='tangram'&&main.dataset?.gameSig===sig?main.querySelectorAll('.puzzleBoard .tile'):null;
 const cls='panel boardPanel'+(wrongFlash?' wrongFlash':'');
 if(boardTiles&&boardTiles.length===tilesData.length){
  main.querySelector('.boardPanel')?.classList?.toggle('wrongFlash',!!wrongFlash);
  const mp=main.querySelector('.movesPill');if(mp)mp.textContent=movesText;
  const progress=main.querySelector('.blankProgress');if(progress)progress.textContent=blankProgress;
  for(let i=0;i<tilesData.length;i++){
   const d=tilesData[i],el=boardTiles[i],cls='tile'+(d.cl?' '+d.cl:'');
   if(el.className!==cls)el.className=cls;
   if(el.disabled!==d.disabled)el.disabled=d.disabled;
   if(g.renderedTiles[i].aria!==d.aria)el.setAttribute('aria-label',d.aria);
   if(g.renderedTiles[i].face!==d.face)el.innerHTML=d.face;
  }
  const dk=main.querySelector('.gameDock');if(dk&&g.renderedDock!==dockInner)dk.innerHTML=dockInner;
  g.renderedTiles=tilesData;g.renderedDock=dockInner;
  if(previousFocus&&!drawing)main.querySelector('[data-act="'+previousFocus+'"]')?.focus({preventScroll:true});
  return;
 }
 const tileHTML=tilesData.map((d,i)=>'<button class="tile'+(d.cl?' '+d.cl:'')+'" data-act="tile:'+i+'" '+d.sub+' aria-label="'+esc(d.aria)+'" '+(d.disabled?'disabled':'')+'>'+d.face+'</button>'+(jump && i<p.tiles.length-1?'<span class="jumpArrow" aria-hidden="true">&rarr;</span>':'')).join('');
 const target=['swap','slide','rotate'].includes(p.kind)?'<div class="target">Target layout<br><b>'+Array.from({length:Math.ceil(p.answer.length/p.columns)},(_,r)=>p.answer.slice(r*p.columns,(r+1)*p.columns).map(x=>p.kind==='rotate'?(p.glyphs||['↑','→','↓','←'])[+x]:esc(x||'□')).join(' · ')).join('<br>')+'</b></div>':'';
 const diagrams=p.shapes?'<div class="shapeGuide">'+p.shapes.map(sh=>{const xs=sh.offsets.map(v=>v[0]),ys=sh.offsets.map(v=>v[1]),min=Math.min(...xs),max=Math.max(...xs);return '<span><b>'+esc(sh.id)+'</b><svg viewBox="0 0 '+(max-min+1)+' '+(Math.max(...ys)+1)+'" height="32" width="38" aria-label="Piece '+esc(sh.id)+'">'+sh.offsets.map(([x,y])=>'<rect x="'+(x-min+.03)+'" y="'+(y+.03)+'" width=".94" height=".94" rx=".12" fill="'+(!x&&!y?'#573191':'#b99ddc')+'"/>').join('')+'</svg></span>'}).join('')+'</div>':'';
 const words=p.tiles.some(v=>typeof v==='string'&&/[A-Za-z]{3}/.test(v));
 const partial=(p.tiles.length%p.columns!==0)&&!p.gridRule&&!p.binaryRule&&!['mirror','cipher','halfTurn','crossSums','fit','tangram','escape'].includes(p.rule)&&!['path','slide','rotate','swap'].includes(p.kind);
 const layoutClasses=[jump?'jumpBoard':'',words?'wordBoard':'',words&&['sequence','pairs'].includes(p.kind)?'flexWordBoard':'',partial?'flowBoard':'',p.columns>7?'denseBoard':'',p.kind==='path'||['stroke','pairsPath'].includes(p.rule)?'drawBoard':'',['water','stackSort'].includes(p.rule)?'tokenBoard':''].filter(Boolean).join(' ');
 const boardView=p.rule==='tangram'?tangramBoard(p,b,g.mark):'<div class="boardViewport"><div class="puzzleBoard '+layoutClasses+'" role="group" aria-label="Puzzle tiles" style="--cols:'+p.columns+'">'+tileHTML+'</div></div>';
 const clues=p.clues?'<ul class="logicClues">'+p.clues.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul>':'';
 main.innerHTML='<div class="gamePanel"><div class="panel boardPanel'+(wrongFlash?' wrongFlash':'')+'"><div class="hud"><h1 class="pageTitle">'+esc(p.title)+'</h1><span class="movesPill">'+movesText+'</span></div><p class="lead">'+esc(p.title==='Arithmetic Logic'?'Multiply the first two numbers in each row to fill its last square.':jump?'Fill the blanks. Each jump is the same size.':p.objective)+'</p><div class="boardStage">'+clues+target+diagrams+(blankProgress?'<span class="stepPill blankProgress">'+blankProgress+'</span>':'')+boardView+'</div></div><div class="gameDock">'+dockInner+'</div></div>';
 g.renderedTiles=tilesData;g.renderedDock=dockInner;
 if(main.dataset)main.dataset.gameSig=sig;
 if(previousFocus&&!drawing)main.querySelector?.('[data-act="'+previousFocus+'"]')?.focus({preventScroll:true});
}
let drawing=null;
document.addEventListener('pointerdown',ev=>{
 const tile=ev.target.closest('.tile');if(!tile||!game||game.paused||game.busy)return;
 const p=game.puzzle;
 if(p.kind!=='path'&&!['pairsPath','stroke','escape'].includes(p.rule))return;
 const index=Number(tile.dataset.act.split(':')[1]);
 if(p.rule==='escape'&&!/^[A-Z]$/.test(game.board.tiles[index]))return;
 drawing={index,drag:false,x:ev.clientX,y:ev.clientY,startedSelected:game.board.selected===index,escapeId:p.rule==='escape'?game.board.tiles[index]:null};
});
document.addEventListener('pointermove',ev=>{
 if(!drawing||page!=='game'||!game)return;const tile=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.tile');
 if(!tile||Math.hypot(ev.clientX-drawing.x,ev.clientY-drawing.y)<7)return;
 const index=Number(tile.dataset.act.split(':')[1]);if(drawing.index===index)return;
 const p=game.puzzle;
 if(p.rule==='escape'&&drawing.escapeId){
  const axis=p.axes[drawing.escapeId],diff=index-drawing.index;
  if(Math.abs(diff)===axis){
   const b=game.board,first=b.tiles.indexOf(drawing.escapeId),last=b.tiles.lastIndexOf(drawing.escapeId);
   const target=diff>0?last+axis:first-axis;
   if(target>=0&&target<b.tiles.length&&b.tiles[target]==='·'){
    drawing.drag=true;drawing.index=index;
    if(b.tiles[b.selected]!==drawing.escapeId)move('tile',first);
    move('tile',target);
   }
  }
  return;
 }
 if(p.rule==='stroke'&&p.tiles[index]!=='○')return;
 if(!drawing.drag&&p.kind!=='path'&&!drawing.startedSelected)move('tile',drawing.index);
 drawing.drag=true;drawing.index=index;move('tile',index);
});
document.addEventListener('pointerup',()=>{if(drawing?.drag){const stop=e=>{e.stopImmediatePropagation();e.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,true),100)}drawing=null});
document.addEventListener('pointercancel',()=>drawing=null);
function timeText(){const sec=Math.max(0,Math.ceil((180000-elapsed())/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function error(t){game.errors++;game.hint=t;if(state.settings.mistakeHighlight){wrongFlash=true;clearTimeout(wrongTimer);wrongTimer=setTimeout(()=>{wrongFlash=false;if(page==='game'&&game)renderGame()},550)}tone(150,.14,'triangle');vibrate([18,28,18]);persist();renderGame()}
async function move(kind,i){
 const g=game;if(!g||g.paused||g.busy||g.finished)return;
 const res=applyBoardMove(g,state,kind,i);
 if(!res.handled)return;
 if(res.error)return error(res.error);
 if(res.noteUpdated){tone(740,.035);vibrate(8);persist();renderGame();return}
 if(res.renderOnly){renderGame();return}
 if(res.waitPairs){
  g.busy=true;renderGame();const token=flashes;await wait(720);if(token!==flashes||game!==g)return;g.busy=false;g.board.open=[];
 }
 if(res.won)return finish();
 worldTone(g.board.moves,.08);vibrate(10);persist();if(g.guided&&!g.busy)hint(true);else renderGame();
}
function buildShareData(g,stars,sec){
 const b=g.board,streakNow=playStreak().current;
 const modeLabel=g.mode==='daily'?'Daily Challenge':g.mode==='adventure'?'Level '+g.id:g.mode==='workout'?'Daily Workout':g.mode==='practice'?'Practice':'Endless Mode';
 const tilesEmoji=g.mode==='practice'?'🧠✨':stars===3&&g.hints===0?'🟪🟪🟪🟪✨':stars===3?'🟪🟪🟪🟨':stars===2?'🟪🟪🟨⬜':'🟪🟨⬜⬜';
 const code=g.mode==='adventure'&&g.id?'lvl-'+g.id:g.puzzle.rule==='crossSums'?'exp-'+(g.seed||0):[g.world,g.mechanic,g.difficulty,g.puzzle.source?.seed??0].join('-');
 const isLiveWeb=typeof location!=='undefined'&&location.protocol.startsWith('http')&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const shareUrl=isLiveWeb?(location.origin+location.pathname+'#c='+code):(appConfig.playStoreUrl||'');
 const starText=g.mode==='practice'?'Solved':'★'.repeat(stars)+'☆'.repeat(3-stars);
 const lines=[
  '🧠 Mindfinity · '+modeLabel,
  g.puzzle.title+' · '+starText,
  tilesEmoji,
  '⚡ '+b.moves+(b.moves===1?' move':' moves')+' · 💡 '+g.hints+(g.hints===1?' hint':' hints')+(state.settings.showTimer?' · ⏱️ '+sec+'s':'')+(streakNow?' · 🔥 '+streakNow+'d streak':'')
 ];
 if(shareUrl)lines.push(shareUrl);
 return {modeLabel,puzzleTitle:g.puzzle.title,stars,moves:b.moves,hints:g.hints,sec,streak:streakNow,tilesEmoji,shareUrl,text:lines.join('\n')};
}
function renderShareCardHtml(d){
 const cells=d.modeLabel==='Practice'?['on','on','spark']:[1,2,3].map(i=>i<=d.stars?'on':'off').concat(d.stars===3&&d.hints===0?['spark']:[]);
 const blocks=cells.map(c=>'<i class="scBlock '+c+'"></i>').join('');
 return '<div class="shareCard" aria-label="Shareable result card"><div class="scTop"><span class="scBrand">'+icon('stars')+' Mindfinity</span><span class="scMode">'+esc(d.modeLabel)+'</span></div><div class="scTitle">'+esc(d.puzzleTitle)+'</div><div class="scRow"><span class="scStars">'+(d.modeLabel==='Practice'?'Practice Clear':'★'.repeat(d.stars)+'☆'.repeat(3-d.stars))+'</span><span class="scBlocks">'+blocks+'</span></div><div class="scMeta"><span>'+d.moves+' moves</span><span>'+d.hints+' hints</span>'+(state.settings.showTimer?'<span>'+d.sec+'s</span>':'')+(d.streak?'<span class="scStreak">🔥 '+d.streak+'d streak</span>':'')+'</div></div>';
}
async function exportShareCardPng(d){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=500;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 const grad=ctx.createLinearGradient(0,0,900,500);
 grad.addColorStop(0,'#191432');grad.addColorStop(0.55,'#35226d');grad.addColorStop(1,'#5c38c7');
 ctx.fillStyle=grad;ctx.beginPath();ctx.roundRect(0,0,900,500,36);ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,0.16)';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,0.08)';
 for(let x=48;x<880;x+=36)for(let y=48;y<480;y+=36){ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill();}
 ctx.fillStyle='#dcd2ff';ctx.font='700 26px "Outfit", sans-serif';ctx.fillText('MINDFINITY · '+d.modeLabel.toUpperCase(),54,78);
 ctx.fillStyle='#ffffff';ctx.font='700 54px "Outfit", sans-serif';ctx.fillText(d.puzzleTitle,54,158);
 ctx.fillStyle='#ffd25a';ctx.font='700 44px "Outfit", sans-serif';
 ctx.fillText(d.modeLabel==='Practice'?'✓ Practice Clear':'★'.repeat(d.stars)+'☆'.repeat(3-d.stars),54,232);
 const bx0=54,by0=278;
 for(let i=0;i<4;i++){
  ctx.fillStyle=i<d.stars?'#a78bfa':(i===3&&d.stars===3&&d.hints===0?'#ffd25a':'rgba(255,255,255,0.16)');
  ctx.beginPath();ctx.roundRect(bx0+i*58,by0,44,44,10);ctx.fill();
 }
 ctx.fillStyle='rgba(255,255,255,0.14)';ctx.beginPath();ctx.roundRect(54,376,792,72,18);ctx.fill();
 ctx.fillStyle='#f3f0ff';ctx.font='600 24px "Plus Jakarta Sans", sans-serif';
 const metaText=d.moves+' moves   ·   '+d.hints+' hints'+(state.settings.showTimer?'   ·   '+d.sec+'s':'')+(d.streak?'   ·   🔥 '+d.streak+'-day streak':'');
 ctx.fillText(metaText,82,421);
 return await new Promise(res=>canvas.toBlob(res,'image/png'));
}
function finish(){
 const g=game,p=g.puzzle,b=g.board,today=dateKey();
 syncWakeLock();
 const {stars,coins,sec,masteredReview,firstToday,earned}=completeGame(g,state,{today,defaultsStats:defaults.stats,badges,unlockedFn:unlocked});
 pendingInterstitial=shouldTriggerInterstitial(g,state);
 save();syncNotifications();worldTone(0,.15);setTimeout(()=>worldTone(2,.18),110);setTimeout(()=>worldTone(4,.28),230);if(earned.length)setTimeout(()=>worldTone(5,.3),380);vibrate([16,40,24,40,45]);renderGame();
 lastWinSummary=buildShareData(g,stars,sec);
 lastWinSummary.earnedCoins=coins;
 lastWinSummary.doubled=false;
 showWinModal(g,p,b,stars,coins,sec,masteredReview,firstToday,earned);
}
function showWinModal(g,p,b,stars,coins,sec,masteredReview,firstToday,earned){
 const woNext=g.mode==='workout'&&g.workoutStep<2?btn('workout:'+(g.workoutStep+1),'Next workout ('+(g.workoutStep+2)+'/3)','play','primary'):'';
 const doubleBtn=coins>0&&!lastWinSummary?.doubled?btn('doubleWinCoins','Watch Ad · 2× Coins (+'+coins+')','coin','secondary doubleCoinBtn'):'';
 const shownCoins=lastWinSummary?.doubled?coins*2:coins;
 modal(g.mode==='adventure'&&g.id%100===0?'World complete!':g.mode==='workout'&&g.workoutStep===2?'Workout complete!':'Puzzle complete!','<div class="win"><span class="medal earned">'+icon('award')+'</span>'+(g.mode==='practice'?'':'<div class="winStars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>')+'<p>'+b.moves+(b.moves===1?' move':' moves')+' · '+g.hints+(g.hints===1?' hint':' hints')+(state.settings.showTimer?' · '+sec+'s':'')+'</p><b>'+icon('coin')+' '+shownCoins+' coins earned'+(lastWinSummary?.doubled?' (2×!)':'')+'</b>'+(masteredReview?'<p class="streakWin">'+icon('check')+' Tricky puzzle type mastered!</p>':'')+(firstToday?'<p class="streakWin">'+icon('calendar')+' '+playStreak().current+'-day streak · Today complete</p>':'')+(earned.length?'<p>Achievement unlocked · '+earned.join(', ')+'</p>':'')+renderShareCardHtml(lastWinSummary)+'<details class="conceptNote"><summary>Why this solution works</summary><p>'+esc(p.explanation)+'</p></details></div>',(woNext||(g.mode==='adventure'&&g.id<1200?btn('next','Next level','play','primary'):g.mode==='endless'||g.mode==='practice'?btn('another',g.guided?'Try independently':'Next puzzle','play','primary'):''))+doubleBtn+btn('replay','Replay','restart')+btn('share','Share Result','copy')+btn('saveCard','Save Card','upload')+btn(returnGame?'returnGame':g.mode==='adventure'?'worlds':'home',returnGame?'Resume adventure':g.mode==='adventure'?'World map':'Play hub'));
}
function storageBytes(){try{return new Blob([localStorage.getItem('mindfinity.v1')||'']).size}catch{return JSON.stringify(state).length}}
async function refreshRuntimeCache(){
 try{runtimeInfoCache=await readRuntimeAppInfo();if(page==='settings'&&settingsSub==='about')settings()}catch{}
 try{if(typeof caches!=='undefined'){const keys=await caches.keys();let cnt=0;for(const k of keys){const c=await caches.open(k);cnt+=(await c.keys()).length}cachedAssetCount=cnt;if(page==='settings'&&settingsSub==='privacy')settings()}}catch{}
}
function settings(sub=settingsSub){
 settingsSub=sub;
 screen('settings');
 main.innerHTML=renderSettingsView({
  state,
  sub:settingsSub,
  profiles,
  ageGroups,
  avatars,
  experiences,
  experienceOptions,
  themes,
  categories,
  derivedAge:ageFromDob(state.player?.dob),
  notifPlan:buildAppNotifPlan(),
  totalDone:total(),
  starsTotal:starCount(),
  runtimeInfo:runtimeInfoCache,
  storageBytes:storageBytes(),
  cacheCount:cachedAssetCount,
  isAndroid:runtimeInfoCache.dynamic
 });
}
function startWorkout(step=0){
 const wo=todayWorkout();
 const idx=Number.isInteger(step)&&step>=0&&step<3?step:(wo.done<3?wo.done:0);
 const tracks=[[4,0,1],[10,11,3],[4,10,11]];
 const worldsOrder=tracks[hash(dateKey()+'/track')%tracks.length];
 const w=worldsOrder[idx],k=hash(dateKey()+'/wo/'+idx)%mechanics[w].length;
 const baseD=state.profile==='kids'||state.profile==='elder'?1:state.experience==='Pro'?3:2;
 const d=adaptiveDifficultyFor(w,k,baseD);
 try{
  const puzzle=fresh(w,k,d,hash(dateKey()+'/workout/'+idx),campaign);
  startGame('workout',{world:w,mechanic:k,difficulty:d,puzzle,workoutStep:idx});
 }catch{toast('Could not start workout puzzle.')}
}
function restart(){if(!game)return;const g=game;startGame(g.mode,{id:g.id,world:g.world,mechanic:g.mechanic,difficulty:g.difficulty,puzzle:g.puzzle,date:g.date,workoutStep:g.workoutStep});persist()}
function leave(){if(page==='game'&&game&&!game.finished){pauseClock();persist()}}
function returnToGame(){if(!returnGame)return;game=returnGame;returnGame=null;mode=game.mode;screen('game');resumeClock();activateBoard()}
function promptPause(){pauseClock();modal('Paused','<p>'+esc(game.puzzle.title)+(game.id?' · Level '+game.id:'')+'</p>',btn('resume','Resume','play','primary')+btn('home','Play hub','home'))}
function action(action){if(page==='home' && !state.player?.tourDone && ['continue','expert','practice','achievements'].includes(action) && document.getElementById?.('appTour')){state.player.tourDone=true;save()}const [a,param,param2]=action.split(':'),n=Number(param),n2=Number(param2);
 if(a==='tile'||a==='choice'){move(a,n);return}
 if(a!=='mute')tone(430,.045);
 if(['home','worlds','achievements','settings','practice','daily','endless','world','level','continue','back','workout'].includes(a))leave();
 switch(a){
 case 'home':home();break;
 case 'back':if(game?.mode==='adventure')openWorld(game.world,game.id);else home();break;
 case 'worlds':openWorld(levelPlan(unlocked()).world);break;
 case 'world':openWorld(n);break;
 case 'mapNext':case 'mapPrev':{
  const button=main.querySelector('[data-act="'+a+'"]');
  if(!button||button.disabled)break;
  levelPage+=a==='mapNext'?1:-1;
  map();
  const nextButton=main.querySelector('[data-act="'+a+'"]');
  (nextButton.disabled?main.querySelector('.mapPaging button:enabled'):nextButton)?.focus({preventScroll:true});
  break;
 }
 case 'profile':applyProfile(param);toast(profiles[param].label+' selected.');if(page==='settings')settings();else home();break;
 case 'avatar':if(!avatars.includes(param))break;state.player??={...defaults.player};state.player.avatar=param;save();if(page==='settings')settings();else home();break;
 case 'age':{
  const ag=ageGroups.find(x=>x.id===param);if(!ag)break;
  state.player??={...defaults.player};
  if(page==='settings'){
   if(state.player.ageGroupChanged){toast('Age group can only be updated once in Settings.');break}
   if(ag.id===state.player.ageGroup)break;
   modal('Update age group once?','<p>Switch age level to <strong>'+esc(ag.label)+'</strong>? For consistent Mind DNA &amp; comfort settings, Age Group can be updated <strong>only once</strong> in Settings for this profile.</p>',btn('ageLockConfirm:'+esc(ag.id),'Update & Lock','lock','primary')+btn('resume','Cancel'));
   break;
  }
  state.player.ageGroup=ag.id;applyProfile(ag.profile);
  toast(ag.label+' profile selected.');home();break;
 }
 case 'ageLockConfirm':{
  const ag=ageGroups.find(x=>x.id===param);if(!ag||state.player?.ageGroupChanged)break;
  state.player.ageGroup=ag.id;state.player.ageGroupChanged=true;applyProfile(ag.profile);
  dialog.close();toast(ag.label+' saved & locked.');settings();break;
 }
 case 'onbNext':captureOnboardingInputs();if(!validateOnboardingStep(onboardStep))break;onboardStep=Math.min(3,onboardStep+1);home();break;
 case 'onbPrev':captureOnboardingInputs();onboardStep=Math.max(0,onboardStep-1);home();break;
 case 'onbFinish':captureOnboardingInputs();if(!validateOnboardingStep(0)||!validateOnboardingStep(1)||!validateOnboardingStep(2))break;completeOnboardingWizard();break;
 case 'onbEnterHub':{
  clearTimeout(celebrateTimer);onboardCelebrating=false;
  home();
  break;
 }
 case 'startAt':{
  state.player??={...defaults.player};
  state.player.startAt=param==='category'?'category':'campaign';
  save();home();break;
 }
 case 'tourNext':changeTour(1);break;
 case 'tourPrev':changeTour(-1);break;
 case 'tourFinish':state.player??={...defaults.player};state.player.tourDone=true;save();toast('Tour complete — enjoy Mindfinity!');home();break;
 case 'replayTour':state.player??={...defaults.player};state.player.tourDone=false;tourStep=0;save();home();break;
 case 'goal':state.player??={...defaults.player};state.player.dailyGoal=n||3;save();if(page==='settings')settings();else home();break;
 case 'workout':returnGame=null;startWorkout(param!==undefined?n:undefined);break;
 case 'speak':if(game)speak(game.puzzle.title+'. '+game.puzzle.objective+(game.hint?'. Hint: '+game.hint:''));break;
 case 'theme':{
  const t=themes.find(x=>x.id===param);if(!t)break;
  if(state.unlockedThemes[t.id]){
   state.theme=t.id;
   if(t.id==='midnight'||t.id==='neon'){state.lastDarkTheme=t.id;state.settings.appearance='dark'}
   else{state.lastLightTheme=t.id;state.settings.appearance='light'}
   save();toast(t.name+' equipped.');settings();break;
  }
  if(state.coins<t.cost){toast('Need '+(t.cost-state.coins)+' more coins to unlock '+t.name+'.');break}
  state.coins-=t.cost;state.unlockedThemes[t.id]=true;state.theme=t.id;
  if(t.id==='midnight'||t.id==='neon'){state.lastDarkTheme=t.id;state.settings.appearance='dark'}
  else{state.lastLightTheme=t.id;state.settings.appearance='light'}
  save();
  tone(523,.12);setTimeout(()=>tone(659,.14),90);setTimeout(()=>tone(784,.2),180);vibrate([12,24,18]);
  toast(t.name+' unlocked and equipped!');settings();break;
 }
 case 'notes':if(game&&supportsNotes(game.puzzle)){game.notesMode=!game.notesMode;renderGame()}break;
 case 'level':returnGame=null;level(n,true);break;
 case 'achievements':achievements();break;
 case 'dnaCompare':dnaShowBaseline=!dnaShowBaseline;achievements();break;
 case 'practiceSkill':returnGame=null;configure('practice',Number.isFinite(n)?n:0,0);break;
 case 'practiceMech':returnGame=null;configure('practice',Number.isFinite(n)?n:0,Number.isFinite(n2)?n2:0);break;
 case 'reviewMistake':returnGame=null;mode='practice';setup={world:Number.isFinite(n)?n:0,mechanic:Number.isFinite(n2)?n2:0,difficulty:1,timed:false,guided:true};begin();break;
 case 'settings':settings(null);refreshRuntimeCache();break;
 case 'setSub':settings(param||null);refreshRuntimeCache();break;
 case 'settingsBack':settings(null);break;
 case 'switchProfile':if(switchLocalProfile(state,param,dateKey(),defaultReduced)){save();music();syncNotifications();toast('Switched profile to '+(state.player?.name||'Explorer')+'.');settings()}break;
 case 'newProfilePrompt':{
  modal('Create Local Profile','<div class="modalBody"><label class="field">Name (optional)<input id="npName" class="appInput" type="text" maxlength="24" placeholder="Family member or nickname"></label><label class="field">Age group<select id="npAge">'+ageGroups.map(ag=>'<option value="'+ag.id+'">'+ag.label+'</option>').join('')+'</select></label><label class="field">Avatar<select id="npAvatar">'+avatars.map(av=>'<option value="'+av+'">'+av+'</option>').join('')+'</select></label></div>',btn('createProfileDo','Create profile','plus','primary')+btn('resume','Cancel'));
  break;
 }
 case 'createProfileDo':{
  const name=$('#npName')?.value||'',ageId=$('#npAge')?.value||'adult',av=$('#npAvatar')?.value||'stars';
  const ag=ageGroups.find(x=>x.id===ageId)||ageGroups[2];
  createLocalProfile(state,{name,ageGroup:ag.id,avatar:av,experience:ag.profile==='learner'?'Intermediate':'Beginner',profilePreset:ag.profile},dateKey(),defaultReduced);
  save();dialog.close();toast('Created profile: '+(state.player?.name||'Explorer'));settings();break;
 }
 case 'deleteProfileConfirm':{
  const list=state.profiles?.list;
  const target=(list&&Object.hasOwn(list,param))?list[param]:null;if(!target)break;
  const pname=target.player?.name||'Explorer';
  modal('Delete profile?', '<p>Permanently delete local profile <strong>'+esc(pname)+'</strong> and its stars, coins, and streaks? Other profiles stay safe.</p>', btn('deleteProfileDo:'+esc(param),'Delete profile','trash','primary')+btn('resume','Cancel'));
  break;
 }
 case 'deleteProfileDo':if(deleteLocalProfile(state,param,dateKey(),defaultReduced)){save();dialog.close();toast('Profile deleted.');settings()}else toast('Keep at least one profile or use Delete All Data.');break;
 case 'appearance':{
  state.settings.appearance=param;
  if(param==='light'){state.theme=state.lastLightTheme||'classic'}
  else if(param==='dark'){state.theme=state.lastDarkTheme||'midnight';state.unlockedThemes.midnight=true}
  save();settings();break;
 }
 case 'fontScale':{const sc=Number(param)||1;state.settings.fontScale=sc;state.settings.largeText=sc>=1.15;save();settings();break}
 case 'colorVision':state.settings.colorVision=param||'none';if(param&&param!=='none')state.settings.symbols=true;save();settings();break;
 case 'notifTest':{
  if(!(state.settings.notifDaily||state.settings.notifWorkout||state.settings.notifStreakSaver)){
   state.settings.notifStreakSaver=true;save();
  }
  syncNotifications(true);
  if(page==='settings')settings();
  break;
 }
 case 'testTts':{
  const was=state.settings.tts;state.settings.tts=true;speak('Mindfinity voice speed test. Ready for today’s puzzle.');if(!was)state.settings.tts=false;toast('Playing sample voice.');break;
 }
 case 'resetTutorials':state.seen={};save();toast('All puzzle tutorial tips reset.');break;
 case 'clearSession':state.session=null;save();toast('Saved mid-puzzle session cleared.');settings();break;
 case 'replayOnboarding':modal('Replay Onboarding','<p>Revisit the initial welcome and skill-comfort setup without erasing your stars or coins?</p>',btn('replayOnboardingDo','Start welcome setup','play','primary')+btn('resume','Cancel'));break;
 case 'replayOnboardingDo':dialog.close();state.experience=null;onboardStep=0;onboardCelebrating=false;clearTimeout(celebrateTimer);if(state.player){state.player.onboardingDone=false;state.player.tourDone=false}tourStep=0;save();home();break;
 case 'gameplayGuide':modal('Gameplay Controls Guide','<div class="rulesList"><p class="ruleItem"><strong>Number, Word &amp; Logic Grids:</strong> Tap an empty cell, then tap an answer pill. Toggle <em>Notes</em> on Sudoku/Binary boards to jot candidate numbers.</p><p class="ruleItem"><strong>Mazes &amp; Connections:</strong> Drag smoothly with one finger across adjacent squares (or use Arrow keys on desktop).</p><p class="ruleItem"><strong>Swap, Slide &amp; Rotate:</strong> Tap adjacent tiles to slide, tap two tiles to swap, or tap tiles to rotate 90° clockwise.</p><p class="ruleItem ruleShortcut"><strong>Shortcuts:</strong> H = Hint, N = Notes, Z/U = Undo, 1–9 = Answer, Esc = Pause.</p></div>',btn('resume','Got it','check','primary'));break;
 case 'support':{
  const titles={contact:'Contact Developer',bug:'Report a Bug',puzzle:'Report a Puzzle',feature:'Suggest a Feature'};
  if(!Object.hasOwn(titles,param))break;
  const diagObj={version:runtimeInfoCache.version,build:runtimeInfoCache.build,platform:runtimeInfoCache.platform,theme:effectiveTheme(),unlocked:unlocked(),activeMode:mode,viewport:(typeof innerWidth!=='undefined'?innerWidth+'x'+innerHeight:'node')};
  const emailInfo=appConfig.supportEmail?'Will open email draft to <strong>'+esc(appConfig.supportEmail)+'</strong>.':'<em>Support email is not yet configured in central <code>dist/config.js</code> — you can copy or share your report draft below.</em>';
  modal(titles[param]||'Feedback','<div class="modalBody"><label class="field">Your notes<textarea id="fbMsg" class="appInput fbArea" rows="3" maxlength="500" placeholder="Describe what happened or share your idea..."></textarea></label>'+(param==='puzzle'?'<label class="field">Level # or Mechanic<input id="fbLevel" class="appInput" type="text" placeholder="e.g. Level '+(state.last||1)+' or Arrow Alley"></label>':'')+'<label class="setting"><span><strong>Include diagnostic info</strong><small>Only attached if you approve below</small></span><input id="fbDiag" type="checkbox"></label><details class="diagPreview"><summary>Review diagnostic info</summary><pre>'+esc(JSON.stringify(diagObj,null,2))+'</pre></details><small class="muted">'+emailInfo+'</small></div>',btn('sendSupport:'+esc(param),appConfig.supportEmail?'Prepare email':'Copy / Share report','upload','primary')+btn('resume','Cancel'));
  break;
 }
 case 'sendSupport':{
  const msg=($('#fbMsg')?.value||'').trim(),lvl=($('#fbLevel')?.value||'').trim(),inc=$('#fbDiag')?.checked;
  const diagObj={version:runtimeInfoCache.version,build:runtimeInfoCache.build,platform:runtimeInfoCache.platform,theme:effectiveTheme(),unlocked:unlocked()};
  const full=[ 'Category: '+param, lvl&&('Puzzle: '+lvl), 'Message: '+(msg||'(no details entered)'), inc?('Diagnostics: '+JSON.stringify(diagObj)):'Diagnostics: Not included' ].filter(Boolean).join('\n');
  if(appConfig.supportEmail&&typeof location!=='undefined'){
   location.href='mailto:'+encodeURIComponent(appConfig.supportEmail)+'?subject='+encodeURIComponent('[Mindfinity '+param+']')+'&body='+encodeURIComponent(full);
   dialog.close();toast('Opening email client...');break;
  }
  if(navigator.clipboard?.writeText){navigator.clipboard.writeText(full).then(()=>toast('Feedback draft copied to clipboard!')).catch(()=>toast('Feedback ready.'))}
  else if(navigator.share){navigator.share({title:'Mindfinity Feedback',text:full}).catch(()=>{})}
  else toast('Feedback formatted (no email configured in config.js).');
  dialog.close();break;
 }
 case 'viewChangelog':{
  const body=appConfig.changelog.map(c=>'<div class="chgItem"><strong>v'+esc(c.version)+' · '+esc(c.date)+'</strong><ul>'+c.notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>').join('');
  modal("What's New",body,btn('resume','Close','','primary'));break;
 }
 case 'checkUpdate':{
  if(runtimeInfoCache.dynamic){toast('Running Android Build '+runtimeInfoCache.version+' ('+runtimeInfoCache.build+'). Updates arrive via Google Play.');break}
  if(navigator.serviceWorker?.getRegistration){
   navigator.serviceWorker.getRegistration().then(reg=>{if(!reg){toast('Offline worker active on next visit.');return}reg.update().then(()=>toast('Checked offline bundle — up to date!')).catch(()=>toast('Offline right now; check again online.'))});
  }else toast('Running bundle v'+runtimeInfoCache.version+'.');
  break;
 }
 case 'rateApp':{
  if(appConfig.playStoreUrl&&typeof window!=='undefined'){window.open?.(appConfig.playStoreUrl,'_blank','noopener');break}
  toast('Play Store link not configured yet in dist/config.js.');break;
 }
 case 'shareApp':{
  const url=appConfig.playStoreUrl||(typeof location!=='undefined'&&location.protocol.startsWith('http')?location.origin+location.pathname:'');
  const txt='Train your mind with Mindfinity — 1,200 offline logic, math, word, and memory puzzles! '+(url||'');
  if(navigator.share)navigator.share({title:'Mindfinity',text:txt,url:url||undefined}).catch(()=>{});
  else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt.trim()).then(()=>toast('App invite copied!'));
  else toast(txt);
  break;
 }
 case 'clearCacheConfirm':modal('Clear offline cache?','<p>Removes cached files ('+cachedAssetCount+' assets). Your saved progress, coins, and profiles are NOT affected. Reload while online to re-cache.</p>',btn('clearCacheDo','Clear cache','restart','primary')+btn('resume','Cancel'));break;
 case 'clearCacheDo':{
  if(typeof caches!=='undefined')caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>{cachedAssetCount=0;dialog.close();toast('Offline cache cleared.');settings()}).catch(()=>dialog.close());
  else{dialog.close();toast('Cache storage unavailable in this environment.')}
  break;
 }
 case 'resetSettingsConfirm':modal('Reset settings to defaults?','<p>Resets appearance, audio, accessibility, notification, and gameplay preferences. All stars, coins, Mind DNA, and profiles stay untouched.</p>',btn('resetSettingsDo','Reset settings','sliders','primary')+btn('resume','Cancel'));break;
 case 'resetSettingsDo':{
  const freshDef=buildDefaultState(dateKey(),defaultReduced);
  state.settings=structuredClone(freshDef.settings);state.theme='classic';state.lastLightTheme='classic';state.lastDarkTheme='midnight';
  save();music();syncNotifications();dialog.close();toast('Settings restored to defaults.');settings();break;
 }
 case 'resetConfirm':modal('Reset profile progress?','<p>Clears stars, coins, streaks, Mind DNA, and unlocked themes for <strong>'+esc(state.player?.name||'this profile')+'</strong>. Your preferences and other local profiles remain safe.</p>',btn('resetProgress','Reset progress','','primary')+btn('resume','Cancel'));break;
 case 'resetProgress':{
  const freshDef=buildDefaultState(dateKey(),defaultReduced);
  Object.assign(state,{stars:{},clean:{},coins:0,practice:0,days:{},playedDays:{},workout:{},dna:freshDef.dna,mistakes:{},badges:{},last:1,unlockedThemes:{classic:true},stats:freshDef.stats,session:null,seen:{}});
  save();dialog.close();toast('Current profile progress reset.');home();break;
 }
 case 'deleteAllConfirm':modal('Delete ALL local data?', '<p><strong>Irreversible action:</strong> Permanently erases ALL local profiles, stars, coins, Mind DNA history, settings, and offline cache from this device.</p>', btn('deleteAllDo','Delete everything','trash','primary')+btn('resume','Cancel'));break;
 case 'deleteAllDo':{
  try{localStorage.removeItem('mindfinity.v1')}catch{}
  if(typeof caches!=='undefined')caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).catch(()=>{});
  state=migrateState(null,dateKey(),defaultReduced);cachedAssetCount=0;settingsSub=null;
  save();music();syncNotifications();dialog.close();toast('All local data erased.');home();break;
 }
 case 'mute':state.settings.mute=!state.settings.mute;save();nav();music();if(page==='settings')settings();break;
 case 'continue':{if(!state.experience){const nameEl=$('#playerName');if(nameEl){state.player??={...defaults.player};if(!state.player.nameLocked)state.player.name=nameEl.value.trim().slice(0,24);if(state.player.name)state.player.nameLocked=true}const dobEl=$('#playerDob');if(dobEl?.value){const dAge=ageFromDob(dobEl.value);if(dAge!=null){state.player.dob=dobEl.value;const agId=ageGroupFromAge(dAge);const agObj=ageGroups.find(x=>x.id===agId);if(agObj){state.player.ageGroup=agObj.id;applyProfile(agObj.profile)}}}const profEl=$('#playerProfession');if(profEl?.value)state.player.profession=profEl.value;const favEl=$('#favCategory');if(favEl)state.player.focusWorld=Number(favEl.value)||0;const streakChk=$('#onboardStreakNotif');if(streakChk){state.settings.notifStreakSaver=!!streakChk.checked;if(streakChk.checked)state.settings.notifDaily=true;syncNotifications()}const choice=$('#experience').value;setExperience(state.profile==='kids'||state.profile==='elder'?'Beginner':choice);if(choice==='Skip'&&!state.profile){home();return}if(state.player?.startAt==='category'){const wIdx=Number(state.player.focusWorld)||0;configure('practice',wIdx,0);setup.difficulty=state.experience==='Pro'?3:state.experience==='Intermediate'?2:1;setup.guided=state.experience==='Beginner';begin();return}}level(Math.min(state.last,unlocked()),true);break}
 case 'practice':case 'daily':case 'endless':returnGame=null;configure(a,a==='endless'?-1:0);break;
 case 'difficulty':setup.difficulty=n;setupScreen();break;
 case 'guided':setup.guided=!!n;setupScreen();break;
 case 'timed':setup.timed=!!n;setupScreen();break;
 case 'begin':begin();break;
 case 'expert':returnGame=null;openExpert();break;
 case 'example':{const correct=n===4;if(correct){dialog.querySelector('.missing').textContent='4';dialog.querySelectorAll('[data-act^="example:"]').forEach(el=>el.disabled=true)}dialog.querySelector('#demoFeedback').textContent=correct?'Correct. 2 + 2 = 4, and 4 + 2 = 6. Choose Play puzzle to try Level 1.':'Count two more than 2, then tap that number.';break}
 case 'resume':case 'tutorialStart':dialog.close();resumeClock();if(a==='tutorialStart'&&game.guided&&game.puzzle.kind!=='memory')hint(true);activateBoard();break;
 case 'rules':pauseClock();modal('Puzzle rules','<div class="rulesList">'+ruleText(game).map(t=>'<p class="'+(t.startsWith('Keyboard shortcuts:')?'ruleItem ruleShortcut':'ruleItem')+'">'+esc(t)+'</p>').join('')+'</div>',btn('resume','Back to puzzle','play','primary'));break;
 case 'pause':promptPause();break;
 case 'hint':hint();break;
 case 'watchHintAd':{
  modal('Loading Hint Reward','<p id="adStatusText">Preparing short sponsored break…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedHintId||'',
   onTick:sec=>{const el=$('#adStatusText');if(el)el.textContent='Reward unlocking in '+sec+'s…';}
  }).then(r=>{
   if(r.rewarded){
    state.hintBalance=(state.hintBalance==null?0:Math.max(0,Math.floor(Number(state.hintBalance)||0)))+HINT_AD_REWARD;
    save();
    toast('+'+HINT_AD_REWARD+' Hints unlocked! ('+state.hintBalance+' left)');
   }else{
    toast('Ad was closed early — no hints added.');
   }
   dialog.close();resumeClock();renderGame();
  });
  break;
 }
 case 'doubleWinCoins':{
  if(!lastWinSummary||lastWinSummary.doubled||!(lastWinSummary.earnedCoins>0))break;
  const bonus=lastWinSummary.earnedCoins;
  modal('Doubling Coins','<p id="adStatusText">Preparing short sponsored break…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedCoinsId||'',
   onTick:sec=>{const el=$('#adStatusText');if(el)el.textContent='2× Coins unlocking in '+sec+'s…';}
  }).then(r=>{
   if(r.rewarded){
    state.coins=Math.max(0,Math.floor(Number(state.coins)||0))+bonus;
    lastWinSummary.doubled=true;
    save();nav();
    toast('2× Coins! +'+bonus+' bonus coins added.');
   }else{
    toast('Ad closed early — coins not doubled.');
   }
   if(game){
    const b=game.board;
    showWinModal(game,game.puzzle,b,lastWinSummary.stars,bonus,lastWinSummary.sec,false,false,[]);
   }else dialog.close();
  });
  break;
 }
 case 'recoverStreakAd':{
  const rec=canRecoverStreak(state.playedDays,state.shieldedDays,dateKey());
  if(!rec.canRecover)break;
  modal('Recover Your Streak','<p id="adStatusText">Preparing short sponsored break…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedStreakId||'',
   onTick:sec=>{const el=$('#adStatusText');if(el)el.textContent='Streak recovery in '+sec+'s…';}
  }).then(r=>{
   dialog.close();
   if(r.rewarded){
    state.shieldedDays??={};
    state.shieldedDays[rec.missedDay]=true;
    save();nav();home();
    toast('Streak recovered!');
   }else{
    toast('Ad closed early — streak not recovered.');
   }
  });
  break;
 }
 case 'openStore':openStore();break;
 case 'buyPack':{
  const res=applyStorePack(param,state);
  if(!res.ok){
   if(res.reason==='already_owned')toast('You already own Remove Ads!');
   break;
  }
  save();nav();
  tone(523,.1);setTimeout(()=>tone(659,.12),90);setTimeout(()=>tone(784,.18),180);
  toast(res.pack.title+' unlocked! (Preview)');
  openStore();
  break;
 }
 case 'explain':pauseClock();modal('Solution explained','<p>'+esc(game.puzzle.explanation)+'</p><p>'+esc(sampleSolution(game.puzzle))+'</p>',btn('resume','Back to puzzle','play','primary'));break;
 case 'watch':if(game?.mode==='practice' && game.puzzle.kind==='memory' && !game.busy && !game.paused && !game.finished)demonstrate();break;
 case 'undo':if(game.busy||game.finished)return;if(game.history.length){game.board=game.history.pop();game.hintStage=0;game.hint='';game.mark=-1;tone(392,.05);setTimeout(()=>tone(311,.06),55);persist();renderGame()}else toast('There are no moves to undo.');break;
 case 'restart':if(state.settings.confirmRestart&&game&&!game.finished&&game.board.moves>0){pauseClock();modal('Restart puzzle?','<p>Your current moves on this board will be cleared.</p>',btn('resume','Keep playing','play','primary')+btn('confirmRestart','Restart puzzle','restart'))}else restart();break;
 case 'confirmRestart':dialog.close();restart();break;
 case 'replay':restart();break;
 case 'learn':pauseClock();returnGame=game;configure('practice',game.world,game.mechanic);break;
 case 'returnGame':returnToGame();break;
 case 'another':if(game.puzzle.rule==='crossSums'){openExpert();break}if(game.guided)setup.guided=false;begin();break;
 case 'next':{
  const nextId=game.id+1;
  if(pendingInterstitial&&!state.adsRemoved){
   pendingInterstitial=false;
   save();
   interstitialAbort=new AbortController();
   modal('Quick Break','<p id="adStatusText">Next level loading in 3s…</p>',btn('skipInterstitial','Skip Ad','right','secondary'));
   showInterstitialAd({
    adUnitId:appConfig.admobInterstitialId||'',
    signal:interstitialAbort.signal,
    onTick:sec=>{const el=$('#adStatusText');if(el)el.textContent='Next level loading in '+sec+'s…';}
   }).then(()=>{
    interstitialAbort=null;
    if(dialog.open)dialog.close();
    level(nextId);
   });
   break;
  }
  level(nextId);
  break;
 }
 case 'skipInterstitial':{
  if(interstitialAbort)interstitialAbort.abort();
  break;
 }
 case 'untimed':dialog.close();game.timed=false;resumeClock();activateBoard();break;
 case 'export':{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='mindfinity-progress-'+dateKey()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break}
 case 'buyShield':{
  const res=buyStreakShield(state);
  if(!res.ok){
   if(res.reason==='max')toast('You already have the maximum '+MAX_SHIELDS+' Streak Shields.');
   else toast('Need '+(SHIELD_COST-res.coins)+' more coins for a Streak Shield.');
   break;
  }
  save();nav();tone(523,.1);setTimeout(()=>tone(659,.14),90);vibrate([10,20,14]);
  toast('Streak Shield activated! ('+res.shields+'/'+MAX_SHIELDS+')');
  if(page==='home')home();else if(page==='achievements')achievements();
  break;
 }
 case 'share':{
  if(!game&&!lastWinSummary)break;
  const d=lastWinSummary||buildShareData(game,3,0);
  if(navigator.share){
   const payload={title:'Mindfinity · '+d.modeLabel,text:d.text};
   if(d.shareUrl)payload.url=d.shareUrl;
   navigator.share(payload).catch(()=>{});
  }else if(navigator.clipboard?.writeText){
   navigator.clipboard.writeText(d.text).then(()=>toast('Result card copied!')).catch(()=>toast(d.text));
  }else toast(d.text);
  break;
 }
 case 'saveCard':{
  if(!lastWinSummary)break;
  exportShareCardPng(lastWinSummary).then(blob=>{
   if(!blob){toast('Could not generate card image.');return}
   const file=typeof File!=='undefined'?new File([blob],'mindfinity-result.png',{type:'image/png'}):null;
   if(file&&navigator.canShare?.({files:[file]})&&navigator.share){
    navigator.share({title:'Mindfinity Result',files:[file]}).catch(()=>{});
   }else{
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='mindfinity-result.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('Result card image saved!');
   }
  }).catch(()=>toast('Could not export result card.'));
  break;
 }
 case 'import':$('#importFile')?.click();break;
 case 'privacy':settings('privacy');break;
 case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen is unavailable in this window.'));break;
 }}

document.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(el&&!el.disabled){action(el.dataset.act);if(state.settings.music&&!musicTick)music()}});
document.addEventListener('input',ev=>{if(ev.target.id==='playerName'){state.player??={...defaults.player};if(state.player.nameLocked&&state.player.name)return;state.player.name=ev.target.value.slice(0,24);save()}});
document.addEventListener('change',ev=>{const el=ev.target;if(el.id==='category'){setup.world=+el.value;setup.mechanic=0;setupScreen()}if(el.id==='mechanic')setup.mechanic=+el.value;if(el.id==='changeExperience'){setExperience(el.value);settings()}if(el.id==='playerName'&&el.value.trim()&&page==='settings'&&!state.player?.nameLocked){state.player.nameLocked=true;save();settings();toast('Profile name saved and locked.')}if(el.id==='playerDob'||el.id==='changeDob'){const age=ageFromDob(el.value);if(el.value&&age==null){toast('Please enter a valid date of birth.');return}state.player??={...defaults.player};state.player.dob=el.value||'';const agId=ageGroupFromAge(age);if(agId&&page!=='settings'){const ag=ageGroups.find(x=>x.id===agId);if(ag){state.player.ageGroup=ag.id;applyProfile(ag.profile)}}save();if(page==='settings')settings();else home()}if(el.id==='playerProfession'||el.id==='changeProfession'){state.player??={...defaults.player};state.player.profession=el.value;save()}if(el.id==='favCategory'||el.id==='changeFocusWorld'){state.player??={...defaults.player};state.player.focusWorld=Number(el.value)||0;save();if(page==='home')home()}if(el.id==='onboardStreakNotif'){state.settings.notifStreakSaver=!!el.checked;if(el.checked)state.settings.notifDaily=true;save();syncNotifications()}if(el.id==='experience'){state.player??={...defaults.player};state.player.pendingExp=el.value;save();home();return}if(el.id==='importFile'&&el.files?.[0]){const file=el.files[0];if(file.size>2*1024*1024){toast('Backup file is too large (max 2 MB).');el.value='';return}const reader=new FileReader();reader.onload=()=>{try{const parsed=sanitizeBackupPayload(JSON.parse(String(reader.result)));if(!parsed)throw Error();state=migrateState(parsed,dateKey(),defaultReduced);save();music();syncNotifications();toast('Progress restored!');settings()}catch{toast('Invalid backup file.')}};reader.readAsText(file);el.value=''}if(el.dataset.setting){const key=el.dataset.setting,val=el.type==='time'?el.value:el.type==='checkbox'?el.checked:+el.value;state.settings[key]=val;if(key==='largeText')state.settings.fontScale=val?Math.max(1.15,state.settings.fontScale||1):1;if(key==='autoSave'&&!val)state.session=null;save();music();nav();if(['notifDaily','notifWorkout','notifStreakSaver','notifTime','quietEnabled','quietStart','quietEnd'].includes(key))syncNotifications(true);if(page==='settings')settings()}});
dialog.addEventListener('cancel',ev=>{if(game&&page==='game'){ev.preventDefault();if(game.finished)home();else if(game.timed&&elapsed()>=180000)action('untimed');else action('resume')}});
document.addEventListener('keydown',ev=>{if(page!=='game'||!game||dialog.open||ev.ctrlKey||ev.metaKey||ev.altKey)return;const p=game.puzzle,b=game.board;if(ev.key==='Escape'){ev.preventDefault();action('pause');return}
 const k=ev.key.toLowerCase();
 if(k==='h'){ev.preventDefault();action('hint');return}
 if(k==='n'&&supportsNotes(p)){ev.preventDefault();action('notes');return}
 if(k==='z'||k==='u'){ev.preventDefault();action('undo');return}
 const delta={ArrowUp:-p.columns,ArrowDown:p.columns,ArrowLeft:-1,ArrowRight:1}[ev.key];
 if(delta!=null){
  ev.preventDefault();
  if(p.kind==='path'){
   const cur=b.route.at(-1),col=cur%p.columns,row=Math.floor(cur/p.columns),rows=Math.ceil(p.tiles.length/p.columns);
   if((ev.key==='ArrowLeft'&&col>0)||(ev.key==='ArrowRight'&&col<p.columns-1)||(ev.key==='ArrowUp'&&row>0)||(ev.key==='ArrowDown'&&row<rows-1))move('tile',cur+delta);
  }else{
   const cur=document.activeElement?.dataset?.act?.startsWith('tile:')?+document.activeElement.dataset.act.split(':')[1]:0;
   main.querySelector?.('[data-act="tile:'+Math.max(0,Math.min(p.tiles.length-1,cur+delta))+'"]')?.focus();
  }
 }
 if(p.kind==='fill'&&/^\d$/.test(ev.key)){
  const i=p.choices.indexOf(ev.key);
  if(i>=0)move('choice',i);
  else if(ev.key!=='0'&&!p.choices.some(c=>/^\d+$/.test(c))){const idx=Number(ev.key)-1;if(idx<p.choices.length)move('choice',idx)}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='game'&&game&&!game.finished&&!game.paused)promptPause();syncWakeLock()});
window.addEventListener('pagehide',()=>{if(page==='game')persist()});
setInterval(()=>{if(page==='game'&&game?.timed&&!game.paused&&!game.finished){const node=$('#timer');if(node)node.textContent=timeText();if(elapsed()>=180000){pauseClock();modal('Time is up','<p>Continue this puzzle at your own pace, or start a new timed round.</p>',btn('untimed','Keep playing','play','primary')+btn('another','New round'))}}},300);
let displayedDate=dateKey();
function refreshDate(){
 const now=dateKey();
 if(now===displayedDate)return;
 displayedDate=now;
 if(page==='home')home();
 if(page==='setup'&&mode==='daily')setupScreen();
}
window.addEventListener('focus',refreshDate);
setInterval(refreshDate,60000);
style();home();
setTimeout(()=>$('#appSplash')?.classList?.add('hide'),state.settings.reduced?0:780);
function openSharedChallenge(){
 const h=typeof location!=='undefined'?location.hash:'';
 const m=h.match(/^#c=((?:lvl-\d{1,4}|exp-\d{1,10}|\d{1,2}-\d{1,2}-[123]-\d{1,10}))$/);if(!m)return;
 const parts=m[1].split('-');
 if(parts[0]==='lvl'){const id=Number(parts[1]);if(id>=1&&id<=1200){if(id<=unlocked())level(id);else if(campaign[id-1])startGame('practice',campaign[id-1]);}}
 else if(parts[0]==='exp'){const seed=Number(parts[1])>>>0;openExpert(seed);}
 else if(parts.length===4){const [w,k,d,seed]=parts.map(Number);if(mechanics[w]?.[k])try{startGame('practice',{world:w,mechanic:k,difficulty:Math.max(1,Math.min(3,d||1)),puzzle:fresh(w,k,Math.max(1,Math.min(3,d||1)),seed>>>0,campaign)})}catch{}}
}
const capApp=typeof window!=='undefined'?window.Capacitor?.Plugins?.App:null;
capApp?.addListener?.('backButton',()=>{
 if(dialog.open){if(game?.finished)home();else action('resume');return}
 if(page==='game'){action('back');return}
 if(page==='settings'&&settingsSub){settings(null);return}
 if(page!=='home'){home();return}
 capApp.exitApp?.();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(state.settings.appearance==='system'){style();if(page==='settings')settings()}});
refreshRuntimeCache();
const campaignReady=(async()=>{try{const response=await fetch('./campaign.json');if(!response.ok)throw Error();campaign=await response.json()}catch{toast('Campaign data could not load. Refresh to retry.')}})();
await campaignReady;
openSharedChallenge();
window.addEventListener('hashchange',openSharedChallenge);
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{})}




















