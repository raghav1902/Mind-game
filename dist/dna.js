/* Mind DNA: six-dimensional gameplay skill profile (non-clinical learning mirror). */

export const dnaSkills = [
  { id: 'math',   name: 'Math & Numbers',      short: 'Math',   worlds: [0, 2],          icon: 'cube',   color: '#394958' },
  { id: 'words',  name: 'Words & Language',    short: 'Words',  worlds: [10],            icon: 'book',   color: '#0d9488' },
  { id: 'focus',  name: 'Focus & Speed',       short: 'Focus',  worlds: [11],            icon: 'clock',  color: '#d97706' },
  { id: 'visual', name: 'Visual & Patterns',   short: 'Visual', worlds: [1, 5],          icon: 'shapes', color: '#db2777' },
  { id: 'logic',  name: 'Logic & Reasoning',   short: 'Logic',  worlds: [3],             icon: 'bulb',   color: '#2563eb' },
  { id: 'memory', name: 'Memory & Strategy',   short: 'Memory', worlds: [4, 6, 7, 8, 9], icon: 'tree',   color: '#16a34a' }
];

export const skillForWorld = world => dnaSkills.find(s => s.worlds.includes(world)) || dnaSkills[0];

const emptyStat = () => ({ solved: 0, clean: 0, zeroErr: 0, stars: 0, starN: 0, diffSum: 0, fast: 0, score: 0, lastDay: '' });

export function ensureDna(state) {
  state.dna ??= { skills: {}, baseline: null, history: [] };
  state.dna.skills ??= {};
  for (const s of dnaSkills) state.dna.skills[s.id] = { ...emptyStat(), ...state.dna.skills[s.id] };
  state.dna.history ??= [];
  return state.dna;
}

/** Backfill a baseline Mind DNA estimate from legacy campaign stars/clean solves if telemetry is empty. */
function seedFromCampaign(state, skill) {
  let solved = 0, stars = 0, clean = 0, diffSum = 0;
  for (const [idStr, st] of Object.entries(state.stars || {})) {
    const id = Number(idStr);
    const w = Math.floor((id - 1) / 100);
    if (!skill.worlds.includes(w)) continue;
    solved++;
    stars += st;
    if (state.clean?.[idStr]) clean++;
    const local = (id - 1) % 100;
    diffSum += Math.min(3, 1 + Math.floor((local + w * 3) / 38));
  }
  if (!solved) return emptyStat();
  const estZeroErr = Math.round(solved * Math.min(1, 0.55 + (stars / (solved * 3)) * 0.35));
  return { solved, clean, zeroErr: estZeroErr, stars, starN: solved, diffSum, fast: Math.round(solved * 0.6), score: 0, lastDay: '' };
}

