const rotateSymbols = ['↑','→','↓','←'];
const marks = ['●','◆','▲','■','★','✚','⬟','✦','♥','☾','♣','⬢'];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const mechanics = [
 ['Mirror Studio','Quarter Turns','Silhouette Pairs','Mosaic Tiles','Compass Rose','Folded Paper','Shape Workshop','Tangram Atelier'],
 ['Domino Trail','Circuit Tracing','Pipe Workshop','Waypoint Network','Signal Chain','One-Way Links','Paired Trails','Flow Circuit','Single Stroke'],
 ['Garden Maze','Move Budget','Portal Crossing','Key Keeper','Ice Passage','Arrow Alley'],
 ['Sliding Mosaic','Number Line','Stack Unwind','Colour Shelves','Tile Exchange','Rack Sort','Water Sort','Tower Sort','Block Escape'],
 ['Mirror Cipher','Locked Passage','Alternating Signal','Twisted Mosaic','Portal Relay','Compass Cipher'],
 ['Missing Letter','Word Scramble','Opposite Match','Synonym Pairs','Word Chain','Alphabet Order'],
 ['Odd One Out','Clock & Time','Fraction Match','Stroop Focus','Quick Count','Change Maker']
];
function random(seed){
 let x=seed>>>0;
 return n=>{x=(x+0x6d2b79f5)>>>0;let z=Math.imul(x^(x>>>15),1|x);z^=z+Math.imul(z^(z>>>7),61|z);return Math.floor(n*((z^(z>>>14))>>>0)/4294967296)};
}
function shuffled(items,r){
 const out=items.slice();
 for(let i=out.length-1;i>0;i--){const j=r(i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
const indices=n=>Array.from({length:n},(_,i)=>i);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function neighbors(i,w,n){
 const a=[];
 if(i>=w)a.push(i-w);if(i%w<w-1&&i+1<n)a.push(i+1);if(i+w<n)a.push(i+w);if(i%w)a.push(i-1);
 return a;
}
function arrowBetween(a,b,w){return rotateSymbols[[ -w,1,w,-1 ].indexOf(b-a)]}
function fill(grid,cols,holes,choices,objective,explanation,clue,rule){
 const tiles=grid.slice(),answer=[];
 holes.sort((a,b)=>a-b).forEach(i=>{answer.push(tiles[i]);tiles[i]=null});
 return {kind:'fill',tiles,columns:cols,answer,choices,objective,explanation,clue,rule};
}
function mirror(r,d,fold=false,cipher=false){
 const w=d+3,h=d+2,half=Math.ceil(w/2),sym=shuffled(marks,r).slice(0,3+d);
 const grid=Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<half;x++){
  const j=r(sym.length);grid[y*w+x]=sym[j];
  grid[(fold?h-1-y:y)*w+(w-1-x)]=cipher?sym[(j+1)%sym.length]:sym[j];
 }
 // A half-turn uses independent pairs with one fixed representative each.
 if(fold)for(let i=0;i<Math.ceil(grid.length/2);i++)grid[grid.length-1-i]=grid[i];
 const options=indices(grid.length).filter(i=>fold?i>=Math.ceil(grid.length/2):i%w>=half);
 const rule=fold?'halfTurn':cipher?'cipher':'mirror';
 const objective=fold?'Fill the gaps so the mosaic looks identical after a half turn.':cipher?'Reflect each left tile, then advance it one symbol along the repeating key '+sym.join(' → ')+'.':'Complete the right half by reflecting the left half.';
 return fill(grid,w,shuffled(options,r).slice(0,2+d),sym,objective,fold?'Opposite positions share a symbol.':cipher?'The opposite tile determines a symbol, and the key advances it once.':'Both sides match at equal distances from the middle.',fold?'Count the same distance from the opposite corner.':'Start with the tile directly opposite the first gap.',rule);
}
function compass(r,d,cipher=false){
 const w=3+d,h=2+d,start=r(4),step=1+r(3),rise=1+r(3);
 const grid=indices(w*h).map(i=>rotateSymbols[(start+(i%w)*step+Math.floor(i/w)*rise)%4]);
 const dirs=n=>['zero','one','two','three'][n];
 const obj='Across each row, turn '+dirs(step)+' quarter-turn'+(step===1?'':'s')+' clockwise per tile. '+(cipher?'Each row also starts '+dirs(rise)+' quarter-turns after the previous row.':'Fill each missing arrow.');
 return fill(grid,w,shuffled(indices(grid.length).filter(i=>i%w>0),r).slice(0,1+2*d),rotateSymbols,obj,'A quarter-turn moves clockwise through ↑ → ↓ ←.','Count forward around a compass from the first arrow in the row.',{type:'compass',step,rise,start});
}
function silhouette(r,d){
 const set=shuffled(marks,r).slice(0,d+3),grid=set.flatMap(v=>[v,v]);
 const holes=indices(set.length).map(i=>2*i+1);
 return fill(grid,2,holes,shuffled(set,r),'Match each silhouette to the shape immediately on its left.','Each row contains two matching silhouettes.','Compare outlines and count corners.','pair');
}
function rearrange(r,d,kind,type){
 const w=kind==='slide'?(d===3?4:3):(d===1?3:4);
 const rows=kind==='slide'?3:(d===3?4:3);
 const n=w*rows;
 let target;
 if(type==='shelves')target=shuffled(marks,r).slice(0,rows).flatMap(x=>Array(w).fill(x));
 else if(type==='numbers'){const a=r(35),s=1+r(5);target=indices(n).map(i=>String(a+i*s))}
 else if(type==='rack')target=shuffled([...alphabet],r).slice(0,n).sort();
 else target=shuffled(marks.concat([...alphabet]),r).slice(0,n);
 if(kind==='slide')target[n-1]='';
 const tiles=target.slice();let prev=-1;
 const steps=kind==='slide'?6+d*6:4+d*4;
 for(let i=0;i<steps||same(tiles,target);i++){
  const a=kind==='slide'?tiles.indexOf(''):r(n);
  const adjacent=neighbors(a,w,n).filter(j=>j!==prev);
  const b=kind==='slide'?adjacent[r(adjacent.length)]:r(n);
  [tiles[a],tiles[b]]=[tiles[b],tiles[a]];prev=a;
 }
 const objective=kind==='slide'?'Slide a neighbouring tile into the empty space to rebuild the target.':type==='shelves'?'Group matching symbols into the shelves shown in the target.':type==='numbers'?'Swap tiles to arrange the numbers from smallest to largest.':type==='rack'?'Swap letters to put the rack in alphabetical order.':'Swap two tiles at a time to rebuild the target mosaic.';
 return {kind,tiles,columns:w,answer:target,choices:[],objective,explanation:kind==='slide'?'Move the empty space around each misplaced tile to bring it into position.':'Each swap can place at least one symbol in its target cell.',clue:kind==='slide'?'Work from the top row down. The empty space must touch the tile you slide.':'Find the first misplaced tile and locate its match.'};
}
function ordered(r,d,type){
 const n=d+3,letters=shuffled([...alphabet],r).slice(0,n+1),symbols=shuffled(marks,r).slice(0,n+1);
 let ordered,objective,explanation;
 if(type==='stack'){
  ordered=letters.slice(0,n).map((v,i)=>v+' · '+(n-i));
  objective='Unstack the tiles from the highest layer down to layer 1.';explanation='Only the top remaining layer can be removed next.';
 }else if(type==='alternate'){
  const base=r(20)+1;
  ordered=indices(n+2).map(i=>(i%2?'◆':'●')+' '+(base+Math.floor(i/2)));
  objective='Tap each number from lowest to highest, choosing ● before ◆ whenever both appear.';explanation='Numbers increase in pairs. The round tile goes first in each pair.';
 }else{
  const route=type==='signal'?symbols:letters;
  ordered=indices(n).map(i=>route[i]+' → '+route[i+1]);
  objective='Start at '+route[0]+'. Tap each link whose left end matches the previous right end until you reach '+route[n]+'.';
  explanation='Adjacent links share an endpoint and every link is used once.';
 }
 const tiles=shuffled(ordered,r);
 return {kind:'sequence',tiles,columns:Math.min(3,n),answer:ordered.map(v=>tiles.indexOf(v)),choices:[],objective,explanation,clue:type==='stack'?'Find the largest remaining layer number.':type==='alternate'?'Look for the next smallest number, checking its symbol.':'Track the symbol at the right end of your last link.',rule:type};
}
function twists(r,d,type){
 const w=d+2,h=d+1;
 const answer=indices(w*h).map(()=>String(r(4))),tiles=answer.map(v=>String((Number(v)+r(4))%4));
 if(same(tiles,answer))tiles[0]=String((Number(tiles[0])+1)%4);
 return {kind:'rotate',columns:w,tiles,answer,choices:[],objective:'Turn the '+(type==='pipe'?'pipe elbows':'tiles')+' clockwise to match each orientation in the target.',explanation:'Four quarter-turns bring a tile back to its starting orientation.',clue:'Compare the first mismatched tile with the corresponding target cell.',glyphs:type==='pipe'?['└','┌','┐','┘']:rotateSymbols};
}
function maze(r,d,type){
 const w=5+2*d,tiles=Array(w*w).fill('#'),cells=[];
 for(let y=1;y<w-1;y+=2)for(let x=1;x<w-1;x+=2)cells.push(y*w+x);
 const start=cells[r(cells.length)],stack=[start];tiles[start]='·';
 while(stack.length){
  const a=stack.at(-1);
  const next=[a-2*w,a+2*w,a-2,a+2].filter(b=>cells.includes(b)&&tiles[b]==='#'&&(Math.abs(b-a)===2*w||Math.floor(a/w)===Math.floor(b/w)));
  if(next.length){const b=next[r(next.length)];tiles[(a+b)/2]=tiles[b]='·';stack.push(b)}else stack.pop();
 }
 let queue=[start],parent=new Map([[start,-1]]);
 for(let j=0;j<queue.length;j++)for(const b of neighbors(queue[j],w,tiles.length))if(tiles[b]!=='#'&&!parent.has(b)){parent.set(b,queue[j]);queue.push(b)}
 const goal=queue.at(-1),trail=[];for(let i=goal;i>=0;i=parent.get(i))trail.unshift(i);
 const usedTrail=new Set([0,trail.length-1]);
 const pickTrail=f=>{
  let idx=Math.max(1,Math.min(trail.length-2,Math.floor(trail.length*f)));
  while(usedTrail.has(idx)&&idx<trail.length-1)idx++;
  if(usedTrail.has(idx))for(let k=1;k<trail.length-1;k++)if(!usedTrail.has(k)){idx=k;break;}
  usedTrail.add(idx);
  return trail[idx];
 };
 const desc={classic:'Find a path from S to G.',budget:'Reach G from S within the move budget.',portal:'Step onto P to warp to the other P, then reach G.',key:'Pick up K before passing the locked door D. Reach G.',ice:'Step onto ice (~) to slide straight through adjacent ice until you reach dry ground or a wall. Reach G.',arrows:'Leave an arrow tile only in the direction it points. Reach G.',gates:'Visit the numbered checkpoints in order before reaching G.',relay:'Use P to warp across the maze. Visit checkpoints 1 and 2 in order, then reach G.',locked:'Pick up K, pass D and visit checkpoint 1 before reaching G.'};
 tiles[start]='S';tiles[goal]='G';
 if(type==='key'||type==='locked'){tiles[pickTrail(.23)]='K';tiles[pickTrail(.65)]='D'}
 if(type==='locked')tiles[pickTrail(.82)]='1';
 if(type==='portal'||type==='relay'){tiles[pickTrail(.33)]='P';tiles[pickTrail(.64)]='P'}
 if(type==='gates'||type==='relay'){tiles[pickTrail(.15)]='1';tiles[pickTrail(.83)]='2'}
 if(type==='arrows')for(let i=2;i<trail.length-1;i+=3)tiles[trail[i]]=arrowBetween(trail[i],trail[i+1],w);
 if(type==='ice'){
  let iced=0;
  for(let i=1;i<trail.length-1;i++)if(trail[i+1]-trail[i]===trail[i]-trail[i-1]&&(iced<2||r(3)!==0)){tiles[trail[i]]='~';iced++;}
 }
 const p={kind:'path',columns:w,tiles,answer:[],choices:[],objective:desc[type],rule:type,explanation:desc[type],clue:type==='portal'||type==='relay'?'Find the first portal on the route from S.':type==='key'||type==='locked'?'Trace a route to the key first.':'Trace backwards from the goal to find the right corridor.'};
 if(type==='budget'){p.limit=trail.length-1;p.objective+=' You have '+p.limit+' moves.'}
 p.answer=solvePath(p,[start])||[];
 return p;
}
function transition(p,from,b,state){
 const tiles=p.tiles,v=tiles[b];
 if(!neighbors(from,p.columns,tiles.length).includes(b)||v==='#')return null;
 if(rotateSymbols.includes(tiles[from])&&tiles[from]!==arrowBetween(from,b,p.columns))return null;
 if(v==='D'&&!state.key)return null;
 let dest=b;
 if(v==='P')dest=tiles.findIndex((s,i)=>s==='P'&&i!==b);
 if(v==='~'){
  const dir=b-from;
  while(tiles[dest]==='~'&&neighbors(dest,p.columns,tiles.length).includes(dest+dir)&&tiles[dest+dir]!=='#')dest+=dir;
 }
 const token=tiles[dest],num=Number(token);
 if(num>state.gate+1||token==='G'&&tiles.includes(String(state.gate+1)))return null;
 return {dest,key:state.key||token==='K',gate:num>0?Math.max(state.gate,num):state.gate};
}
function stateOf(p,route){return {key:route.some(i=>p.tiles[i]==='K'),gate:Math.max(0,...route.map(i=>Number(p.tiles[i])||0))}}
export function pathStep(p,route,b){
 if(route.length-1>=p.limit)return null;
 const next=transition(p,route.at(-1),b,stateOf(p,route));
 return next?route.concat(next.dest):null;
}
export function solvePath(p,route){
 const w=p.columns,start=route.at(-1),initial={dest:start,...stateOf(p,route),prev:-1,depth:route.length-1};
 const queue=[initial],visited=new Set();
 for(let j=0;j<queue.length;j++){
  const s=queue[j];
  if(p.tiles[s.dest]==='G'){const tail=[];for(let k=j;queue[k].prev!==-1;k=queue[k].prev)tail.push(queue[k].dest);return route.concat(tail.reverse())}
  if(s.depth>=p.limit)continue;
  for(const b of neighbors(s.dest,w,p.tiles.length)){
   const next=transition(p,s.dest,b,s);if(!next)continue;
   const id=next.dest+'/'+next.key+'/'+next.gate;
   if(!visited.has(id)){visited.add(id);queue.push({...next,prev:j,depth:s.depth+1})}
  }
 }
 return null;
}
export function generate(world,mechanic,d,seed){
 const r=random(seed);
 const sets=[
  [()=>mirror(r,d),()=>twists(r,d,'turn'),()=>silhouette(r,d),()=>rearrange(r,d,'swap','shape'),()=>compass(r,d),()=>mirror(r,d,true),()=>polyomino(r,d),()=>tangram(r,d)],
  [()=>ordered(r,d,'domino'),()=>maze(r,d,'classic'),()=>twists(r,d,'pipe'),()=>maze(r,d,'gates'),()=>ordered(r,d,'signal'),()=>maze(r,d,'arrows'),()=>pairedPaths(r,d),()=>pipes(r,d),()=>stroke(r,d)],
  ['classic','budget','portal','key','ice','arrows'].map(t=>()=>maze(r,d,t)),
  [()=>rearrange(r,d,'slide','shape'),()=>rearrange(r,d,'swap','numbers'),()=>ordered(r,d,'stack'),()=>rearrange(r,d,'swap','shelves'),()=>rearrange(r,d,'swap','shape'),()=>rearrange(r,d,'swap','rack'),()=>tubing(r,d,true),()=>tubing(r,d,false),()=>blocks(r,d)],
  [()=>mirror(r,d,false,true),()=>maze(r,d,'locked'),()=>ordered(r,d,'alternate'),()=>rearrange(r,d,'slide','shape'),()=>maze(r,d,'relay'),()=>compass(r,d,true)],
  [()=>wordMissing(r,d),()=>wordScramble(r,d),()=>wordTable(r,d,true),()=>wordTable(r,d,false),()=>wordChain(r,d),()=>alphaOrder(r,d)],
  [()=>oddOneOut(r,d),()=>clockMath(r,d),()=>fractionMatch(r,d),()=>stroopFocus(r,d),()=>quickCount(r,d),()=>changeMaker(r,d)]
 ];
 const p=sets[world-5][mechanic]();
 p.title=mechanics[world-5][mechanic];return p;
}
function validFill(p){
 const full=p.tiles.slice();let k=0;
 for(let i=0;i<full.length;i++)if(full[i]===null){if(!p.choices.includes(p.answer[k]))return false;full[i]=p.answer[k++]}
 if(!k||k!==p.answer.length)return false;
 if(['wordFill','matchPair','clockMath','fractionMatch','changeMaker'].includes(p.rule))return true;
 const w=p.columns;
 return full.every((v,i)=>{
  if(p.rule==='pair')return v===full[i^1];
  if(p.rule==='halfTurn')return v===full[full.length-1-i];
  if(p.rule==='mirror'||p.rule==='cipher'){
   if(i%w<Math.ceil(w/2))return true;
   const other=full[i+w-1-2*(i%w)];
   return v===(p.rule==='mirror'?other:p.choices[(p.choices.indexOf(other)+1)%p.choices.length]);
  }
  const {start,step,rise}=p.rule;
  return v===rotateSymbols[(start+(i%w)*step+Math.floor(i/w)*rise)%4];
 });
}
function validSlide(p){
 const ranks=p.tiles.filter(Boolean).map(x=>p.answer.indexOf(x));let count=0;
 for(let i=0;i<ranks.length;i++)for(let j=0;j<i;j++)if(ranks[j]>ranks[i])count++;
 if(p.columns%2===0)count+=Math.floor(p.tiles.indexOf('')/p.columns)-Math.floor(p.answer.indexOf('')/p.columns);
 return count%2===0;
}
export function validate(p){
 if(!p || !Array.isArray(p.tiles) || !p.tiles.length || !Array.isArray(p.answer) || !p.answer.length || !Number.isInteger(p.columns) || p.columns<1)return false;
 if(p.kind==='manipulate'){
  if(p.rule==='escape'&&p.answer.length<6)return false;
  if(p.rule==='pipeRoute'&&p.answer.length<3)return false;
  if((p.rule==='water'||p.rule==='stackSort')&&p.answer.length<4)return false;
  let board={cells:p.tiles,selected:-1},result;for(const i of p.answer){result=complexStep(p,board,i);if(!result)return false;board=result.board}return !!result?.solved
 }
 if(p.kind==='path'){
  if(p.tiles[p.answer[0]]!=='S'||p.tiles[p.answer.at(-1)]!=='G')return false;
  const route=[p.answer[0]];
  for(const next of p.answer.slice(1)){
   if(!neighbors(route.at(-1),p.columns,p.tiles.length).some(b=>pathStep(p,route,b)?.at(-1)===next))return false;
   route.push(next);
  }
  return true;
 }
 if(p.kind==='fill')return validFill(p);
 if(p.kind==='rotate')return p.answer.length===p.tiles.length&&!same(p.tiles,p.answer)&&p.tiles.concat(p.answer).every(v=>['0','1','2','3'].includes(v));
 if(p.kind==='sequence'){
  if(!p.answer.length||new Set(p.answer).size!==p.answer.length)return false;
  const a=p.answer.map(i=>p.tiles[i]);if(a.some(v=>!v))return false;
  if(p.rule==='oddOut')return a.length===1;
  if(p.rule==='stroop')return p.inks&&p.answer.every(i=>p.inks[i]===p.targetInk)&&p.inks.filter(x=>x===p.targetInk).length===p.answer.length;
  if(p.rule==='quickCount')return a.every((v,i)=>!i||Number(a[i-1])<Number(v));
  if(p.answer.length!==p.tiles.length)return false;
  if(p.rule==='wordScramble')return typeof p.targetWord==='string'&&a.join('')===p.targetWord;
  if(p.rule==='wordChain')return a.every((v,i)=>!i||a[i-1].slice(-1)===v[0]);
  if(p.rule==='alphaOrder')return a.every((v,i)=>!i||a[i-1].localeCompare(v)<0);
  if(p.rule==='stack')return a.every((v,i)=>Number(v.split(' · ')[1])===a.length-i);
  if(p.rule==='alternate')return a.every((v,i)=>v.startsWith(i%2?'◆':'●')&&Number(v.slice(2))===Number(a[0].slice(2))+Math.floor(i/2));
  return a.every((v,i)=>!i||a[i-1].split(' → ')[1]===v.split(' → ')[0]);
 }
 return ['swap','slide'].includes(p.kind)&&!same(p.tiles,p.answer)&&same([...p.tiles].sort(),[...p.answer].sort())&&(p.kind!=='slide'||validSlide(p));
}
const emptyTube='◇';
const emptyCell='·';
function tubing(r,d,water){
 const capacity=water?(d===1?2:3):(d===3?3:2),colors=shuffled(marks,r).slice(0,water?2+d:d===1?2:d===2?4:3);
 const tubes=colors.map(c=>Array(capacity).fill(c)).concat([[],[]]);
 // Reversing each scramble step must be legal under the forward sorting rule.
 let last='';
 for(let step=0;step<14+d*10;step++){
  const options=[];
  for(let a=0;a<tubes.length;a++){
   const src=tubes[a];
   if(!src.length||src.length>1&&water&&src.at(-2)!==src.at(-1))continue;
   for(let b=0;b<tubes.length;b++)if(a!==b&&tubes[b].length<capacity&&last!==a+'/'+b){
    options.push([a,b]);if(water&&tubes[b].length&&tubes[b].at(-1)!==src.at(-1))options.push([a,b],[a,b]);
   }
  }
  if(!options.length)break;
  const [a,b]=options[r(options.length)];tubes[b].push(tubes[a].pop());last=b+'/'+a;
 }
 if(tubes.every(t=>!t.length||(t.length===capacity&&t.every(v=>v===t[0])))){const full=tubes.find(t=>t.length);tubes.find(t=>!t.length).push(full.pop())}
 const p={kind:'manipulate',rule:water?'water':'stackSort',columns:Math.min(4,tubes.length),tiles:tubes.map(t=>t.join('')||emptyTube),capacity,choices:[],objective:(water?'Pour the rightmost drop onto a matching drop or into an empty tube.':'Move the rightmost token of any stack onto another stack with space.')+' Each tube holds '+capacity+'. Finish with one full tube per symbol; ◇ means empty.',clue:'Keep an empty tube for separating mixed symbols.',explanation:'Transferring the top symbol opens the layers below. A completed tube is full and contains only one symbol.'};
 return witness(p);
}
function blocks(r,d){
 const w=6,tiles=Array(w*w).fill(emptyCell);
 const put=(id,row,col,len,step)=>{for(let k=0;k<len;k++)tiles[row*w+col+k*step]=id};
 put('A',2,4,2,1);tiles[2*w+3]='reserved';
 const axes={A:1};
 const ids=shuffled([...alphabet.replace('A','')],r);
 // Place cross traffic. Starting with A at the exit certifies that all reverse moves are reversible.
 for(let k=0;k<4+d*2;k++){
  const id=ids[k],step=r(2)?w:1,len=2+r(2);
  const locations=indices(tiles.length).filter(i=>indices(len).every(j=>{const b=i+j*step;return b<tiles.length&&(step===w||Math.floor(i/w)===Math.floor(b/w))&&tiles[b]===emptyCell}));
  if(!locations.length)continue;
  const i=locations[r(locations.length)];put(id,Math.floor(i/w),i%w,len,step);axes[id]=step;
 }
 tiles[2*w+3]=emptyCell;const fallback=tiles.slice();fallback[2*w+3]='A';fallback[2*w+5]=emptyCell;
 const p={kind:'manipulate',rule:'escape',columns:w,tiles,axes,choices:[],objective:'Move A to the right edge of its row. Select a block, then tap an empty space directly beyond either end to slide it one cell.',clue:'Free the squares to the right of A by sliding the blocking pieces along their own tracks.',explanation:'A block keeps its length and orientation. Clear a horizontal corridor for A.'};
 let last='',bestCells=null,bestCol=99;
 for(let t=0;t<26+d*12;t++){
  let opts=manipMoves(p,p.tiles).filter(x=>x.cells.join('')!==last);
  if(!opts.length)break;
  const choices=opts.filter(x=>x.cells.lastIndexOf('A')<p.tiles.lastIndexOf('A'));
  if(choices.length&&r(3)!==0)opts=choices;
  const move=opts[r(opts.length)];last=p.tiles.join('');p.tiles=move.cells;
  const col=p.tiles.indexOf('A')%w;
  if(!manipSolved(p,p.tiles)&&col<=bestCol){bestCol=col;bestCells=p.tiles.slice()}
 }
 if(manipSolved(p,p.tiles))p.tiles=bestCells||fallback;
 else if(bestCells&&p.tiles.indexOf('A')%w>2)p.tiles=bestCells;
 return witness(p);
}
function polyomino(r,d){
 const w=4+d%2,h=2+d,area=w*h,used=new Set(),shapes=[];
 const names=shuffled([...alphabet],r);
 for(const start of shuffled(indices(area),r)){
  if(used.has(start))continue;
  const shape=[start],size=2+r(d+1);used.add(start);
  while(shape.length<size){
   const border=shape.flatMap(a=>neighbors(a,w,area)).filter(a=>!used.has(a));
   if(!border.length)break;
   const n=border[r(border.length)];shape.push(n);used.add(n);
  }
  const anchor=shape.sort((a,b)=>a-b)[0];
  shapes.push({id:names[shapes.length],offsets:shape.map(i=>[i%w-anchor%w,Math.floor(i/w)-Math.floor(anchor/w)]),home:anchor});
 }
 const p={kind:'manipulate',rule:'fit',columns:w,area,shapes,tiles:Array(area).fill(emptyCell),choices:[],objective:'Fill the top rectangle with the pieces from the tray. Select a letter, then tap the square for its first ■. Tap its tray slot to return it.',clue:'Look for a piece whose outline fits a corner. Its first filled square anchors the placement.',explanation:'The pieces cover the entire rectangle without crossing the border or overlapping.'};
 shapes.forEach(sh=>p.tiles.push(sh.id));
 p.answer=shuffled(shapes,r).flatMap(sh=>[area+shapes.indexOf(sh),sh.home]);
 return p;
}
function fitIndices(p,shape,anchor){
 const x=anchor%p.columns,y=Math.floor(anchor/p.columns);
 const spots=[];
 for(const [dx,dy] of shape.offsets){
  if(x+dx<0||x+dx>=p.columns||y+dy<0||y+dy>=p.area/p.columns)return null;
  spots.push((y+dy)*p.columns+x+dx);
 }
 return spots;
}
function tubeCells(v){return v===emptyTube?'':v}
function manipSolved(p,cells){
 if(p.rule==='fit')return cells.slice(0,p.area).every(v=>v!==emptyCell);
 if(p.rule==='escape')return cells[2*p.columns+p.columns-1]==='A';
 return cells.every(v=>v===emptyTube||Array.from(v).length===p.capacity&&Array.from(v).every(s=>s===Array.from(v)[0]));
}
function manipMoves(p,cells){
 const out=[];
 if(p.rule==='escape'){
  for(const [id,step] of Object.entries(p.axes)){
   const first=cells.indexOf(id),end=cells.lastIndexOf(id);
   for(const [head,tail,delta] of [[first,end,-step],[end,first,step]]){
    const at=head+delta;
    if(!neighbors(head,p.columns,cells.length).includes(at)||cells[at]!==emptyCell)continue;
    const next=cells.slice();next[at]=id;next[tail]=emptyCell;
    out.push({a:first,b:at,cells:next});
   }
  }
 }else{
  for(let a=0;a<cells.length;a++){
   const src=Array.from(tubeCells(cells[a]));if(!src.length)continue;
   for(let b=0;b<cells.length;b++){
    if(b===a)continue;
    const dst=Array.from(tubeCells(cells[b]));
    if(dst.length>=p.capacity||p.rule==='water'&&dst.length&&dst.at(-1)!==src.at(-1))continue;
    const next=cells.slice();next[a]=src.slice(0,-1).join('')||emptyTube;next[b]=dst.join('')+src.at(-1);
    out.push({a,b,cells:next});
   }
  }
 }
 return out;
}
function bfsManip(p,cells){
 const stack=[{cells,prev:-1}],key=xs=>(p.rule==='escape'?xs:[...xs].sort()).join('|'),seen=new Set([key(cells)]);
 const tubing=p.rule==='water'||p.rule==='stackSort';
 for(let j=0;j<stack.length;j++){
  const state=stack[j];
  if(manipSolved(p,state.cells)){
   const pairs=[];for(let k=j;stack[k].prev!==-1;k=stack[k].prev)pairs.push([stack[k].a,stack[k].b]);
   return pairs.reverse().flat();
  }
  let usedEmptyFor=new Set();
  for(const move of manipMoves(p,state.cells)){
   if(tubing){
    const src=state.cells[move.a],dst=state.cells[move.b];
    const srcMono=[...src].every(c=>c===src[0]);
    if(srcMono&&src.length===p.capacity)continue;
    if(dst===emptyTube){if(srcMono||usedEmptyFor.has(move.a))continue;usedEmptyFor.add(move.a)}
   }
   const id=key(move.cells);if(seen.has(id))continue;
   seen.add(id);stack.push({...move,prev:j});
  }
  if(stack.length>90000)return null;
 }
 return null;
}
function witness(p){p.answer=manipSolved(p,p.tiles)?[]:bfsManip(p,p.tiles)||[];return p}
export function complexStep(p,board,index){
 if(!Number.isInteger(index)||index<0||index>=board.cells.length)return null;
 if(p.rule==='tangram')return tangramStep(p,board,index);
 if(p.rule==='pairsPath')return pairStep(p,board,index);
 if(p.rule==='stroke')return strokeStep(p,board,index);
 if(p.rule==='pipeRoute'){if(!pipePorts[board.cells[index]])return null;const next=board.cells.slice();next[index]=turnPipe(next[index]);return {board:{cells:next,selected:-1},solved:pipeConnected(p,next)}}
 const {cells,selected}=board;
 const result=(next,sel)=>({board:{cells:next,selected:sel},solved:manipSolved(p,next)});
 if(p.rule==='fit'){
  const idAt=i=>i>=p.area?p.shapes[i-p.area]?.id:cells[i]===emptyCell?null:cells[i];
  const id=selected>=0?idAt(selected):null;
  if(index===selected)return result(cells,-1);
  if(id){
   const k=p.shapes.findIndex(s=>s.id===id),shape=p.shapes[k];
   const cleared=cells.map((s,i)=>i<p.area&&s===id?emptyCell:s);
   if(index===p.area+k){cleared[index]=id;return result(cleared,-1)}
   if(index<p.area){
    const spots=fitIndices(p,shape,index);
    if(spots&&spots.every(i=>cleared[i]===emptyCell)){
     for(const pos of spots)cleared[pos]=id;
     cleared[p.area+k]='↩'+id;return result(cleared,-1);
    }
   }
  }
  if(idAt(index))return result(cells,index);
  return null;
 }
 if(selected===index)return result(cells,-1);
 if(selected>=0){
  const move=manipMoves(p,cells).find(m=>(p.rule==='escape'?cells[m.a]===cells[selected]:m.a===selected)&&m.b===index);
  if(move)return result(move.cells,-1);
 }
 if(cells[index]!==emptyCell&&cells[index]!==emptyTube)return result(cells,index);
 return null;
}
export function complexHint(p,board){
 if(p.rule==='tangram')return tangramHint(p,board);
 if(p.rule==='pairsPath')return pairHint(p,board);
 if(p.rule==='stroke'){const route=euler(p,board.cells,board.selected);return route?.[board.selected<0?0:1]??board.selected}
 if(p.rule==='pipeRoute')return p.route.find(i=>board.cells[i]!==p.target[i]);
 if(p.rule==='fit'){
  // Each generated dissection carries its exact-cover certificate. Restore misplaced pieces first.
  for(const [k,s] of p.shapes.entries()){
   const owned=board.cells.slice(0,p.area).indexOf(s.id);
   if(owned!==-1&&owned!==s.home)return board.selected===owned?p.area+k:owned;
  }
  const k=p.shapes.findIndex(s=>!board.cells.slice(0,p.area).includes(s.id));
  if(k>=0)return board.selected===p.area+k?p.shapes[k].home:p.area+k;
  return undefined;
 }
 const pairs=bfsManip(p,board.cells);
 if(!pairs?.length)return undefined;
 return board.selected===pairs[0]||(p.rule==='escape'&&board.cells[board.selected]===board.cells[pairs[0]])?pairs[1]:pairs[0];
}
export function slideHint(p,cells){
 const w=p.columns,goal=p.answer,ranks=new Map(goal.map((v,i)=>[v,i])),a=cells.slice();
 const distance=(from,to)=>Math.abs(from%w-to%w)+Math.abs(Math.floor(from/w)-Math.floor(to/w));
 const h=a.reduce((v,x,i)=>v+(x?distance(i,ranks.get(x)):0),0);
 if(!h)return undefined;
 let expanded=0,answer;
 function dfs(blank,before,depth,estimate,bound,first){
  if(depth+estimate>bound)return depth+estimate;
  if(!estimate){answer=first;return -1}
  if(++expanded>600000)return Infinity;
  let min=Infinity;
  const options=neighbors(blank,w,a.length).filter(i=>i!==before).map(i=>[i,estimate+distance(blank,ranks.get(a[i]))-distance(i,ranks.get(a[i]))]).sort((x,y)=>x[1]-y[1]);
  for(const [i,score] of options){
   [a[blank],a[i]]=[a[i],a[blank]];
   const result=dfs(i,blank,depth+1,score,bound,depth?first:i);
   [a[blank],a[i]]=[a[i],a[blank]];
   if(result===-1)return -1;
   min=Math.min(min,result);
  }
  return min;
 }
 for(let bound=h;Number.isFinite(bound);){
  const next=dfs(a.indexOf(''),-1,0,h,bound,undefined);
  if(next===-1)return answer;
  bound=next;
 }
 return undefined;
}
function snake(r,w,h){
 let a=indices(w*h).map(i=>Math.floor(i/w)%2?Math.floor(i/w)*w+w-1-i%w:i);
 for(let t=0;t<40;t++){
  if(r(2))a.reverse();
  const adjacent=neighbors(a[0],w,w*h).filter(i=>i!==a[1]);
  if(!adjacent.length)continue;
  const k=a.indexOf(adjacent[r(adjacent.length)]);a=a.slice(0,k).reverse().concat(a.slice(k));
 }
 return a;
}
function pairedPaths(r,d){
 const w=d+3,route=snake(r,w,w),letters=shuffled([...alphabet],r).slice(0,2+d),endpoints={},segments=[];
 const tiles=Array(w*w).fill(emptyCell);
 let i=0;
 letters.forEach((id,k)=>{
  const rest=letters.length-k-1,available=route.length-i;
  const len=rest===0?available:Math.min(available-rest*3,Math.max(3,Math.floor(available/(rest+1))+r(3)-1));
  const trail=route.slice(i,i+len);i+=len;segments.push(trail);endpoints[id]=[trail[0],trail.at(-1)];
  for(const n of endpoints[id])tiles[n]=id;
 });
 return {kind:'manipulate',rule:'pairsPath',columns:w,tiles,endpoints,segments,answer:segments.flat(),choices:[],objective:'Connect matching letters along adjacent squares. Cover every square without crossing another line. Tap a starting letter again to redraw its line.',clue:'Begin in a corner or a narrow gap, where the path has fewer ways to turn.',explanation:'Every pair must be joined by a continuous line. Every square belongs to exactly one line.'};
}
function pairStep(p,board,i){
 const {selected,cells}=board;
 const reset=id=>cells.map((v,n)=>v.split(':')[0]===id?p.tiles[n]:v);
 const endId=p.tiles[i]===emptyCell?null:p.tiles[i];
 const id=selected<0?null:cells[selected].split(':')[0];
 const nextTo=selected>=0&&neighbors(selected,p.columns,cells.length).includes(i);
 const prefixLength=id?cells.filter(v=>v.startsWith(id+':')).length:0;
 if(id&&nextTo&&prefixLength>=2&&cells[i]===id+':'+(prefixLength-1)){
  const next=cells.slice();next[selected]=p.tiles[selected];
  return {board:{cells:next,selected:i},solved:false};
 }
 if(id&&nextTo&&(cells[i]===emptyCell||endId===id&&!cells[i].includes(':'))){
  const next=cells.slice();next[i]=id+':'+(prefixLength+1);
  return {board:{cells:next,selected:endId?-1:i},solved:pairSolved(p,next)};
 }
 if(endId){
  const next=reset(endId);next[i]=endId+':1';
  return {board:{cells:next,selected:i},solved:false};
 }
 return null;
}
function pairSolved(p,cells){
 return cells.every(v=>v.includes(':'))&&Object.entries(p.endpoints).every(([id,ends])=>{
  const route=cells.map((v,i)=>({v,i})).filter(x=>x.v.startsWith(id+':')).sort((a,b)=>Number(a.v.split(':')[1])-Number(b.v.split(':')[1])).map(x=>x.i);
  return ends.includes(route[0])&&ends.includes(route.at(-1))&&route.length>1&&route.every((n,j)=>!j||neighbors(n,p.columns,cells.length).includes(route[j-1]));
 });
}
function pairHint(p,board){
 // Undo diversions to the demonstrated route by starting that colour again.
 for(const path of p.segments){
  const id=p.tiles[path[0]],used=board.cells.map((v,i)=>({v,i})).filter(x=>x.v.startsWith(id+':'));
  if(used.some(({v,i})=>path[Number(v.split(':')[1])-1]!==i))return path[0];
 }
 for(const path of p.segments){
  const n=path.filter(i=>board.cells[i].includes(':')).length;
  if(n===path.length)continue;
  return !n||board.selected!==path[n-1]?path[0]:path[n];
 }
}
const elbows=['└','┌','┐','┘'],straights=['│','─'];
const pipePorts={'└':[0,1],'┌':[1,2],'┐':[2,3],'┘':[3,0],'│':[0,2],'─':[1,3]};
const direction=(a,b,w)=>[-w,1,w,-1].indexOf(b-a);
function turnPipe(v){const order=elbows.includes(v)?elbows:straights;return order[(order.indexOf(v)+1)%order.length]}
function pipeConnected(p,cells){
 const queue=[cells.indexOf('S')],seen=new Set(queue);
 for(let j=0;j<queue.length;j++){
  const a=queue[j];
  if(cells[a]==='G')return true;
  const ports=cells[a]==='S'?[p.startPort]:pipePorts[cells[a]];
  for(const b of neighbors(a,p.columns,cells.length)){
   const dir=direction(a,b,p.columns),dest=cells[b]==='G'?[p.goalPort]:pipePorts[cells[b]];
   if(!seen.has(b)&&ports?.includes(dir)&&dest?.includes((dir+2)%4)){seen.add(b);queue.push(b)}
  }
 }
 return false;
}
function pipes(r,d){
 const w=d+3,n=w*w,route=snake(r,w,w).slice(0,w+2+r(n-w-2));
 const target=indices(n).map(()=>Object.keys(pipePorts)[r(6)]),start=route[0],goal=route.at(-1);
 target[start]='S';target[goal]='G';
 for(let i=1;i<route.length-1;i++){
  const a=direction(route[i],route[i-1],w),b=direction(route[i],route[i+1],w);
  target[route[i]]=Object.keys(pipePorts).find(v=>pipePorts[v].includes(a)&&pipePorts[v].includes(b));
 }
 const p={kind:'manipulate',rule:'pipeRoute',columns:w,tiles:target.slice(),startPort:direction(start,route[1],w),goalPort:direction(goal,route.at(-2),w),route,target,answer:[],choices:[],objective:'Rotate pipe tiles to carry a continuous flow from S to G. S opens '+rotateSymbols[direction(start,route[1],w)]+' and G opens '+rotateSymbols[direction(goal,route.at(-2),w)]+'.',clue:'Start at S and keep both ends of each connection aligned.',explanation:'A connection flows only when neighbouring pipes both open toward each other.'};
 for(let i=0;i<n;i++)if(pipePorts[target[i]])for(let k=r(4);k>0;k--)p.tiles[i]=turnPipe(p.tiles[i]);
 const onRoute=route.slice(1,-1);
 for(const i of shuffled(onRoute,r)){
  if(p.tiles[i]===target[i]&&onRoute.filter(j=>p.tiles[j]!==target[j]).length<Math.min(onRoute.length,2+d*2)){
   p.tiles[i]=turnPipe(target[i]);
  }
 }
 if(pipeConnected(p,p.tiles)){const i=route[1];p.tiles[i]=turnPipe(target[i])}
 const cells=p.tiles.slice();
 for(const i of route.slice(1,-1)){
  while(cells[i]!==target[i]&&!pipeConnected(p,cells)){cells[i]=turnPipe(cells[i]);p.answer.push(i)}
  if(pipeConnected(p,cells))break;
 }
 return p;
}
function stroke(r,d){
 const size=2+d,w=size*2+1,n=w*w,tiles=Array(n).fill(' '),edges=[],keys=new Set();
 const add=(a,b)=>{const key=[a,b].sort((a,b)=>a-b).join('-');if(keys.has(key))return;keys.add(key);edges.push([a,b]);tiles[a]=tiles[b]='○';tiles[(a+b)/2]=Math.abs(b-a)===2?'─':'│'};
 const turn=r(4),flip=r(2);
 const pt=(x,y)=>{if(flip)x=size-x;for(let i=0;i<turn;i++)[x,y]=[size-y,x];return 2*x+2*y*w};
 for(let j=0;j<size;j++){
  add(pt(j,j),pt(j+1,j));add(pt(j+1,j),pt(j+1,j+1));add(pt(j+1,j+1),pt(j,j+1));add(pt(j,j+1),pt(j,j));
 }
 // Branches vary the layout, sharing a vertex with the diagonal chain of loops.
 const branch=1+r(size-1);
 add(pt(branch,branch-1),pt(branch+1,branch-1));
 const p={kind:'manipulate',rule:'stroke',columns:w,tiles,edges,choices:[],objective:'Visit every line exactly once. Tap connected circles to draw a single stroke. Tap the current circle to start again.',clue:'With two odd-degree circles, the stroke must begin at one and finish at the other.',explanation:'An Euler trail uses every edge once. Circles may be revisited.'};
 p.answer=euler(p,tiles,-1);return p;
}
function euler(p,cells,start){
 const remaining=p.edges.filter(([a,b])=>['─','│'].includes(cells[(a+b)/2])),adj=new Map();
 for(const [a,b] of remaining){if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a)}
 if(!remaining.length)return [];
 const odd=[...adj.keys()].filter(v=>adj.get(v).length%2);
 if(start<0)start=odd[0]??remaining[0][0];
 if(!adj.has(start)||odd.length&&(!odd.includes(start)||odd.length!==2))return null;
 const stack=[start],route=[];
 while(stack.length){
  const a=stack.at(-1),b=adj.get(a).pop();
  if(b===undefined)route.push(stack.pop());
  else{const nodes=adj.get(b);nodes.splice(nodes.indexOf(a),1);stack.push(b)}
 }
 return route.length===remaining.length+1?route.reverse():null;
}
function strokeStep(p,board,i){
 if(p.tiles[i]!=='○')return null;
 const {cells,selected}=board;
 if(selected===i)return {board:{cells:p.tiles.slice(),selected:-1},solved:false};
 if(selected<0)return {board:{cells,selected:i},solved:false};
 const mid=(selected+i)/2;
 if(!p.edges.some(([a,b])=>a===selected&&b===i||b===selected&&a===i)||!['─','│'].includes(cells[mid]))return null;
 const next=cells.slice();next[mid]=cells[mid]==='─'?'━':'┃';
 return {board:{cells:next,selected:i},solved:!next.some(x=>x==='─'||x==='│')};
}
const tangramBase=[
 [[0,0],[4,0],[2,2]], [[0,0],[2,2],[0,4]], [[4,2],[4,4],[2,4]],
 [[2,2],[3,3],[2,4],[1,3]], [[0,4],[2,4],[1,3]], [[4,0],[4,2],[3,3],[3,1]], [[2,2],[3,1],[3,3]]
];
function spun(points,turn){
 return points.map(([x,y])=>{for(let i=0;i<turn;i++)[x,y]=[-y,x];return [x,y]});
}
function bounds(points){return [Math.min(...points.map(a=>a[0])),Math.min(...points.map(a=>a[1]))]}
function aligned(points){
 const [x,y]=bounds(points);return points.map(([a,b])=>[a-x,b-y]);
}
function polygonMask(points,w){
 const keys=[],[x0,y0]=bounds(points),x1=Math.max(...points.map(a=>a[0])),y1=Math.max(...points.map(a=>a[1]));
 if(x0<0||y0<0||x1>w||y1>w)return null;
 // Each convex tangram boundary follows a side or diagonal of the integer lattice.
 // Four equal triangular atoms per cell therefore give exact area tests.
 const probes=[[.5,1/6],[5/6,.5],[.5,5/6],[1/6,.5]];
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)probes.forEach(([dx,dy],j)=>{
  const crosses=points.map(([a,b],i)=>{const [c,e]=points[(i+1)%points.length];return (c-a)*(y+dy-b)-(e-b)*(x+dx-a)});
  if(crosses.every(v=>v>=0)||crosses.every(v=>v<=0))keys.push(4*(y*w+x)+j);
 });
 return keys;
}
function shapeAt(shape,rotation,anchor,w){
 return aligned(spun(shape.points,rotation)).map(([x,y])=>[x+anchor%w,y+Math.floor(anchor/w)]);
}
function tangentPieces(p,cells){
 return p.shapeDefs.map((s,i)=>{
  const [id,rot,pos]=cells[p.area+i].split('/'),anchor=Number(pos),rotation=Number(rot),placed=anchor>=0;
  return {id,rotation,anchor,placed,points:placed?shapeAt(s,rotation,anchor,p.columns):aligned(spun(s.points,rotation))};
 });
}
export function tangramView(p,board){return {pieces:tangentPieces(p,board.cells),silhouette:p.silhouette,columns:p.columns}}
function paintTangram(p,cells){
 const next=cells.slice(),pieces=tangentPieces(p,cells),occupied=new Map();
 for(const piece of pieces){
  if(!piece.placed)continue;
  const mask=polygonMask(piece.points,p.columns);if(!mask)return null;
  for(const atom of mask){
   if(occupied.has(atom)||!p.mask.includes(atom))return null;
   occupied.set(atom,piece.id);
  }
 }
 for(let i=0;i<p.area;i++){
  const ids=new Set(indices(4).map(j=>occupied.get(4*i+j)).filter(Boolean));
  next[i]=ids.size?[...ids].join(''):p.mask.some(n=>Math.floor(n/4)===i)?'·':'×';
 }
 return {cells:next,solved:occupied.size===p.mask.length};
}
export function tangramCanPlace(p,board,anchor){
 if(board.selected<p.area)return false;
 const next=board.cells.slice();
 const [id,rot]=next[board.selected].split('/');
 next[board.selected]=id+'/'+rot+'/'+anchor;
 return !!paintTangram(p,next);
}
function tangramStep(p,board,i){
 const {cells,selected}=board,next=cells.slice();
 if(i>=p.area){
  const [id,rot]=cells[i].split('/');
  next[i]=id+'/'+(selected===i?(Number(rot)+1)%4:rot)+'/-1';
  return {board:{cells:paintTangram(p,next).cells,selected:i},solved:false};
 }
 if(selected<p.area)return null;
 const [id,rot]=cells[selected].split('/');next[selected]=id+'/'+rot+'/'+i;
 const placement=paintTangram(p,next);
 if(!placement)return null;
 return {board:{cells:placement.cells,selected:-1},solved:placement.solved};
}
function tangramHint(p,board){
 const pieces=tangentPieces(p,board.cells);
 // First lift incorrectly placed pieces so that the certified arrangement is reachable.
 const bad=pieces.findIndex((v,i)=>v.placed&&(v.anchor!==p.shapeDefs[i].home||v.rotation!==p.shapeDefs[i].turn));
 if(bad>=0)return p.area+bad;
 const k=board.selected>=p.area?board.selected-p.area:pieces.findIndex(p=>!p.placed);
 if(k<0)return undefined;
 const shape=p.shapeDefs[k];
 if(board.selected!==p.area+k||pieces[k].rotation!==shape.turn)return p.area+k;
 return shape.home;
}
function tangram(r,d){
 const w=5,turn=r(4),variant=r(4),flip=r(2);
 let polys=tangramBase.map(poly=>poly.map(([x,y])=>[x,y]));
 // Lift the small triangle from the square to form three roofed silhouettes.
 if(variant)polys[4]=polys[4].map(([x,y])=>[x+variant-1,y-4]);
 polys=polys.map(poly=>spun(poly.map(([x,y])=>[flip?-x:x,y]),turn));
 const [xmin,ymin]=bounds(polys.flat());
 polys=polys.map(poly=>poly.map(([x,y])=>[x-xmin,y-ymin]));
 const shapeDefs=shuffled(polys,r).map((poly,i)=>{
  const spr=r(4),[x,y]=bounds(poly);
  return {id:alphabet[i],points:aligned(spun(poly,spr)),home:y*w+x,turn:(4-spr)%4};
 });
 const mask=[...new Set(polys.flatMap(poly=>polygonMask(poly,w)))].sort((a,b)=>a-b);
 const p={kind:'manipulate',rule:'tangram',columns:w,area:w*w,shapeDefs,silhouette:polys,mask,choices:[],objective:'Cover the silhouette using all seven tangram pieces. Tap a tray piece to pick it up, tap it again to rotate clockwise, then tap the square at the upper-left corner of its bounding box to place it.',clue:'Place the two large triangles first. The square, parallelogram, and small triangles fill the remaining angles.',explanation:'The seven polygons share edges without overlap. Their combined area exactly covers the target silhouette.'};
 const cells=Array(p.area).fill('·').concat(shapeDefs.map((s,i)=>i<3-d?s.id+'/'+s.turn+'/'+s.home:s.id+'/'+r(4)+'/-1'));
 p.tiles=paintTangram(p,cells).cells;
 let board={cells:p.tiles,selected:-1};
 p.answer=[];
 for(let t=0;t<50;t++){
  const n=tangramHint(p,board);if(n===undefined)break;
  const click=tangramStep(p,board,n);if(!click)break;
  p.answer.push(n);board=click.board;if(click.solved)break;
 }
 return p;
}

