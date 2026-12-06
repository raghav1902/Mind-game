import {recordDnaSolve,recordMistake} from './dna.js';
import {starsFor,supportsNotes,nextHole,nextIndex as nextPuzzleIndex,stepHintText,sampleSolution} from './rules.js';
import {pathStep,complexStep} from './late.js';

export {supportsNotes,nextHole,sampleSolution};

/**
 * Pure game-session controller for Mindfinity.
 * Owns board state transitions, hint progression, session snapshots, and completion scoring
 * without touching DOM, timers, audio, or browser storage.
 */



export function newBoard(p){
 return {tiles:[...p.tiles],route:p.kind==='path'?[p.tiles.indexOf('S')]:[],filled:[],notes:{},matched:[],open:[],selected:-1,moves:0};
}

export function computeElapsed(game,now=Date.now()){
 return game.elapsed+(game.paused||game.finished?0:now-game.start);
}

export function createGameSession(mode,entry,{setup,state,resume=false,now=Date.now()}){
 const game={
  mode,
  ...entry,
  board:newBoard(entry.puzzle),
  history:[],
  notesMode:false,
  hintStage:0,
  hints:0,
  errors:0,
  hint:'',
  mark:-1,
  flash:-1,
  busy:false,
  timed:mode==='endless'&&setup.timed&&!state.settings.relaxedMode,
  elapsed:0,
  start:now,
  paused:false,
  finished:false,
  guided:mode==='practice'&&setup.guided
 };
 const shouldResume=resume&&!!state.settings.autoSave&&state.session?.id===entry.id;
 if(shouldResume){
  const snap=state.session;
  Object.assign(game,{
   board:{notes:{},...snap.board},
   history:snap.history||[],
   hints:snap.hints,
   hintStage:snap.hintStage||0,
   errors:snap.errors,
   elapsed:snap.elapsed
  });
  game.board.open=[];
 }
 return {game,resumed:shouldResume};
}

export function buildSessionSnapshot(game,now=Date.now()){
 const {id,board,history,hints,errors}=game;
 return {
  id,
  board:structuredClone(board),
  history:history.slice(-80),
  hints,
  hintStage:game.hintStage,
  errors,
  elapsed:computeElapsed(game,now)
 };
}

export function nextIndex(game){
 return nextPuzzleIndex(game.puzzle,game.board);
}

export function computeHint(game,state,free=false){
 const p=game.puzzle,b=game.board;
 const stage=free?(p.title==='Missing Numbers'?1:3):Math.min(3,(game.hintStage||0)+1);
 const index=stage>1||p.kind==='fill'||!state.settings.smartHints?nextIndex(game):undefined;
 const valid=Number.isInteger(index)&&index>=0;
 if(stage>1&&!valid){
  game.mark=-1;
  game.hint='Try Undo or Restart to return to a position with a suggested step.';
  return {valid:false,changedState:false};
 }
 if(!free){
  if(game.mode!=='practice'){
   const avail=state.hintBalance==null?3:Math.max(0,Math.floor(Number(state.hintBalance)||0));
   if(avail<=0)return {valid:false,needAd:true,changedState:false};
   state.hintBalance=avail-1;
  }
  game.hints++;
  game.hintStage=stage;
 }
 if(!state.settings.smartHints&&!free){
  game.mark=valid?index:-1;
  game.hint='Smart hints are off — look at the highlighted tile.';
 }else{
  game.mark=stage>1?index:-1;
  game.hint=stepHintText(p,b,index,stage);
 }
 return {valid:true,changedState:!free};
}

function recordHistory(game){
 game.history.push(structuredClone(game.board));
 if(game.history.length>100)game.history.shift();
 game.board.moves++;
 game.hintStage=0;
 game.mark=-1;
 game.hint='';
}

