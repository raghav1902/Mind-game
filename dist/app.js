import {dnaSkills,ensureDna,analyzeDna,renderDnaRadar,strengthReason,topMistakes,recordAptitudeDrill} from './dna.js';
import {appConfig,missingReleaseFields,readRuntimeAppInfo} from './config.js';
import {showRewardedAd,shouldTriggerInterstitial,showInterstitialAd,STORE_PACKS,applyStorePack,HINT_AD_REWARD,isBillingConfigured} from './ads.js';
import {buildDefaultState,migrateState,syncActiveIntoRegistry,rankTitleFor,ageGroups,profiles,ageFromDob,ageGroupFromAge,effectiveReminderTime,applyProfilePreset,learningGoals,validatePlayerName} from './profiles.js';
import {renderSettingsView,subpageTitles,professionOptions,learningGoalOptions} from './settings-ui.js';
import {aptitudePillars,aptitudeChapters,levelTiers,chapterById,chaptersForPillar,recommendedChapterForSkill,levelKey,ensureAptitudeState,isLevelUnlocked,starsForDrill,aptitudeSummary,chapterDiagram,buildLevelDrill,buildChapterDrill,buildMixedAptitudeQuiz} from './aptitude.js';
import {buildNotificationPlan} from './notifications.js';
import {streakInfo,reconcileStreakShields,buyStreakShield,canRecoverStreak,SHIELD_COST,MAX_SHIELDS} from './streak.js';
import {ruleText,equalJumpExample} from './rules.js';
import {MAX_MISTAKES,supportsNotes,nextHole,computeElapsed,createGameSession,buildSessionSnapshot,computeHint,applyBoardMove,completeGame,sampleSolution} from './controller.js';
import {worlds,categories,tints,worldIcons,icon} from './ui.js';
import {mechanics,fresh,hash,levelPlan} from './engine.js';
import {dailyPuzzle,workoutPuzzle,endlessSpecial} from './expert.js';
const $=s=>document.querySelector(s), main=$('#main'),dialog=$('#dialog');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,t,i='',c='secondary')=>'<button class="'+c+'" data-act="'+a+'"'+(!t&&i==='back'?' aria-label="Go back"':'')+'>'+(i?icon(i):'')+t+'</button>';
const themes=[
 {id:'classic',name:'Classic Light',cost:0,preview:['#f6f4ed','#244e3d','#d5efdf'],desc:'Warm cream paper and forest ink.'},
 {id:'mint',name:'Pastel Mint',cost:25,preview:['#f1faf5','#1b8a60','#c6edd9'],desc:'Calm sage greens and fresh mint.'},
 {id:'paper',name:'Warm Paper',cost:25,preview:['#fbf6ec','#b45309','#fde6bd'],desc:'Cozy cream notebook contrast.'},
 {id:'midnight',name:'Midnight Dark',cost:0,preview:['#141917','#2d6a4f','#1d4434'],desc:'Low-glare forest night mode.'},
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
let page='home',settingsSub=null,world=0,mapFilter=-1,mode='adventure',game=null,returnGame=null,setup={world:0,mechanic:0,difficulty:1,timed:false,guided:true},campaign=[],audioCtx,homeMusic,flashes=0,toastTimeout,storageOK=true,dnaShowBaseline=false,wakeLockRef=null,wrongFlash=false,wrongTimer=null,tourStep=0,onboardStep=0,onboardCelebrating=false,celebrateTimer=null,learnTab='chapters',learnPillar='all',activeChapterId=aptitudeChapters[0].id,drillSession=null,onboardErrors={};
let runtimeInfoCache={name:appConfig.appName,id:appConfig.packageId,version:appConfig.fallbackVersion,build:appConfig.fallbackBuild,platform:'Web / PWA',dynamic:false},lastWinSummary=null,pendingInterstitial=false,interstitialLoading=false,parentalGate=null;
const isKidsMode=()=>state.profile==='kids'||state.player?.ageGroup==='kids';
const total=()=>Object.keys(state.stars).length,unlocked=()=>Math.min(1200,total()+1),starCount=()=>Object.values(state.stars).reduce((a,b)=>a+b,0);
const completeIn=w=>Object.keys(state.stars).filter(i=>Math.floor((i-1)/100)===w).length;
function save(){try{syncActiveIntoRegistry(state,dateKey(),defaultReduced);localStorage.setItem('mindfinity.v1',JSON.stringify(state));storageOK=true}catch{storageOK=false;toast('Browser storage is full. Export your progress in Settings.')}style()}
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('#toast').style.display='none',3000)}
const statusColors={classic:'#fffdf7',mint:'#f1faf5',paper:'#fbf6ec',midnight:'#141917',neon:'#0f1021'};
const capPlugins=()=>typeof window!=='undefined'?window.Capacitor?.Plugins:null;
function effectiveTheme(){
 const app=state.settings.appearance||'light';
 const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
 const darkWanted=app==='dark'||(app==='system'&&sysDark);
 if(darkWanted){
  if((state.theme==='midnight'||state.theme==='neon')&&state.unlockedThemes?.[state.theme])return state.theme;
  if(state.lastDarkTheme&&state.unlockedThemes?.[state.lastDarkTheme])return state.lastDarkTheme;
  if(state.unlockedThemes?.midnight)return 'midnight';
  if(state.unlockedThemes?.neon)return 'neon';
  return 'midnight';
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
  streakCount:streakInfo(state.playedDays,dateKey(now),state.shieldedDays).current,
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
   if(!plan.previews.length){toast('Enable Streak reminder or Daily reminders first to test alerts.');return}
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
 document.body.classList.toggle('inGame',page==='game'||page==='drill');
 document.body.classList.toggle('inOnboarding',page==='home'&&(needsOnboarding()||onboardCelebrating));
 document.documentElement?.style?.setProperty?.('--fontScale',String(s.fontScale||(s.largeText?1.15:1)));
 for(const t of themes)document.body.classList.toggle('theme-'+t.id,eff===t.id);
 $('meta[name="theme-color"]')?.setAttribute?.('content',statusColors[eff]||'#244e3d');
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
let tapNoiseBuf=null;
function clickTransient(now,gainVal,freq=1200,dur=.014){
 if(!audioCtx)return;
 if(!tapNoiseBuf){
  const len=Math.floor(audioCtx.sampleRate*.02);
  tapNoiseBuf=audioCtx.createBuffer(1,len,audioCtx.sampleRate);
  const ch=tapNoiseBuf.getChannelData(0);
  for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.exp(-i/(len*.28));
 }
 const src=audioCtx.createBufferSource(),bp=audioCtx.createBiquadFilter(),ng=audioCtx.createGain();
 src.buffer=tapNoiseBuf;bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=1.8;
 ng.gain.setValueAtTime(gainVal,now);ng.gain.exponentialRampToValueAtTime(.0001,now+dur);
 src.connect(bp).connect(ng).connect(audioCtx.destination);src.start(now);src.stop(now+dur);
}
function tone(f=420,length=.07,type='sine',music=false){const s=state.settings;if(s.mute||!(music?s.music:s.effects))return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const now=audioCtx.currentTime,peak=Math.max(.00011,(music?s.musicVolume:s.effectsVolume)*.00085),flt=audioCtx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=type==='triangle'?420:1750;flt.connect(audioCtx.destination);if(!music)clickTransient(now,peak*.35,1400,.012);const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f*1.015,now);o.frequency.exponentialRampToValueAtTime(Math.max(40,f),now+.025);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(peak,now+.005);g.gain.exponentialRampToValueAtTime(.0001,now+length);o.connect(g).connect(flt);o.start(now);o.stop(now+length)}catch{}}
function uiTap(){const s=state.settings;vibrate(6);if(s.mute||!s.effects)return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const now=audioCtx.currentTime,peak=Math.max(.00011,s.effectsVolume*.00038);clickTransient(now,peak*.6,1100,.014);const o=audioCtx.createOscillator(),g=audioCtx.createGain(),flt=audioCtx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=800;o.type='sine';o.frequency.setValueAtTime(210,now);o.frequency.exponentialRampToValueAtTime(105,now+.02);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(peak*.7,now+.003);g.gain.exponentialRampToValueAtTime(.0001,now+.022);o.connect(g).connect(flt).connect(audioCtx.destination);o.start(now);o.stop(now+.024)}catch{}}
function errThud(){const s=state.settings;if(s.mute||!s.effects)return;try{audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});const now=audioCtx.currentTime,peak=Math.max(.00011,s.effectsVolume*.00075);clickTransient(now,peak*.45,420,.018);const o=audioCtx.createOscillator(),g=audioCtx.createGain(),flt=audioCtx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=320;o.type='triangle';o.frequency.setValueAtTime(125,now);o.frequency.exponentialRampToValueAtTime(68,now+.11);g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(peak,now+.006);g.gain.exponentialRampToValueAtTime(.0001,now+.12);o.connect(g).connect(flt).connect(audioCtx.destination);o.start(now);o.stop(now+.125)}catch{}}
function music(){
 const {music:enabled,mute,musicVolume}=state.settings;
 if(needsOnboarding()||onboardCelebrating||document.hidden||!enabled||mute||musicVolume<=0){
  homeMusic?.pause();
  return;
 }
 if(typeof Audio==='undefined')return;
 if(!homeMusic){
  homeMusic=new Audio('./tide-pool.ogg');
  homeMusic.loop=true;
 }
 homeMusic.volume=(musicVolume/100)*(page==='game'?.5:1);
 if(homeMusic.paused)homeMusic.play().catch(()=>{});
}
const experiences=['Beginner','Intermediate','Pro','Skip'],expText=["I'm new to brain puzzles.","I have played puzzle games before.","I love challenging brain puzzles.","Let me explore on my own."];
const experienceOptions=(current,includeBlank=false)=>(includeBlank?'<option value="" '+(!current?'selected':'')+'>Select skill level…</option>':'')+experiences.map((x)=>'<option value="'+x+'" '+(current===x?'selected':'')+'>'+x+'</option>').join('');
function setExperience(value){state.experience=value;state.settings.tutorial=value!=='Pro'&&value!=='Skip';save()}
const playStreak=()=>{if(reconcileStreakShields(state,dateKey())>0)save();return streakInfo(state.playedDays,dateKey(),state.shieldedDays);};
const badges=[
 ['Three in a Row','Finish a puzzle on three consecutive days.',3,()=>playStreak().best,'calendar',25],
 ['Weekly Regular','Finish a puzzle on seven consecutive days.',7,()=>playStreak().best,'calendar',50],
 ['Monthly Master','Reach a 30-day play streak.',30,()=>playStreak().best,'crown',100],
 ['First Step','Finish your first campaign level.',1,total,'flag'],['Practice Regular','Solve 10 practice puzzles.',10,()=>state.practice,'bulb'],['Perfect Start','Earn 10 three-star ratings.',10,()=>Object.values(state.stars).filter(x=>x===3).length,'stars'],['Numbers Clear','Complete all 100 Numbers levels.',100,()=>completeIn(0),'castle'],['Recall Clear','Complete all 100 Recall levels.',100,()=>completeIn(4),'tree'],['Lexicon Clear','Complete all 100 Lexicon levels.',100,()=>completeIn(10),'book'],['Focus Clear','Complete all 100 Focus levels.',100,()=>completeIn(11),'clock'],['No Help Needed','Solve 10 campaign levels without hints.',10,()=>Object.keys(state.clean).length,'bulb'],['Halfway There','Complete 600 campaign levels.',600,total,'award'],['All Worlds Clear','Finish all 12 worlds.',1200,total,'map'],['Mastermind','Earn every campaign star.',3600,starCount,'crown']];
