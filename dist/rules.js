import {pathStep,solvePath,complexHint,slideHint} from './late.js';

const controls = {
  fill: 'Tap an empty square, then pick a value.',
  sequence: 'Tap tiles in the right order.',
  memory: 'Watch the flashes, then repeat the pattern.',
  pairs: 'Flip two tiles to find matching pairs.',
  rotate: 'Tap a tile to turn it clockwise.',
  swap: 'Tap two tiles to swap them.',
  slide: 'Tap a tile next to the gap to slide it.',
  path: 'Start at S and trace a path to G.',
  manipulate: 'Follow the rule below. Undo reverses your last move.'
};

export function moveLimit(puzzle) {
  let reference = puzzle.answer.length;
  switch (puzzle.kind) {
    case 'pairs': reference = puzzle.tiles.length * 2; break;
    case 'path': reference -= 1; break;
    case 'swap': reference = puzzle.tiles.length; break;
    case 'slide': reference = puzzle.tiles.length * 8; break;
    case 'rotate':
      reference = puzzle.tiles.reduce((sum, value, index) =>
        sum + (Number(puzzle.answer[index]) - Number(value) + 4) % 4, 0);
      break;
  }
  return Math.max(2, Math.floor(reference * 1.5));
}

export function starsFor(game) {
  if (game.hints > 2 || game.errors >= 2) return 1;
  return game.hints === 0 && game.errors === 0 && game.board.moves <= moveLimit(game.puzzle) ? 3 : 2;
}

export function ruleText(game) {
  const p = game.puzzle;
  const text = [p.objective, controls[p.kind]];
  if (p.limit) text.push('Each step uses one move. Undo restores that move.');
  text.push('Keyboard shortcuts: H for Hint, N for Notes (on grid puzzles), Z or U for Undo, Esc for Pause.');
  if (game.mode === 'practice') {
    text.push('Practice is unscored with unlimited tries, free hints, and sample solutions.');
  } else {
    text.push('You have 3 tries per puzzle — 3 mistakes end the round. Earn 3★ with zero mistakes, zero hints, and at most ' + moveLimit(p) + ' moves.');
    if (p.kind === 'pairs') text.push('A mismatched pair counts as two reveals. Exploring a pair does not count as a mistake.');
    if (game.mode === 'adventure') text.push('Each new best star earns 5 coins. Finishing a world for the first time adds 100 coins.');
    if (game.mode === 'daily') text.push('The first completion of today’s puzzle earns 25 coins.');
    text.push('You start with three free hints. When your hint balance reaches zero, watch a rewarded ad or visit the Store to refill.');
  }
  return text;
}

// Use the closest printed numbers, even when no adjacent pair is visible.
export function equalJumpExample(puzzle) {
  if (puzzle.title !== 'Missing Numbers') return null;
  let previous = -1, start = -1, end = -1;
  for (const [i, value] of puzzle.tiles.entries()) {
    if (value == null) continue;
    if (previous >= 0 && (start < 0 || i - previous < end - start)) {
      start = previous;
      end = i;
    }
    previous = i;
  }
  if (start < 0) return null;
  const from = puzzle.tiles[start], to = puzzle.tiles[end];
  const clue = end === start + 1 ? 'How much does the number change from ' + from + ' to ' + to + '?' :
    'From ' + from + ' to ' + to + ' there are ' + (end - start) + ' equal jumps. How big is one jump?';
  return {start, end, clue};
}