function clearPeerNotes(p,b,h,value){
 const holes=p.tiles.map((t,idx)=>t===null?idx:-1).filter(idx=>idx>=0);
 const pos=holes[h],r0=Math.floor(pos/p.columns),c0=pos%p.columns;
 const br=p.gridRule?.boxRows,bc=p.gridRule?.boxCols;
 holes.forEach((pIdx,oh)=>{
  const r1=Math.floor(pIdx/p.columns),c1=pIdx%p.columns;
  const sameBox=br&&bc&&Math.floor(r0/br)===Math.floor(r1/br)&&Math.floor(c0/bc)===Math.floor(c1/bc);
  if(b.notes[oh]&&(r0===r1||c0===c1||sameBox)){
   b.notes[oh]=b.notes[oh].filter(x=>x!==value);
   if(!b.notes[oh].length)delete b.notes[oh];
  }
 });
}

export function applyBoardMove(game,state,kind,i){
 const p=game.puzzle,b=game.board;
 let won=false;
 if(p.kind==='fill'){
  if(kind==='tile'){
   if(p.tiles[i]!==null)return {handled:false};
   const h=p.tiles.slice(0,i).filter(x=>x===null).length;
   if(b.filled[h]==null&&b.selected!==h){b.selected=h;game.hintStage=0;game.mark=-1;game.hint=''}
   return {handled:true,renderOnly:true};
  }
  if(kind!=='choice')return {handled:false};
  const h=b.selected>=0?b.selected:nextHole(p,b),value=p.choices[i];
  if(game.notesMode&&supportsNotes(p)&&b.filled[h]==null){
   game.history.push(structuredClone(b));
   if(game.history.length>100)game.history.shift();
   b.notes??={};
   const list=b.notes[h]?[...b.notes[h]]:[];
   const idx=list.indexOf(value);
   if(idx>=0)list.splice(idx,1);else list.push(value);
   if(list.length)b.notes[h]=list.sort((a,c)=>a.localeCompare(c,undefined,{numeric:true}));
   else delete b.notes[h];
   return {handled:true,noteUpdated:true};
  }
  if(value!==p.answer[h])return {handled:true,error:'Try another tile. '+p.clue};
  recordHistory(game);
  b.filled[h]=value;
  if(b.notes){
   delete b.notes[h];
   if(state.settings.autoClearNotes&&(p.gridRule||p.rule==='crossSums'))clearPeerNotes(p,b,h,value);
  }
  b.selected=-1;
  won=p.answer.every((v,j)=>b.filled[j]===v);
  return {handled:true,won};
 }
 if(kind!=='tile')return {handled:false};
 if(p.kind==='sequence'||p.kind==='memory'){
  if(i!==p.answer[b.route.length])return {handled:true,error:'Try that step again. '+p.clue};
  recordHistory(game);
  b.route.push(i);
  won=b.route.length===p.answer.length;
  return {handled:true,won};
 }
 if(p.kind==='pairs'){
  if(b.open.includes(i)||b.matched.includes(i))return {handled:false};
  recordHistory(game);
  b.open.push(i);
  if(b.open.length===2){
   if(b.tiles[b.open[0]]===b.tiles[i]){
    b.matched.push(...b.open);
    b.open=[];
    won=b.matched.length===b.tiles.length;
    return {handled:true,won};
   }
   return {handled:true,waitPairs:true};
  }
  return {handled:true,won:false};
 }
 if(p.kind==='path'){
  const next=pathStep(p,b.route,i);
  if(!next)return {handled:true,error:b.route.length-1>=p.limit?'Move limit reached. Undo a step or restart the maze.':'That move is blocked. '+p.clue};
  recordHistory(game);
  b.route=next;
  won=b.tiles[next.at(-1)]==='G';
  return {handled:true,won};
 }
 if(p.kind==='manipulate'){
  const changed=complexStep(p,{cells:b.tiles,selected:b.selected},i);
  if(!changed)return {handled:true,error:p.rule==='tangram'&&b.selected>=p.area?'Cannot place there — keep the piece inside the silhouette without overlapping.':p.clue};
  recordHistory(game);
  b.tiles=changed.board.cells;
  b.selected=changed.board.selected;
  won=changed.solved;
  return {handled:true,won};
 }
 if(p.kind==='rotate'){
  recordHistory(game);
  b.tiles[i]=String((Number(b.tiles[i])+1)%4);
  won=b.tiles.every((v,j)=>v===p.answer[j]);
  return {handled:true,won};
 }
 if(p.kind==='swap'||p.kind==='slide'){
  const j=p.kind==='slide'?b.tiles.indexOf(''):b.selected;
  if(p.kind==='swap'&&j<0){b.selected=i;return {handled:true,renderOnly:true}}
  if(i===j){b.selected=-1;return {handled:true,renderOnly:true}}
  if(p.kind==='slide'&&(Math.abs(i%p.columns-j%p.columns)+Math.abs(Math.floor(i/p.columns)-Math.floor(j/p.columns))!==1)){
   return {handled:true,error:'Choose a tile beside the empty space.'};
  }
  recordHistory(game);
  [b.tiles[i],b.tiles[j]]=[b.tiles[j],b.tiles[i]];
  b.selected=-1;
  won=b.tiles.every((v,j)=>v===p.answer[j]);
  return {handled:true,won};
 }
 return {handled:false};
}

