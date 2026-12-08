import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathStep,slideHint} from './dist/late.js';
// Exercise the game controller without requiring a browser or an external DOM package.
const nodes=new Map();
function element(selector){if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',style:{},dataset:{},open:false,addEventListener(){},showModal(){this.open=true},close(){this.open=false}});return nodes.get(selector)}
globalThis.document={querySelector:element,addEventListener(){},body:{classList:{toggle(){}}}};
globalThis.window={scrollTo(){},addEventListener(){}};
globalThis.matchMedia=()=>({matches:false});
const saved=new Map();globalThis.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
globalThis.setInterval=()=>0;globalThis.setTimeout=fn=>{queueMicrotask(fn);return 0};
const campaign=JSON.parse(fs.readFileSync(new URL('./dist/campaign.json',import.meta.url)));
globalThis.fetch=async()=>({ok:true,json:async()=>campaign});
const source=fs.readFileSync(new URL('./dist/app.js',import.meta.url),'utf8').replace(/from '(.\/[^']+)'/g,(_,path)=>"from '"+new URL('./dist/'+path,import.meta.url).href+"'");
const api=await import('data:text/javascript;base64,'+Buffer.from(source+'\nexport {startGame,move,game,state,mode,action,begin,home,configure,setupScreen,setup,dailyPlan,persist,dialog,sampleSolution,drillSession};').toString('base64'));
api.state.settings.tutorial=false;
assert.match(element('#main').innerHTML,/id="onboardWizard"/);
assert.doesNotMatch(element('#main').innerHTML,/avatarRow/);
// Empty name must block advancing from Step 1
api.action('onbNext');assert.match(element('#main').innerHTML,/Step 1 of 4/);
api.state.player.name='Raghav';
api.action('onbNext');assert.match(element('#main').innerHTML,/Step 2 of 4/);
// Profession is optional, so advancing with empty profession succeeds
api.action('onbNext');assert.match(element('#main').innerHTML,/Step 3 of 4/);
// Empty skill level must block advancing from Step 3
api.action('onbNext');assert.match(element('#main').innerHTML,/Step 3 of 4/);
api.state.player.pendingExp='Beginner';
api.action('onbNext');assert.match(element('#main').innerHTML,/Step 4 of 4/);
api.action('onbFinish');assert.match(element('#main').innerHTML,/id="onboardCelebrate"/);
api.action('onbEnterHub');assert.match(element('#main').innerHTML,/id="appTour"/);
api.action('tourFinish');
api.state.settings.tutorial=false;
const settle=async()=>{while(api.game.busy)await Promise.resolve()};
async function click(kind,i){await api.move(kind,i);await settle()}
async function solve(){const g=api.game,p=g.puzzle;await settle();
 if(p.kind==='fill')for(const a of p.answer)await click('choice',p.choices.indexOf(a));
 if(['sequence','memory','manipulate'].includes(p.kind))for(const i of p.answer)await click('tile',i);
 if(p.kind==='path')for(const dest of p.answer.slice(1)){const i=p.tiles.findIndex((_,j)=>pathStep(p,g.board.route,j)?.at(-1)===dest);assert(i>=0);await click('tile',i)}
 if(p.kind==='pairs')for(const v of new Set(p.tiles)){for(const [i,x] of p.tiles.entries())if(x===v)await click('tile',i)}
 if(p.kind==='swap')for(const [i,v] of p.answer.entries()){if(g.board.tiles[i]===v)continue;const j=g.board.tiles.findIndex((x,k)=>k>i&&x===v);assert(j>=0);await click('tile',j);await click('tile',i)}
 if(p.kind==='rotate')for(const [i,v] of p.answer.entries())while(g.board.tiles[i]!==v)await click('tile',i);
 if(p.kind==='slide'){let steps=0;while(!g.finished){assert(++steps<200);const i=slideHint(p,g.board.tiles);assert(Number.isInteger(i));await click('tile',i)}}
 assert(g.finished,'Failed to complete '+p.title);assert(api.dialog.open);
}
// The map opens on the next campaign level across page and world boundaries.
const initialStars=api.state.stars;
for(const [completed,range,next] of [[0,'1–20',1],[20,'21–40',21],[46,'41–60',47],[99,'81–100',100],[100,'101–120',101],[1199,'1181–1200',1200],[1200,'1181–1200',1200]]){
 api.state.stars=Object.fromEntries(Array.from({length:completed},(_,i)=>[i+1,2]));
 api.action('worlds');
 const html=element('#main').innerHTML;
 assert(html.includes('Levels '+range));
 assert(html.includes((completed===1200?'Replay':'Play')+' Level '+next+' · '+campaign[next-1].puzzle.title));
 assert.equal((html.match(/class="lvlNum"/g)||[]).length,20);
}
api.state.stars=initialStars;
const visited=new Set();
for(const item of campaign){const key=item.world+'/'+item.mechanic;visited.add(key);api.startGame('adventure',item);await solve();assert(api.state.stars[item.id]>0)}
const before=Object.keys(api.state.stars).length;
api.configure('practice',0,0);assert.match(element('#main').innerHTML,/Guided practice/);api.setup.guided=false;api.begin();await solve();assert.equal(api.state.practice,1);assert.equal(Object.keys(api.state.stars).length,before);
api.configure('endless',-1);assert.match(element('#main').innerHTML,/Relaxed/);api.begin();await solve();
api.configure('daily');api.begin();const first=api.game.puzzle;await solve();const balance=api.state.coins;
api.configure('daily');api.begin();assert.deepEqual(api.game.puzzle,first);await solve();assert.equal(api.state.coins,balance);assert.equal(Object.keys(api.state.days).length,1);
const item=campaign.find(x=>x.puzzle.kind==='fill'&&x.puzzle.answer.length>1);
api.startGame('adventure',item);await click('choice',item.puzzle.choices.indexOf(item.puzzle.answer[0]));assert.equal(api.game.board.filled.length,1);api.action('undo');assert.equal(api.game.board.filled.length,0);
await click('choice',item.puzzle.choices.indexOf(item.puzzle.answer[0]));api.action('quitGame');api.startGame('adventure',item);assert.equal(api.game.board.filled.length,0);
const fourChoice=campaign.find(x=>x.puzzle.kind==='fill'&&x.puzzle.choices.length>=4&&x.puzzle.answer.length===1);
api.startGame('adventure',fourChoice);
const wrongChoices=fourChoice.puzzle.choices.map((v,idx)=>v!==fourChoice.puzzle.answer[0]?idx:-1).filter(idx=>idx>=0);
await click('choice',wrongChoices[0]);await click('choice',wrongChoices[1]);
api.action('confirmRestart');assert.equal(api.game.errors,2,'Mid-puzzle restart must preserve mistake count');
await click('choice',wrongChoices[2]);
assert.equal(api.game.finished,true);assert.equal(api.game.errors,3);assert.match(api.dialog.innerHTML,/Out of tries/);
console.log('Passed playable move sequences for all '+campaign.length+' campaign levels across '+visited.size+' mechanics, mode isolation, daily determinism and reward limits, no-resume quit, mistake limit and undo.');

