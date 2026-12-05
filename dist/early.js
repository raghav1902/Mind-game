/* Seeded puzzle rules for Number Kingdom through Memory Forest. */
export const mechanics = [
  ['Missing Numbers', 'Number Sequences', 'Target Trail', 'Number Lattice', 'Number Arrangement', 'Arithmetic Logic', 'Magic Square'],
  ['Shape Sequence', 'Colour Rhythm', 'Missing Tiles', 'Quarter Turns', 'Mirror Garden', 'Pattern Matrix', 'Visual Analogies'],
  ['Pocket Sudoku', 'Six-Square Sudoku', 'Classic Sudoku', 'Binary Garden', 'Latin Square', 'Number Placement', 'Arithmetic Cages'],
  ['Deduction', 'Object Arrangement', 'Logic Grid', 'Rule Filter', 'Conditional Trail', 'Ordering Challenge', 'Constraint Chain'],
  ['Matching Pairs', 'Sequence Recall', 'Grid Memory', 'Position Memory', 'Colour Memory', 'Object Recognition']
];

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
const range = n => Array.from({length:n}, (_,i) => i);
const int = (r,lo,hi) => lo + Math.floor(r() * (hi-lo+1));
function shuffle(list, r) {
  const a = list.slice();
  for (let i=a.length-1;i>0;i--) {
    const j = int(r,0,i);
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
const signs = ['●','▲','■','◆','★','⬟','✦','♥','✚','☾','✿','☀'];
const colours = ['Mint','Lilac','Coral','Gold','Azure','Rose','Lime','Peach','Teal','Amber'];
const objects = ['Shell','Kite','Pear','Bell','Leaf','Crown','Acorn','Key','Moon','Star','Ring','Cup','Boat','Shoe','Hat','Drum','Nest','Book','Lamp','Coin'];
const arrows = ['↑','→','↓','←'];
function mask(full, holes, columns, choices, objective, clue, explanation, r) {
  const source = full.map(String);
  const missing = holes.slice().sort((a,b)=>a-b);
  return {kind:'fill', columns, tiles:source.map((v,i)=>missing.includes(i)?null:v),
    answer:missing.map(i=>source[i]), choices:shuffle([...new Set(choices.map(String))],r),
    objective,clue,explanation};
}
function numericChoices(vals,r) {
  const result = new Set(vals);
  while(result.size < Math.min(9, vals.length+3)) {
    const v = vals[int(r,0,vals.length-1)];
    result.add(Math.max(0,v+int(r,-5,5)));
  }
  return [...result];
}
function ends(n,d) {return range(d).map(i=>n-1-i);}
function seq(tiles, answer, columns, objective, clue, explanation) {
  return {kind:'sequence',tiles:tiles.map(String),answer,columns,objective,clue,explanation,choices:[]};
}
function numberPuzzle(m,d,r) {
  const a=int(r,2,20), b=int(r,2,8), length=4+d;
  if(m===0 || m===1) {
    const c = int(r,1,4);
    const vals=range(length).map(i=>a+b*i+(m===1?c*i*(i-1)/2:0));
    const holes=m===0?shuffle(range(length-2).map(i=>i+1),r).slice(0,d):ends(length,d);
    return mask(vals,holes,length,numericChoices(holes.map(i=>vals[i]),r),
      m===0?'Restore the missing numbers. Each step is the same size.':'Continue the sequence. Each jump grows by the same amount.',
      m===0?'Compare the distance between the first and last numbers.':'Compare the first two differences.',
      m===0?'Each term increases by '+b+'.':'The first jump is '+b+' and every jump grows by '+c+'.',r);
  }
  if(m===2) {
    const vals=shuffle(range(9+d*3).map(i=>i+a),r).slice(0,4+d);
    const chosen=shuffle(vals,r).slice(0,2+Math.floor(d/2)).sort((x,y)=>x-y);
    const totals=chosen.map((_,i)=>chosen.slice(0,i+1).reduce((s,v)=>s+v,0));
    return seq(vals,chosen.map(v=>vals.indexOf(v)),4,
      'Build these running totals in order: '+totals.join(' → ')+'.',
      'The first tile equals the first total. Then subtract consecutive totals.',
      'Tap '+chosen.join(', ')+' to reach '+totals.join(', ')+'.');
  }
  if(m===3 || m===5) {
    const n=2+d;
    const rows=range(n).map((_,i)=>[a+b*i,int(r,2,12)]);
    const op=m===3?'+':'×';
    const vals=rows.flatMap(([x,y])=>[x,y,op==='+'?x+y:x*y]);
    const holes=range(n-1).map(i=>3*i+5);
    return mask(vals,holes,3,numericChoices(holes.map(i=>vals[i]),r),
      'Complete each row. The third tile is the '+(op==='+'?'sum':'product')+' of its neighbours.',
      'Work across one row at a time.', 'Use '+rows.map(([x,y])=>x+' '+op+' '+y).join(', ')+'.',r);
  }
  if(m===4) {
    const vals=shuffle(range(40).map(i=>i+a),r).slice(0,4+d);
    const sorted=vals.slice().sort((x,y)=>x-y);
    return seq(vals,sorted.map(v=>vals.indexOf(v)),4,'Tap every number from smallest to largest.','Find the smallest remaining number.','The ascending order is '+sorted.join(', ')+'.');
  }
  let square=[8,1,6,3,5,7,4,9,2];
  for(let j=0,n=int(r,0,3);j<n;j++) square=range(9).map(i=>square[6-3*(i%3)+Math.floor(i/3)]);
  if(r()>.5) square=range(9).map(i=>square[3*Math.floor(i/3)+2-i%3]);
  const vals=square.map(x=>x*b+a);
  const holes=shuffle([0,1,2],r).map((c,i)=>3*i+c).slice(0,d);
  return mask(vals,holes,3,numericChoices(holes.map(i=>vals[i]),r),'Make every row, column and diagonal add to '+(15*b+3*a)+'.','Subtract the visible numbers in a row from the target.','Each line totals '+(15*b+3*a)+'.',r);
}
function patternPuzzle(m,d,r) {
  const labels=shuffle(m===1?colours:signs,r);
  const n=3+d, phase=int(r,0,3);
  if(m===3) {
    const step=r()>.5?1:3;
    const vals=range(4+d).map(i=>arrows[(phase+i*step)%4]);
    return mask(vals,ends(vals.length,d),vals.length,arrows,'Continue the quarter-turn pattern.','Compare the direction of two adjacent arrows.','Turn '+(step===1?'clockwise':'counterclockwise')+' by 90° each time.',r);
  }
  if(m===4) {
    const half=labels.slice(0,n);
    const vals=[...half,...half.slice().reverse()];
    return mask(vals,ends(vals.length,d),n*2,half,'Complete the reflection across the centre.','Count the same number of tiles from each end.','Both halves mirror each other around the central seam.',r);
  }
  if(m===2 || m===5 || m===6) {
    if(m===6) {
      if(d===1) {
        const vals=[labels[0],labels[0]+labels[0],labels[1],labels[1]+labels[1]];
        return mask(vals,[3],2,[labels[0],labels[1],labels[0]+labels[1],labels[1]+labels[1]],
          'Apply the same change to the second row.',
          'Compare how the left tile turns into the right tile in row 1.',
          'The right tile repeats the left shape twice.',r);
      }
      if(d===2) {
        const vals=[labels[0],labels[0]+labels[0],labels[0]+labels[0]+labels[0],labels[1],labels[1]+labels[1],labels[1]+labels[1]+labels[1]];
        const choices=[labels[0]+labels[0],labels[1]+labels[1],labels[0]+labels[0]+labels[0],labels[1]+labels[1]+labels[1],labels[0]+labels[1]];
        return mask(vals,[4,5],3,choices,
          'Apply the growth pattern from the first row to the second row.',
          'Count how many symbols appear in each column of row 1.',
          'Each column adds one more copy of the row symbol: 1, then 2, then 3.',r);
      }
      const vals=[labels[0],labels[1],labels[0]+labels[1],labels[2],labels[3],labels[2]+labels[3],labels[4],labels[5],labels[4]+labels[5]];
      const choices=[labels[2]+labels[3],labels[4]+labels[5],labels[3]+labels[2],labels[5]+labels[4],labels[0]+labels[3],labels[2]+labels[5]];
      return mask(vals,[5,8],3,choices,
        'Each row combines its first two tiles into the third. Complete rows 2 and 3.',
        'Look at the order of symbols in the third column of row 1.',
        'Place the first tile of the row before the second tile.',r);
    }
    const size=n;
    const vals=range(size*size).map(i=>labels[(i%size+(m===2?0:Math.floor(i/size)))%size]);
    const holes=range(d).map(i=>size*(i+1)+int(r,0,size-1));
    return mask(vals,holes,size,labels.slice(0,size),
      m===2?'Each row copies the first. Restore its missing tiles.':'Each row shifts the pattern one place left. Fill the gaps.',
      'Read the first row before looking down the grid.',
      m===2?'Every column contains matching shapes.':'Each row starts with the next shape of the first row.',r);
  }
  const cycle=labels.slice(0,d+1);
  if(m===1) cycle.splice(1,0,cycle[0]);
  const vals=range(cycle.length*2+d).map(i=>cycle[i%cycle.length]);
  return mask(vals,ends(vals.length,d),cycle.length,labels.slice(0,Math.max(4,cycle.length)),'Continue the repeating '+(m===1?'colour rhythm.':'shape sequence.'),'Find the shortest repeating group.','Repeat '+cycle.join(' · ')+'.',r);
}
// Count Latin/Sudoku completions with minimum-remaining-values search.
// A cutoff of two is sufficient to distinguish unique from ambiguous grids.
export function countSolutions(tiles,n,boxRows=0,boxCols=0,relations=[]) {
  const grid=tiles.map(v=>v===null?0:Number(v));
  if(grid.length!==n*n || tiles.some((v,i)=>v!==null && (!Number.isInteger(grid[i]) || grid[i]<1 || grid[i]>n))) return 0;
  const full=(1<<n)-1;
  const rows=Array(n).fill(0),cols=Array(n).fill(0),boxes=Array(n).fill(0);
  const box=i=>Math.floor(Math.floor(i/n)/boxRows)*(n/boxCols)+Math.floor(i%n/boxCols);
  for(let i=0;i<grid.length;i++) {
    const value=grid[i]; if(!value) continue;
    if(!Number.isInteger(value)||value<1||value>n) return 0;
    const bit=1<<(value-1), y=Math.floor(i/n),x=i%n,j=boxRows?box(i):0;
    if((rows[y]|cols[x]|(boxRows?boxes[j]:0))&bit) return 0;
    rows[y]|=bit; cols[x]|=bit; if(boxRows) boxes[j]|=bit;
  }
  const compatible = ({a,b,sum}) => {
    const x=grid[a],y=grid[b];
    if(sum===undefined) return (!x||!y||x<y) && (!x||x<n) && (!y||y>1);
    if(x&&y) return x+y===sum;
    return (!x || (sum-x>=1 && sum-x<=n)) && (!y || (sum-y>=1 && sum-y<=n));
  };
  if(!relations.every(compatible)) return 0;
  const related=range(n*n).map(i=>relations.filter(rule=>rule.a===i||rule.b===i));
  let count=0;
  function visit() {
    let k=-1,best=0,width=n+1;
    for(let i=0;i<grid.length;i++) if(grid[i]===0) {
      const mask=full&~(rows[Math.floor(i/n)]|cols[i%n]|(boxRows?boxes[box(i)]:0));
      if(!mask) return;
      let w=0;for(let v=mask;v;v&=v-1) w++;
      if(w<width) {k=i;best=mask;width=w;if(w===1) break;}
    }
    if(k<0){count++;return;}
    const y=Math.floor(k/n),x=k%n,j=boxRows?box(k):0;
    for(let v=best;v&&count<2;v&=v-1){
      const bit=v&-v;
      grid[k]=Math.log2(bit)+1;rows[y]|=bit;cols[x]|=bit;if(boxRows)boxes[j]|=bit;
      if(related[k].every(compatible)) visit();
      grid[k]=0;rows[y]^=bit;cols[x]^=bit;if(boxRows)boxes[j]^=bit;
    }
  }
  visit();return count;
}
export function countBinarySolutions(tiles,n) {
  const grid=tiles.map(v=>v===null?-1:v==='0'?0:v==='1'?1:-2);
  if(grid.length!==n*n||grid.includes(-2)) return 0;
  const half=n/2;
  function ok(i,val) {
    const y=Math.floor(i/n),x=i%n;
    let rCnt=0,cCnt=0;
    for(let k=0;k<n;k++) {
      const rv=k===x?val:grid[y*n+k];
      if(rv===val)rCnt++;
      const cv=k===y?val:grid[k*n+x];
      if(cv===val)cCnt++;
    }
    if(rCnt>half||cCnt>half)return false;
    const rowAt=cx=>cx===x?val:grid[y*n+cx];
    const colAt=cy=>cy===y?val:grid[cy*n+x];
    for(let dx=-2;dx<=0;dx++) {
      const a=x+dx;
      if(a>=0&&a+2<n&&rowAt(a)===val&&rowAt(a+1)===val&&rowAt(a+2)===val)return false;
    }
    for(let dy=-2;dy<=0;dy++) {
      const a=y+dy;
      if(a>=0&&a+2<n&&colAt(a)===val&&colAt(a+1)===val&&colAt(a+2)===val)return false;
    }
    return true;
  }
  for(let i=0;i<grid.length;i++) if(grid[i]!==-1&&!ok(i,grid[i])) return 0;
  let count=0;
  function visit() {
    let pick=-1,opts=null;
    for(let i=0;i<grid.length;i++) if(grid[i]===-1) {
      const legal=[0,1].filter(v=>ok(i,v));
      if(!legal.length)return;
      if(legal.length===1){pick=i;opts=legal;break;}
      if(pick<0){pick=i;opts=legal;}
    }
    if(pick<0){count++;return;}
    for(const v of opts){
      grid[pick]=v;
      visit();
      grid[pick]=-1;
      if(count>=2)return;
    }
  }
  visit();
  return count;
}
function gridPuzzle(m,d,r) {
  if(m===3) {
    const n=d===3?6:4;
    const valid=range(1<<n).map(i=>i.toString(2).padStart(n,'0')).filter(s=>!s.includes('000')&&!s.includes('111')&&s.split('1').length-1===n/2);
    const first=shuffle(valid.filter(s=>!/(000|111)/.test(s+s)&&new Set(range(n).map(i=>s.slice(i)+s.slice(0,i))).size===n),r)[0];
    const base=range(n*n).map(i=>first[(Math.floor(i/n)+i%n)%n]);
    const vals=r()>.5?base:base.map(v=>v==='0'?'1':'0');
    const board=vals.slice(), holes=[];
    const target=d===1?6:d===2?9:18;
    for(const i of shuffle(range(n*n),r)) {
      board[i]=null;
      if(countBinarySolutions(board,n)===1) holes.push(i);
      else board[i]=vals[i];
      if(holes.length>=target) break;
    }
    const p=mask(vals,holes,n,['0','1'],'Fill every row and column with '+n/2+' zeros and '+n/2+' ones, with no three matching digits side by side.','Count the zeros and ones in a line, and watch for pairs like 00 or 11 that force the neighbour.','Each row and column needs '+n/2+' zeros and '+n/2+' ones without three identical digits in a row.',r);
    p.binaryRule={size:n};
    return p;
  }
  const sudoku=m<3,n=sudoku?[4,6,9][m]:d+3;
  const br=sudoku?(n===9?3:2):0,bc=sudoku?n/br:0;
  const digits=shuffle(range(n).map(i=>i+1),r);
  const perm=(size,grp)=>grp?shuffle(range(size/grp),r).flatMap(b=>shuffle(range(grp),r).map(i=>b*grp+i)):shuffle(range(size),r);
  const ys=perm(n,br),xs=perm(n,bc);
  const vals=range(n*n).map(i=>{
    const y=ys[Math.floor(i/n)],x=xs[i%n];
    return digits[((sudoku?bc*(y%br)+Math.floor(y/br):y)+x)%n];
  });
  const relations=[];
  if(m===5||m===6) {
    const used=new Set();
    for(const i of shuffle(range(n*n).filter(i=>i%n<n-1),r)) {
      if(used.has(i)||used.has(i+1))continue;
      used.add(i);used.add(i+1);
      if(m===6)relations.push({a:i,b:i+1,sum:vals[i]+vals[i+1]});
      else {
        const a=vals[i]<vals[i+1]?i:i+1;
        relations.push({a,b:a===i?i+1:i});
      }
      if(relations.length===d+1)break;
    }
  }
  const board=vals.slice(), holes=[];
  const target=Math.floor(n*n*(0.27+0.09*d));
  for(const i of shuffle(range(n*n),r)) {
    board[i]=null;
    if(countSolutions(board,n,br,bc,relations)===1) holes.push(i);else board[i]=vals[i];
    if(holes.length>=target) break;
  }
  const ref=i=>'R'+(1+Math.floor(i/n))+'C'+(1+i%n);
  const rules=relations.map(({a,b,sum})=>sum===undefined?ref(a)+' < '+ref(b):ref(a)+' + '+ref(b)+' = '+sum);
  const objective='Place 1–'+n+' once in each row and column'+(sudoku?' and each '+br+'×'+bc+' box.':'.')+(rules.length?' '+(m===6?'Cage totals':'Placement rules')+': '+rules.join(' · ')+'.':'');
  const puzzle=mask(vals,holes,n,digits,objective,'Rule out digits already used in the row and column'+(sudoku?' and surrounding box.':'.')+(rules.length?' Check the extra constraints before placing a digit.':''),'Every row and column contains each digit exactly once.'+(rules.length?' The extra constraints also hold.':''),r);
  puzzle.gridRule={size:n,boxRows:br,boxCols:bc,relations};
  return puzzle;
}
function logicPuzzle(m,d,r) {
  const n=3+d, labels=shuffle(objects,r).slice(0,n), tiles=shuffle(labels,r);
  if(m===0 || m===3) {
    const vals=shuffle(range(20+d*10).map(i=>i+1),r).slice(0,5+d);
    const div=int(r,2,4);
    if(m===0){
      const target=vals[int(r,0,vals.length-1)],rem=target%div,near=vals.filter(x=>x%div===rem).sort((a,b)=>a-b);
      const k=near.indexOf(target);
      if(d>=2&&near.length>=2){
        const pair=k+1<near.length?[near[k],near[k+1]]:[near[k-1],near[k]];
        const lo=near.indexOf(pair[0])?near[near.indexOf(pair[0])-1]:0;
        const hi=near.indexOf(pair[1])+1<near.length?near[near.indexOf(pair[1])+1]:Math.max(...vals)+1;
        const clues=['Strictly between '+lo+' and '+hi+'.','Leaves remainder '+rem+' when divided by '+div+'.'];
        return {...seq(vals,pair.map(x=>vals.indexOf(x)),4,'Tap both numbers that satisfy all clues, smallest first.','Filter by range first, then check the remainder.',
          'Only '+pair.join(' and ')+' meet every clue.'),clues};
      }
      const low=k?near[k-1]:0,high=k+1<near.length?near[k+1]:Math.max(...vals)+1;
      const clues=['Strictly between '+low+' and '+high+'.','Leaves remainder '+rem+' when divided by '+div+'.'];
      if(d>=2) clues.push(target%2===0?'It is an even number.':'It is an odd number.');
      return {...seq(vals,[vals.indexOf(target)],4,'Find the single number that satisfies all the clues.','Apply the range bounds first, then test the remainder.',
        'Only '+target+' meets every clue.'),clues};
    }
    const remainder=vals[0]%div,targets=vals.filter(x=>x%div===remainder).sort((a,b)=>a-b);
    return seq(vals,targets.map(x=>vals.indexOf(x)),4,'Tap every number with remainder '+remainder+' after division by '+div+', smallest first.','Look for numbers separated by multiples of '+div+'.','The matching tiles are '+targets.join(', ')+'.');
  }
  if(m===2) {
    const marks=shuffle(signs,r).slice(0,n);
    const vals=labels.flatMap((name,i)=>[name,marks[i]]);
    const missing=shuffle(range(n),r).slice(0,d).sort((a,b)=>a-b);
    const hiddenMarks=missing.map(i=>marks[i]);
    const clues=[];
    for(let idx=0;idx<missing.length;idx++) {
      const who=missing[idx], forbid=missing.slice(idx+1);
      if(forbid.length) {
        for(const other of forbid) clues.push(labels[who]+' does not carry '+marks[other]+'.');
      } else if(missing.length===1) {
        clues.push(...shuffle(labels.map((name,i)=>i===who?null:name+' carries '+marks[i]+'.').filter(Boolean),r));
      }
    }
    const holes=missing.map(i=>2*i+1);
    const p=mask(vals,holes,2,marks,'Each object owns a different symbol. Use the clues to complete the table.','Cross off the symbols already placed in the table, then apply the elimination clues.',
      missing.map(i=>labels[i]+' → '+marks[i]).join(', ')+'.',r);
    p.clues=shuffle(clues,r);
    return p;
  }
  let constraints=[];
  if(m===1) constraints=labels.slice(1).map((v,i)=>v+' sits immediately after '+labels[i]+'.');
  if(m===4) constraints=labels.slice(1).map((v,i)=>'If '+labels[i]+' is tapped, '+v+' must follow immediately.');
  if(m===5) constraints=labels.slice(1).map((v,i)=>labels[i]+' finishes before '+v+'.');
  if(m===6) constraints=[labels[0]+' is first.',...labels.slice(2).map((v,i)=>v+' is two places after '+labels[i]+'.')];
  return {...seq(tiles,labels.map(v=>tiles.indexOf(v)),3,'Tap every tile in the unique order that satisfies all clues.','Find the only possible first tile, then follow its links.','The complete order is '+labels.join(' → ')+'.'),clues:shuffle(constraints,r)};
}
function memoryPuzzle(m,d,r) {
  const n=3+d;
  if(m===0 || m===5){
    const labels=shuffle(m===0?signs:objects,r).slice(0,n);
    return {kind:'pairs',tiles:shuffle([...labels,...labels],r),columns:d===3?4:n,answer:[],choices:[],
      objective:'Turn over two tiles at a time and match every '+(m===0?'symbol':'object')+' pair.',
      clue:'Remember where each new tile appears.',explanation:'Each tile has exactly one matching partner.'};
  }
  const size=m===2?9+d*3:n+1;
  const labels=m===2||m===3?range(size).map(i=>String(i+1)):shuffle(m===4?colours:signs,r).slice(0,size);
  const answer=shuffle(range(size),r).slice(0,n);
  return {kind:'memory',tiles:labels,answer,columns:m===2?3:Math.min(4,size),choices:[],
    objective:'Watch the '+(['','symbols','grid squares','positions','colour names'][m])+' light up, then tap them in the same order.',
    clue:'Follow the flashes in small groups.',explanation:'The sequence was '+answer.map(i=>labels[i]).join(' → ')+'.'};
}
const generators=[numberPuzzle,patternPuzzle,gridPuzzle,logicPuzzle,memoryPuzzle];
export function generate(world,mechanic,difficulty,seed) {
  if(!mechanics[world]?.[mechanic]) throw Error('Unknown puzzle mechanic');
  if(!Number.isInteger(difficulty)||difficulty<1||difficulty>3) throw Error('Invalid difficulty');
  const r=random(seed),p=generators[world](mechanic,difficulty,r);
  return {...p,title:mechanics[world][mechanic],source:{world,mechanic,difficulty,seed}};
}
export function validate(p){
  if(!p || !Array.isArray(p.tiles)|| !p.tiles.length || !Array.isArray(p.answer) || !p.source) return false;
  const {world,mechanic,difficulty,seed}=p.source;
  if(!mechanics[world]?.[mechanic]) return false;
  const expected=generate(world,mechanic,difficulty,seed);
  if(['kind','columns','objective','tiles','answer','choices','gridRule'].some(key=>JSON.stringify(expected[key])!==JSON.stringify(p[key]))) return false;
  if(p.kind==='fill'){
    if(p.tiles.filter(v=>v===null).length!==p.answer.length||p.answer.some(v=>!p.choices.includes(v)))return false;
    if(expected.gridRule) {
      const {size,boxRows,boxCols,relations}=expected.gridRule;
      let k=0;
      if(countSolutions(p.tiles,size,boxRows,boxCols,relations)!==1 || countSolutions(p.tiles.map(v=>v===null?p.answer[k++]:v),size,boxRows,boxCols,relations)!==1)return false;
    }
    if(expected.binaryRule) {
      const {size}=expected.binaryRule;
      let k=0;
      if(countBinarySolutions(p.tiles,size)!==1 || countBinarySolutions(p.tiles.map(v=>v===null?p.answer[k++]:v),size)!==1)return false;
    }
    return true;
  }
  if(p.kind==='pairs') return p.tiles.every(v=>p.tiles.filter(t=>t===v).length===2);
  return p.answer.length>0&&p.answer.every(i=>Number.isInteger(i)&&i>=0&&i<p.tiles.length)&&new Set(p.answer).size===p.answer.length;
}


