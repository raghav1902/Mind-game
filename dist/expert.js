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

// Daily-exclusive: 3x3 digits 1-9 where rows match Sums (Σ) and columns match Products (Π).
function productCompletions(grid, rowSums, colProds) {
  const cells = grid.slice();
  const used = new Set(cells.filter(Boolean));
  let count = 0;
  function visit() {
    for (let r = 0; r < 3; r++) {
      const row = [cells[r*3], cells[r*3+1], cells[r*3+2]];
      const filled = row.filter(Boolean), miss = 3 - filled.length;
      const sum = filled.reduce((a, b) => a + b, 0);
      if (sum > rowSums[r] || (miss === 0 && sum !== rowSums[r])) return;
    }
    for (let c = 0; c < 3; c++) {
      const col = [cells[c], cells[c+3], cells[c+6]];
      const filled = col.filter(Boolean), miss = 3 - filled.length;
      const prod = filled.reduce((a, b) => a * b, 1);
      if (colProds[c] % prod !== 0 || (miss === 0 && prod !== colProds[c])) return;
    }
    const hole = cells.indexOf(0);
    if (hole < 0) { count++; return; }
    for (let d = 1; d <= 9; d++) {
      if (used.has(d)) continue;
      cells[hole] = d; used.add(d);
      visit();
      used.delete(d); cells[hole] = 0;
      if (count >= 2) return;
    }
  }
  visit();
  return count;
}