export function computeSkillScore(stat) {
  if (!stat || !stat.solved) return 0;
  const n = stat.solved;
  const accuracy = stat.zeroErr / n;
  const independence = stat.clean / n;
  const starQ = stat.starN ? stat.stars / (stat.starN * 3) : 0.78;
  const challenge = Math.min(1, stat.diffSum / (n * 2.5));
  const volume = Math.min(1, n / 8);
  const paceBonus = (stat.fast / n) * 4;
  const raw = accuracy * 30 + independence * 26 + starQ * 20 + challenge * 10 + volume * 10 + paceBonus;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function recordDnaSolve(state, { world, difficulty = 1, mode = 'adventure', stars = 3, hints = 0, errors = 0, sec = 30, profile = 'learner', date = '' }) {
  const dna = ensureDna(state);
  const skill = skillForWorld(world);
  let bucket = dna.skills[skill.id];
  if (bucket.solved === 0 && Object.keys(state.stars || {}).length > 0) {
    const seeded = seedFromCampaign(state, skill);
    if (seeded.solved > 0) bucket = seeded;
  }
  bucket.solved += 1;
  if (!hints) bucket.clean += 1;
  if (!errors) bucket.zeroErr += 1;
  if (mode !== 'practice') {
    bucket.stars += stars;
    bucket.starN += 1;
  }
  bucket.diffSum += Math.max(1, Math.min(3, difficulty || 1));
  const par = difficulty * 30 + (profile === 'kids' || profile === 'elder' ? 30 : 15);
  if (sec <= par) bucket.fast += 1;
  bucket.lastDay = date || bucket.lastDay;
  bucket.score = computeSkillScore(bucket);
  dna.skills[skill.id] = bucket;

  const scores = snapshotScores(state);
  const totalTracked = dnaSkills.reduce((sum, s) => sum + (dna.skills[s.id]?.solved || 0), 0);
  if (totalTracked >= 6 && dna.baseline?.scoreVersion !== 2) {
    dna.baseline = { scoreVersion: 2, date: date || '', scores };
  }
  const lastSnap = dna.history.at(-1);
  if (totalTracked >= 3 && (!lastSnap || (date && lastSnap.date !== date && daysBetween(lastSnap.date, date) >= 5))) {
    dna.history.push({ date: date || '', scores });
    if (dna.history.length > 8) dna.history.shift();
  }
  return dna;
}

export function recordAptitudeDrill(state, { skillId = 'math', score = 0, total = 5, date = '' }) {
  const dna = ensureDna(state);
  const skill = dnaSkills.find(s => s.id === skillId) || dnaSkills[0];
  let bucket = dna.skills[skill.id];
  if (bucket.solved === 0 && Object.keys(state.stars || {}).length > 0) {
    const seeded = seedFromCampaign(state, skill);
    if (seeded.solved > 0) bucket = seeded;
  }
  const ratio = Math.max(0, Math.min(1, total > 0 ? score / total : 0));
  bucket.solved += 1;
  if (ratio >= 0.8) bucket.clean += 1;
  if (ratio >= 0.8) bucket.zeroErr += 1;
  bucket.stars += ratio >= 0.8 ? 3 : ratio >= 0.6 ? 2 : 1;
  bucket.starN += 1;
  bucket.diffSum += 2;
  if (ratio >= 0.6) bucket.fast += 1;
  bucket.lastDay = date || bucket.lastDay;
  bucket.score = computeSkillScore(bucket);
  dna.skills[skill.id] = bucket;

  const scores = snapshotScores(state);
  const totalTracked = dnaSkills.reduce((sum, s) => sum + (dna.skills[s.id]?.solved || 0), 0);
  if (totalTracked >= 6 && dna.baseline?.scoreVersion !== 2) {
    dna.baseline = { scoreVersion: 2, date: date || '', scores };
  }
  return dna;
}

function daysBetween(a, b) {
  if (!a || !b) return 99;
  const ta = Date.parse(a + 'T00:00:00Z'), tb = Date.parse(b + 'T00:00:00Z');
  return Number.isFinite(ta) && Number.isFinite(tb) ? Math.round((tb - ta) / 86400000) : 99;
}

export function snapshotScores(state) {
  const out = {};
  for (const s of dnaSkills) {
    const raw = state.dna?.skills?.[s.id];
    const stat = raw && raw.solved > 0 ? raw : seedFromCampaign(state, s);
    out[s.id] = computeSkillScore(stat);
  }
  return out;
}

export function analyzeDna(state) {
  const scores = snapshotScores(state);
  const items = dnaSkills.map(s => {
    const raw = state.dna?.skills?.[s.id];
    const stat = raw && raw.solved > 0 ? raw : seedFromCampaign(state, s);
    return { ...s, stat, score: scores[s.id] };
  });
  const active = items.filter(x => x.stat.solved > 0);
  const totalSolved = items.reduce((sum, x) => sum + x.stat.solved, 0);
  const sortedHigh = [...active].sort((a, b) => b.score - a.score || b.stat.solved - a.stat.solved);
  const top = sortedHigh[0] || null;
  const second = sortedHigh[1] || null;
  const unexplored = items.find(x => x.stat.solved === 0);
  const lowestActive = [...active].sort((a, b) => a.score - b.score || a.stat.solved - b.stat.solved)[0] || null;
  const focusArea = active.length < 3 && unexplored ? unexplored : (lowestActive || items[0]);
  const avg = active.length ? Math.round(active.reduce((s, x) => s + x.score, 0) / active.length) : 0;

  const baseScores = state.dna?.baseline?.scoreVersion === 2 ? state.dna.baseline.scores : null;
  const deltas = baseScores
    ? items.map(x => ({ ...x, delta: x.score - (baseScores[x.id] || 0) })).filter(x => x.stat.solved > 0 && x.delta !== 0)
    : [];
  const hasTrend = !!baseScores && deltas.some(d => Math.abs(d.delta) >= 1);

  return {
    items,
    activeCount: active.length,
    totalSolved,
    calibrated: active.length >= 4 && totalSolved >= 8,
    top,
    second,
    focusArea,
    avg,
    baseScores,
    deltas: deltas.sort((a, b) => b.delta - a.delta),
    hasTrend
  };
}

function hexPoint(cx, cy, r, idx) {
  const angle = (-Math.PI / 2) + (idx * Math.PI * 2) / 6;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
}

function polygonPoints(values, cx, cy, r) {
  return values.map((v, i) => {
    const ratio = Math.max(0, Math.min(1, v / 100));
    const [x, y] = hexPoint(cx, cy, r * ratio, i);
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
}

export function renderDnaRadar(analysis, showBaseline = false) {
  const cx = 150, cy = 122, R = 68;
  const rings = [0.25, 0.5, 0.75, 1].map(k =>
    '<polygon class="dnaWeb" points="' + polygonPoints(Array(6).fill(k * 100), cx, cy, R) + '"/>'
  ).join('');
  const spokes = dnaSkills.map((_, i) => {
    const [x, y] = hexPoint(cx, cy, R, i);
    return '<line class="dnaSpoke" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
  }).join('');

  const curVals = analysis.items.map(x => x.score);
  const basePoly = showBaseline && analysis.baseScores
    ? '<polygon class="dnaBasePoly" points="' + polygonPoints(dnaSkills.map(s => analysis.baseScores[s.id] || 0), cx, cy, R) + '"/>'
    : '';
  const curPoly = '<polygon class="dnaPoly" points="' + polygonPoints(curVals, cx, cy, R) + '"/>';

  const dots = analysis.items.map((x, i) => {
    const ratio = x.score > 0 ? Math.min(1, x.score / 100) : 0;
    const [px, py] = hexPoint(cx, cy, R * ratio, i);
    return '<circle class="dnaDot' + (x.score ? '' : ' dim') + '" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + (x.score ? 4.2 : 2.6) + '"/>';
  }).join('');

  const labelPos = [
    [150, 22, 'middle', 15],
    [224, 78, 'start', 14],
    [224, 152, 'start', 14],
    [150, 214, 'middle', 15],
    [76, 152, 'end', 14],
    [76, 78, 'end', 14]
  ];
  const labels = analysis.items.map((x, i) => {
    const [lx, ly, anchor, dy] = labelPos[i];
    return '<text class="dnaLabel" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' + x.short + '</text>' +
      '<text class="dnaVal' + (x.score ? '' : ' dim') + '" x="' + lx + '" y="' + (ly + dy) + '" text-anchor="' + anchor + '">' + (x.score ? x.score : '—') + '</text>';
  }).join('');

  const summary = analysis.items.map(x => x.name + ' ' + (x.score || 'unexplored')).join(', ');
  return '<svg class="dnaChart" viewBox="0 0 300 242" role="img" aria-label="Mind DNA six-skill profile: ' + summary + '">' +
    rings + spokes + basePoly + curPoly + dots + labels + '</svg>';
}

export function strengthReason(item) {
  if (!item || !item.stat.solved) return 'Start solving to map your style';
  const acc = item.stat.zeroErr / item.stat.solved;
  const ind = item.stat.clean / item.stat.solved;
  if (ind >= 0.8 && item.stat.solved >= 3) return Math.round(ind * 100) + '% no-hint accuracy';
  if (acc >= 0.75) return Math.round(acc * 100) + '% clean finishes';
  if (item.stat.fast / item.stat.solved >= 0.65) return 'Quick & steady pacing';
  return item.stat.solved + ' puzzles completed';
}

export function recordMistake(state, { world, mechanic, stars = 3, hints = 0, errors = 0, mode = 'adventure', date = '' }) {
  if (!Number.isInteger(world) || !Number.isInteger(mechanic)) return false;
  state.mistakes ??= {};
  const key = world + ':' + mechanic;
  if (errors === 0 && hints === 0 && (mode === 'practice' || stars === 3)) {
    if (!state.mistakes[key]) return false;
    if (state.mistakes[key].count <= 1) delete state.mistakes[key];
    else state.mistakes[key].count -= 1;
    return !state.mistakes[key];
  }
  if (mode !== 'practice' && (errors > 0 || hints > 0 || stars < 3)) {
    const prev = state.mistakes[key] || { world, mechanic, count: 0, lastDay: '' };
    state.mistakes[key] = { world, mechanic, count: Math.min(5, prev.count + 1), lastDay: date || prev.lastDay };
  }
  return false;
}

export function topMistakes(state, limit = 4) {
  return Object.values(state.mistakes || {})
    .filter(m => m && Number.isInteger(m.world) && Number.isInteger(m.mechanic) && m.count > 0)
    .sort((a, b) => b.count - a.count || String(b.lastDay).localeCompare(String(a.lastDay)))
    .slice(0, limit);
}