export function boardClue(puzzle, board, index) {
  const example = equalJumpExample(puzzle);
  if (example) return example.clue;
  if (puzzle.rule === 'domino' || puzzle.rule === 'signal') {
    const previous = board.route.at(-1);
    const link = puzzle.tiles[previous ?? puzzle.answer[0]].split(' → ');
    return previous === undefined
      ? 'Find the link that starts with ' + link[0] + '.'
      : 'Your last link ends at ' + link[1] + '. Find that symbol on the left.';
  }
  if (!Number.isInteger(index) || index < 0 || puzzle.kind !== 'fill') return puzzle.clue;
  const w = puzzle.columns;
  const row = Math.floor(index / w), col = index % w;
  if (puzzle.rule === 'crossSums' || puzzle.rule === 'productSums') {
    let hole=0;
    const values=puzzle.tiles.map(v=>v===null?Number(board.filled[hole++]||0):Number(v));
    const used=values.filter(v=>v>0);
    const across=[0,1,2].reduce((sum,j)=>sum+values[row*w+j],0);
    const colVals=[0,1,2].map(j=>values[j*w+col]);
    const rowLeft=Number(puzzle.tiles[row*w+3].slice(2))-across;
    if (puzzle.rule === 'productSums') {
      const colTarget=Number(puzzle.tiles[12+col].slice(2));
      const downProd=colVals.reduce((p,v)=>v>0?p*v:p,1);
      return 'Row '+(row+1)+' still needs '+rowLeft+' across its gaps; column '+(col+1)+' multiplies toward '+colTarget+
        ' (currently '+downProd+'). Available: '+puzzle.choices.filter(v=>!used.includes(Number(v))).join(', ')+'.';
    }
    const down=colVals.reduce((sum,v)=>sum+v,0);
    const colLeft=Number(puzzle.tiles[12+col].slice(2))-down;
    return 'Row '+(row+1)+' still needs '+rowLeft+' across its gaps; column '+(col+1)+' needs '+colLeft+
      '. Test an unused digit against both totals. Available: '+puzzle.choices.filter(v=>!used.includes(Number(v))).join(', ')+'.';
  }
  const {world, mechanic} = puzzle.source || {};
  if (world === 0 && (mechanic === 3 || mechanic === 5)) {
    const [a,b] = puzzle.tiles.slice(row*w, row*w+2);
    return 'In row ' + (row+1) + ', combine ' + a + ' and ' + b +
      (mechanic === 3 ? ' by addition.' : ' by multiplication.');
  }
  if (world === 0 && mechanic === 0) {
    return 'There are ' + (w-1) + ' equal jumps between ' + puzzle.tiles[0] + ' and ' + puzzle.tiles[w-1] +
      '. Divide their difference by ' + (w-1) + ' to find one jump.';
  }
  if (puzzle.binaryRule) {
    const {size} = puzzle.binaryRule;
    let hole = 0;
    const cells = puzzle.tiles.map(v => v === null ? board.filled[hole++] : v);
    const rowVals = Array.from({length:size}, (_,x) => cells[row*size+x]);
    const colVals = Array.from({length:size}, (_,y) => cells[y*size+col]);
    const r0 = rowVals.filter(v => v === '0').length, r1 = rowVals.filter(v => v === '1').length;
    const c0 = colVals.filter(v => v === '0').length, c1 = colVals.filter(v => v === '1').length;
    const z = n => n === 1 ? '1 zero' : n + ' zeros', o = n => n === 1 ? '1 one' : n + ' ones';
    return 'Row ' + (row+1) + ' has ' + z(r0) + ' and ' + o(r1) + ' (needs ' + (size/2) + ' each). Column ' +
      (col+1) + ' has ' + z(c0) + ' and ' + o(c1) + '. Avoid 00 or 11 pairs where forbidden.';
  }
  if (puzzle.rule === 'mirror' || puzzle.rule === 'cipher') {
    const partnerCol = w - 1 - col;
    const partner = puzzle.tiles[row * w + partnerCol];
    return 'Look across the mirror at row ' + (row+1) + ', column ' + (partnerCol+1) +
      (partner != null ? ' (' + partner + ')' : '') + '.' +
      (puzzle.rule === 'cipher' ? ' Then advance one step along the repeating key.' : '');
  }
  if (puzzle.rule === 'halfTurn') {
    const rows = Math.ceil(puzzle.tiles.length / w);
    const partner = puzzle.tiles[(rows - 1 - row) * w + (w - 1 - col)];
    return 'Rotate 180° to row ' + (rows - row) + ', column ' + (w - col) +
      (partner != null ? ' (' + partner + ')' : '') + ' for the matching symbol.';
  }
  if (puzzle.rule?.type === 'compass') {
    return 'Follow row ' + (row+1) + ' from left to right: each step turns ' + puzzle.rule.step +
      ' quarter-turn' + (puzzle.rule.step === 1 ? '' : 's') + ' clockwise.';
  }
  if (world === 0 && mechanic === 6) {
    let hole = 0;
    const cells = puzzle.tiles.map(v => v === null ? Number(board.filled[hole++] || 0) : Number(v));
    const rowSum = [0,1,2].reduce((s,c) => s + cells[row*3+c], 0);
    const rowGaps = [0,1,2].filter(c => puzzle.tiles[row*3+c] === null && board.filled[puzzle.tiles.slice(0,row*3+c).filter(x=>x===null).length] == null).length;
    const filled = 3 - rowGaps;
    return 'Row ' + (row+1) + ' adds to ' + rowSum + ' across ' + filled + (filled === 1 ? ' square' : ' squares') + '. Subtract from the target sum.';
  }
  if (puzzle.gridRule) {
    const {size,boxRows,boxCols,relations} = puzzle.gridRule;
    let hole = 0;
    const cells = puzzle.tiles.map(v => v === null ? board.filled[hole++] : v);
    const used = new Set(cells.filter((v,i) => {
      const y = Math.floor(i/w), x = i%w;
      return v != null && (y === row || x === col || (boxRows && boxCols &&
        Math.floor(y/boxRows) === Math.floor(row/boxRows) && Math.floor(x/boxCols) === Math.floor(col/boxCols)));
    }));
    const digits = Array.from({length:size}, (_,i) => String(i+1)).filter(v=>!used.has(v));
    const rel = relations?.find(r => r.a === index || r.b === index);
    const relNote = rel ? ' Clue: ' + (rel.sum !== undefined
      ? 'row ' + (1+Math.floor(rel.a/w)) + ' col ' + (1+rel.a%w) + ' + row ' + (1+Math.floor(rel.b/w)) + ' col ' + (1+rel.b%w) + ' = ' + rel.sum + '.'
      : 'row ' + (1+Math.floor(rel.a/w)) + ' col ' + (1+rel.a%w) + ' < row ' + (1+Math.floor(rel.b/w)) + ' col ' + (1+rel.b%w) + '.') : '';
    return 'Check row ' + (row+1) + ', column ' + (col+1) + ': ' + (digits.length === 1
      ? 'only ' + digits[0] + ' is left'
      : 'could be ' + digits.join(', ')) + ' (checking row, column' + (boxRows ? ' & box' : '') + ').' + relNote;
  }
  return puzzle.clue;
}