export function dailyProductSums(seed, title = 'Daily Product Grid') {
  const digits = [1,2,3,4,5,6,7,8,9];
  function shuffle(items, salt) {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = hash(seed + '/' + salt + '/' + i) % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const solution = shuffle(digits, 'prodLayout');
  const rowSums = [0,1,2].map(r => solution[r*3] + solution[r*3+1] + solution[r*3+2]);
  const colProds = [0,1,2].map(c => solution[c] * solution[c+3] * solution[c+6]);
  const givens = solution.slice();
  for (const digit of shuffle(digits, 'prodMask')) {
    const idx = digit - 1;
    givens[idx] = 0;
    if (productCompletions(givens, rowSums, colProds) !== 1) givens[idx] = solution[idx];
  }
  const tiles = [], answer = [];
  for (let i = 0; i < 9; i++) {
    tiles.push(givens[i] ? String(givens[i]) : null);
    if (!givens[i]) answer.push(String(solution[i]));
    if (i % 3 === 2) tiles.push('Σ ' + rowSums[Math.floor(i / 3)]);
  }
  tiles.push(...colProds.map(n => '× ' + n), 'Σ/×');
  return {
    title, kind: 'fill', rule: 'productSums', columns: 4, tiles, answer, choices: digits.map(String),
    objective: 'Use 1–9 once each. Rows must add to the right-hand Σ; columns must multiply to the bottom ×.',
    clue: 'Factor each column’s × target to narrow down which unused digits belong in that column.',
    explanation: 'Row sums and column products together lock in one unique 1–9 grid.'
  };
}

export function dailyPuzzle(kind, seed) {
  const k = Math.abs(kind) % 3;
  if (k === 0) return { ...expertCrossSums(seed), title: 'Daily Cross Sums' };
  if (k === 1) return expertLineup(seed, 'Daily Lineup');
  return dailyProductSums(seed, 'Daily Product Grid');
}

// Workout-exclusive round 1: 4x4 numbered flash recall sprint.
export function workoutFlash(seed, difficulty = 2) {
  const len = 3 + Math.min(3, Math.max(1, difficulty));
  const pool = Array.from({length: 16}, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = hash(seed + '/wf/' + i) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const answer = pool.slice(0, len);
  return {
    title: 'Flash Grid · 1/3', kind: 'memory', columns: 4,
    tiles: Array.from({length: 16}, (_, i) => String(i + 1)),
    answer, choices: [],
    objective: 'Watch the ' + len + ' highlighted numbers, then tap them in order.',
    clue: 'Follow the order from first flash to last.',
    explanation: 'Sequence: ' + answer.map(i => i + 1).join(' → ') + '.'
  };
}

// Workout-exclusive round 2: 5-word last-letter -> first-letter chain.
const WORD_CHAINS = [
  ['CRANE', 'EAGLE', 'EARTH', 'HEART', 'TIGER'],
  ['STONE', 'EMBER', 'ROBIN', 'NORTH', 'HAVEN'],
  ['CLOUD', 'DELTA', 'AMBER', 'RIVER', 'ROAST'],
  ['FLAME', 'ELBOW', 'WATER', 'ROUND', 'DRIFT'],
  ['GRAPE', 'ELDER', 'RADAR', 'ROYAL', 'LEMON'],
  ['BRICK', 'KOALA', 'ACORN', 'NIGHT', 'TORCH'],
  ['SHARK', 'KAYAK', 'KNIFE', 'ENTRY', 'YACHT'],
  ['PEARL', 'LOTUS', 'STORM', 'MAPLE', 'EAGER']
];

function uniqueChainOrder(words) {
  const used = Array(words.length).fill(false), cur = [];
  let matches = 0, firstOrder = null;
  function dfs() {
    if (cur.length === words.length) {
      matches++;
      if (!firstOrder) firstOrder = cur.slice();
      return;
    }
    const prev = cur.length ? words[cur.at(-1)] : null;
    for (let i = 0; i < words.length; i++) {
      if (used[i]) continue;
      if (prev && words[i][0] !== prev.at(-1)) continue;
      used[i] = true; cur.push(i);
      dfs();
      cur.pop(); used[i] = false;
      if (matches >= 2) return;
    }
  }
  dfs();
  return matches === 1 ? firstOrder : null;
}

export function workoutWordChain(seed, title = 'Word Chain · 2/3') {
  const baseIdx = hash(seed + '/wc') % WORD_CHAINS.length;
  for (let offset = 0; offset < WORD_CHAINS.length; offset++) {
    const chain = WORD_CHAINS[(baseIdx + offset) % WORD_CHAINS.length];
    const shuffled = chain.map((w, i) => ({ w, k: hash(seed + '/wcs/' + i + '/' + offset) }))
      .sort((a, b) => a.k - b.k).map(x => x.w);
    const order = uniqueChainOrder(shuffled);
    if (order) {
      return {
        title, kind: 'sequence', columns: 3, tiles: shuffled, answer: order, choices: [],
        objective: 'Tap all 5 words in a chain: each next word starts with the previous word’s last letter.',
        clue: 'Start with ' + chain[0] + ' (no word ends with ' + chain[0][0] + ').',
        explanation: 'Chain: ' + chain.join(' → ') + '.'
      };
    }
  }
  return expertLineup(seed, title);
}

// Workout-exclusive round 3: Dual mental equation balance.
export function workoutBalance(seed, difficulty = 2) {
  const a = 4 + (hash(seed + '/ba') % (5 + difficulty * 3));
  const x = 3 + (hash(seed + '/bx') % (6 + difficulty * 2));
  const b = 2 + (hash(seed + '/bb') % (4 + difficulty));
  const y = 2 + (hash(seed + '/by') % (5 + difficulty));
  const sum = a + x, prod = b * y;
  const distractorPool = [x - 2, x + 2, y + 1, y + 3, x + 1, y - 1].filter(n => n > 0 && n !== x && n !== y);
  const choices = Array.from(new Set([x, y, ...distractorPool])).slice(0, 6).sort((m, n) => m - n).map(String);
  return {
    title: 'Balance Pair · 3/3', kind: 'fill', columns: 5,
    tiles: [String(a), '+', null, '=', String(sum), String(b), '×', null, '=', String(prod)],
    answer: [String(x), String(y)],
    choices,
    objective: 'Fill both blanks to balance the addition and multiplication equations.',
    clue: 'Subtract ' + a + ' from ' + sum + ' for the top row; divide ' + prod + ' by ' + b + ' for the bottom row.',
    explanation: a + ' + ' + x + ' = ' + sum + ' and ' + b + ' × ' + y + ' = ' + prod + '.'
  };
}

export function workoutPuzzle(step, seed, difficulty = 2) {
  if (step === 0) return workoutFlash(seed, difficulty);
  if (step === 1) return workoutWordChain(seed, 'Word Chain · 2/3');
  return workoutBalance(seed, difficulty);
}

export function endlessSpecial(round, seed) {
  const idx = (round - 1) % 4;
  if (idx === 0) return { ...expertCrossSums(seed), title: 'Endless Cross Sums' };
  if (idx === 1) return expertLineup(seed, 'Endless Lineup');
  if (idx === 2) return dailyProductSums(seed, 'Endless Product Grid');
  return workoutWordChain(seed, 'Endless Word Chain');
}