const memory=campaign.find(item=>item.puzzle.kind==='memory');
api.setup.guided=false;
api.startGame('practice',memory);
await settle();
await click('tile',memory.puzzle.answer[0]);
const progress=structuredClone(api.game.board);
api.action('watch');await settle();
assert.deepEqual(api.game.board,progress);
assert.match(api.game.hint,/step 2/);
assert.equal(api.game.hints,0);
console.log('Memory practice replay preserved progress and hint count.');
const {countSolutions}=await import('./dist/early.js');
const {moveLimit,starsFor,boardClue}=await import('./dist/rules.js');
assert.equal(countSolutions(['wrong','2','2','1'],2),0);
assert.equal(countSolutions(['0','2','2','1'],2),0);
assert.equal(countSolutions([null,'2','2','1'],2),1);
assert.equal(moveLimit({kind:'rotate',answer:['0','1'],tiles:['3','3']}),4);
const sample=campaign.find(entry=>entry.puzzle.kind==='fill'&&entry.puzzle.answer.length>1);
api.startGame('adventure',sample);
api.action('hint');api.action('hint');
assert.equal(api.game.hintStage,2);assert(api.game.mark>=0);
await click('choice',sample.puzzle.choices.indexOf(sample.puzzle.answer[0]));
api.action('hint');assert.equal(api.game.hintStage,1);assert.equal(api.game.mark,-1);
const sudoku=campaign.find(entry=>entry.puzzle.gridRule?.boxRows).puzzle;
assert.match(boardClue(sudoku,{filled:[]},sudoku.tiles.indexOf(null)),/row \d+, column \d+/);
const pairs=campaign.find(entry=>entry.puzzle.kind==='pairs');
api.startGame('adventure',pairs);await click('tile',0);await click('tile',pairs.puzzle.tiles.findIndex(v=>v!==pairs.puzzle.tiles[0]));
assert.equal(api.game.errors,0);
assert.equal(starsFor(api.game),3);
api.startGame('adventure',campaign[0]);await solve();assert.equal(api.state.last,1200);
api.startGame('practice',sample);await solve();assert(!api.dialog.innerHTML.includes('winStars'));
console.log('Rules, per-step hints, exploration scoring, replay progression and grid validation passed.');