function nav(){
 const tab=page==='worlds'?'worlds':(page==='learn'||page==='chapter'||page==='drill')?'learn':page==='achievements'?'achievements':page==='settings'?'settings':'home';
 $('nav').innerHTML=[['home','Play','game'],['learn','Learn','book'],['worlds','Worlds','map'],['achievements','Progress','award'],['settings','Settings','gear']].map(([a,t,i])=>btn(a,t,i,tab===a?'active':'')).join('');
 const bw=$('.brandWrap');
 if(page==='game'&&game){
  const label=game.id?'Level '+game.id:game.mechanic==='expert'?'Expert Cross Sums':game.mode==='workout'?'Workout '+(game.workoutStep+1)+'/3':game.mode==='endless'?'Endless · Round '+endlessRound:game.mode==='daily'?'Daily · '+dateKey().slice(5):modeName(game.mode);
  if(bw)bw.innerHTML=btn('back','','back','iconBtn')+'<span class="topTitle" title="'+esc(label)+'">'+esc(label)+'</span>';
  $('.tools').innerHTML=(game.timed&&state.settings.showTimer?'<span id="timer" class="pill">'+timeText()+'</span>':'')+(state.settings.tts?tool('speak','Read puzzle aloud','sound'):'')+tool('rules','Puzzle rules','book')+tool('pause','Pause game','pause');
 }else if(page==='chapter'){
  const ch=chapterById(activeChapterId);
  if(bw)bw.innerHTML=btn('learn','','back','iconBtn')+'<span class="topTitle" title="'+esc(ch.title)+'">'+esc(ch.title)+'</span>';
  $('.tools').innerHTML=stats()+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else if(page==='drill'&&drillSession){
  const label=drillSession.kind==='mixed'?'Mixed Quiz':chapterById(drillSession.chapterId).title+' · L'+drillSession.tier;
  const backAct=drillSession.kind==='mixed'?'learn':'chapter:'+drillSession.chapterId;
  if(bw)bw.innerHTML=btn(backAct,'','back','iconBtn')+'<span class="topTitle" title="'+esc(label)+'">'+esc(label)+'</span>';
  $('.tools').innerHTML=(drillSession.timed&&!drillSession.finished&&state.settings.showTimer?'<span id="drillTimer" class="pill">'+drillTimeText()+'</span>':'')+stats()+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else if(page==='setup'&&mode!=='daily'){
  if(bw)bw.innerHTML=btn('home','','back','iconBtn')+'<span class="topTitle" title="'+esc(modeName(mode))+'">'+esc(modeName(mode))+'</span>';
  $('.tools').innerHTML=stats()+tool('mute',state.settings.mute?'Unmute audio':'Mute audio',state.settings.mute?'mute':'sound');
 }else if(page==='settings'&&settingsSub){
  const subLbl=subpageTitles[settingsSub]||'Settings';
  if(bw)bw.innerHTML=btn('settingsBack','','back','iconBtn')+'<span class="topTitle" title="'+esc(subLbl)+'">'+esc(subLbl)+'</span>';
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
function screen(name){if(page!==name){clearTimeout(toastTimeout);$('#toast').style.display='none'}page=name;music();flashes++;if(name!=='game'&&main.dataset)main.dataset.gameSig='';if(name!=='settings')settingsSub=null;style();nav();window.scrollTo(0,0);if(dialog.open)dialog.close()}
function stats(){return '<div class="stats"><span class="pill" title="Total stars">'+icon('star')+starCount()+'</span><button class="pill pillBtn" data-act="openStore" title="Open Store · '+state.coins+' coins" aria-label="Open Mindfinity Store, '+state.coins+' coins">'+icon('coin')+state.coins+'</button></div>'}
function todayWorkout(){const k=dateKey();return state.workout?.[k]||{done:0,bonus:false}}
function needsOnboarding(){
 const pl=state.player;
 return !state.experience||(!pl?.onboardingDone&&!pl?.name&&!pl?.dob&&!total());
}
function captureOnboardingInputs(){
 state.player??={...defaults.player};
 const nameEl=$('#playerName');
 if(nameEl&&typeof nameEl.value==='string')state.player.name=nameEl.value.trim().slice(0,24);
 const dobEl=$('#playerDob');
 if(dobEl&&typeof dobEl.value==='string'){
  state.player.dobRaw=dobEl.value;
  if(!dobEl.value){state.player.dob='';}
  else if(dobEl.value!==state.player.dob){
   const dAge=ageFromDob(dobEl.value);
   if(dAge!=null){
    state.player.dob=dobEl.value;
    const agObj=ageGroups.find(x=>x.id===ageGroupFromAge(dAge));
    if(agObj){state.player.ageGroup=agObj.id;applyProfile(agObj.profile)}
   }
  }
 }
 const profEl=$('#playerProfession');if(profEl&&profEl.value!=null)state.player.profession=profEl.value;
 const goalEl=$('#learningGoal');if(goalEl&&goalEl.value)state.player.learningGoal=goalEl.value;
 const favEl=$('#favCategory');if(favEl&&favEl.value!=null)state.player.focusWorld=Number(favEl.value)||0;
 const expEl=$('#experience');if(expEl&&expEl.value)state.player.pendingExp=expEl.value;
 const streakChk=$('#onboardStreakNotif');
 if(streakChk&&typeof streakChk.checked==='boolean'){state.settings.notifStreakSaver=streakChk.checked;if(streakChk.checked)state.settings.notifDaily=true}
}
function markFieldError(sel,msg){
 const el=$(sel);
 if(el){el.classList?.add('inputError');el.setAttribute?.('aria-invalid','true');el.focus?.();}
 toast(msg);
 return false;
}
function validateOnboardingStep(step){
 onboardErrors={};
 const pl=state.player||defaults.player;
 if(step===0){
  {
   const nameCheck=validatePlayerName(pl.name);
   if(!nameCheck.ok){
    onboardErrors.name=nameCheck.error;
    home();
    return markFieldError('#playerName',nameCheck.error);
   }
   pl.name=nameCheck.clean;
  }
  if(pl.dobRaw&&ageFromDob(pl.dobRaw)==null){
   onboardErrors.dob='Enter a valid birth date (age 3–115, not in the future).';
   home();
   return markFieldError('#playerDob',onboardErrors.dob);
  }
 }else if(step===2){
  if(!(pl.pendingExp||'').trim()){
   onboardErrors.experience='Please choose a skill level.';
   home();
   return markFieldError('#experience',onboardErrors.experience);
  }
 }
 return true;
}
function completeOnboardingWizard(){
 captureOnboardingInputs();
 const pl=state.player;
 delete pl.dobRaw;
 const chosen=pl.pendingExp||'Beginner';
 setExperience(state.profile==='kids'||state.profile==='elder'?'Beginner':chosen);
 pl.onboardingDone=true;pl.tourDone=false;tourStep=0;onboardCelebrating=true;
 save();syncNotifications();
 tone(523,.1);setTimeout(()=>tone(659,.12),90);setTimeout(()=>tone(784,.22),180);vibrate([12,24,18]);
 home();
 clearTimeout(celebrateTimer);
}
 function home(){screen('home');game=null;returnGame=null;const id=Math.min(state.last,unlocked()),w=Math.floor((id-1)/100),newbie=needsOnboarding();
  const pl=state.player||defaults.player,todayCount=state.dailySolved?.[dateKey()]||0,goalTarget=pl.dailyGoal||3,goalPct=Math.min(100,Math.round(100*todayCount/goalTarget));
  const wo=todayWorkout(),prof=state.profile?profiles[state.profile]:null;
  const favIdx=Number.isFinite(Number(pl.focusWorld))?Number(pl.focusWorld):0;
  const goalObj=learningGoals.find(g=>g.id===pl.learningGoal)||learningGoals[1];
  if(onboardCelebrating){
   const ageLbl=(ageGroups.find(a=>a.id===pl.ageGroup)||ageGroups[2]).short;
   const displayName=esc(pl.name||'Explorer');
   const focusName=esc(categories[favIdx]);
   const expLbl=esc(state.experience||'Beginner');
   const startLabel=pl.startAt==='chapters'?'Open Aptitude Chapters':pl.startAt==='category'?'Play '+esc(worlds[favIdx]):'Start playing';
   main.innerHTML='<section id="onboardCelebrate" class="wizardCelebrate" aria-live="polite"><div class="celebIcon"><img src="./icon.svg" alt=""></div><h2>Ready, '+displayName+'</h2><p class="lead">'+ageLbl+' · '+esc(goalObj.label)+' · '+expLbl+'</p><div class="wizardActions single">'+btn('onbEnterHub',startLabel,'play','primary')+'</div></section>';
   return;
  }
  if(newbie){
   const step=Math.max(0,Math.min(3,onboardStep));
   const derived=ageFromDob(pl.dob);
   const startAt=['category','chapters'].includes(pl.startAt)?pl.startAt:'campaign';
   const expSelVal=pl.pendingExp||'';
   const ageObj=ageGroups.find(a=>a.id===pl.ageGroup)||ageGroups[2];
   let stepBody='';
   if(step===0){
    const nameErr=onboardErrors.name?'<small class="fieldError" role="alert">'+esc(onboardErrors.name)+'</small>':'';
    const dobErr=onboardErrors.dob?'<small class="fieldError" role="alert">'+esc(onboardErrors.dob)+'</small>':'';
    const nameField='<label class="onboardField"><span class="fieldLabel">Your name</span><input id="playerName" class="appInput'+(onboardErrors.name?' inputError':'')+'" type="text" maxlength="24" placeholder="Enter your name" value="'+esc(pl.name)+'" aria-label="Your name"'+(onboardErrors.name?' aria-invalid="true"':'')+'>'+nameErr+'<small class="fieldHint">At least 2 letters or numbers · saved locally on this device.</small></label>';
    const dobField='<label class="onboardField"><span class="spread"><span class="fieldLabel">Birth date (optional)</span>'+(derived!=null?'<em class="ageBadge">'+(derived)+' yrs · '+esc(ageObj.short)+'</em>':'')+'</span><input id="playerDob" class="appInput'+(onboardErrors.dob?' inputError':'')+'" type="date" max="'+dateKey()+'" value="'+esc(pl.dobRaw||pl.dob||'')+'" aria-label="Date of birth"'+(onboardErrors.dob?' aria-invalid="true"':'')+'>'+dobErr+'</label>';
    const ageRow='<div class="onboardField"><span class="spread"><span class="fieldLabel">Age group</span><small class="fieldHint">Editable in Settings</small></span><div class="ageGrid" role="group" aria-label="Select age group">'+ageGroups.map(ag=>'<button class="segBtn '+(pl.ageGroup===ag.id?'on':'')+'" data-act="age:'+ag.id+'">'+ag.label+'</button>').join('')+'</div></div>';
    stepBody='<h1>Your profile</h1><p>Enter your name and age group.</p>'+nameField+dobField+ageRow;
   }else if(step===1){
    const goalFocusField='<label class="onboardField"><span class="fieldLabel">Learning focus</span><select id="learningGoal" class="appSelect" aria-label="Learning focus">'+learningGoalOptions(pl.learningGoal||'balanced')+'</select><small class="fieldHint">'+esc(goalObj.desc)+'</small></label>';
    const profField='<label class="onboardField"><span class="fieldLabel">Background (optional)</span><select id="playerProfession" class="appSelect" aria-label="Profession">'+professionOptions(pl.profession||'')+'</select></label>';
    const favField='<label class="onboardField"><span class="fieldLabel">Favorite topic</span><select id="favCategory" class="appSelect" aria-label="Favorite puzzle category">'+categories.map((c,i)=>'<option value="'+i+'" '+(favIdx===i?'selected':'')+'>'+esc(c)+' ('+esc(worlds[i])+')</option>').join('')+'</select></label>';
    const goalRow='<div class="onboardField"><span class="fieldLabel">Daily goal</span><div class="goalRow" role="group" aria-label="Daily puzzle goal">'+[1,3,5].map(g=>'<button class="segBtn '+(goalTarget===g?'on':'')+'" data-act="goal:'+g+'">'+g+'/day</button>').join('')+'</div></div>';
    stepBody='<h1>Study &amp; play focus</h1><p>Choose how you want to balance aptitude chapters and puzzles.</p>'+goalFocusField+profField+favField+goalRow;
   }else if(step===2){
    const expErr=onboardErrors.experience?'<small class="fieldError" role="alert">'+esc(onboardErrors.experience)+'</small>':'';
    const startPathRow='<div class="onboardField"><span class="fieldLabel">Start at</span><div class="seg threeCol">'+btn('startAt:campaign','Level 1','',startAt==='campaign'?'on':'')+btn('startAt:chapters','Chapters','',startAt==='chapters'?'on':'')+btn('startAt:category','Practice','',startAt==='category'?'on':'')+'</div><small id="startSummary" class="fieldHint">'+(startAt==='chapters'?'Opens Aptitude Chapters & Formulas first.':startAt==='category'?'Opens '+esc(worlds[favIdx])+' in Practice mode.':'Starts at Campaign Level 1.')+'</small></div>';
    stepBody='<h1>Difficulty</h1><p>Start with guided hints or jump straight into harder boards.</p><label class="onboardField"><span class="fieldLabel">Skill level</span><select id="experience" class="appSelect'+(onboardErrors.experience?' inputError':'')+'" aria-label="Puzzle experience"'+(onboardErrors.experience?' aria-invalid="true"':'')+'>'+experienceOptions(expSelVal,true)+'</select>'+expErr+'</label>'+startPathRow;
   }else{
    const startLabelText=startAt==='chapters'?'Aptitude Chapters':startAt==='category'?'Focus Category':'Level 1';
    const summary='<div class="wizardSummary"><div class="kvRow"><span>Name</span><strong>'+esc(pl.name||'Explorer')+'</strong></div><div class="kvRow"><span>Age group</span><strong>'+esc(ageObj.label)+(derived!=null?' ('+derived+' yrs)':'')+'</strong></div><div class="kvRow"><span>Focus</span><strong>'+esc(goalObj.label)+'</strong></div>'+(pl.profession?'<div class="kvRow"><span>Background</span><strong>'+esc(pl.profession)+'</strong></div>':'')+'<div class="kvRow"><span>Favorite</span><strong>'+esc(categories[favIdx])+'</strong></div><div class="kvRow"><span>Start</span><strong>'+esc(expSelVal)+' · '+startLabelText+'</strong></div></div>';
    const streakOpt='<label class="onboardCheck"><input id="onboardStreakNotif" type="checkbox" '+(state.settings.notifStreakSaver?'checked':'')+'><span><strong>Evening streak reminder</strong><small>Notify before midnight if you haven’t played today</small></span></label>';
    stepBody='<h1>All set</h1><p>Check your choices below before starting.</p>'+summary+streakOpt;
   }
   const footerBtns=(step>0?btn('onbPrev','Back','','secondary'):'')+(step<3?btn('onbNext','Next','right','primary'):btn('onbFinish','Finish setup','','primary'));
   main.innerHTML='<section id="onboardWizard" class="wizardCard"><div class="wizardHead"><div class="spread"><span class="eyebrow">Setup</span><small class="meta">Step '+(step+1)+' of 4</small></div><div class="wizardProgress"><i style="width:'+((step+1)*25)+'%"></i></div></div><div class="wizardStepPane" key="'+step+'">'+stepBody+'</div><div class="wizardActions '+(step===0?'single':'')+'">'+footerBtns+'</div></section>';
   return;
  }
  const greeting='Hi, '+esc(pl.name||'Explorer');
  const rankLbl=rankTitleFor(total());
  const goalTxt=todayCount+' / '+goalTarget+' puzzles today';
  const tourCard=pl.tourDone?'':tourMarkup();
  const spot=()=>'';
  const homeTop='<div class="homeTop'+spot('goal')+'"><div class="homeGreet"><h1>'+greeting+'</h1><span class="goalMeta">'+goalTxt+(todayCount>=goalTarget?' · Goal met':'')+'</span></div>'+(prof?'<button class="subtle compactBtn" data-act="settings">'+esc(prof.short)+'</button>':'<span class="goalMeta">'+esc(pl.profession||rankLbl)+'</span>')+'</div>';
  const wDone=completeIn(w),wStarsHome=Object.entries(state.stars).filter(([i])=>Math.floor((i-1)/100)===w).reduce((s,[,v])=>s+v,0);
  const favNouns=['Numbers','Patterns','Sudoku','Logic','Memory','Shapes','Links','Mazes','Sorting','Mastermind','Words','Focus'];
  const favCta=btn('practiceSkill:'+favIdx,'Practice '+(favNouns[favIdx]||'Focus'),'','secondary');
  const masteredW=worlds.filter((_,i)=>completeIn(i)===100).length,totalPct=Math.round(100*total()/1200);
  const woSub=wo.done>=3?'Complete · replay anytime':'Round '+(wo.done+1)+' of 3 · +30 coins';
  const quickGrid='<section class="modes"><div class="gameGrid">'
   +'<button class="modeCard" data-act="daily"><div class="tileThumb" style="background:#fff0db"><img src="./art/daily.svg" alt=""></div><div class="tileBody"><strong>Daily</strong><span>One puzzle a day · +25 coins</span></div></button>'
   +'<button class="modeCard" data-act="workout"><div class="tileThumb" style="background:#eaeffc"><img src="./art/workout.svg" alt=""></div><div class="tileBody"><strong>Workout</strong><span>'+woSub+'</span></div></button>'
   +'<button class="modeCard" data-act="practice"><div class="tileThumb" style="background:#e1f2e8"><img src="./art/practice.svg" alt=""></div><div class="tileBody"><strong>Practice</strong><span>84 types · guided or solo</span></div></button>'
   +'<button class="modeCard" data-act="endless"><div class="tileThumb" style="background:#e4edfc"><img src="./art/endless.svg" alt=""></div><div class="tileBody"><strong>Endless</strong><span>Mixed · timed or relaxed</span></div></button>'
   +'</div></section>';
  const journeyRow='<section class="journey'+spot('settings')+'"><button class="journeyRow" data-act="worlds"><div class="grow"><div class="spread"><strong>All 12 Worlds</strong><small class="meta">'+total()+' / 1,200 · '+masteredW+' mastered</small></div><div class="progress"><i style="width:'+totalPct+'%"></i></div></div>'+icon('right')+'</button></section>';
  const heroCard='<section class="hero compactHero'+spot('hero')+'" style="--tint:'+tints[w]+'"><div class="heroCopy"><div class="heroTop"><span class="eyebrow">World '+(w+1)+' of 12 · Level '+id+' / 1,200</span></div><h2>'+worlds[w]+'</h2><div class="heroProg"><div class="spread"><small>'+wDone+' / 100 levels</small><small>★ '+wStarsHome+' / 300</small></div><div class="progress"><i style="width:'+wDone+'%"></i></div></div><div class="heroActions">'+btn('continue',total()||state.session?'Continue playing':'Start Level 1','play','primary heroPrimary')+'<div class="heroDual">'+favCta+btn('expert','Expert Sums','','secondary')+'</div></div></div></section>';
  main.innerHTML=tourCard+homeTop+heroCard+quickGrid+streakPanel().replace('<section class="streakStrip"','<section class="streakStrip'+spot('streak')+'"')+journeyRow;
  if(!pl.tourDone)positionTour(true);
}
const tourStops=[
 {selector:'.heroCopy [data-act="continue"]',title:'Start Campaign',body:'Play through 1,200 levels across 12 puzzle worlds.'},
 {selector:'.modeCard[data-act="daily"]',title:'Daily Challenge',body:'One daily-only puzzle each day to build your streak.'},
 {selector:'.modeCard[data-act="practice"]',title:'Practice Mode',body:'Play any puzzle type untimed with unlimited hints.'},
 {selector:'nav [data-act="achievements"]',title:'Progress',body:'Check your rank, skill breakdown, and tricky puzzles.'}
];
function tourMarkup(){
 const stop=tourStops[tourStep];
 const dots='<span class="tourStepRow"><span class="tourSteps" aria-hidden="true">'+tourStops.map((_,i)=>'<i class="'+(i===tourStep?'on':'')+'"></i>').join('')+'</span><small class="meta">'+(tourStep+1)+'/4</small></span>';
 return '<aside id="appTour" class="tourCoach" aria-labelledby="tourHeading"><div class="spread">'+dots+btn('tourFinish','Skip','','subtle compactBtn')+'</div><h3 id="tourHeading" tabindex="-1">'+stop.title+'</h3><p>'+stop.body+'</p><div class="actions">'+(tourStep?btn('tourPrev','Back','','secondary compactBtn'):'')+btn(tourStep===3?'tourFinish':'tourNext',tourStep===3?'Done':'Next','','primary compactBtn')+'</div></aside><div id="tourRing" aria-hidden="true"></div>';
}
function positionTour(reveal=false){
 const card=document.getElementById?.('appTour');
 if(!card)return;
 const target=document.querySelector(tourStops[tourStep].selector),ring=document.getElementById('tourRing');
 if(!target||!ring)return;
 if(reveal && !target.closest('nav'))target.scrollIntoView({block:'center',behavior:'instant'});
 const r=target.getBoundingClientRect(),h=card.offsetHeight,w=card.offsetWidth;
 const topFloor=Math.max(8,(document.querySelector('header')?.getBoundingClientRect?.().bottom||0)+8);
 const navEl=document.querySelector('nav.tabBar');
 const botCeil=Math.min(innerHeight-8,(navEl&&!target.closest('nav')?navEl.getBoundingClientRect().top-8:innerHeight-8));
 const preferAbove=r.top-topFloor>botCeil-r.bottom;
 const rawTop=preferAbove?r.top-h-12:r.bottom+12;
 const maxTop=Math.max(topFloor,botCeil-h);
 card.style.top=Math.max(topFloor,Math.min(maxTop,rawTop))+'px';
 card.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';
 Object.assign(ring.style,{left:(r.left-4)+'px',top:(r.top-4)+'px',width:(r.width+8)+'px',height:(r.height+8)+'px'});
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
 const recoverBtn=rec.canRecover&&appConfig.admobRewardedStreakId&&capPlugins()?.AdMob?.prepareRewardVideoAd?btn('recoverStreakAd','Recover Streak · Watch Ad','play','primary shieldBuyBtn'):'';
 const cells=week.map(({key,played,shielded},i)=>{
   const date=new Date(key+'T12:00:00Z');
   const label=i===6?'Today':date.toLocaleDateString('en',{weekday:'short',timeZone:'UTC'});
   const cls=played?'hit':shielded?'shieldHit':'';
   const mark=played?icon('check'):shielded?icon('shield'):date.getUTCDate();
   return '<li aria-label="'+key+(played?', completed':shielded?', protected by Streak Shield':', no completion')+'"><span>'+label+'</span><b class="'+cls+'">'+mark+'</b></li>';
 }).join('');
 const shieldBtn=shields>=MAX_SHIELDS
   ?'<small>'+shields+'/'+MAX_SHIELDS+' shields max</small>'
   :'<button class="secondary shieldBuyBtn" data-act="buyShield">Buy shield ('+SHIELD_COST+' coins)</button>';
 return '<section class="streakStrip" aria-label="Daily play streak"><div class="streakCopy"><h2>'+current+'-day streak</h2><p>'+(today?'Today’s puzzle is done. Come back tomorrow to keep your streak.':'Finish one puzzle today to '+(current?'extend':'start')+' your streak.')+'</p><div class="streakMetaRow"><small>Best · '+best+' days</small><small>'+shields+'/'+MAX_SHIELDS+' shields</small>'+shieldBtn+recoverBtn+'</div></div><ul>'+cells+'</ul></section>';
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
 return '<section class="statsDash"><h2>Stats</h2><div class="statsGrid">'+cards.map(([label,val,sub])=>'<div class="statCard"><small>'+label+'</small><strong>'+val+'</strong><span>'+sub+'</span></div>').join('')+'</div></section>';
}
function skillProfile(){
 const dna=analyzeDna(state);
 return '<section class="skillsCard"><h2>Skills</h2><div class="skillList">'+dna.items.map(s=>{
  const maxStars=s.worlds.length*300;
  const earnedStars=s.worlds.reduce((sum,w)=>sum+Object.entries(state.stars).filter(([i])=>Math.floor((i-1)/100)===w).reduce((a,[,v])=>a+v,0),0);
  const pct=Math.max(0,Math.min(100,Math.round(100*earnedStars/maxStars)));
  const dnaTxt=s.score?'DNA '+s.score+' · ':'';
  return '<div class="skillRow"><div class="spread"><strong>'+s.name+'</strong><small class="skillSub">'+dnaTxt+'★ '+earnedStars+' / '+maxStars+'</small></div><div class="progress"><i style="width:'+pct+'%;background:'+s.color+'"></i></div></div>';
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
 const topHtml='<div class="dnaBox good"><small>Strongest</small><strong>'+(top?top.name:'Keep playing')+'</strong><span>'+(top?top.score+'/100 · '+strengthReason(top):'Solve a puzzle to see strengths')+'</span></div>';
 const apt=ensureAptitudeState(state);
 const recCh=recommendedChapterForSkill(focus.id,apt.read,apt.drills);
 const focusHtml='<div class="dnaBox focus"><small>'+(focus.score?'Focus next':'Unplayed')+'</small><strong>'+focus.name+'</strong><span>'+(focus.score?focus.score+'/100 · Room to improve':'Not played yet')+'</span><div class="dnaCtaStack">'+btn('practiceSkill:'+focus.worlds[0],'Practice '+focus.short,'play','secondary dnaCta')+btn('chapter:'+recCh.id,'Read: '+esc(recCh.title),'book','secondary dnaCta')+'</div></div>';
 const mistakes=topMistakes(state,3);
 const reviewHtml=mistakes.length?'<div class="dnaReview"><div class="spread"><small>Tricky puzzles</small>'+btn('reviewMistake:'+mistakes[0].world+':'+mistakes[0].mechanic,'Practice ('+mistakes.length+')','bulb','secondary dnaCta')+'</div><div class="mistakeChips">'+mistakes.map(m=>'<button class="mistakeChip" data-act="reviewMistake:'+m.world+':'+m.mechanic+'">'+esc(mechanics[m.world][m.mechanic])+'</button>').join('')+'</div></div>':'';
 return '<section class="dnaCard"><div class="spread"><div><h2>Skill Breakdown</h2></div><div class="row"><small class="meta">'+calLabel+'</small>'+trendToggle+'</div></div><div class="dnaChartWrap">'+renderDnaRadar(dna,dnaShowBaseline)+legend+'</div><div class="dnaInsights">'+topHtml+focusHtml+'</div>'+reviewHtml+'<div class="dnaTrend"><small>Recent change</small><div class="dnaDeltaRow">'+deltaText+'</div></div><p class="dnaNote">Based on your recent accuracy, hints, and pace.</p></section>';
}
function rankBanner(earnedCount,badgeTotal){
 const done=total(),stars=starCount(),pct=Math.round(100*done/1200);
 const stars3=Object.values(state.stars).filter(x=>x===3).length;
 const rate=done?Math.round(100*stars3/done):0;
 const st=state.stats||defaults.stats;
 const totalSolved=Math.max(done+state.practice+Object.keys(state.days).length,st.solved||0);
 const rank=done>=900?'Master':done>=500?'Strategist':done>=200?'Tactician':done>=50?'Solver':'Starter';
 const aptSum=aptitudeSummary(state);
 const metrics=[
  [done,'/ 1,200 levels'],
  [stars,'/ 3,600 ★'],
  [aptSum.levelsCleared+' / '+aptSum.totalLevels,'Aptitude levels'],
  [aptSum.starsEarned+' / '+aptSum.maxStars,'Aptitude ★'],
  [rate+'%','3★ mastery'],
  [playStreak().best+'d','Best streak']
 ];
 return '<section class="rankHero"><div class="rankTop"><div class="grow"><h2>'+rank+'</h2></div><small class="meta">'+earnedCount+' / '+badgeTotal+' badges · '+state.coins+' coins</small></div><div class="progress"><i style="width:'+pct+'%"></i></div><div class="summaryStats">'+metrics.map(([v,l])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')+'</div></section>';
}
function achievements(){
 screen('achievements');
 const all=badges.map(([title,desc,goal,get,ic,reward=15])=>({title,desc,goal,progress:Math.min(goal,get()),ic,reward,earned:!!state.badges[title]}));
 const earned=all.filter(b=>b.earned),pending=all.filter(b=>!b.earned).sort((a,b)=>b.progress/b.goal-a.progress/a.goal || a.goal-b.goal);
 function card(b){
   const pct=Math.min(100,Math.round(100*b.progress/Math.max(1,b.goal)));
   return '<article class="panel achCard"><div class="spread"><strong>'+b.title+'</strong><span class="reward">'+(b.earned?icon('check')+' Earned':'+'+b.reward+' coins')+'</span></div><p>'+b.desc+'</p><div class="spread"><small>'+b.progress+' / '+b.goal+'</small><small>'+(b.earned?'Done':b.progress>=b.goal?'Ready':'In progress')+'</small></div><div class="progress"><i style="width:'+pct+'%"></i></div></article>';
 }
 const group=(name,items)=>items.length?'<section><h2>'+name+'</h2><div class="achGrid">'+items.map(card).join('')+'</div></section>':'';
 main.innerHTML='<div class="sectionHead"><h1 class="pageTitle">Progress</h1><span class="meta">'+earned.length+' / '+all.length+' badges</span></div>'+rankBanner(earned.length,all.length)+mindDnaCard()+skillProfile()+group('Next milestone',pending.slice(0,1))+group('Earned badges',earned)+group('More milestones',pending.slice(1));
}
function pillarMeta(id){return aptitudePillars.find(p=>p.id===id)||aptitudePillars[0]}
function renderRefTable(tbl){
 if(!tbl)return '';
 return '<div class="refTableWrap"><table class="refTable">'+(tbl.caption?'<caption>'+esc(tbl.caption)+(tbl.sourceUrl?' · <a href="'+esc(tbl.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Source</a>':'')+'</caption>':'')+'<thead><tr>'+tbl.headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+tbl.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function formulaList(ch){
 return '<div class="formulaRuleList">'+ch.formulas.map(f=>'<div class="formulaRuleRow"><strong>'+esc(f.name)+'</strong><code>'+esc(f.expr)+'</code><small>'+esc(f.note)+'</small></div>').join('')+'</div>';
}
function focusStudySection(id){
 const section=document.getElementById(id);
 if(section){section.focus({preventScroll:true});section.scrollIntoView({block:'start'});}
}
document.addEventListener('change',e=>{
 if(e.target.id==='sheetPicker'&&e.target.value)focusStudySection(e.target.value);
});
function learnHub(){
 screen('learn');game=null;returnGame=null;drillSession=null;
 const apt=ensureAptitudeState(state),sum=aptitudeSummary(state);
 const nextChapter=aptitudeChapters.find(ch=>!apt.read[ch.id])||aptitudeChapters[0];
 const studyBanner='<section class="studyBanner"><div class="studyCopy"><strong>Continue: '+esc(nextChapter.title)+'</strong><small>'+esc(nextChapter.subtitle)+'</small></div>'+btn('chapter:'+nextChapter.id,'Open lesson','book','secondary compactBtn')+'</section>';
 const modeTabs='<div class="seg threeCol learnModeSeg" role="tablist" aria-label="Study views">'+
  btn('learnTab:chapters','Chapters ('+sum.total+')','',learnTab==='chapters'?'on':'')+
  btn('learnTab:formulas','Formula Sheet','',learnTab==='formulas'?'on':'')+
  btn('learnTab:saved','Saved ('+sum.bookmarkCount+')','',learnTab==='saved'?'on':'')+
  '</div>';
 const pillarBar=learnTab==='saved'?'':'<div class="filterBar" role="tablist" aria-label="Aptitude topics">'+
  [['all','All'],...aptitudePillars.map(p=>[p.id,p.short])].map(([id,lbl])=>'<button class="'+(learnPillar===id?'on':'')+'" data-act="learnFilter:'+id+'">'+esc(lbl)+'</button>').join('')+
  '</div>';

 let bodyHtml='';
 if(learnTab==='saved'||learnTab==='formulas'){
  const list=learnTab==='saved'?aptitudeChapters.filter(c=>apt.bookmarks[c.id]):chaptersForPillar(learnPillar);
  bodyHtml=list.length
   ?'<label class="sheetPicker">Jump to chapter<select id="sheetPicker"><option value="">Choose a chapter</option>'+list.map(c=>'<option value="sheet-'+c.id+'">'+esc(c.title)+'</option>').join('')+'</select></label><div class="formulaSheetList">'+list.map(c=>{
    const pil=pillarMeta(c.pillar),saved=!!apt.bookmarks[c.id];
    return '<section class="sheetGroup" id="sheet-'+c.id+'" tabindex="-1"><div class="spread"><div><span class="eyebrow">'+esc(pil.name)+'</span><h3>'+esc(c.title)+'</h3></div><button class="iconBtn miniIconBtn '+(saved?'savedOn':'')+'" data-act="toggleBookmark:'+c.id+'" aria-label="'+(saved?'Remove bookmark for ':'Bookmark ')+esc(c.title)+'">'+icon('bookmark')+'</button></div>'+formulaList(c)+renderRefTable(c.refTable)+'<div class="row">'+btn('chapter:'+c.id,'Read lesson','book','secondary compactBtn')+btn('chapterPractice:'+c.id,'Practice levels','play','secondary compactBtn')+'</div></section>';
   }).join('')+'</div>'
   :'<section class="panel emptyStudy"><p class="muted">Bookmark a chapter to keep its formulas and reference tables here.</p>'+btn('learnTab:chapters','Browse chapters','book','secondary')+'</section>';
 }else{
  const activePillars=learnPillar==='all'?aptitudePillars:aptitudePillars.filter(p=>p.id===learnPillar);
  bodyHtml='<div class="syllabusTracks">'+activePillars.map(pil=>{
   const items=chaptersForPillar(pil.id);
   const rows=items.map(c=>{
    const idx=aptitudeChapters.findIndex(x=>x.id===c.id)+1;
    const numTxt=String(idx).padStart(2,'0');
    const isRead=!!apt.read[c.id],isSaved=!!apt.bookmarks[c.id];
    const lvlChips=[1,2,3].map(t=>{
     const rec=apt.levels[levelKey(c.id,t)];
     const st=rec?(rec.stars||0):(t===1&&(apt.drills[c.id]?.best||0)>=3?(apt.drills[c.id].best>=5?3:apt.drills[c.id].best>=4?2:1):0);
     const open=isLevelUnlocked(state,c.id,t);
     return '<span class="lvlChip '+(st?'cleared':open?'open':'locked')+'">L'+t+(st?' ★'+st:'')+'</span>';
    }).join('');
    const metaBits=[c.readTime,c.formulas.length+' formulas'].join(' · ');
    return '<div class="syllabusRow">'
     +'<button class="syllabusMain" data-act="chapter:'+c.id+'">'
     +'<span class="sylNum '+(isRead?'read':'')+'">'+(isRead?icon('check'):numTxt)+'</span>'
     +'<span class="sylCopy"><strong>'+esc(c.title)+'</strong><small>'+esc(c.subtitle)+'</small><span class="sylMetaRow"><span class="sylMeta">'+esc(metaBits)+'</span><span class="lvlChipRow">'+lvlChips+'</span></span></span>'
     +'</button>'
     +'<button class="iconBtn miniIconBtn '+(isSaved?'savedOn':'')+'" data-act="toggleBookmark:'+c.id+'" aria-label="'+(isSaved?'Remove bookmark':'Save formulas')+' for '+esc(c.title)+'" title="Bookmark">'+icon('bookmark')+'</button>'
     +'</div>';
   }).join('');
   return '<section class="trackSection"><div class="trackHead"><div><h2>'+esc(pil.name)+'</h2><small>'+esc(pil.desc)+'</small></div></div><div class="syllabusList">'+rows+'</div></section>';
  }).join('')+'</div>';
 }

 main.innerHTML='<div class="learnPage">'
  +'<div class="learnTop"><div class="spread"><div><h1 class="pageTitle">Aptitude &amp; Formulas</h1><p class="learnMetaLine">'+sum.readCount+' of '+sum.total+' chapters · '+sum.levelsCleared+' / '+sum.totalLevels+' levels ('+sum.starsEarned+' ★)</p></div>'+btn('startMixedQuiz','5-Q Mixed Quiz','play','primary compactBtn')+'</div></div>'
  +((sum.readCount>0||sum.levelsCleared>0)&&learnTab==='chapters'&&learnPillar==='all'?studyBanner:'')+modeTabs+pillarBar+bodyHtml+'</div>';
}
function openChapter(id){
 const ch=chapterById(id);
 activeChapterId=ch.id;
 drillSession=null;
 const apt=ensureAptitudeState(state);
 if(!apt.read[ch.id]){apt.read[ch.id]=true;save();}
 screen('chapter');
 const pil=pillarMeta(ch.pillar),isSaved=!!apt.bookmarks[ch.id];
 const idx=aptitudeChapters.findIndex(c=>c.id===ch.id);
 const prev=idx>0?aptitudeChapters[idx-1]:null,next=idx>=0&&idx<aptitudeChapters.length-1?aptitudeChapters[idx+1]:null;
 const diagramHtml=chapterDiagram(ch.id);
 const conceptHtml='<section class="lessonProse"><h2>In Simple Words</h2>'+ch.concept.map(p=>'<p>'+esc(p)+'</p>').join('')
  +(diagramHtml?'<figure class="lessonDiagram">'+diagramHtml+(ch.id==='data-interpretation'?'<figcaption>Example sales figures</figcaption>':'')+'</figure>':'')
  +'<div class="calloutRule idea"><strong>'+esc(ch.noteTitle)+'</strong><p>'+esc(ch.keyIdea)+'</p></div>'
  +(ch.trap?'<div class="calloutRule trap"><strong>Common Mistake</strong><p>'+esc(ch.trap)+'</p></div>':'')
  +'</section>';
 const formulasHtml='<section class="lessonSection" id="chapterFormulas" tabindex="-1"><div class="spread"><h2>Formulas &amp; Shortcuts</h2>'+btn('toggleBookmark:'+ch.id,isSaved?'Saved':'Save formulas','bookmark',isSaved?'secondary on compactBtn':'secondary compactBtn')+'</div>'+formulaList(ch)+renderRefTable(ch.refTable)+'</section>';
 const examplesHtml='<section class="lessonSection"><h2>Worked Examples</h2><div class="exampleAcc">'+ch.examples.map((ex,i)=>'<details class="exampleEntry" '+(i===0?'open':'')+'><summary><span><strong>Example '+(i+1)+':</strong> '+esc(ex.q)+'</span></summary><div class="exampleBody"><ol class="exSteps">'+ex.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><div class="exAns">Answer: <strong>'+esc(ex.ans)+'</strong></div></div></details>').join('')+'</div></section>';
 const tierCards=levelTiers.map(lt=>{
  const unlockedLvl=isLevelUnlocked(state,ch.id,lt.tier);
  const rec=apt.levels[levelKey(ch.id,lt.tier)];
  const legacyPass=lt.tier===1&&!rec&&(apt.drills[ch.id]?.best||0)>=3;
  const stars=rec?(rec.stars||0):(legacyPass?starsForDrill(apt.drills[ch.id].best,5,1,0):0);
  const best=rec?rec.best:(legacyPass?apt.drills[ch.id].best:0);
  const meta=stars>0
   ?('★'.repeat(stars)+'☆'.repeat(3-stars)+' · Best '+best+'/5'+(rec?.bestTime?' · '+rec.bestTime+'s':''))
   :unlockedLvl?((lt.timed&&state.settings.relaxedMode?'Multi-step problems · Untimed in relaxed mode':lt.desc)+' · +'+lt.reward+' coins'):'Pass Level '+(lt.tier-1)+' (3/5) to unlock';
  const btnCls=unlockedLvl?(stars>0?'tierCard done':'tierCard ready'):'tierCard locked';
  return '<button class="'+btnCls+'" data-act="startDrill:'+ch.id+':'+lt.tier+'" '+(unlockedLvl?'':'disabled')+'>'
   +'<div class="spread"><strong>Level '+lt.tier+' · '+esc(lt.name)+'</strong><span class="tierBadge">'+(unlockedLvl?(stars>0?'★'.repeat(stars):'Play'):icon('lock'))+'</span></div>'
   +'<small>'+esc(meta)+'</small></button>';
 }).join('');
 const practiceHtml='<section class="lessonPractice" id="chapterPractice" tabindex="-1"><div><h2>Practice This Topic</h2><p class="muted">Each level has five questions with worked answers. Score at least 3/5 to open the next level.</p></div><div class="levelTierGrid">'+tierCards+'</div>'+(ch.practiceLink?'<div class="practiceBtns">'+btn('practiceMech:'+ch.practiceLink.world+':'+ch.practiceLink.mechanic,esc(ch.practiceLink.label),'game','secondary')+'</div>':'')+'</section>';
 const pagerHtml='<div class="chapterPager">'+(prev?btn('chapter:'+prev.id,esc(prev.title),'back','secondary'):'<span></span>')+(next?btn('chapter:'+next.id,esc(next.title),'right','secondary'):'<span></span>')+'</div>';
 main.innerHTML='<article class="chapterPage"><header class="lessonHeader"><div class="spread"><span class="eyebrow" style="color:'+pil.color+'">Chapter '+(idx+1)+' · '+esc(pil.name)+'</span><span class="meta">'+esc(ch.readTime)+' read</span></div><h1 class="pageTitle">'+esc(ch.title)+'</h1><p class="lead">'+esc(ch.subtitle)+'</p><div class="row">'+btn('studyJump:chapterFormulas','Formulas','','secondary compactBtn')+btn('studyJump:chapterPractice','Practice levels','play','secondary compactBtn')+'</div></header>'+conceptHtml+formulasHtml+examplesHtml+practiceHtml+pagerHtml+'</article>';
}
function drillTimeText(){
 if(!drillSession)return '4:00';
 const elapsed=Math.floor((Date.now()-(drillSession.startTime||Date.now()))/1000);
 const left=Math.max(0,(drillSession.parSec||240)-elapsed);
 return Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
function startDrill(id,tier=1){
 const ch=chapterById(id),t=[1,2,3].includes(Number(tier))?Number(tier):1,apt=ensureAptitudeState(state);
 if(!isLevelUnlocked(state,ch.id,t)){toast('Pass Level '+(t-1)+' (at least 3/5) to unlock Level '+t+'.');return;}
 activeChapterId=ch.id;
 const prev=apt.levels[levelKey(ch.id,t)];
 const attempts=prev?.attempts||(t===1?apt.drills[ch.id]?.attempts||0:0);
 const questions=buildLevelDrill(ch.id,t,attempts);
 const tierMeta=levelTiers[t-1];
 drillSession={kind:'chapter',chapterId:ch.id,tier:t,title:ch.title+' · Level '+t+' ('+tierMeta.name+')',questions,index:0,answers:[],revealed:false,finished:false,score:0,earnedCoins:0,starsEarned:0,timed:tierMeta.timed&&!state.settings.relaxedMode,parSec:tierMeta.parSec||240,startTime:Date.now(),qStart:Date.now(),qTimes:[],totalSec:0};
 screen('drill');
 renderDrill();
}
function startMixedQuiz(){
 const seed=(Date.now()^(state.stats?.solved||0)*131)>>>0;
 const questions=buildMixedAptitudeQuiz(seed);
 drillSession={kind:'mixed',chapterId:null,tier:2,title:'Mixed Aptitude Quiz',questions,index:0,answers:[],revealed:false,finished:false,score:0,earnedCoins:0,starsEarned:0,timed:false,parSec:0,startTime:Date.now(),qStart:Date.now(),qTimes:[],totalSec:0};
 screen('drill');
 renderDrill();
}
function answerDrill(choiceIdx){
 const ds=drillSession;
 if(!ds||ds.finished||ds.revealed)return;
 const q=ds.questions[ds.index];
 if(!q||choiceIdx<0||choiceIdx>=q.choices.length)return;
 ds.qTimes[ds.index]=Math.max(1,Math.round((Date.now()-(ds.qStart||Date.now()))/1000));
 ds.answers[ds.index]=choiceIdx;
 ds.revealed=true;
 const correct=choiceIdx===q.ans;
 if(correct){ds.score++;tone(587,.09);vibrate(10);}
 else{errThud();vibrate([16,24,16]);}
 renderDrill();
}
function nextDrillStep(){
 const ds=drillSession;
 if(!ds||!ds.revealed||ds.finished)return;
 if(ds.index+1<ds.questions.length){
  ds.index++;
  ds.revealed=false;
  ds.qStart=Date.now();
  renderDrill();
  return;
 }
 ds.finished=true;
 ds.totalSec=Math.max(1,Math.round((Date.now()-(ds.startTime||Date.now()))/1000));
 ds.starsEarned=starsForDrill(ds.score,ds.questions.length,ds.tier||1,ds.timed?ds.totalSec:0);
 const today=dateKey(),apt=ensureAptitudeState(state);
 if(ds.kind==='chapter'){
  const ch=chapterById(ds.chapterId),t=ds.tier||1,lk=levelKey(ch.id,t),tierMeta=levelTiers[t-1];
  const legacy=t===1?apt.drills[ch.id]:null;
  const prev=apt.levels[lk]||{stars:starsForDrill(legacy?.best||0),best:legacy?.best||0,attempts:legacy?.attempts||0,bestTime:null,lastDay:''};
  const legacyPass=t===1&&!apt.levels[lk]&&(apt.drills[ch.id]?.best||0)>=3;
  const hadPass=prev.stars>0||legacyPass;
  const nextBestTime=ds.starsEarned>0?(prev.bestTime==null?ds.totalSec:Math.min(prev.bestTime,ds.totalSec)):prev.bestTime;
  apt.levels[lk]={stars:Math.max(prev.stars,ds.starsEarned),best:Math.max(prev.best,ds.score),attempts:prev.attempts+1,bestTime:nextBestTime,lastDay:today};
  if(t===1){
   const dPrev=apt.drills[ch.id]||{best:0,attempts:0,lastDay:''};
   apt.drills[ch.id]={best:Math.max(dPrev.best,ds.score),attempts:dPrev.attempts+1,lastDay:today};
  }
  apt.read[ch.id]=true;
  if(!hadPass&&ds.starsEarned>=1){state.coins=(state.coins||0)+tierMeta.reward;ds.earnedCoins=tierMeta.reward;}
  recordAptitudeDrill(state,{skillId:ch.skillId,score:ds.score,total:ds.questions.length,date:today});
 }else{
  const firstToday=!state.playedDays?.[today];
  if(firstToday&&ds.score>=3){state.coins=(state.coins||0)+15;ds.earnedCoins=15;}
  for(let i=0;i<ds.questions.length;i++){
   const q=ds.questions[i];
   if(q.skillId)recordAptitudeDrill(state,{skillId:q.skillId,score:ds.answers[i]===q.ans?1:0,total:1,date:today});
  }
 }
 state.playedDays??={};state.playedDays[today]=true;
 state.stats??={...defaults.stats};
 state.stats.solved=(state.stats.solved||0)+1;
 save();nav();
 if(ds.score>=3){tone(523,.1);setTimeout(()=>tone(659,.12),90);setTimeout(()=>tone(784,.2),180);}
 renderDrill();
}
function renderDrill(){
 const ds=drillSession;
 if(!ds)return;
 const qs=ds.questions,totalQ=qs.length,ch=ds.chapterId?chapterById(ds.chapterId):null;
 if(ds.finished){
  const pct=Math.round(100*ds.score/totalQ);
  const avgSec=Math.max(1,Math.round((ds.totalSec||totalQ)/totalQ));
  const starStr=ds.starsEarned>0?'★'.repeat(ds.starsEarned)+'☆'.repeat(3-ds.starsEarned):'☆☆☆';
  const verdict=ds.score===totalQ?(ds.timed&&ds.totalSec>240?'5/5 solved! Beat 4:00 next time for 3★.':'Perfect score!'):ds.score>=3?(ch&&ds.tier<3?'Passed. The next level is available.':ch?'Passed the final level.':'Mixed quiz passed.'):'Score 3/5 or higher to pass. Review the formulas and retry.';
  const reviewRows=qs.map((q,i)=>{
   const picked=ds.answers[i],ok=picked===q.ans,qt=ds.qTimes[i];
   return '<li class="drillRevItem '+(ok?'ok':'bad')+'"><strong>Q'+(i+1)+'. '+esc(q.q)+'</strong><span>Your answer: '+esc(q.choices[picked]??'—')+(ok?' · Correct':' · Correct: '+esc(q.choices[q.ans]))+(qt?' · '+qt+'s':'')+'</span><small>'+esc(q.explain)+'</small>'+(ds.kind==='mixed'&&!ok?btn('chapter:'+q.chapterId,'Review '+esc(q.topicTitle),'book','subtle compactBtn'):'')+'</li>';
  }).join('');
  const canNext=ch&&ds.tier<3&&isLevelUnlocked(state,ch.id,ds.tier+1);
  const nextAct=canNext?'startDrill:'+ch.id+':'+(ds.tier+1):'';
  const retryAct=ds.kind==='mixed'?'startMixedQuiz':'startDrill:'+ch.id+':'+ds.tier;
  main.innerHTML='<section class="drillCard drillDone"><span class="eyebrow">'+esc(ds.title)+' · Complete</span><div class="drillStars" aria-label="'+ds.starsEarned+' out of 3 stars">'+starStr+'</div><h1 class="pageTitle">'+ds.score+' / '+totalQ+' ('+pct+'%)</h1><div class="drillStatsRow"><div><strong>'+ds.totalSec+'s</strong><small>Total time</small></div><div><strong>'+avgSec+'s</strong><small>Avg / question</small></div><div><strong>'+(ds.earnedCoins?'+'+ds.earnedCoins:'—')+'</strong><small>Coins</small></div></div><p class="lead">'+esc(verdict)+'</p><ul class="drillRevList">'+reviewRows+'</ul><div class="practiceBtns">'+(canNext?btn(nextAct,'Next: Level '+(ds.tier+1),'play','primary'):'')+btn(retryAct,'Practice again','restart',canNext?'secondary':'primary')+(ch?btn('chapter:'+ch.id,'Back to chapter','book','secondary'):'')+(ch?.practiceLink?btn('practiceMech:'+ch.practiceLink.world+':'+ch.practiceLink.mechanic,esc(ch.practiceLink.label),'game','secondary'):'')+btn('learnTab:chapters','All chapters','','subtle')+'</div></section>';
  return;
 }
 const q=qs[ds.index],picked=ds.answers[ds.index],pct=Math.round(100*(ds.index+(ds.revealed?1:0))/totalQ);
 const passageHtml=q.passage?'<blockquote class="drillPassage">'+String(q.passage).split(/\n\n+/).map(p=>'<p>'+esc(p)+'</p>').join('')+'</blockquote>':'';
 const choicesHtml=q.choices.map((c,i)=>{
  let cls='drillChoice';
  if(ds.revealed){
   if(i===q.ans)cls+=' correct';
   else if(i===picked)cls+=' wrong';
  }
  return '<button class="'+cls+'" data-act="drillAns:'+i+'" '+(ds.revealed?'disabled':'')+'><b>'+String.fromCharCode(65+i)+'.</b> '+esc(c)+'</button>';
 }).join('');
 const feedback=ds.revealed
  ?'<div class="drillExplain '+(picked===q.ans?'ok':'bad')+'" role="status"><strong>'+(picked===q.ans?'Correct':'Not quite')+'</strong><p>'+esc(q.explain)+'</p></div>'+btn('drillNext',ds.index+1<totalQ?'Next question':'See results','right','primary')
  :'';
 main.innerHTML='<section class="drillCard"><div class="spread"><span class="eyebrow">'+(q.topicTitle?esc(q.topicTitle)+' · ':('Level '+(ds.tier||1)+' · '))+'Question '+(ds.index+1)+' of '+totalQ+'</span><small class="meta">Score: '+ds.score+'</small></div><div class="progress"><i style="width:'+pct+'%"></i></div>'+passageHtml+renderRefTable(q.table)+'<h2 class="drillQ">'+esc(q.q)+'</h2><div class="drillChoices">'+choicesHtml+'</div>'+feedback+'</section>';
}
let endlessRound=1;
function configure(m,w=0,k=0){mode=m;if(m==='endless')endlessRound=1;setup={world:w,mechanic:k,difficulty:state.experience==='Pro'?3:state.experience==='Intermediate'?2:1,timed:false,guided:state.settings.tutorial};setupScreen()}
const modeName=m=>({practice:'Practice',endless:'Endless',daily:'Daily Challenge',adventure:'Adventure',workout:'Brain Workout'}[m]);
function streak(){const d=new Date();if(!state.days[dateKey(d)])d.setDate(d.getDate()-1);let n=0;while(state.days[dateKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function dailyPlan(){
 const date=dateKey(),dailyKind=hash(date+'/kind')%3;
 const meta=[
  {w:0,title:'Daily Cross Sums',sub:'3×3 sum grid · 1–9 once each'},
  {w:3,title:'Daily Lineup',sub:'6-tile deduction lineup'},
  {w:0,title:'Daily Product Grid',sub:'Row sums & column products'}
 ][dailyKind];
 return {date,w:meta.w,k:'daily-'+dailyKind,d:3,dailyKind,...meta};
}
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
 return '<section class="dailyCalendar"><div class="spread"><div><span class="eyebrow">Monthly Tracker</span><h2>'+monthTitle+'</h2></div><small class="meta">'+solvedMonth+' / '+daysInMonth+' solved</small></div><div class="calWeek">'+heads+'</div><div class="calGrid">'+cells.join('')+'</div></section>';
}
function setupScreen(){screen('setup');const daily=mode==='daily',pr=mode==='practice',d=dailyPlan(),diffLabel=['','Beginner','Intermediate','Advanced'][d.d];
 const modeHead=!daily?'<div class="setupHead"><div class="setupIco">'+icon(pr?'bulb':'infinity')+'</div><div><h1 class="pageTitle">'+(pr?'Practice':'Endless')+'</h1><p class="lead">'+(pr?'Pick any puzzle type and practice at your own pace.':'Mixed puzzles that ramp up as you go.')+'</p></div></div>':'';
 const prMistakes=pr?topMistakes(state,3):[];
 const reviewStrip=prMistakes.length?'<div class="reviewStrip"><small>Quick review · recent tricky puzzles</small><div class="mistakeChips">'+prMistakes.map(m=>'<button class="mistakeChip" data-act="reviewMistake:'+m.world+':'+m.mechanic+'">'+icon('bulb')+esc(mechanics[m.world][m.mechanic])+'</button>').join('')+'</div></div>':'';
 const selWorld=Math.max(0,setup.world),selMech=Math.max(0,Math.min((mechanics[selWorld]?.length||1)-1,setup.mechanic));
 const mechName=mechanics[selWorld]?.[selMech]||'Mixed';
 const catName=categories[selWorld]||'Numbers';
 const mechTip=pr?('Practice '+mechName+' ('+catName+') with unlimited tries, free hints, and step-by-step answers.'):(setup.world<0?'Draws from all 12 brain categories with special challenge rounds.':'Focuses on '+catName+' puzzles with escalating difficulty.');
 const previewCard=!daily?'<div class="setupPreview"><div class="setupPreviewHead"><strong>'+(pr?esc(mechName):setup.world<0?'All 12 Categories':esc(catName))+'</strong><span>'+(pr?esc(catName):['','Beginner','Intermediate','Advanced'][setup.difficulty])+'</span></div><p>'+esc(mechTip)+'</p></div>':'';
 const modeHint=pr?(setup.guided?'Guided shows step-by-step hints as you play.':'Independent lets you solve without automatic hints.'):(setup.timed?'Timed mode challenges your speed for bonus focus.':'Relaxed mode has no clock — take your time.');
 const dailySolved=!!state.days[d.date];
 const dailyTipText=d.dailyKind===0?'Place digits 1–9 once each so every row and column hits its target sum.':d.dailyKind===1?'Read every clue carefully and tap all six tiles in their exact order.':'Fill the 3×3 grid so each row adds up and each column multiplies to its target.';
 const dailyHeroHtml='<div class="spread"><span class="eyebrow">'+d.date+' · Daily Exclusive</span><small class="meta">'+streak()+'-day streak</small></div><div class="dailyFeature"><div class="grow"><h2>'+esc(d.title)+'</h2><p class="dailyMeta">'+esc(d.sub)+'</p><div class="dailyMetaRow"><span class="dailyBadge">'+esc(diffLabel)+'</span><span class="dailyBadge">'+(dailySolved?'✓ Solved today':'+25 coins')+'</span></div><p class="dailyTip">'+esc(dailyTipText)+'</p></div></div>';
 const practiceQuickPicks=[
  [0,0,'Missing Numbers','Number patterns'],
  [3,0,'Logic Grid','Clue deduction'],
  [4,0,'Memory Sequence','Recall & order'],
  [5,0,'Mirror & Shape','Spatial match']
 ];
 const practiceExtraHtml='<section class="setupExtraCard"><h2>Quick Start Drills</h2><div class="quickPickGrid">'+practiceQuickPicks.map(([w,k,t,sub])=>'<button class="quickPickBtn" data-act="reviewMistake:'+w+':'+k+'"><strong>'+esc(t)+'</strong><small>'+esc(sub)+'</small></button>').join('')+'</div></section>';
 const endlessSolved=state.stats?.solved||0,endlessBest=playStreak().best;
 const endlessExtraHtml='<section class="setupExtraCard"><h2>How Endless Works</h2><div class="setupStatsGrid"><div class="setupStatBox"><strong>'+endlessSolved+'</strong><small>Puzzles solved</small></div><div class="setupStatBox"><strong>'+endlessBest+'d</strong><small>Best streak</small></div><div class="setupStatBox"><strong>Every 3</strong><small>Difficulty up</small></div></div><ul class="setupGuideList"><li>Difficulty steps up automatically every 3 rounds.</li><li>Special bonus rounds (Cross Sums &amp; Logic) appear as you advance.</li></ul><div class="quickPickGrid"><button class="quickPickBtn" data-act="quickEndless:1"><strong>Quick Timed Mix</strong><small>All categories · Timed</small></button><button class="quickPickBtn" data-act="expert"><strong>Expert Cross Sums</strong><small>3×3 sum grid</small></button></div></section>';
 main.innerHTML='<div class="setup">'+(daily?'<h1 class="pageTitle">Daily Challenge</h1><p class="lead">One fresh, exclusive puzzle every day.</p>':modeHead)+reviewStrip+'<div class="panel '+(daily?'dailyHero':'setupPanel')+'"'+(daily?' style="--tint:'+tints[d.w]+'"':'')+'>'+(daily?dailyHeroHtml:'<label class="field">Category<select id="category">'+(!pr?'<option value="-1" '+(setup.world===-1?'selected':'')+'>Mixed puzzles</option>':'')+categories.map((n,i)=>'<option value="'+i+'" '+(i===setup.world?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+(pr?'<label class="field">Puzzle mechanic<select id="mechanic">'+mechanics[setup.world].map((n,i)=>'<option value="'+i+'" '+(i===setup.mechanic?'selected':'')+'>'+n+'</option>').join('')+'</select></label>':'')+previewCard+'<div class="field">Difficulty<div class="seg threeCol">'+['Beginner','Intermediate','Advanced'].map((n,i)=>btn('difficulty:'+(i+1),n,'',setup.difficulty===i+1?'on':'')).join('')+'</div></div><div class="field">'+(pr?'Learning style':'Session')+'<div class="seg twoCol">'+(pr?btn('guided:1','Guided practice','',setup.guided?'on':'')+btn('guided:0','Independent','',!setup.guided?'on':''):btn('timed:0','Relaxed','',!setup.timed?'on':'')+btn('timed:1','Timed','',setup.timed?'on':''))+'</div><p class="setupModeHint">'+esc(modeHint)+'</p></div>')+btn('begin',daily?(dailySolved?'Replay today’s challenge':'Play today’s challenge'):pr?'Start practice':'Start endless','play','primary')+(returnGame?btn('returnGame','Resume adventure','flag'):'')+'</div>'+(daily?dailyCalendar()+'<h2>Challenge history</h2><div class="history">'+(Object.keys(state.days).length?Object.keys(state.days).sort().reverse().map(k=>'<span class="tag">'+icon('check')+k+'</span>').join(''):'<p class="muted">Your completed daily challenges will appear here.</p>')+'</div>':pr?practiceExtraHtml:endlessExtraHtml)+'</div>'}

import {pathStep,tangramView,tangramCanPlace} from './late.js';
function modal(title,body,actions){if(dialog.open)dialog.close();dialog.innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div>';dialog.showModal()}
function introExample(){
 return '<p>Find the missing number. In this example each step adds 2.</p><div class="miniSequence" aria-label="Example sequence: 2, missing number, 6"><b>2</b><b class="missing">?</b><b>6</b></div><p>Tap the number that fits the question mark.</p><div class="actions">'+[3,4,5].map(n=>btn('example:'+n,String(n),'','choice')).join('')+'</div><p id="demoFeedback" role="status"></p>';
}
function openExpert(seed=randomSeed()){
 mode='endless';endlessRound=1;setup.timed=false;
 startGame(mode,{world:0,mechanic:'expert',difficulty:3,seed,puzzle:fresh(0,'expert',3,seed)});
}
function startGame(m,entry){
 mode=m;
 const res=createGameSession(m,entry,{setup,state});
 game=res.game;
 if(main.dataset)main.dataset.gameSig='';
 screen('game');renderGame();const tutorialKey=entry.puzzle.rule==='crossSums'?'expert-cross-sums':entry.world+'/'+entry.mechanic;
 if(game.guided||(state.settings.tutorial&&!state.seen[tutorialKey])){pauseClock();state.seen[tutorialKey]=true;save();modal('How to play',entry.id===1?introExample():'<div class="modalBody"><div class="modalChip">'+icon(worldIcons[entry.world])+esc(entry.puzzle.title)+'</div><p class="modalLead">'+esc(entry.puzzle.objective)+'</p>'+(entry.puzzle.kind==='sequence'?'':'<p class="modalTip">'+esc(ruleText(game)[1])+'</p>')+'</div>',(game.guided||entry.id===1?btn('tutorialStart',game.guided?'Show first step':'Play puzzle','play','primary')+btn('resume','Skip'):btn('resume','Play puzzle','play','primary')))}
 else activateBoard();
}
function puzzleForEntry(entry,nonce){
 if(!nonce)return entry.puzzle;
 try{return fresh(entry.world,entry.mechanic,entry.difficulty,hash('retry/'+entry.id+'/'+nonce),campaign)}catch{return entry.puzzle}
}
async function level(id){
 const origin=page;if(!campaign.length)await campaignReady;if(page!==origin)return;
 if(!campaign.length){toast('Campaign data is unavailable. Reconnect once and refresh to cache the levels.');return}
 if(id>unlocked()||id<1||id>1200)return;
 state.last=id;save();
 const base=campaign[id-1],nonce=state.retryNonce?.[String(id)]||0;
 startGame('adventure',{...base,puzzle:puzzleForEntry(base,nonce)});
}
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
function begin(){
 let w,k,d,seed,date,puzzle;
 try{
  if(mode==='daily'){
   const plan=dailyPlan();({w,k,d,date}=plan);
   const nonce=state.retryNonce?.['daily:'+date]||0;
   seed=nonce?hash(date+'/retry/'+nonce):hash(date);
   puzzle=dailyPuzzle(plan.dailyKind,seed);
  }else if(mode==='endless'){
   seed=randomSeed();
   const effD=Math.min(3,Math.max(setup.difficulty,setup.difficulty+Math.floor((endlessRound-1)/3)));
   const useSpecial=effD>=2&&((setup.world<0&&endlessRound%2===1)||(setup.world>=0&&endlessRound%3===0));
   if(useSpecial){
    w=[0,3,0,10][(endlessRound-1)%4];k='endless-'+((endlessRound-1)%4);d=effD;
    puzzle=endlessSpecial(endlessRound,seed);
   }else{
    w=setup.world<0?seed%12:setup.world;k=hash(seed+'type')%mechanics[w].length;d=effD;
    puzzle=fresh(w,k,d,seed,campaign,{allowExpert:true});
   }
  }else{
   seed=randomSeed();w=setup.world<0?seed%12:setup.world;k=mode==='practice'?setup.mechanic:hash(seed+'type')%mechanics[w].length;d=setup.difficulty;
   puzzle=fresh(w,k,d,seed,campaign,{allowExpert:true});
  }
  startGame(mode,{world:w,mechanic:k,difficulty:d,puzzle,date,seed});
 }catch{toast('This puzzle could not be loaded. Please try another mechanic.')}
}
function elapsed(){return computeElapsed(game)}
function persist(){if(state.session){state.session=null;save()}}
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
 if(!appConfig.admobRewardedHintId||!capPlugins()?.AdMob?.prepareRewardVideoAd){modal('Hints used','<p>You’ve used your free hints. You can keep solving this puzzle.</p>',btn('resume','Back to puzzle','back'));return}
 modal('Out of Free Hints','<p>You have used your 3 free hints. Watch a short ad to unlock <b>+'+HINT_AD_REWARD+' more hints</b> and keep solving.</p>',btn('watchHintAd','Watch Ad (+'+HINT_AD_REWARD+' Hints)','play','primary')+btn('openStore','Hint & Ad-Free Packs','coin')+btn('resume','Back to puzzle','back'));
}
function runWithParentalGate(nextAct){
 if(!isKidsMode())return false;
 const a=12+(randomSeed()%17),b=4+(randomSeed()%9);
 parentalGate={answer:a+b,nextAct};
 modal('Ask a Parent or Guardian','<div class="modalBody"><p>Kids Mode protection: an adult must solve this quick check to continue.</p><label class="field">What is <strong>'+a+' + '+b+'</strong>?<input id="parentGateAns" class="appInput" type="number" inputmode="numeric" placeholder="Enter answer"></label></div>',btn('parentalGateVerify','Continue','lock','primary')+btn('resume','Cancel'));
 return true;
}
function openStore(){
 const billingReady=isBillingConfigured();
 const statusPill='<div class="storeBal"><span>'+icon('coin')+' '+state.coins+' Coins</span><span>'+icon('bulb')+' '+(state.hintBalance??3)+' Hints</span><span>'+icon('shield')+' '+(state.streakShields||0)+' Shields</span></div>';
 if(!billingReady){
  const shields=Math.max(0,Math.floor(Number(state.streakShields)||0));
  const shieldRow=shields<MAX_SHIELDS
   ?'<div class="storePack"><div class="spInfo"><div class="spHead"><strong>Streak Shield</strong><span class="spBadge">'+shields+'/'+MAX_SHIELDS+'</span></div><p>Automatically protects your daily streak if you miss a day.</p></div>'+btn('buyShield',SHIELD_COST+' Coins','shield','primary spBuy')+'</div>'
   :'<div class="storePack"><div class="spInfo"><div class="spHead"><strong>Streak Shield</strong><span class="spBadge">Maxed</span></div><p>You already hold the maximum '+MAX_SHIELDS+' Streak Shields.</p></div><span class="spOwned">Max</span></div>';
  const hintRow='<div class="storePack"><div class="spInfo"><div class="spHead"><strong>+2 Hints</strong><span class="spBadge">Wallet</span></div><p>Refill 2 puzzle hints using earned coins.</p></div>'+btn('buyHintCoins','20 Coins','bulb','primary spBuy')+'</div>';
  modal('Mindfinity Wallet',statusPill+'<div class="storeGrid">'+hintRow+shieldRow+'</div><p class="storeNote">Earn coins from Campaign (+5 per new star), Daily (+25), and Workout (+30).</p>',btn('resume','Close','back'));
  return;
 }
 const packsHtml=STORE_PACKS.map(p=>{
  const owned=p.id==='remove_ads'&&state.adsRemoved;
  return '<div class="storePack">'
   +'<div class="spInfo"><div class="spHead"><strong>'+esc(p.title)+'</strong>'+(p.badge?'<span class="spBadge">'+esc(p.badge)+'</span>':'')+'</div><p>'+esc(p.desc)+'</p></div>'
   +(owned?'<span class="spOwned">Owned</span>':'<button class="primary spBuy" data-act="buyPack:'+p.id+'">'+esc(p.price)+'</button>')
   +'</div>';
 }).join('');
 modal('Mindfinity Store',statusPill+'<div class="storeGrid">'+packsHtml+'</div><p class="storeNote">Purchases are processed securely via the app store.</p>',btn('resume','Close','back'));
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
 if(p.kind==='path'&&(value==='·'||value==='.'))return '<span class="mazeStep" aria-hidden="true"></span>';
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
 if(p.kind==='fill'&&(p.gridRule||p.rule==='crossSums'||p.rule==='productSums')){let k=0;for(const v of p.tiles){const val=v===null?b.filled[k++]:v;if(val!=null)counts.set(val,(counts.get(val)||0)+1)}}
 const tilesData=b.tiles.map((v,i)=>{let label=v,cl='',notesHtml='';if(p.kind==='fill'){if(v===null){const noteList=b.notes?.[missing];if(b.filled[missing]!=null){label=b.filled[missing];cl='done'}else{label=noteList?.length?noteList.join(','):'?';if(noteList?.length){cl='hasNotes';notesHtml='<span class="notesGrid" aria-hidden="true">'+noteList.map(n=>'<i>'+esc(n)+'</i>').join('')+'</span>'}cl+=(cl?' ':'')+(missing===activeHole?'active':'empty')}missing++}else cl='given'}
 else if(p.kind==='pairs'){const seen=b.matched.includes(i)||b.open.includes(i);label=seen?v:'?';cl=b.matched.includes(i)?'done':seen?'active':''}
 else if(p.kind==='path'){cl=v==='#'?'wall':b.route.at(-1)===i?'active':b.route.includes(i)?'done':'pathFloor';if(v==='S')cl+=' pathStart';else if(v==='G')cl+=' pathGoal';else if(v==='P')cl+=' pathPortal';label=v==='#'?'':v==='.'?'·':v}
 else if(p.kind==='rotate')label=(p.glyphs||['↑','→','↓','←'])[Number(v)]??v;
 else if(p.kind==='slide'&&v===''){cl='empty';label=''}
 else if(b.route.includes(i))cl='done';
 if(p.kind!=='fill'&&b.selected===i)cl+=' active';if(g.flash===i)cl+=' flash';if(g.mark===i)cl+=' mark';
 if(showJump && (i===jump.start || i===jump.end))cl+=' jumpEndpoint';
 if(showJump && i>=jump.start && i<jump.end)cl+=' jumpFrom';
 if(p.rule==='escape'&&i===2*p.columns+p.columns-1)cl+=' escapeGoal';
 if(p.gridRule?.relations?.some(r=>r.a===i||r.b===i))cl+=' hasRel';
 if(activeTile>=0&&i!==activeTile&&(p.gridRule||p.binaryRule||p.rule==='crossSums'||p.rule==='productSums')){
  const r0=Math.floor(activeTile/p.columns),c0=activeTile%p.columns,r1=Math.floor(i/p.columns),c1=i%p.columns;
  const br=p.gridRule?.boxRows,bc=p.gridRule?.boxCols;
  if(r0===r1||c0===c1||(br&&bc&&Math.floor(r0/br)===Math.floor(r1/br)&&Math.floor(c0/bc)===Math.floor(c1/bc)))cl+=' peer';
 }
 const rule=p.gridRule,sub=rule?.boxRows&&rule?.boxCols?' style="'+((i%p.columns+1)%rule.boxCols===0&&i%p.columns!==p.columns-1?'border-right:3px solid var(--accentBorder);':'')+((Math.floor(i/p.columns)+1)%rule.boxRows===0?'border-bottom:3px solid var(--accentBorder);':'')+'"':'';
 return {cl:cl.trim(),sub,aria:'Position '+(i+1)+', '+(label||'empty'),disabled:(p.kind==='fill'&&v!==null)||g.busy,face:notesHtml||tileFace(p,b,i,label)}});
 const cap=p.gridRule?p.gridRule.size:(p.rule==='crossSums'||p.rule==='productSums')?1:0;
 const choiceCls='actions choiceGrid'+(p.choices.length>=7?' compactChoices':'');
 const choice=p.kind==='fill'?'<p class="answerPrompt">'+(g.notesMode?'Notes mode · tap candidates':g.id===1?'Tap the missing number.':(p.source?.world===0&&[3,5].includes(p.source.mechanic)&&activeTile>=0?'Find '+p.tiles[activeTile-2]+(p.source.mechanic===5?' × ':' + ')+p.tiles[activeTile-1]+' = ?':'Choose an answer'))+'</p><div class="'+choiceCls+'">'+p.choices.map((v,i)=>btn('choice:'+i,esc(v),'','choice'+(cap&&counts.get(v)>=cap?' usedChoice':'')+(g.notesMode?' noteChoice':''))).join('')+'</div>':(p.kind==='memory'&&!g.busy?'<p class="answerPrompt">Tap step <span class="stepPill">'+(b.route.length+1)+' / '+p.answer.length+'</span></p>':'');
 const bestBadge=g.mode==='adventure'&&state.stars[g.id]?'★'.repeat(state.stars[g.id])+' · ':'';
 const movesText=bestBadge+b.moves+(b.moves===1?' move':' moves')+(p.limit?' · '+Math.max(0,p.limit-(b.route.length-1))+' left':'');
 const triesLeft=Math.max(0,MAX_MISTAKES-(g.errors||0));
 const triesBadge=g.mode==='practice'?'':'<span class="triesPill'+(triesLeft===1?' low':'')+'">'+triesLeft+(triesLeft===1?' try left':' tries left')+'</span>';
 const hudPills='<div class="hudPills">'+triesBadge+'<span class="movesPill">'+movesText+'</span></div>';
 const hintsLeft=state.hintBalance==null?3:Math.max(0,Math.floor(Number(state.hintBalance)||0));
 const hintLabel=g.mode==='practice'?'Hint':hintsLeft>0?'Hint ('+hintsLeft+')':(appConfig.admobRewardedHintId?'Hint · Ad':'Hint (0)');
 const dockInner='<div class="feedbackSlot" role="status">'+(g.hint?'<div class="hintBox">'+esc(g.hint)+'</div>':'')+'</div>'+choice+'<div class="boardTools">'+(supportsNotes(p)?btn('notes',g.notesMode?'Notes · On':'Notes','grid',g.notesMode?'secondary on':'secondary'):'')+btn('hint',hintLabel,'bulb')+(g.mode==='practice'&&p.kind==='memory'?btn('watch','Watch','play'):'')+btn('undo','Undo','undo')+btn('restart','Reset','restart')+(g.mode==='practice'?btn('explain','Answer','book'):'')+'</div>';
 const sig=g.mode+':'+(g.id||0)+':'+p.title+':'+p.tiles.length+':'+(p.rule||'');
 const boardTiles=g.renderedTiles && typeof main.querySelectorAll==='function'&&p.rule!=='tangram'&&main.dataset?.gameSig===sig?main.querySelectorAll('.puzzleBoard .tile'):null;
 const cls='panel boardPanel'+(wrongFlash?' wrongFlash':'');
 if(boardTiles&&boardTiles.length===tilesData.length){
  main.querySelector('.boardPanel')?.classList?.toggle('wrongFlash',!!wrongFlash);
  const mp=main.querySelector('.movesPill');if(mp)mp.textContent=movesText;
  const tp=main.querySelector('.triesPill');if(tp){tp.textContent=triesLeft+(triesLeft===1?' try left':' tries left');tp.classList.toggle('low',triesLeft===1)}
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
 const diagrams=p.shapes?'<div class="shapeGuide">'+p.shapes.map(sh=>{const xs=sh.offsets.map(v=>v[0]),ys=sh.offsets.map(v=>v[1]),min=Math.min(...xs),max=Math.max(...xs);return '<span><b>'+esc(sh.id)+'</b><svg viewBox="0 0 '+(max-min+1)+' '+(Math.max(...ys)+1)+'" height="32" width="38" aria-label="Piece '+esc(sh.id)+'">'+sh.offsets.map(([x,y])=>'<rect x="'+(x-min+.03)+'" y="'+(y+.03)+'" width=".94" height=".94" rx=".12" fill="'+(!x&&!y?'#244e3d':'#8fb29d')+'"/>').join('')+'</svg></span>'}).join('')+'</div>':'';
 const words=p.tiles.some(v=>typeof v==='string'&&/[A-Za-z]{3}/.test(v));
 const partial=(p.tiles.length%p.columns!==0)&&!p.gridRule&&!p.binaryRule&&!['mirror','cipher','halfTurn','crossSums','fit','tangram','escape'].includes(p.rule)&&!['path','slide','rotate','swap'].includes(p.kind);
 const layoutClasses=[jump?'jumpBoard':'',words?'wordBoard':'',words&&['sequence','pairs'].includes(p.kind)?'flexWordBoard':'',partial?'flowBoard':'',p.columns>7?'denseBoard':'',p.kind==='path'||['stroke','pairsPath','escape'].includes(p.rule)?'drawBoard':'',['water','stackSort'].includes(p.rule)?'tokenBoard':''].filter(Boolean).join(' ');
 const boardView=p.rule==='tangram'?tangramBoard(p,b,g.mark):'<div class="boardViewport"><div class="puzzleBoard '+layoutClasses+'" role="group" aria-label="Puzzle tiles" style="--cols:'+p.columns+'">'+tileHTML+'</div></div>';
 const formatClue=c=>c.replace(/^If (.+?) is tapped, (.+?) must follow immediately\.$/,'$1 → $2 (immediately after)');
 const clues=p.clues?'<ul class="logicClues">'+p.clues.map(c=>'<li>'+esc(formatClue(c))+'</li>').join('')+'</ul>':'';
 const leadText=p.title==='Arithmetic Logic'?'Multiply the first two numbers in each row to fill its last square.':jump?'Fill the blanks. Each jump is the same size.':p.objective.replace('Restore the missing numbers. Each step is the same size.','Fill the missing numbers. Each step is equal.').replace('Tap every tile in the unique order that satisfies all clues.','Tap the tiles in order using the clues.');
 main.innerHTML='<div class="gamePanel'+(p.kind==='fill'&&p.tiles.length<=p.columns?' singleRowGame':'')+'"><div class="panel boardPanel'+(wrongFlash?' wrongFlash':'')+'"><div class="hud"><h1 class="pageTitle">'+esc(p.title)+'</h1>'+hudPills+'</div><p class="lead">'+esc(leadText)+'</p><div class="boardStage">'+clues+target+diagrams+(blankProgress?'<span class="stepPill blankProgress">'+blankProgress+'</span>':'')+boardView+'</div></div><div class="gameDock">'+dockInner+'</div></div>';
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
function retryKeyFor(g){
 if(!g)return null;
 if(g.mode==='adventure')return String(g.id);
 if(g.mode==='daily')return state.days?.[g.date]?null:'daily:'+g.date;
 if(g.mode==='workout')return 'workout:'+dateKey()+':'+g.workoutStep;
 return null;
}
function error(t){
 game.errors++;
 errThud();
 if(game.mode!=='practice'&&game.errors>=MAX_MISTAKES){
  const rKey=retryKeyFor(game);
  if(rKey){state.retryNonce??={};state.retryNonce[rKey]=(state.retryNonce[rKey]||0)+1}
  game.finished=true;game.paused=true;wrongFlash=false;state.session=null;save();syncWakeLock();
  vibrate([24,40,24]);renderGame();
  modal('Out of tries','<p>You made '+MAX_MISTAKES+' mistakes. A fresh puzzle of this type is ready.</p>',btn('retryFresh','Try again','restart','primary')+btn('quitGame','Exit'));
  return;
 }
 const left=MAX_MISTAKES-game.errors;
 game.hint=game.mode==='practice'?t:t+' ('+left+(left===1?' try left':' tries left')+')';
 if(state.settings.mistakeHighlight){wrongFlash=true;clearTimeout(wrongTimer);wrongTimer=setTimeout(()=>{wrongFlash=false;if(page==='game'&&game)renderGame()},550)}
 vibrate([18,28,18]);persist();renderGame();
}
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
 const modeLabel=g.mode==='daily'?'Daily Challenge':g.mode==='adventure'?'Level '+g.id:g.mode==='workout'?'Daily Workout':g.mode==='practice'?'Practice':'Endless';
 const tilesEmoji=g.mode==='practice'?'Practice':stars===3&&g.hints===0?'★★★ (Clean)':stars===3?'★★★':stars===2?'★★☆':'★☆☆';
 const seedVal=g.seed??g.puzzle.source?.seed??0;
 const code=g.mode==='adventure'&&g.id?'lvl-'+g.id
  :g.mechanic==='expert'?'exp-'+seedVal
  :g.mode==='daily'?'daily-'+String(g.mechanic).replace('daily-','')+'-'+seedVal
  :g.mode==='workout'?'workout-'+g.workoutStep+'-'+(g.difficulty||2)+'-'+seedVal
  :String(g.mechanic).startsWith('endless-')?'endless-'+(Number(String(g.mechanic).split('-')[1]||0)+1)+'-'+seedVal
  :[g.world,g.mechanic,g.difficulty,seedVal].join('-');
 const isLiveWeb=typeof location!=='undefined'&&location.protocol.startsWith('http')&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const shareUrl=isLiveWeb?(location.origin+location.pathname+'#c='+code):(appConfig.playStoreUrl||'');
 const starText=g.mode==='practice'?'Practice Clear':'★'.repeat(stars)+'☆'.repeat(3-stars);
 const lines=[
  'Mindfinity · '+modeLabel,
  g.puzzle.title+' · '+starText,
  b.moves+(b.moves===1?' move':' moves')+' · '+g.hints+(g.hints===1?' hint':' hints')+(state.settings.showTimer?' · '+sec+'s':'')+(streakNow?' · '+streakNow+'d streak':'')
 ];
 if(shareUrl)lines.push(shareUrl);
 return {modeLabel,puzzleTitle:g.puzzle.title,stars,moves:b.moves,hints:g.hints,sec,streak:streakNow,tilesEmoji,shareUrl,text:lines.join('\n')};
}
function renderShareCardHtml(d){
 const cells=d.modeLabel==='Practice'?['on','on','spark']:[1,2,3].map(i=>i<=d.stars?'on':'off').concat(d.stars===3&&d.hints===0?['spark']:[]);
 const blocks=cells.map(c=>'<i class="scBlock '+c+'"></i>').join('');
 return '<div class="shareCard" aria-label="Shareable result card"><div class="scTop"><span class="scBrand">Mindfinity</span><span class="scMode">'+esc(d.modeLabel)+'</span></div><div class="scTitle">'+esc(d.puzzleTitle)+'</div><div class="scRow"><span class="scStars">'+(d.modeLabel==='Practice'?'Practice Clear':'★'.repeat(d.stars)+'☆'.repeat(3-d.stars))+'</span><span class="scBlocks">'+blocks+'</span></div><div class="scMeta"><span>'+d.moves+' moves</span><span>'+d.hints+' hints</span>'+(state.settings.showTimer?'<span>'+d.sec+'s</span>':'')+(d.streak?'<span class="scStreak">'+d.streak+'d streak</span>':'')+'</div></div>';
}
async function exportShareCardPng(d){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=500;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.fillStyle='#1c1a17';ctx.beginPath();ctx.roundRect(0,0,900,500,24);ctx.fill();
 ctx.strokeStyle='#332f29';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='#d4cfc5';ctx.font='700 24px system-ui, -apple-system, sans-serif';ctx.fillText('MINDFINITY · '+d.modeLabel.toUpperCase(),54,78);
 ctx.fillStyle='#f6f3ec';ctx.font='700 54px system-ui, -apple-system, sans-serif';ctx.fillText(d.puzzleTitle,54,158);
 ctx.fillStyle='#e8b84b';ctx.font='700 44px system-ui, -apple-system, sans-serif';
 ctx.fillText(d.modeLabel==='Practice'?'✓ Practice Clear':'★'.repeat(d.stars)+'☆'.repeat(3-d.stars),54,232);
 const bx0=54,by0=278;
 for(let i=0;i<4;i++){
  ctx.fillStyle=i<d.stars?'#6b8cff':(i===3&&d.stars===3&&d.hints===0?'#e8b84b':'rgba(255,255,255,0.14)');
  ctx.beginPath();ctx.roundRect(bx0+i*58,by0,44,44,8);ctx.fill();
 }
 ctx.fillStyle='rgba(255,255,255,0.08)';ctx.beginPath();ctx.roundRect(54,376,792,72,12);ctx.fill();
 ctx.fillStyle='#f6f3ec';ctx.font='600 24px system-ui, -apple-system, sans-serif';
 const metaText=d.moves+' moves   ·   '+d.hints+' hints'+(state.settings.showTimer?'   ·   '+d.sec+'s':'')+(d.streak?'   ·   '+d.streak+'-day streak':'');
 ctx.fillText(metaText,82,421);
 return await new Promise(res=>canvas.toBlob(res,'image/png'));
}
function finish(){
 const g=game,p=g.puzzle,b=g.board,today=dateKey();
 syncWakeLock();
 const {stars,coins,sec,masteredReview,firstToday,earned}=completeGame(g,state,{today,defaultsStats:defaults.stats,badges,unlockedFn:unlocked});
 pendingInterstitial=!!(appConfig.admobInterstitialId&&capPlugins()?.AdMob?.prepareInterstitial)&&shouldTriggerInterstitial(g,state);
 const rKey=retryKeyFor(g);if(rKey&&state.retryNonce?.[rKey])delete state.retryNonce[rKey];
 save();syncNotifications();worldTone(0,.15);setTimeout(()=>worldTone(2,.18),110);setTimeout(()=>worldTone(4,.28),230);if(earned.length)setTimeout(()=>worldTone(5,.3),380);vibrate([16,40,24,40,45]);renderGame();
 lastWinSummary=buildShareData(g,stars,sec);
 lastWinSummary.earnedCoins=coins;
 lastWinSummary.doubled=false;
 lastWinSummary.masteredReview=masteredReview;
 lastWinSummary.firstToday=firstToday;
 lastWinSummary.earned=earned;
 showWinModal(g,p,b,stars,coins,sec,masteredReview,firstToday,earned);
}
function showWinModal(g,p,b,stars,coins,sec,masteredReview,firstToday,earned){
 const woNext=g.mode==='workout'&&g.workoutStep<2?btn('workout:'+(g.workoutStep+1),'Next workout ('+(g.workoutStep+2)+'/3)','play','primary'):'';
 const doubleBtn=appConfig.admobRewardedCoinsId&&capPlugins()?.AdMob?.prepareRewardVideoAd&&coins>0&&!lastWinSummary?.doubled?btn('doubleWinCoins','2× Coins (Ad · +'+coins+')','','secondary doubleCoinBtn'):'';
 const shownCoins=lastWinSummary?.doubled?coins*2:coins;
 const winTitle=g.mode==='adventure'&&g.id%100===0?'World complete!':g.mode==='workout'&&g.workoutStep===2?'Workout complete!':g.mode==='endless'?'Round '+endlessRound+' cleared!':g.mode==='daily'?'Daily complete!':g.id?'Level '+g.id+' complete':'Puzzle complete';
 const notes=[masteredReview?'Tricky puzzle cleared':null,firstToday?playStreak().current+'-day streak updated':null,earned.length?'Badge unlocked: '+earned.join(', '):null].filter(Boolean);
 const statsRow='<div class="winStats"><div><strong>'+b.moves+'</strong><small>'+(b.moves===1?'Move':'Moves')+'</small></div><div><strong>'+g.errors+'</strong><small>'+(g.errors===1?'Mistake':'Mistakes')+'</small></div><div><strong>'+(g.mode==='practice'?'—':'+'+shownCoins)+'</strong><small>'+(g.mode==='practice'?'Practice':'Coins')+'</small></div></div>';
 modal(winTitle,'<div class="win">'+(g.mode==='practice'?'':'<div class="winStars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>')+statsRow+(notes.length?'<p class="winNote">'+esc(notes.join(' · '))+'</p>':'')+'<details class="conceptNote"><summary>How it works</summary><p>'+esc(p.explanation)+'</p></details></div>',(woNext||(g.mode==='adventure'&&g.id<1200?btn('next','Next level','play','primary'):g.mode==='endless'||g.mode==='practice'?btn('another',g.guided?'Try solo':g.mode==='endless'?'Next round':'Next puzzle','play','primary'):''))+doubleBtn+btn('replay','Replay','restart')+btn('share','Share','copy')+btn(g.mode==='adventure'?'worlds':'home',g.mode==='adventure'?'World map':'Done'));
}
async function refreshRuntimeCache(){
 try{runtimeInfoCache=await readRuntimeAppInfo();if(page==='settings'&&settingsSub==='about')settings()}catch{}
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
  isAndroid:runtimeInfoCache.dynamic
 });
}
function startWorkout(step=0){
 const wo=todayWorkout();
 const idx=Number.isInteger(step)&&step>=0&&step<3?step:(wo.done<3?wo.done:0);
 const w=[4,10,0][idx];
 const d=state.profile==='kids'||state.profile==='elder'?1:state.experience==='Pro'?3:2;
 const nonce=state.retryNonce?.['workout:'+dateKey()+':'+idx]||0;
 try{
  const woSeed=hash(dateKey()+'/workout/'+idx+(nonce?'/r/'+nonce:''));
  const puzzle=workoutPuzzle(idx,woSeed,d);
  startGame('workout',{world:w,mechanic:'workout-'+idx,difficulty:d,puzzle,workoutStep:idx,seed:woSeed});
 }catch{toast('Could not start workout puzzle.')}
}
function restart(){
 if(!game)return;
 const g=game,keepPenalty=!g.finished&&g.mode!=='practice';
 const prevErrors=keepPenalty?(g.errors||0):0,prevHints=keepPenalty?(g.hints||0):0;
 let nextPuzzle=g.puzzle;
 if(keepPenalty&&g.puzzle.kind==='memory'&&g.board.moves>0){
  try{
   if(g.mode==='workout')nextPuzzle=workoutPuzzle(g.workoutStep,randomSeed(),g.difficulty);
   else if(Number.isInteger(g.world)&&Number.isInteger(g.mechanic))nextPuzzle=fresh(g.world,g.mechanic,g.difficulty,randomSeed(),campaign);
  }catch{}
 }
 startGame(g.mode,{id:g.id,world:g.world,mechanic:g.mechanic,difficulty:g.difficulty,puzzle:nextPuzzle,date:g.date,workoutStep:g.workoutStep});
 if(keepPenalty&&game){game.errors=prevErrors;game.hints=prevHints;renderGame();}
 persist();
}
function leave(){if(page==='game'&&game){pauseClock();state.session=null;save()}}
function returnToGame(){if(!returnGame)return;game=returnGame;returnGame=null;mode=game.mode;screen('game');resumeClock();activateBoard()}
function promptPause(){pauseClock();modal('Paused','<p>'+esc(game.puzzle.title)+(game.id?' · Level '+game.id:'')+(game.board.moves>0?'<br><small class="muted">Leaving resets this puzzle.</small>':'')+'</p>',btn('resume','Resume','play','primary')+btn('restart','Restart','restart')+btn('quitGame','Quit'))}
function exitActiveGame(){const m=game?.mode,w=game?.world,id=game?.id;state.session=null;save();game=null;returnGame=null;if(m==='adventure'&&w!=null)openWorld(w,id);else home()}
function action(action){if(page==='home' && !state.player?.tourDone && ['continue','daily','expert','practice','achievements'].includes(action) && document.getElementById?.('appTour')){state.player.tourDone=true;save()}const [a,param,param2]=action.split(':'),n=Number(param),n2=Number(param2);
 if(a==='tile'||a==='choice'){move(a,n);return}
 if(['home','learn','chapter','worlds','achievements','settings','practice','daily','endless','world','level','continue','workout'].includes(a))leave();
 switch(a){
 case 'home':home();break;
 case 'back':
  if(page==='game'&&game&&!game.finished&&game.board.moves>0){
   pauseClock();
   modal('Quit puzzle?','<p>Your moves on this level will be reset.</p>',btn('resume','Keep playing','play','primary')+btn('quitGame','Quit'));
   break;
  }
  exitActiveGame();
  break;
 case 'quitGame':if(dialog.open)dialog.close();exitActiveGame();break;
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
  state.player.ageGroup=ag.id;
  if(page!=='settings')applyProfile(ag.profile);
  else save();
  if(page==='settings')settings();else home();
  toast(ag.label+' selected.');break;
 }
 case 'onbNext':captureOnboardingInputs();if(!validateOnboardingStep(onboardStep))break;onboardStep=Math.min(3,onboardStep+1);home();break;
 case 'onbPrev':captureOnboardingInputs();onboardStep=Math.max(0,onboardStep-1);home();break;
 case 'onbFinish':captureOnboardingInputs();if(!validateOnboardingStep(0)||!validateOnboardingStep(1)||!validateOnboardingStep(2))break;completeOnboardingWizard();break;
 case 'onbEnterHub':{
  clearTimeout(celebrateTimer);onboardCelebrating=false;
  if(state.player?.startAt==='chapters'){
   learnHub();
   break;
  }
  if(state.player?.startAt==='category'){
   const wIdx=Number(state.player.focusWorld)||0;
   configure('practice',wIdx,0);
   break;
  }
  home();
  break;
 }
 case 'startAt':{
  state.player??={...defaults.player};
  state.player.startAt=['category','chapters'].includes(param)?param:'campaign';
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
 case 'level':returnGame=null;level(n);break;
 case 'achievements':achievements();break;
 case 'dnaCompare':dnaShowBaseline=!dnaShowBaseline;achievements();break;
 case 'practiceSkill':returnGame=null;configure('practice',Number.isFinite(n)?n:0,0);break;
 case 'practiceMech':returnGame=null;configure('practice',Number.isFinite(n)?n:0,Number.isFinite(n2)?n2:0);break;
 case 'reviewMistake':returnGame=null;mode='practice';setup={world:Number.isFinite(n)?n:0,mechanic:Number.isFinite(n2)?n2:0,difficulty:1,timed:false,guided:true};begin();break;
 case 'settings':settings(null);refreshRuntimeCache();break;
 case 'setSub':settings(param||null);refreshRuntimeCache();break;
 case 'settingsBack':settings(null);break;
 case 'appearance':{
  if(param==='light'){
   state.settings.appearance='light';
   state.theme=state.lastLightTheme||'classic';
  }else if(param==='dark'){
   state.settings.appearance='dark';
   state.theme=effectiveTheme();
  }else{
   state.settings.appearance=param||'system';
  }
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
  const titles={contact:'Contact support',bug:'Report a Bug',puzzle:'Report a Puzzle',feature:'Suggest a Feature'};
  if(!Object.hasOwn(titles,param))break;
  const diagObj={version:runtimeInfoCache.version,build:runtimeInfoCache.build,platform:runtimeInfoCache.platform,theme:effectiveTheme(),unlocked:unlocked(),activeMode:mode,viewport:(typeof innerWidth!=='undefined'?innerWidth+'x'+innerHeight:'node')};
  const emailInfo=appConfig.supportEmail?'Will open email draft to <strong>'+esc(appConfig.supportEmail)+'</strong>.':'<em>You can copy or share your report.</em>';
  modal(titles[param]||'Feedback','<div class="modalBody"><label class="field">Your notes<textarea id="fbMsg" class="appInput fbArea" rows="3" maxlength="500" placeholder="Describe what happened or share your idea..."></textarea></label>'+(param==='puzzle'?'<label class="field">Level # or Mechanic<input id="fbLevel" class="appInput" type="text" placeholder="e.g. Level '+(state.last||1)+' or Arrow Alley"></label>':'')+'<label class="setting"><span><strong>Include diagnostic info</strong><small>Only attached if you approve below</small></span><input id="fbDiag" type="checkbox"></label><details class="diagPreview"><summary>Review diagnostic info</summary><pre>'+esc(JSON.stringify(diagObj,null,2))+'</pre></details><small class="muted">'+emailInfo+'</small></div>',btn('sendSupport:'+esc(param),appConfig.supportEmail?'Prepare email':'Copy / Share report','upload','primary')+btn('resume','Cancel'));
  break;
 }
 case 'sendSupport':{
  const msg=($('#fbMsg')?.value||'').trim(),lvl=($('#fbLevel')?.value||'').trim(),inc=$('#fbDiag')?.checked;
  if(msg.length<5){markFieldError('#fbMsg','Please enter at least 5 characters describing your feedback.');break;}
  const diagObj={version:runtimeInfoCache.version,build:runtimeInfoCache.build,platform:runtimeInfoCache.platform,theme:effectiveTheme(),unlocked:unlocked()};
  const full=[ 'Category: '+param, lvl&&('Puzzle: '+lvl), 'Message: '+msg, inc?('Diagnostics: '+JSON.stringify(diagObj)):'Diagnostics: Not included' ].filter(Boolean).join('\n');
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
  if(runWithParentalGate('rateApp'))break;
  if(appConfig.playStoreUrl&&typeof window!=='undefined'){window.open?.(appConfig.playStoreUrl,'_blank','noopener');break}
  toast('Play Store link not configured yet in dist/config.js.');break;
 }
 case 'shareApp':{
  if(runWithParentalGate('shareApp'))break;
  const url=appConfig.playStoreUrl||(typeof location!=='undefined'&&location.protocol.startsWith('http')?location.origin+location.pathname:'');
  const txt='Mindfinity — 1,200 offline logic, math, word, and memory puzzles. '+(url||'');
  if(navigator.share)navigator.share({title:'Mindfinity',text:txt,url:url||undefined}).catch(()=>{});
  else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt.trim()).then(()=>toast('App invite copied!'));
  else toast(txt);
  break;
 }
 case 'resetSettingsConfirm':modal('Reset settings to defaults?','<p>Resets appearance, audio, accessibility, notification, and gameplay preferences. All stars, coins, Mind DNA, and profiles stay untouched.</p>',btn('resetSettingsDo','Reset settings','sliders','primary')+btn('resume','Cancel'));break;
 case 'resetSettingsDo':{
  const freshDef=buildDefaultState(dateKey(),defaultReduced);
  state.settings=structuredClone(freshDef.settings);state.theme='classic';state.lastLightTheme='classic';state.lastDarkTheme='midnight';
  save();music();syncNotifications();dialog.close();toast('Settings restored to defaults.');settings();break;
 }
 case 'mute':state.settings.mute=!state.settings.mute;save();nav();music();if(page==='settings')settings();break;
 case 'continue':{if(!state.experience){const nameEl=$('#playerName');if(nameEl){state.player??={...defaults.player};state.player.name=nameEl.value.trim().slice(0,24);}const dobEl=$('#playerDob');if(dobEl?.value){const dAge=ageFromDob(dobEl.value);if(dAge!=null){state.player.dob=dobEl.value;const agId=ageGroupFromAge(dAge);const agObj=ageGroups.find(x=>x.id===agId);if(agObj){state.player.ageGroup=agObj.id;applyProfile(agObj.profile)}}}const profEl=$('#playerProfession');if(profEl?.value)state.player.profession=profEl.value;const favEl=$('#favCategory');if(favEl)state.player.focusWorld=Number(favEl.value)||0;const streakChk=$('#onboardStreakNotif');if(streakChk){state.settings.notifStreakSaver=!!streakChk.checked;if(streakChk.checked)state.settings.notifDaily=true;syncNotifications()}const choice=$('#experience').value;setExperience(state.profile==='kids'||state.profile==='elder'?'Beginner':choice);if(choice==='Skip'&&!state.profile){home();return}if(state.player?.startAt==='category'){const wIdx=Number(state.player.focusWorld)||0;configure('practice',wIdx,0);setup.difficulty=state.experience==='Pro'?3:state.experience==='Intermediate'?2:1;setup.guided=state.experience==='Beginner';begin();return}}level(Math.min(state.last,unlocked()));break}
 case 'practice':case 'daily':case 'endless':returnGame=null;configure(a,a==='endless'?-1:0);break;
 case 'quickEndless':returnGame=null;mode='endless';endlessRound=1;setup={world:-1,mechanic:0,difficulty:setup.difficulty||2,timed:!!n,guided:false};begin();break;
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
  modal('Loading Hint Reward','<p id="adStatusText">Loading ad…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedHintId||'',
   childDirected:isKidsMode()
  }).then(r=>{
   if(r.rewarded){
    state.hintBalance=(state.hintBalance==null?0:Math.max(0,Math.floor(Number(state.hintBalance)||0)))+HINT_AD_REWARD;
    save();
    toast('+'+HINT_AD_REWARD+' Hints unlocked! ('+state.hintBalance+' left)');
   }else{
    toast(r.unavailable?'Rewarded ads are not configured in this build yet.':'Ad was closed early — no hints added.');
   }
   dialog.close();resumeClock();renderGame();
  });
  break;
 }
 case 'doubleWinCoins':{
  if(!lastWinSummary||lastWinSummary.doubled||!(lastWinSummary.earnedCoins>0))break;
  const bonus=lastWinSummary.earnedCoins;
  modal('Doubling Coins','<p id="adStatusText">Loading ad…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedCoinsId||'',
   childDirected:isKidsMode()
  }).then(r=>{
   if(r.rewarded){
    state.coins=Math.max(0,Math.floor(Number(state.coins)||0))+bonus;
    lastWinSummary.doubled=true;
    save();nav();
    toast('2× Coins! +'+bonus+' bonus coins added.');
   }else{
    toast(r.unavailable?'Rewarded ads are not configured in this build yet.':'Ad closed early — coins not doubled.');
   }
   if(game){
    const b=game.board;
    showWinModal(game,game.puzzle,b,lastWinSummary.stars,bonus,lastWinSummary.sec,!!lastWinSummary.masteredReview,!!lastWinSummary.firstToday,lastWinSummary.earned||[]);
   }else dialog.close();
  });
  break;
 }
 case 'recoverStreakAd':{
  const rec=canRecoverStreak(state.playedDays,state.shieldedDays,dateKey());
  if(!rec.canRecover)break;
  modal('Recover Your Streak','<p id="adStatusText">Loading ad…</p>','');
  showRewardedAd({
   adUnitId:appConfig.admobRewardedStreakId||'',
   childDirected:isKidsMode()
  }).then(r=>{
   dialog.close();
   if(r.rewarded){
    state.shieldedDays??={};
    state.shieldedDays[rec.missedDay]=true;
    save();nav();home();
    toast('Streak recovered!');
   }else{
    toast(r.unavailable?'Rewarded ads are not configured in this build yet.':'Ad closed early — streak not recovered.');
   }
  });
  break;
 }
 case 'parentalGateVerify':{
  const val=Number($('#parentGateAns')?.value);
  if(!parentalGate||val!==parentalGate.answer){
   toast('Incorrect answer — ask a parent or guardian to try again.');
   break;
  }
  const nextAct=parentalGate.nextAct;
  parentalGate=null;
  dialog.close();
  if(nextAct==='openStore')openStore();
  else if(nextAct==='rateApp'){
   if(appConfig.playStoreUrl&&typeof window!=='undefined')window.open?.(appConfig.playStoreUrl,'_blank','noopener');
   else toast('Play Store link not configured yet in dist/config.js.');
  }else if(nextAct==='shareApp'){
   const url=appConfig.playStoreUrl||(typeof location!=='undefined'&&location.protocol.startsWith('http')?location.origin+location.pathname:'');
   const txt='Mindfinity — 1,200 offline logic, math, word, and memory puzzles. '+(url||'');
   if(navigator.share)navigator.share({title:'Mindfinity',text:txt,url:url||undefined}).catch(()=>{});
   else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt.trim()).then(()=>toast('App invite copied!'));
   else toast(txt);
  }
  break;
 }
 case 'openStore':if(!runWithParentalGate('openStore'))openStore();break;
 case 'buyPack':{
  if(!isBillingConfigured()){
   toast('Google Play Billing is not connected yet.');
   break;
  }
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
 case 'replay':if(dialog.open)dialog.close();restart();break;
 case 'retryFresh':{
  if(dialog.open)dialog.close();
  if(!game)break;
  const g=game;
  if(g.mode==='adventure'){level(g.id);break}
  if(g.mode==='workout'){startWorkout(g.workoutStep);break}
  if(g.puzzle.rule==='crossSums'&&g.mechanic==='expert'){openExpert();break}
  begin();
  break;
 }
 case 'learn':learnHub();break;
 case 'learnTab':learnTab=['chapters','formulas','saved'].includes(param)?param:'chapters';learnHub();break;
 case 'learnFilter':if(param==='saved'){learnTab='saved';}else{if(learnTab==='saved')learnTab='chapters';learnPillar=param||'all';}learnHub();break;
 case 'chapter':openChapter(param);break;
 case 'chapterPractice':openChapter(param);focusStudySection('chapterPractice');break;
 case 'studyJump':focusStudySection(param);break;
 case 'toggleBookmark':{
  const apt=ensureAptitudeState(state);
  if(apt.bookmarks[param])delete apt.bookmarks[param];else apt.bookmarks[param]=true;
  save();
  toast(apt.bookmarks[param]?'Saved to bookmarked formulas.':'Removed from bookmarks.');
  const position=window.scrollY;
  if(page==='chapter')openChapter(param);else learnHub();
  window.scrollTo(0,position||0);
  main.querySelector?.('[data-act="toggleBookmark:'+param+'"]')?.focus?.({preventScroll:true});
  break;
 }
 case 'startDrill':startDrill(param,Number.isFinite(n2)&&n2>=1?n2:1);break;
 case 'startMixedQuiz':startMixedQuiz();break;
 case 'drillAns':answerDrill(n);break;
 case 'drillNext':nextDrillStep();break;
 case 'returnGame':returnToGame();break;
 case 'another':if(game.mechanic==='expert'){openExpert();break}if(game.mode==='endless'&&game.finished)endlessRound++;if(game.guided)setup.guided=false;begin();break;
 case 'next':{
  const nextId=game.id+1;
  if(pendingInterstitial&&!state.adsRemoved){
   pendingInterstitial=false;
   save();
   interstitialLoading=true;
   modal('Loading ad','<p>The next level opens when the ad closes.</p>','');
   showInterstitialAd({
    adUnitId:appConfig.admobInterstitialId||'',
    childDirected:isKidsMode()
   }).then(()=>{
    interstitialLoading=false;
    if(dialog.open)dialog.close();
    level(nextId);
   });
   break;
  }
  level(nextId);
  break;
 }
 case 'untimed':dialog.close();game.timed=false;nav();resumeClock();activateBoard();break;
 case 'buyHintCoins':{
  if(state.coins<20){toast('Need '+(20-state.coins)+' more coins for +2 Hints.');break}
  state.coins-=20;
  state.hintBalance=(state.hintBalance==null?3:Math.max(0,Math.floor(Number(state.hintBalance)||0)))+2;
  save();nav();tone(523,.1);setTimeout(()=>tone(659,.14),90);vibrate([10,20,14]);
  toast('+2 Hints unlocked! ('+state.hintBalance+' left)');
  if(dialog.open)openStore();
  break;
 }
 case 'buyShield':{
  const res=buyStreakShield(state);
  if(!res.ok){
   if(res.reason==='max')toast('You already have the maximum '+MAX_SHIELDS+' Streak Shields.');
   else toast('Need '+(SHIELD_COST-res.coins)+' more coins for a Streak Shield.');
   break;
  }
  save();nav();tone(523,.1);setTimeout(()=>tone(659,.14),90);vibrate([10,20,14]);
  toast('Streak Shield activated! ('+res.shields+'/'+MAX_SHIELDS+')');
  if(dialog.open)openStore();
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
 case 'privacy':settings('privacy');break;
 case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen is unavailable in this window.'));break;
 }}

document.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(el&&!el.disabled){const act=el.dataset.act;if(!act.startsWith('tile:')&&!act.startsWith('choice:'))uiTap();action(act)}});
document.addEventListener('input',ev=>{ev.target.classList?.remove('inputError');ev.target.removeAttribute?.('aria-invalid');if(ev.target.id==='playerName'){state.player??={...defaults.player};if(page==='settings')return;state.player.name=ev.target.value.slice(0,24);save()}});
document.addEventListener('change',ev=>{const el=ev.target;el.classList?.remove('inputError');el.removeAttribute?.('aria-invalid');if(el.id==='category'){setup.world=+el.value;setup.mechanic=0;setupScreen()}if(el.id==='mechanic'){setup.mechanic=+el.value;setupScreen()}if(el.id==='changeExperience'){setExperience(el.value);settings()}if(el.id==='playerName'&&page==='settings'){const nc=validatePlayerName(el.value);if(!nc.ok){markFieldError('#playerName',nc.error);return}state.player.name=nc.clean;save();settings();toast('Display name saved.')}if(el.id==='playerDob'||el.id==='changeDob'){const age=ageFromDob(el.value);if(el.value&&age==null){markFieldError('#'+el.id,'Please enter a valid date of birth (age 3–115).');return}state.player??={...defaults.player};state.player.dob=el.value||'';delete state.player.dobRaw;const agId=ageGroupFromAge(age);if(agId&&page!=='settings'){const ag=ageGroups.find(x=>x.id===agId);if(ag){state.player.ageGroup=ag.id;applyProfile(ag.profile)}}save();if(page==='settings')settings();else home()}if(el.id==='playerProfession'||el.id==='changeProfession'){state.player??={...defaults.player};state.player.profession=el.value;save()}if(el.id==='learningGoal'||el.id==='changeLearningGoal'){state.player??={...defaults.player};state.player.learningGoal=['aptitude','balanced','brain'].includes(el.value)?el.value:'balanced';save();if(page==='home')home()}if(el.id==='favCategory'||el.id==='changeFocusWorld'){state.player??={...defaults.player};state.player.focusWorld=Number(el.value)||0;save();if(page==='home')home()}if(el.id==='onboardStreakNotif'){state.settings.notifStreakSaver=!!el.checked;if(el.checked)state.settings.notifDaily=true;save();syncNotifications()}if(el.id==='experience'){state.player??={...defaults.player};state.player.pendingExp=el.value;onboardErrors.experience='';save();home();return}if(el.dataset.setting){uiTap();const key=el.dataset.setting,val=el.type==='time'?el.value:el.type==='checkbox'?el.checked:+el.value;state.settings[key]=val;if(key==='largeText')state.settings.fontScale=val?Math.max(1.15,state.settings.fontScale||1):1;if(key==='autoSave'&&!val)state.session=null;save();music();nav();if(['notifDaily','notifWorkout','notifStreakSaver','notifTime','quietEnabled','quietStart','quietEnd'].includes(key))syncNotifications(true);if(page==='settings')settings()}});
dialog.addEventListener('cancel',ev=>{if(interstitialLoading){ev.preventDefault();return}if(game&&page==='game'){ev.preventDefault();if(game.finished){if(dialog.open)dialog.close();exitActiveGame();}else if(game.timed&&elapsed()>=180000)action('untimed');else action('resume')}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&page==='home'&&!dialog.open&&document.getElementById?.('appTour')){ev.preventDefault();action('tourFinish');return}if(page!=='game'||!game||dialog.open||ev.ctrlKey||ev.metaKey||ev.altKey)return;const p=game.puzzle,b=game.board;if(ev.key==='Escape'){ev.preventDefault();action('pause');return}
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
  const allSingle=p.choices.every(c=>/^\d$/.test(c));
  if(allSingle){const i=p.choices.indexOf(ev.key);if(i>=0)move('choice',i)}
  else if(ev.key!=='0'){const idx=Number(ev.key)-1;if(idx<p.choices.length)move('choice',idx)}
 }
});
document.addEventListener('click',music);
document.addEventListener('visibilitychange',()=>{music();if(document.hidden&&page==='game'&&game&&!game.finished&&!game.paused)promptPause();syncWakeLock()});
window.addEventListener('pagehide',()=>{if(page==='game')persist()});
setInterval(()=>{if(page==='game'&&game?.timed&&!game.paused&&!game.finished){const node=$('#timer');if(node)node.textContent=timeText();if(elapsed()>=180000){pauseClock();modal('Time is up','<p>Continue this puzzle at your own pace, or start a new timed round.</p>',btn('untimed','Keep playing','play','primary')+btn('another','New round'))}}else if(page==='drill'&&drillSession?.timed&&!drillSession.finished){const node=$('#drillTimer');if(node)node.textContent=drillTimeText();}},300);
let displayedDate=dateKey();
function pruneRetryNonces(){
 if(!state.retryNonce)return;
 const today=dateKey();
 for(const k of Object.keys(state.retryNonce)){
  if((k.startsWith('daily:')&&k!=='daily:'+today)||(k.startsWith('workout:')&&!k.startsWith('workout:'+today+':')))delete state.retryNonce[k];
 }
}
function refreshDate(){
 const now=dateKey();
 if(now===displayedDate)return;
 displayedDate=now;
 pruneRetryNonces();
 if(reconcileStreakShields(state,now)>0)save();
 if(page==='home')home();
 if(page==='setup'&&mode==='daily')setupScreen();
}
pruneRetryNonces();
window.addEventListener('focus',refreshDate);
setInterval(refreshDate,60000);
style();home();
setTimeout(()=>$('#appSplash')?.classList?.add('hide'),state.settings.reduced?0:780);
function openSharedChallenge(){
 const h=typeof location!=='undefined'?location.hash:'';
 const m=h.match(/^#c=((?:lvl-\d{1,4}|exp-\d{1,10}|daily-[0-2]-\d{1,10}|workout-[0-2]-[123]-\d{1,10}|endless-[1-4]-\d{1,10}|\d{1,2}-\d{1,2}-[123]-\d{1,10}))$/);if(!m)return;
 const parts=m[1].split('-');
 if(parts[0]==='lvl'){const id=Number(parts[1]);if(id>=1&&id<=1200){if(id<=unlocked())level(id);else if(campaign[id-1])startGame('practice',campaign[id-1]);}}
 else if(parts[0]==='exp'){const seed=Number(parts[1])>>>0;openExpert(seed);}
 else if(parts[0]==='daily'){const k=Number(parts[1]),seed=Number(parts[2])>>>0;startGame('practice',{world:k===1?3:0,mechanic:'daily-'+k,difficulty:3,seed,puzzle:dailyPuzzle(k,seed)});}
 else if(parts[0]==='workout'){const s=Number(parts[1]),d=Number(parts[2]),seed=Number(parts[3])>>>0;startGame('practice',{world:[4,10,0][s]||0,mechanic:'workout-'+s,difficulty:d,seed,puzzle:workoutPuzzle(s,seed,d)});}
 else if(parts[0]==='endless'){const r=Number(parts[1]),seed=Number(parts[2])>>>0;startGame('practice',{world:[0,3,0,10][(r-1)%4]||0,mechanic:'endless-'+(r-1),difficulty:2,seed,puzzle:endlessSpecial(r,seed)});}
 else if(parts.length===4){const [w,k,d,seed]=parts.map(Number);if(mechanics[w]?.[k])try{startGame('practice',{world:w,mechanic:k,difficulty:Math.max(1,Math.min(3,d||1)),puzzle:fresh(w,k,Math.max(1,Math.min(3,d||1)),seed>>>0,campaign)})}catch{}}
}
const capApp=typeof window!=='undefined'?window.Capacitor?.Plugins?.App:null;
capApp?.addListener?.('backButton',()=>{
 if(interstitialLoading)return;
 if(dialog.open){if(game?.finished){dialog.close();exitActiveGame();}else action('resume');return}
 if(page==='game'){action('back');return}
 if(page==='drill'){openChapter(activeChapterId);return}
 if(page==='chapter'){learnHub();return}
 if(page==='settings'&&settingsSub){settings(null);return}
 if(page!=='home'){home();return}
 if(document.getElementById?.('appTour')){action('tourFinish');return}
 capApp.exitApp?.();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(state.settings.appearance==='system'){style();if(page==='settings')settings()}});
refreshRuntimeCache();
const campaignReady=(async()=>{try{const response=await fetch('./campaign.json');if(!response.ok)throw Error();campaign=await response.json()}catch{toast('Campaign data could not load. Refresh to retry.')}})();
await campaignReady;
openSharedChallenge();
window.addEventListener('hashchange',openSharedChallenge);
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{})}




