export const supportsNotes = p => p.kind === 'fill' && !!(p.gridRule || p.binaryRule || p.rule === 'crossSums' || p.rule === 'productSums');

export function nextHole(p, b) {
  return p.answer.findIndex((_, i) => b.filled[i] == null);
}

const nextIndexHandlers = {
  fill: (p, b) => p.tiles.map((t, i) => t === null ? i : -1).filter(i => i >= 0)[b.selected >= 0 ? b.selected : nextHole(p, b)],
  sequence: (p, b) => p.answer[b.route.length],
  memory: (p, b) => p.answer[b.route.length],
  path: (p, b) => {
    const route = solvePath(p, b.route);
    const landing = route?.[b.route.length];
    return landing == null ? undefined : p.tiles.findIndex((_, i) => pathStep(p, b.route, i)?.at(-1) === landing);
  },
  pairs: (p, b) => b.open.length
    ? p.tiles.findIndex((v, i) => v === p.tiles[b.open[0]] && i !== b.open[0])
    : p.tiles.findIndex((_, i) => !b.matched.includes(i)),
  slide: (p, b) => slideHint(p, b.tiles),
  manipulate: (p, b) => complexHint(p, {cells: b.tiles, selected: b.selected})
};

export function nextIndex(p, b) {
  const fn = nextIndexHandlers[p.kind];
  return fn ? fn(p, b) : b.tiles.findIndex((v, i) => v !== p.answer[i]);
}

export function stepHintText(p, b, index, stage) {
  let text = boardClue(p, b, index);
  if (p.title === 'Missing Numbers') {
    if (stage === 2) return 'Use the same jump between every pair of neighboring tiles.';
    if (stage === 3) return 'Start at the nearest printed number. Count forward or backward by one jump per arrow.';
    return text;
  }
  if (stage === 2) return 'Check the highlighted square.';
  if (stage === 3) {
    if (p.kind === 'fill') return text + ' Place ' + p.answer[b.selected >= 0 ? b.selected : nextHole(p, b)] + ' here.';
    if (p.kind === 'swap') return 'Move ' + p.answer[index] + ' to position ' + (index + 1) + '. Select the matching tile and its destination.';
    if (p.kind === 'rotate') return 'Turn the highlighted tile clockwise until it matches the target.';
    return 'Select position ' + (index + 1) + ' next. ' + p.clue;
  }
  return text;
}

export function sampleSolution(p) {
  if (p.kind === 'pairs') {
    return 'Pair identical tiles. ' + [...new Set(p.tiles)].map(v => v + ' at ' + p.tiles.map((x, i) => x === v ? i + 1 : null).filter(Boolean).join(' and ')).join('. ');
  }
  if (p.kind === 'path') {
    const route = [p.answer[0]], inputs = [];
    for (const dest of p.answer.slice(1)) {
      const i = p.tiles.findIndex((_, j) => pathStep(p, route, j)?.at(-1) === dest);
      inputs.push('R' + (1 + Math.floor(i / p.columns)) + 'C' + (1 + i % p.columns));
      route.push(dest);
    }
    return 'From S, select these squares in order: ' + inputs.join(' → ') + '.';
  }
  if (['sequence', 'memory', 'manipulate'].includes(p.kind)) {
    return 'Positions in order: ' + p.answer.map(i => i + 1).join(' → ') + '.';
  }
  return (p.kind === 'fill' ? 'Missing tiles in reading order: ' : 'Target layout in reading order: ') + p.answer.join(' · ') + '.';
}