for (const {puzzle:p} of campaign.filter(({puzzle})=>puzzle.kind==='path')) {
  let route=[p.tiles.indexOf('S')];
  for(const [,row,col] of api.sampleSolution(p).matchAll(/R(\d+)C(\d+)/g)){
    route=pathStep(p,route,(Number(row)-1)*p.columns+Number(col)-1);
    assert(route,'Invalid player input in '+p.title+' walkthrough');
  }
  assert.equal(p.tiles[route.at(-1)],'G');
}
console.log('Every campaign maze walkthrough reached its goal using the displayed input squares.');
const {expertCrossSums,countCrossSums,dailyPuzzle,workoutPuzzle,endlessSpecial}=await import('./dist/expert.js');
for(let k=0;k<3;k++){const dp=dailyPuzzle(k,42+k);api.startGame('daily',{world:0,mechanic:'daily-'+k,difficulty:3,puzzle:dp,date:'2026-12-06'});await solve();}
for(let s=0;s<3;s++){const wp=workoutPuzzle(s,77+s,2);api.startGame('practice',{world:0,mechanic:'workout-'+s,difficulty:2,puzzle:wp});await solve();}
for(let r=1;r<=4;r++){const ep=endlessSpecial(r,99+r);api.startGame('endless',{world:0,mechanic:'endless-'+r,difficulty:2,puzzle:ep});await solve();}
for(let seed=0;seed<100;seed++){
  const p=expertCrossSums(seed),grid=[],totals=[],filled=[];
  let hole=0;
  for(let row=0;row<3;row++){
    for(let col=0;col<3;col++){
      const v=p.tiles[4*row+col];grid.push(Number(v));filled.push(Number(v??p.answer[hole++]));
    }
    totals.push(Number(p.tiles[4*row+3].slice(2)));
  }
  totals.push(...p.tiles.slice(12,15).map(s=>Number(s.slice(2))));
  assert.equal(countCrossSums(grid,totals),1);
  assert.equal(new Set(filled).size,9);
  for(let i=0;i<3;i++){
    assert.equal(filled.slice(i*3,i*3+3).reduce((s,n)=>s+n,0),totals[i]);
    assert.equal(filled[i]+filled[i+3]+filled[i+6],totals[i+3]);
  }
}
api.action('expert');await solve();api.action('another');assert.equal(api.game.puzzle.rule,'crossSums');
console.log('Expert cross sums passed 100 unique-solution checks and the Endless replay flow.');
api.configure('practice',3,1);api.setup.difficulty=3;api.setup.guided=false;api.begin();
assert.equal(api.game.puzzle.rule,'lineup');assert.match(element('#main').innerHTML,/logicClues/);await solve();
console.log('Advanced ordering clues rendered and the six-tile solution was accepted.');
const {streakInfo}=await import('./dist/streak.js');
const history={'2024-02-28':true,'2024-02-29':true,'2024-03-01':true};
assert.equal(streakInfo(history,'2024-03-02').current,3);
assert.equal(streakInfo(history,'2024-03-03').current,0);
assert.equal(streakInfo(history,'2024-03-03').best,3);
assert.equal(streakInfo({'2025-12-31':true,'2026-01-01':true},'2026-01-01').current,2);
function localLabel(offset){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
api.state.playedDays=Object.fromEntries([-2,-1].map(offset=>[localLabel(offset),true]));
api.startGame('practice',sample);const oldCoins=api.state.coins;await solve();
assert.equal(api.state.coins,oldCoins+25);assert(api.state.badges['Three in a Row']);
api.startGame('practice',sample);await solve();assert.equal(api.state.coins,oldCoins+25);
assert.equal(Object.keys(api.state.playedDays).length,3);
assert.equal(JSON.parse(saved.get('mindfinity.v1')).playedDays[localLabel(0)],true);
console.log('Leap day, year boundary, missed day, best streak, same-day replay and one-time milestone payout passed.');
const {reconcileStreakShields,buyStreakShield,SHIELD_COST,MAX_SHIELDS}=await import('./dist/streak.js');
const shieldState={coins:120,streakShields:0,playedDays:{'2026-12-01':true,'2026-12-02':true},shieldedDays:{}};
assert.equal(buyStreakShield(shieldState).ok,true);
assert.equal(shieldState.coins,120-SHIELD_COST);
assert.equal(shieldState.streakShields,1);
assert.equal(reconcileStreakShields(shieldState,'2026-12-04'),1);
assert.equal(shieldState.shieldedDays['2026-12-03'],true);
assert.equal(shieldState.streakShields,0);
assert.equal(streakInfo(shieldState.playedDays,'2026-12-04',shieldState.shieldedDays).current,3);
// Do not waste 1 shield on a 3-day gap where streak cannot be saved
const gapState={coins:100,streakShields:1,playedDays:{'2026-12-01':true},shieldedDays:{}};
assert.equal(reconcileStreakShields(gapState,'2026-12-05'),0);
assert.equal(gapState.streakShields,1);
// Respect MAX_SHIELDS cap
gapState.coins=500;
assert.equal(buyStreakShield(gapState).ok,true);
assert.equal(buyStreakShield(gapState).ok,true);
assert.equal(gapState.streakShields,MAX_SHIELDS);
assert.equal(buyStreakShield(gapState).reason,'max');
console.log('Streak Shield purchase, auto-protection, gap guard and cap passed.');
// Verify combined 3-hint pool across levels and Watch-Ad gate when empty
const {computeHint:checkHint}=await import('./dist/controller.js');
api.state.hintBalance=3;
api.startGame('adventure',sample);
assert.equal(checkHint(api.game,api.state,false).valid,true);
assert.equal(api.state.hintBalance,2);
api.startGame('adventure',sample);
assert.equal(checkHint(api.game,api.state,false).valid,true);
assert.equal(checkHint(api.game,api.state,false).valid,true);
assert.equal(api.state.hintBalance,0);
const blockedHint=checkHint(api.game,api.state,false);
assert.equal(blockedHint.valid,false);
assert.equal(blockedHint.needAd,true);
api.state.hintBalance=3;
console.log('Combined 3-hint pool and Watch-Ad gate passed.');
const {canRecoverStreak}=await import('./dist/streak.js');
assert.equal(canRecoverStreak({'2026-12-03':true},{},'2026-12-05').canRecover,true);
assert.equal(canRecoverStreak({'2026-12-03':true},{},'2026-12-05').missedDay,'2026-12-04');
assert.equal(canRecoverStreak({'2026-12-02':true},{},'2026-12-05').canRecover,false);
const {shouldTriggerInterstitial,applyStorePack}=await import('./dist/ads.js');
const adState={adsRemoved:false,adCounter:0,coins:0,hintBalance:0,streakShields:0};
assert.equal(shouldTriggerInterstitial({mode:'daily',id:0},adState),false);
assert.equal(shouldTriggerInterstitial({mode:'adventure',id:5},adState),false);
assert.equal(shouldTriggerInterstitial({mode:'adventure',id:6},adState),false);
assert.equal(shouldTriggerInterstitial({mode:'adventure',id:7},adState),false);
assert.equal(shouldTriggerInterstitial({mode:'adventure',id:8},adState),true);
assert.equal(adState.adCounter,0);
const packRes=applyStorePack('starter',adState);
assert.equal(packRes.ok,true);
assert.equal(adState.coins,500);
assert.equal(adState.hintBalance,25);
assert.equal(adState.streakShields,3);
assert.equal(adState.adsRemoved,true);
assert.equal(shouldTriggerInterstitial({mode:'adventure',id:12},adState),false);
assert.equal(applyStorePack('remove_ads',adState).reason,'already_owned');
console.log('Streak recovery, controlled interstitials and Store packs passed.');

// Verify Settings subpages, legacy migration, multi-profile switching/deletion, quiet hours & central config
const {migrateState,createLocalProfile,switchLocalProfile,deleteLocalProfile}=await import('./dist/profiles.js');
const {effectiveReminderTime}=await import('./dist/settings-ui.js');
const {missingReleaseFields}=await import('./dist/config.js');
const legacy={experience:'Pro',stars:{1:3,2:2},coins:75,days:{'2026-12-01':{stars:3,moves:4}},settings:{largeText:true}};
const migrated=migrateState(legacy,'2026-12-05',false);
assert.equal(migrated.schemaVersion,2);
assert.equal(migrated.stars[1],3);
assert.equal(migrated.coins,75);
assert.equal(migrated.playedDays['2026-12-01'],true);
assert.equal(migrated.player.joinedAt,'2026-12-05');
assert.equal(migrated.settings.fontScale,1.15);
const emptyExpSave=migrateState({experience:'Beginner',stars:{}},'2026-12-05',false);
assert.equal(emptyExpSave.player.onboardingDone,false);
const p2=createLocalProfile(migrated,{name:'Kid Two',ageGroup:'kids',avatar:'tree',profilePreset:'kids'},'2026-12-05',false);
assert.equal(Object.keys(migrated.stars).length,0);
assert.equal(migrated.settings.relaxedMode,true);
assert(switchLocalProfile(migrated,'p1','2026-12-05',false));
assert.equal(migrated.stars[1],3);
assert(deleteLocalProfile(migrated,p2,'2026-12-05',false));
assert.equal(deleteLocalProfile(migrated,'p1','2026-12-05',false),false);

for(const sub of [null,'profile','preferences','gameplay','notifications','accessibility','privacy','help','about']){
 api.action(sub?'setSub:'+sub:'settings');
 assert(element('#main').innerHTML.length>100,'Empty settings view: '+sub);
}
assert.equal(effectiveReminderTime({quietEnabled:true,quietStart:'22:00',quietEnd:'07:00',notifTime:'23:15'}).time,'07:00');
assert.equal(effectiveReminderTime({quietEnabled:true,quietStart:'22:00',quietEnd:'07:00',notifTime:'10:30'}).shifted,false);
api.state.stars[50]=3;const keepStar=api.state.stars[50];
api.state.settings.relaxedMode=true;api.state.settings.smartHints=false;
api.action('resetSettingsDo');
assert.equal(api.state.settings.relaxedMode,false);
assert.equal(api.state.stars[50],keepStar);
assert(missingReleaseFields().includes('Developer supportEmail'));
api.action('setSub:privacy');
assert.doesNotMatch(element('#main').innerHTML,/resetConfirm|deleteAllConfirm|clearCacheConfirm|Restore backup/);
api.action('resetProgress');
assert.equal(api.state.stars[50],keepStar);

// Verify DOB age derivation, editable age and name, interactive tour & smart streak notifications
const {sanitizeBackupPayload}=await import('./dist/profiles.js');
const poisoned=JSON.parse('{"stars":{"1":3},"coins":-50,"__proto__":{"polluted":true},"settings":{"fontScale":99,"effectsVolume":-10}}');
const cleaned=sanitizeBackupPayload(poisoned);
assert.equal(cleaned.coins,0);
assert.equal(Object.hasOwn(cleaned,'__proto__'),false);
assert.equal(({}).polluted,undefined);
assert.equal(cleaned.settings.fontScale,1.5);
assert.equal(cleaned.settings.effectsVolume,0);
assert.equal(sanitizeBackupPayload({stars:[1,2]}),null);

const {ageFromDob,ageGroupFromAge,buildNotificationPlan}=await import('./dist/notifications.js');
assert.equal(ageFromDob('2016-05-01',new Date('2026-12-05')),10);
assert.equal(ageGroupFromAge(10),'kids');
assert.equal(ageGroupFromAge(15),'teen');
assert.equal(ageGroupFromAge(30),'adult');
assert.equal(ageGroupFromAge(65),'senior');
assert.equal(ageFromDob('2026-01-01',new Date('2026-12-05')),null);

api.state.experience='Beginner';
api.state.player.name='Raghav';api.state.player.nameLocked=true;api.state.player.ageGroup='adult';api.state.player.ageGroupChanged=false;api.state.player.tourDone=false;
api.home();assert.match(element('#main').innerHTML,/id="appTour"/);
api.action('tourNext');assert.match(element('#main').innerHTML,/2\/4/);
api.action('tourFinish');assert.equal(api.state.player.tourDone,true);
api.action('replayTour');assert.equal(api.state.player.tourDone,false);
api.action('setSub:profile');
assert.doesNotMatch(element('#main').innerHTML,/id="playerName"[^>]*readonly/);
api.action('age:senior');

assert.equal(api.state.player.ageGroup,'senior');

api.action('age:kids');
assert.equal(api.state.player.ageGroup,'kids');

const planPending=buildNotificationPlan({
 state:{player:{name:'Raghav'},settings:{notifDaily:true,notifStreakSaver:true,notifTime:'23:10',quietEnabled:true,quietStart:'22:00',quietEnd:'07:00'}},
 todaySolved:false,streakCount:5,focusName:'Number logic',hardestMech:'Arrow Alley',rank:'Puzzle Explorer',now:new Date('2026-12-05T10:00:00')
});
assert.equal(planPending.effectiveTime,'07:00');
assert(planPending.notifications.some(n=>n.id===103 && /5-day streak/.test(n.title)));
assert(planPending.notifications.some(n=>n.id===104 && /Arrow Alley/.test(n.body)));
const planSolved=buildNotificationPlan({
 state:{player:{name:'Raghav'},settings:{notifDaily:true,notifStreakSaver:true,notifTime:'09:00',quietEnabled:false}},
 todaySolved:true,streakCount:6,focusName:'Number logic',now:new Date('2026-12-05T10:00:00')
});
assert.equal(planSolved.notifications.some(n=>n.id===103),false);

// Security & economy loophole regressions
api.state.settings.tutorial=false;
const coinsBeforeWorkout=api.state.coins;
api.action('workout:0');await solve();
const coinsAfterFirstWorkout=api.state.coins;
assert(coinsAfterFirstWorkout>coinsBeforeWorkout);
api.action('workout:0');await solve();
assert.equal(api.state.coins,coinsAfterFirstWorkout,'Replaying completed workout step must not farm coins');

delete api.state.unlockedThemes.midnight;
delete api.state.unlockedThemes.neon;
api.state.settings.appearance='light';
api.action('appearance:dark');
assert.equal(api.state.theme,'midnight');
assert.equal(api.state.settings.appearance,'dark','Dark appearance is available to new players');

api.configure('practice',0,0);api.setup.difficulty=3;api.setup.guided=false;api.begin();
assert.equal(api.game.difficulty,3,'Practice must strictly respect explicit Advanced difficulty');
api.configure('endless',-1);api.setup.difficulty=1;api.begin();
assert.equal(api.game.difficulty,1,'Beginner Endless Round 1 must start at Beginner difficulty');
api.configure('endless',-1);api.setup.difficulty=2;api.begin();assert.equal(api.game.puzzle.rule,'crossSums');await solve();
api.action('another');assert.notEqual(api.game.mechanic,'expert','Endless mixed Round 2 must advance instead of locking into Expert Cross Sums');
api.action('setSub:gameplay');assert.doesNotMatch(element('#main').innerHTML,/Auto-save &amp; resume/);

api.state.coins=40;api.state.hintBalance=1;api.action('buyHintCoins');
assert.equal(api.state.coins,20);assert.equal(api.state.hintBalance,3);

const coinsBeforeStore=api.state.coins;
api.action('buyPack:starter');
assert.equal(api.state.coins,coinsBeforeStore,'Unconfigured Play Billing must not grant free store packs');

const {showRewardedAd}=await import('./dist/ads.js');
const adRes=await showRewardedAd({adUnitId:''});
assert.equal(adRes.rewarded,false);
assert.equal(adRes.unavailable,true);

api.state.profile='kids';
api.action('openStore');
assert.match(api.dialog.innerHTML,/Ask a Parent or Guardian/);
api.state.profile='learner';

// Verify Aptitude Study Hub, 25 chapters, 75 levels (3 tiers/chapter), SVG diagrams, dynamic drills, mixed quiz, Mind DNA links & validation
const {aptitudeChapters,aptitudePillars,levelTiers,aptitudeSummary,chapterDiagram,isLevelUnlocked,starsForDrill,buildChapterDrill,buildLevelDrill,buildMixedAptitudeQuiz}=await import('./dist/aptitude.js');
const {validatePlayerName}=await import('./dist/profiles.js');
const {mechanics}=await import('./dist/engine.js');
assert.equal(aptitudePillars.length,4);
assert.equal(levelTiers.length,3);
assert.equal(aptitudeChapters.length,25);
for(const ch of aptitudeChapters){
 assert(ch.concept.length>=2 && ch.keyIdea && ch.trap,'Concept/trap missing for '+ch.id);
 assert(chapterDiagram(ch.id).includes('<svg'),'Missing SVG diagram for '+ch.id);
 assert(ch.formulas.length>=1,'Formulas missing for '+ch.id);
 assert(ch.examples.length>=2,'Examples missing for '+ch.id);
 assert.equal(buildChapterDrill(ch.id,0).length,5,'Expected 5 base drills for '+ch.id);
 for(const tier of [1,2,3]){
  assert.equal(ch.levels[tier].length,5,'Expected 5 drills at tier '+tier+' for '+ch.id);
  for(const attempt of [0,1,2]){
   const set=buildLevelDrill(ch.id,tier,attempt);
   assert.equal(set.length,5);
   for(const q of set){
    assert.equal(q.choices.length,4);
    assert(q.ans>=0 && q.ans<4);
    assert(q.explain.length>10);
   }
  }
 }
 if(ch.practiceLink){
  assert(mechanics[ch.practiceLink.world]?.[ch.practiceLink.mechanic],'Invalid practiceLink in '+ch.id);
 }
}
assert.equal(isLevelUnlocked({},'percentages',1),true);
assert.equal(isLevelUnlocked({},'percentages',2),false);
assert.equal(isLevelUnlocked({},'percentages',3),false);
assert.equal(isLevelUnlocked({aptitude:{levels:{'percentages:1':{best:4,stars:2}}}},'percentages',2),true);
assert.equal(isLevelUnlocked({aptitude:{levels:{'percentages:1':{best:4,stars:2}}}},'percentages',3),false);
assert.equal(isLevelUnlocked({aptitude:{levels:{'percentages:1':{best:4,stars:2},'percentages:2':{best:3,stars:1}}}},'percentages',3),true);
assert.equal(starsForDrill(5),3);
assert.equal(starsForDrill(4),2);
assert.equal(starsForDrill(3),1);
assert.equal(starsForDrill(2),0);

for(const ch of aptitudeChapters){
 for(const tier of [1,2,3]){
  const originals=new Map(ch.levels[tier].map(q=>[q.q,q.choices[q.ans]]));
  for(let attempt=1;attempt<=12;attempt++){
   const retry=buildLevelDrill(ch.id,tier,attempt);
   assert.equal(retry.length,5);
   for(const q of retry){
    assert.equal(new Set(q.choices).size,4);
    if(originals.has(q.q))assert.equal(q.choices[q.ans],originals.get(q.q));
    if(tier===3)assert(originals.has(q.q),'Speed retry lost its level-specific question');
   }
  }
 }
}
const mixed=buildMixedAptitudeQuiz(123);
assert.equal(new Set(mixed.map(q=>q.chapterId)).size,5);
assert.equal(mixed.length,5);
assert(mixed.every(q=>q.choices.length===4 && q.ans>=0 && q.ans<4 && q.topicTitle));

assert.equal(validatePlayerName('!').ok,false);
assert.equal(validatePlayerName('a').ok,false);
assert.equal(validatePlayerName('  Asha  ').clean,'Asha');

// Verify invalid DOB & invalid name validation during onboarding
api.action('replayOnboardingDo');
api.state.player.nameLocked=false;
api.state.player.name='!!';
api.action('onbNext');
assert.match(element('#main').innerHTML,/Step 1 of 4/);
assert.match(element('#main').innerHTML,/class="fieldError"/);
api.state.player.name='Asha';
api.state.player.dobRaw='2099-01-01';
api.action('onbNext');
assert.match(element('#main').innerHTML,/Step 1 of 4/);
assert.match(element('#main').innerHTML,/valid birth date/);
delete api.state.player.dobRaw;
api.action('onbNext');
assert.match(element('#main').innerHTML,/Step 2 of 4/);
api.state.player.learningGoal='aptitude';
api.action('onbNext');
assert.match(element('#main').innerHTML,/Step 3 of 4/);
api.state.player.pendingExp='Intermediate';
api.action('startAt:chapters');
api.action('onbNext');
assert.match(element('#main').innerHTML,/Aptitude Chapters/);
api.action('onbFinish');
api.action('onbEnterHub');
assert.match(element('#main').innerHTML,/Aptitude &amp; Formulas/);

// Verify Syllabus, Formula Sheet, Saved tabs, Chapter Reader (SVG + Callouts + Examples + 3-tier levels)
api.action('learnTab:formulas');
assert.match(element('#main').innerHTML,/formulaRuleRow/);
assert.match(element('#main').innerHTML,/refTable/);
api.action('learnFilter:quant');
assert.match(element('#main').innerHTML,/Percentages/);
api.action('toggleBookmark:percentages');
api.action('learnFilter:saved');
assert.match(element('#main').innerHTML,/Percentages/);
api.action('chapter:percentages');
assert.match(element('#main').innerHTML,/lessonSvg/);
assert.match(element('#main').innerHTML,/Changing the base/);
assert.match(element('#main').innerHTML,/Formulas &amp; Shortcuts/);
assert.match(element('#main').innerHTML,/Worked Examples/);
assert.match(element('#main').innerHTML,/levelTierGrid/);
assert.match(element('#main').innerHTML,/Level 1/);
assert.match(element('#main').innerHTML,/Level 2/);
assert.match(element('#main').innerHTML,/Level 3/);
assert.match(element('#main').innerHTML,/Practice This Topic/);
assert.equal(aptitudeSummary(api.state).readCount,1);
assert.equal(aptitudeSummary(api.state).totalLevels,75);
assert.equal(aptitudeSummary(api.state).maxStars,225);

// Pass Level 1 (+10 coins, 3 stars) -> unlocks Level 2; retrying must not farm coins
const coinsBeforeDrill=api.state.coins;
api.action('startDrill:percentages:1');
for(const q of api.drillSession.questions){
 api.action('drillAns:'+q.ans);
 api.action('drillNext');
}
assert.match(element('#main').innerHTML,/5 \/ 5 \(100%\)/);
assert.match(element('#main').innerHTML,/drillStatsRow/);
assert.equal(api.state.coins,coinsBeforeDrill+10,'First passing Level 1 drill should award +10 coins');
assert.equal(aptitudeSummary(api.state).levelsCleared,1);
assert.equal(aptitudeSummary(api.state).starsEarned,3);

api.action('startDrill:percentages:1');
for(const q of api.drillSession.questions){
 api.action('drillAns:'+q.ans);
 api.action('drillNext');
}
assert.equal(api.state.coins,coinsBeforeDrill+10,'Retrying passed Level 1 drill must not award repeat coins');

// Pass Level 2 (+15 coins, 3 stars) -> unlocks Level 3
api.action('startDrill:percentages:2');
for(const q of api.drillSession.questions){
 api.action('drillAns:'+q.ans);
 api.action('drillNext');
}
assert.equal(api.state.coins,coinsBeforeDrill+25,'First passing Level 2 drill should award +15 coins');
assert.equal(aptitudeSummary(api.state).levelsCleared,2);

// Start Level 3 (timed 4-minute speed drill when relaxedMode is off, +25 coins on pass)
api.state.settings.relaxedMode=false;
api.action('startDrill:percentages:3');
assert.equal(api.drillSession.timed,true,'Level 3 drill must enable timer');
assert.equal(api.drillSession.parSec,240,'Level 3 drill must use 240s par timer');
for(const q of api.drillSession.questions){
 api.action('drillAns:'+q.ans);
 api.action('drillNext');
}
assert.equal(api.state.coins,coinsBeforeDrill+50,'First passing Level 3 drill should award +25 coins');
assert.equal(aptitudeSummary(api.state).levelsCleared,3);
assert.equal(aptitudeSummary(api.state).starsEarned,9);

// Mixed 5-Q Quiz works across pillars
api.action('startMixedQuiz');
for(const q of api.drillSession.questions){
 api.action('drillAns:'+q.ans);
 api.action('drillNext');
}
assert.match(element('#main').innerHTML,/Mixed Aptitude Quiz/);

// Mind DNA progress view includes Read CTA alongside Practice CTA and Aptitude stats
api.action('achievements');
assert.match(element('#main').innerHTML,/Read: /);
assert.match(element('#main').innerHTML,/Aptitude levels/);

// Play keeps puzzles visible for every learning focus
api.action('home');
const homeHtml=element('#main').innerHTML;
assert.doesNotMatch(homeHtml,/class="studyBanner"/);
assert.match(homeHtml,/<h1>/);

// Backup sanitization validates aptitude levels & learningGoal
const aptBackup=sanitizeBackupPayload({stars:{1:3},player:{learningGoal:'invalid'},aptitude:{read:{percentages:1},bookmarks:{ratios:true},drills:{percentages:{best:99,attempts:2}},levels:{'percentages:1':{best:99,stars:9,attempts:3,bestSec:120}}}});
assert.equal(aptBackup.player.learningGoal,'balanced');
assert.equal(aptBackup.aptitude.read.percentages,true);
assert.equal(aptBackup.aptitude.drills.percentages.best,5);
assert.equal(aptBackup.aptitude.levels['percentages:1'].best,5);
assert.equal(aptBackup.aptitude.levels['percentages:1'].stars,3);

console.log('Settings subpages, legacy save migration, multi-profile isolation, quiet hours, editable profiles, app tour & streak alerts passed.');
console.log('Aptitude curriculum (25 chapters, 75 levels, 225 stars), SVG diagrams, dynamic drills, mixed quiz, form validation & Mind DNA study links passed.');