const wordBank={
 1:[
  ['STAR','Bright point in the night sky'],['LEAF','Green part of a tree'],['RAIN','Water falling from clouds'],['FROG','Green jumping pond animal'],
  ['HAND','Has five fingers'],['SHIP','Large boat on the ocean'],['BIRD','Feathered animal that flies'],['CAKE','Sweet baked birthday treat'],
  ['WIND','Moving air outside'],['LAMP','Gives light on a desk'],['BOAT','Floats across a river'],['GOLD','Shiny yellow precious metal'],
  ['MOON','Glows beside the stars'],['TREE','Tall plant with bark and leaves'],['FISH','Swims using fins and gills'],['BOOK','Pages bound together to read']
 ],
 2:[
  ['CLOUD','Floats high in the sky'],['STONE','Hard small piece of rock'],['TRAIN','Rides along metal tracks'],['LIGHT','Brightens up a dark room'],
  ['EARTH','The planet we live on'],['WATER','Clear liquid we drink daily'],['SMILE','Happy curved expression'],['BREAD','Baked loaf for sandwiches'],
  ['TIGER','Striped wild big cat'],['PLANE','Flies passengers through clouds'],['SHARK','Ocean predator with fins'],['GRAPE','Small round fruit in bunches'],
  ['MUSIC','Melodies and rhythms together'],['CLOCK','Tells hours and minutes'],['RIVER','Flowing fresh water stream']
 ],
 3:[
  ['PLANET','Orbits around a star'],['GARDEN','Where flowers and herbs grow'],['FOREST','Large land full of trees'],['CASTLE','Stone fortress with towers'],
  ['BRIDGE','Crosses over water or roads'],['ISLAND','Land surrounded by water'],['SILVER','Shiny grey-white metal'],['BRIGHT','Full of strong light'],
  ['ROCKET','Launches into outer space'],['MARKET','Place to buy fresh goods'],['ORANGE','Citrus fruit and warm colour'],['FRIEND','Someone you trust and enjoy'],
  ['CANDLE','Wax stick with a wick'],['SPRING','Season after winter'],['WINTER','Coldest season of the year']
 ]
};
function wordMissing(r,d){
 const list=wordBank[d];
 const [word,clue]=list[r(list.length)];
 const holes=shuffled(indices(word.length),r).slice(0,d===1?1:2).sort((a,b)=>a-b);
 const needed=holes.map(i=>word[i]);
 const distract=shuffled([...alphabet].filter(c=>!needed.includes(c)),r).slice(0,Math.max(3,5-needed.length));
 const choices=shuffled([...new Set([...needed,...distract])],r);
 return fill([...word],word.length,holes,choices,'Fill the missing letter'+(holes.length>1?'s':'')+' to complete the word. Clue: '+clue+'.','Use the meaning clue and letter positions to spell '+word+'.','Sound out the word and use the clue: '+clue+'.','wordFill');
}
function wordScramble(r,d){
 const distinctList=wordBank[d].filter(([w])=>new Set(w).size===w.length);
 const [word,clue]=distinctList[r(distinctList.length)];
 const letters=shuffled([...word],r);
 if(letters.join('')===word){[letters[0],letters[1]]=[letters[1],letters[0]];}
 const answer=[...word].map(ch=>letters.indexOf(ch));
 return {kind:'sequence',rule:'wordScramble',targetWord:word,tiles:letters,columns:word.length,answer,choices:[],clues:['Meaning: '+clue+'.'],objective:'Tap the scrambled letters in order to spell the word.',clue:'Find the starting letter using the meaning clue.',explanation:'The letters spell '+word+' ('+clue.toLowerCase()+').'};
}
const oppositeBank=[['Hot','Cold'],['Fast','Slow'],['Big','Small'],['Up','Down'],['Day','Night'],['Open','Close'],['Rich','Poor'],['Hard','Soft'],['Full','Empty'],['Near','Far'],['Loud','Quiet'],['True','False'],['Young','Old'],['Light','Dark'],['High','Low'],['Happy','Sad'],['Dry','Wet'],['Clean','Dirty'],['Start','End'],['Early','Late'],['Sharp','Dull'],['Thick','Thin'],['Brave','Shy'],['Win','Lose']];
const synonymBank=[['Big','Large'],['Fast','Quick'],['Happy','Glad'],['Small','Tiny'],['Smart','Clever'],['Start','Begin'],['End','Finish'],['Cold','Chilly'],['Warm','Cozy'],['Look','See'],['Help','Aid'],['Gift','Present'],['Loud','Noisy'],['Quiet','Silent'],['Brave','Bold'],['Rich','Wealthy'],['Hard','Tough'],['Easy','Simple'],['Clean','Neat'],['Angry','Mad'],['Safe','Secure'],['Rapid','Swift'],['Bright','Shiny'],['Calm','Peaceful']];
function wordTable(r,d,opposite){
 const bank=shuffled(opposite?oppositeBank:synonymBank,r);
 const count=3+d,pairs=bank.slice(0,count),extras=bank.slice(count,count+3).map(x=>x[1]);
 const grid=pairs.flatMap(([a,b])=>[a,b]);
 const holes=shuffled(indices(count),r).slice(0,d).map(i=>2*i+1);
 const choices=shuffled([...new Set([...holes.map(i=>grid[i]),...extras])],r);
 return fill(grid,2,holes,choices,'Match each word on the left with its '+(opposite?'opposite':'synonym')+'.','Look up each missing word’s meaning and choose the matching partner.','Cross off words already placed in the right column.','matchPair');
}
const chainPool=['STAR','RING','GOAT','TREE','EARTH','HEART','TRAIN','NEST','TIGER','RIVER','ROCKET','TOWER','RAIN','NIGHT','TOAST','TABLE','EAGLE','LEAF','FROG','GARDEN','NORTH','HAND','DRUM','MOON','NAIL','LAMP','PEAR','ROAD','DESK','KITE','ELBOW','WHALE','APPLE','EMBER','ROOF'];
function wordChain(r,d){
 const targetLen=3+d;
 let best=null;
 for(let attempt=0;attempt<40;attempt++){
  const start=chainPool[r(chainPool.length)];
  const chain=[start],usedStarts=new Set([start[0]]);
  while(chain.length<targetLen){
   const need=chain.at(-1).slice(-1);
   const nexts=chainPool.filter(w=>w[0]===need&&!chain.includes(w)&&!usedStarts.has(w[0]));
   if(!nexts.length)break;
   const pick=nexts[r(nexts.length)];
   chain.push(pick);usedStarts.add(pick[0]);
  }
  if(chain.length===targetLen){best=chain;break;}
 }
 if(!best)best=['STAR','RING','GOAT','TREE','EARTH','HEART'].slice(0,targetLen);
 const tiles=shuffled(best,r);
 return {kind:'sequence',rule:'wordChain',tiles,columns:2,answer:best.map(w=>tiles.indexOf(w)),choices:[],objective:'Start at '+best[0]+'. Tap each next word whose first letter matches the last letter of the previous word.',clue:'Follow the ending letter of each word to its unique next match.',explanation:'The linked word chain is '+best.join(' → ')+'.'};
}
const alphaPool=['Acorn','Boat','Cloud','Drum','Eagle','Forest','Grape','House','Island','Juice','Kite','Lemon','Mango','Nest','Ocean','Planet','Quilt','River','Silver','Train','Umbrella','Valley','Whale','Yacht','Zebra','Apple','Bridge','Castle','Dolphin','Earth','Garden','Hammer','Igloo','Jacket','Kettle','Lantern','Market','Noodle','Orange','Pencil','Rocket','Shadow','Tiger','Window'];
function alphaOrder(r,d){
 const byFirst=new Map();
 for(const w of shuffled(alphaPool,r))if(!byFirst.has(w[0]))byFirst.set(w[0],w);
 const picked=[...byFirst.values()].slice(0,4+d);
 const sorted=picked.slice().sort((a,b)=>a.localeCompare(b));
 const tiles=shuffled(sorted,r);
 return {kind:'sequence',rule:'alphaOrder',tiles,columns:3,answer:sorted.map(w=>tiles.indexOf(w)),choices:[],objective:'Tap every word in alphabetical order (A to Z).',clue:'Compare the first letter of each remaining word.',explanation:'Alphabetical order: '+sorted.join(' → ')+'.'};
}
const categoriesBank={
 Fruits:['Apple','Banana','Mango','Grape','Orange','Peach','Lemon'],
 Animals:['Tiger','Whale','Dolphin','Eagle','Rabbit','Giraffe','Zebra'],
 Vehicles:['Train','Rocket','Bicycle','Ship','Airplane','Scooter','Subway'],
 Weather:['Rain','Thunder','Cloud','Snow','Breeze','Rainbow','Fog'],
 Instruments:['Drum','Piano','Violin','Flute','Guitar','Trumpet','Harp'],
 Shapes:['Circle','Square','Triangle','Oval','Diamond','Hexagon','Star']
};
function oddOneOut(r,d){
 const cats=shuffled(Object.keys(categoriesBank),r);
 const mainCat=cats[0],oddCat=cats[1];
 const items=shuffled(categoriesBank[mainCat],r).slice(0,3+d);
 const odd=shuffled(categoriesBank[oddCat],r)[0];
 const tiles=shuffled([...items,odd],r);
 return {kind:'sequence',rule:'oddOut',tiles,columns:3,answer:[tiles.indexOf(odd)],choices:[],objective:'Find the one word that does not belong to the group.',clue:'All other words are '+mainCat.toLowerCase()+'.',explanation:odd+' belongs to '+oddCat+', while the others are '+mainCat+'.'};
}
function clockMath(r,d){
 const fmt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const rows=[],holes=[],ansSet=new Set();
 for(let i=0;i<1+d;i++){
  const startMin=(6+r(12))*60+[0,15,30,45][r(4)];
  const addMin=(1+r(5))*15+[0,5,10][r(3)];
  const endMin=startMin+addMin;
  rows.push(fmt(startMin),'+ '+addMin+'m',fmt(endMin));
  if(i>0){holes.push(i*3+2);ansSet.add(fmt(endMin));}
 }
 const distract=new Set();
 for(const a of ansSet){
  const [hh,mm]=a.split(':').map(Number);const base=hh*60+mm;
  for(const off of [-15,15,30,-30,60])distract.add(fmt(base+off+1440));
 }
 const choices=shuffled([...new Set([...ansSet,...[...distract].filter(x=>!ansSet.has(x)).slice(0,4)])],r);
 return fill(rows,3,holes,choices,'Calculate each ending time. Row 1 shows an example.','Add the minutes (60 minutes = 1 hour) to the start time.','Remember to carry 1 hour when minutes reach 60.','clockMath');
}
const fractionPairs=[['2/4','1/2'],['3/6','1/2'],['4/8','1/2'],['5/10','1/2'],['2/6','1/3'],['3/9','1/3'],['4/12','1/3'],['4/6','2/3'],['6/9','2/3'],['8/12','2/3'],['2/8','1/4'],['3/12','1/4'],['6/8','3/4'],['9/12','3/4'],['2/10','1/5'],['4/10','2/5'],['6/10','3/5'],['8/10','4/5'],['10/12','5/6']];
const simpleFracs=['1/2','1/3','2/3','1/4','3/4','1/5','2/5','3/5','4/5','5/6'];
function fractionMatch(r,d){
 const chosen=shuffled(fractionPairs,r).slice(0,2+d);
 const grid=chosen.flatMap(([a,b])=>[a,b]);
 const holes=shuffled(indices(chosen.length),r).slice(0,d).map(i=>2*i+1);
 const needed=holes.map(i=>grid[i]);
 const extras=shuffled(simpleFracs.filter(f=>!needed.includes(f)),r).slice(0,3);
 return fill(grid,2,holes,shuffled([...new Set([...needed,...extras])],r),'Match each fraction on the left to its simplest form.','Divide both top and bottom numbers by their greatest common factor.','Simplify each fraction until top and bottom share no factor above 1.','fractionMatch');
}
const stroopNames=['Mint','Coral','Azure','Gold','Lilac','Rose','Teal','Amber'];
function stroopFocus(r,d){
 const words=shuffled(stroopNames,r).slice(0,4+d);
 const targetInk=stroopNames[r(stroopNames.length)];
 const count=d===1?1:2;
 const targetPos=shuffled(indices(words.length),r).slice(0,count).sort((a,b)=>a-b);
 const inks=words.map((w,i)=>{
  if(targetPos.includes(i))return targetInk;
  const others=stroopNames.filter(c=>c!==targetInk&&c!==w);
  return others[r(others.length)];
 });
 return {kind:'sequence',rule:'stroop',targetInk,inks,tiles:words,columns:Math.min(4,words.length),answer:targetPos,choices:[],objective:'Ignore the word text! Tap '+(count===1?'the tile':'both tiles (left to right)')+' coloured in '+targetInk+' ink.',clue:'Look only at the ink colour of the text, not what the word says.',explanation:'Matching '+targetInk+' ink tiles are at position(s) '+targetPos.map(i=>i+1).join(', ')+'.'};
}
function quickCount(r,d){
 const count=6+d*2,vals=shuffled(indices(45+d*10).map(i=>i+3),r).slice(0,count);
 const ruleIdx=r(3),div=[3,4,5][ruleIdx];
 let matching=vals.filter(n=>n%div===0).sort((a,b)=>a-b);
 if(matching.length<2){
  const thresh=22+d*4;
  matching=vals.filter(n=>n>thresh).sort((a,b)=>a-b);
  if(!matching.length){const max=Math.max(...vals);matching=[max];return {kind:'sequence',rule:'quickCount',tiles:vals.map(String),columns:4,answer:[vals.indexOf(max)],choices:[],objective:'Tap the largest number on the board.',clue:'Scan each row for the highest value.',explanation:'The largest number is '+max+'.'};}
  return {kind:'sequence',rule:'quickCount',tiles:vals.map(String),columns:4,answer:matching.map(n=>vals.indexOf(n)),choices:[],objective:'Tap every number greater than '+thresh+', smallest first.',clue:'Scan row by row for numbers above '+thresh+'.',explanation:'Matching numbers in order: '+matching.join(', ')+'.'};
 }
 return {kind:'sequence',rule:'quickCount',tiles:vals.map(String),columns:4,answer:matching.map(n=>vals.indexOf(n)),choices:[],objective:'Tap every multiple of '+div+', smallest first.',clue:'Check which numbers divide evenly by '+div+'.',explanation:'Multiples of '+div+' in order: '+matching.join(', ')+'.'};
}
function changeMaker(r,d){
 const rows=[],holes=[],ansSet=new Set();
 const bills=[10,20,50,100];
 for(let i=0;i<1+d;i++){
  const paid=bills[r(bills.length)];
  const price=1+r(paid-2);
  const change=paid-price;
  rows.push('$'+paid,'-$'+price,'$'+change);
  if(i>0){holes.push(i*3+2);ansSet.add('$'+change);}
 }
 const distract=new Set();
 for(const a of ansSet){
  const n=Number(a.slice(1));
  for(const off of [-2,-1,1,2,5,10])if(n+off>0)distract.add('$'+(n+off));
 }
 const choices=shuffled([...new Set([...ansSet,...[...distract].filter(x=>!ansSet.has(x)).slice(0,4)])],r);
 return fill(rows,3,holes,choices,'Calculate the exact change for each purchase. Row 1 shows an example.','Subtract the price from the amount paid.','Count up from the price to the paid amount.','changeMaker');
}

