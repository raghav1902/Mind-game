const controls = {
  fill: 'Select any empty space, then choose its value. You can fill the spaces in any order.',
  sequence: 'Tap one tile at a time in the required order.',
  memory: 'Watch the flashes, then repeat them in order. In Practice, Watch again replays the remaining steps.',
  pairs: 'Reveal two tiles at a time. A matching pair stays face up.',
  rotate: 'Each tap turns one tile clockwise by a quarter turn.',
  swap: 'Select a tile, then select the tile to exchange with it.',
  slide: 'Tap a tile directly beside the empty space to slide it. Diagonal moves are unavailable.',
  path: 'Start at S. Tap adjacent squares, trace a path, or use the arrow keys to reach G.',
  manipulate: 'Follow the board rule below. Undo takes back your last input.'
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
  if (game.hints > 2) return 1;
  return game.hints === 0 && game.errors <= 1 && game.board.moves <= moveLimit(game.puzzle) ? 3 : 2;
}

export function ruleText(game) {
  const p = game.puzzle;
  const text = [p.objective, controls[p.kind]];
  if (p.limit) text.push('Each step uses one move. Undo restores that move.');
  text.push('Keyboard shortcuts: H for Hint, N for Notes (on grid puzzles), Z or U for Undo, Esc for Pause.');
  if (game.mode === 'practice') {
    text.push('Practice is unscored. Hints, retries and the sample solution are free.');
  } else {
    text.push('Earn three stars with zero hints, at most one mistake and at most ' + moveLimit(p) +
      ' moves. Completing with up to two hints earns at least two stars. Every finish earns a star.');
    if (p.kind === 'pairs') text.push('A mismatched pair counts as two reveals. Exploring a pair does not count as a mistake.');
    if (game.mode === 'adventure') text.push('Each new best star earns 5 coins. Finishing a world for the first time adds 100 coins.');
    if (game.mode === 'daily') text.push('The first completion of today’s puzzle earns 25 coins.');
    text.push('The first three hints are free. Later hints cost one coin while coins are available. At zero coins you can still ask for help.');
  }
  return text;
}

export function boardClue(puzzle, board, index) {
  if (!Number.isInteger(index) || index < 0 || puzzle.kind !== 'fill') return puzzle.clue;
  const w = puzzle.columns;
  const row = Math.floor(index / w), col = index % w;
  if (puzzle.rule === 'crossSums') {
    let hole=0;
    const values=puzzle.tiles.map(v=>v===null?Number(board.filled[hole++]||0):Number(v));
    const used=values.filter(v=>v>0);
    const across=[0,1,2].reduce((sum,j)=>sum+values[row*w+j],0);
    const down=[0,1,2].reduce((sum,j)=>sum+values[j*w+col],0);
    const rowLeft=Number(puzzle.tiles[row*w+3].slice(2))-across;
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
    return 'Row ' + (row+1) + ' has ' + r0 + ' zeros and ' + r1 + ' ones (needs ' + (size/2) + ' each). Column ' +
      (col+1) + ' has ' + c0 + ' zeros and ' + c1 + ' ones. Watch for pairs like 00 or 11.';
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
    return 'Row ' + (row+1) + ' currently totals ' + rowSum + ' across ' + (3-rowGaps) + ' filled cell(s). Subtract from the magic target sum.';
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
    const relNote = rel ? ' Also check ' + (rel.sum !== undefined
      ? 'R' + (1+Math.floor(rel.a/w)) + 'C' + (1+rel.a%w) + ' + R' + (1+Math.floor(rel.b/w)) + 'C' + (1+rel.b%w) + ' = ' + rel.sum + '.'
      : 'R' + (1+Math.floor(rel.a/w)) + 'C' + (1+rel.a%w) + ' < R' + (1+Math.floor(rel.b/w)) + 'C' + (1+rel.b%w) + '.') : '';
    return 'For row ' + (row+1) + ', column ' + (col+1) + ', check the digits already used in its row, column' +
      (boxRows ? ' and box' : '') + '. ' + (digits.length===1 ? 'Only one digit remains.' :
      'The remaining candidates are ' + digits.join(', ') + '. Compare the other gaps and any placement rules.') + relNote;
  }
  return puzzle.clue;
}

