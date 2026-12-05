import {hash} from './engine.js';

// Rows and columns have fixed sums. Each digit may appear exactly once.
function completions(grid, totals) {
  const cells = grid.slice();
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]];
  const used = new Set(cells.filter(Boolean));
  let count = 0;
  function visit() {
    const available = [1,2,3,4,5,6,7,8,9].filter(n => !used.has(n));
    for (const [i,line] of lines.entries()) {
      const missing = line.filter(k => !cells[k]).length;
      const sum = line.reduce((s,k) => s+cells[k], 0);
      if (sum + available.slice(0,missing).reduce((a,b)=>a+b,0) > totals[i]) return;
      if (sum + available.slice(available.length-missing).reduce((a,b)=>a+b,0) < totals[i]) return;
    }
    const hole = cells.indexOf(0);
    if (hole < 0) { count++; return; }
    for (const digit of available) {
      cells[hole] = digit; used.add(digit);
      visit();
      used.delete(digit); cells[hole] = 0;
      if (count >= 2) return;
    }
  }
  visit();
  return count;
}

export function expertCrossSums(seed) {
  const digits = [1,2,3,4,5,6,7,8,9];
  function shuffle(items,salt) {
    const out = items.slice();
    for(let i=out.length-1;i>0;i--){
      const j=hash(seed+'/'+salt+'/'+i)%(i+1);
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  const solution = shuffle(digits,'layout');
  const totals = Array.from({length:6},(_,i)=>[0,1,2].reduce((sum,j)=>
    sum+solution[i<3 ? i*3+j : j*3+i-3],0));
  const givens = solution.slice();
  for(const digit of shuffle(digits,'mask')){
    const index=digit-1;givens[index]=0;
    if(completions(givens,totals)!==1)givens[index]=solution[index];
  }
  const tiles=[],answer=[];
  for(let i=0;i<9;i++){
    tiles.push(givens[i]?String(givens[i]):null);
    if(!givens[i])answer.push(String(solution[i]));
    if(i%3===2)tiles.push('Σ '+totals[Math.floor(i/3)]);
  }
  tiles.push(...totals.slice(3).map(n=>'Σ '+n),'Σ');
  return {title:'Expert cross sums',kind:'fill',rule:'crossSums',columns:4,tiles,answer,choices:digits.map(String),
    objective:'Use the digits 1–9 exactly once. Each row must add to its right-hand total, and each column to the total below it.',
    clue:'Subtract the known digits from a line total. Check which unused digits also fit the crossing line.',
    explanation:'The row totals, column totals and single-use digits together determine one arrangement.'};
}
export {completions as countCrossSums};

// Each clue is evaluated against positions in a proposed lineup.
function permits(clue,order) {
  const a=order.indexOf(clue.a), b=order.indexOf(clue.b);
  if(clue.type==='before')return a<b;
  if(clue.type==='beside')return Math.abs(a-b)===1;
  if(clue.type==='gap')return Math.abs(a-b)===2;
  return a>b && a-b===2;
}

function clueText({type,a,b}) {
  if(type==='before')return a+' comes before '+b+'.';
  if(type==='beside')return a+' sits beside '+b+'.';
  if(type==='gap')return 'Exactly one tile sits between '+a+' and '+b+'.';
  return a+' sits two places after '+b+'.';
}

export function expertLineup(seed,title) {
  const names=['Bell','Kite','Moon','Pear','Ring','Star'];
  function ordered(items,salt){
    return items.map((v,i)=>({v,key:hash(salt+'/'+i+'/'+seed)})).sort((a,b)=>a.key-b.key).map(x=>x.v);
  }
  const solution=ordered(names,'lineup'),tiles=ordered(names,'tiles');
  const orders=[];
  function enumerate(prefix,rest){
    if(!rest.length){orders.push(prefix);return}
    for(const name of rest)enumerate([...prefix,name],rest.filter(x=>x!==name));
  }
  enumerate([],names);
  const possible=[];
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
    possible.push({type:'before',a:solution[i],b:solution[j]});
    if(j-i===1)possible.push({type:'beside',a:solution[i],b:solution[j]});
    if(j-i===2)possible.push({type:'gap',a:solution[i],b:solution[j]},{type:'offset',a:solution[j],b:solution[i]});
  }
  const clues=[];let candidates=orders;
  for(const clue of ordered(possible,'clues')){
    const kept=candidates.filter(order=>permits(clue,order));
    if(kept.length<candidates.length){clues.push(clue);candidates=kept}
    if(candidates.length===1)break;
  }
  for(let i=clues.length-1;i>=0;i--){
    const reduced=clues.filter((_,j)=>i!==j);
    if(orders.filter(order=>reduced.every(clue=>permits(clue,order))).length===1)clues.splice(i,1);
  }
  if(candidates.length!==1)throw Error('Ambiguous lineup');
  return {title,kind:'sequence',rule:'lineup',columns:3,tiles,answer:solution.map(v=>tiles.indexOf(v)),choices:[],
    objective:'Use all the clues to arrange six tiles. Tap them in order from first to last.',
    clues:clues.map(clueText),clue:'Sketch six positions. Fit the spacing clues, then test the before and after clues.',
    explanation:'The only order satisfying every clue is '+solution.join(' → ')+'.'};
}