export function completeGame(game,state,{today,defaultsStats,badges,unlockedFn,now=Date.now()}){
 game.elapsed=computeElapsed(game,now);
 game.finished=true;
 const stars=starsFor(game);
 let coins=0;
 const sec=Math.round(game.elapsed/1000);
 recordDnaSolve(state,{world:game.world,difficulty:game.difficulty||1,mode:game.mode,stars,hints:game.hints,errors:game.errors,sec,profile:state.profile||'learner',date:today});
 const masteredReview=recordMistake(state,{world:game.world,mechanic:game.mechanic,stars,hints:game.hints,errors:game.errors,mode:game.mode,date:today});
 if(game.mode==='adventure'){
  const previous=state.stars[game.id]||0;
  coins=Math.max(0,stars-previous)*5;
  state.stars[game.id]=Math.max(stars,previous);
  if(!game.hints)state.clean[game.id]=true;
  if(!previous&&game.id%100===0)coins+=100;
  state.last=unlockedFn();
  state.session=null;
 }
 if(game.mode==='daily'&&!state.days[game.date]){
  coins=25;
  state.days[game.date]={stars,moves:game.board.moves};
 }
 if(game.mode==='workout'){
  state.workout??={};
  const cur=state.workout[today]||{done:0,bonus:false};
  cur.done=Math.max(cur.done,game.workoutStep+1);
  if(cur.done>=3&&!cur.bonus){cur.bonus=true;coins+=30}else coins+=5;
  state.workout[today]=cur;
 }
 if(game.mode==='practice')state.practice++;
 state.stats??={...defaultsStats};
 state.stats.solved=(state.stats.solved||0)+1;
 state.stats.totalTime=(state.stats.totalTime||0)+sec;
 if(game.mode!=='practice'&&stars===3)state.stats.bestTime=state.stats.bestTime==null?sec:Math.min(state.stats.bestTime,sec);
 if(game.mode==='endless')state.stats.endless=(state.stats.endless||0)+1;
 if(game.mode==='daily')state.stats.daily=(state.stats.daily||0)+1;
 const firstToday=!state.playedDays[today];
 state.playedDays[today]=true;
 state.dailySolved??={};
 state.dailySolved[today]=(state.dailySolved[today]||0)+1;
 const earned=[];
 for(const [name,,goal,value,,reward=15] of badges){
  if(value()>=goal&&!state.badges[name]){state.badges[name]=true;coins+=reward;earned.push(name)}
 }
 state.coins+=coins;
 return {stars,coins,sec,masteredReview,firstToday,earned};
}
