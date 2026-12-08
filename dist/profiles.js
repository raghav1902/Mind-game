/* Multi-profile local state management & safe legacy save migration. */

export const PROFILE_KEYS = [
  'experience', 'profile', 'player', 'dailySolved', 'stars', 'clean', 'coins', 'hintBalance', 'adsRemoved', 'adCounter',
  'practice', 'days', 'playedDays', 'streakShields', 'shieldedDays', 'workout', 'dna', 'mistakes', 'badges', 'aptitude',
  'last', 'theme', 'unlockedThemes', 'stats', 'settings', 'seen', 'session'
];

export const learningGoals = [
  { id: 'aptitude', label: 'Aptitude & Exam Prep', desc: 'Study chapters, formulas and timed drills.' },
  { id: 'balanced', label: 'Learn + Play (Balanced)', desc: 'Aptitude chapters paired with brain puzzles.' },
  { id: 'brain', label: 'Brain Puzzles Only', desc: 'Focus on levels, daily streaks, and Mind DNA.' }
];

export function validatePlayerName(raw) {
  const clean = String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  if (clean.length < 2) return { ok: false, clean, error: 'Enter at least 2 characters for your name.' };
  if (!/[\p{L}\p{N}]/u.test(clean) || (clean.match(/[\p{L}\p{N}]/gu) || []).length < 2) {
    return { ok: false, clean, error: 'Use at least 2 letters or numbers in your name.' };
  }
  return { ok: true, clean, error: '' };
}

export const rankTitleFor = done =>
  done >= 900 ? 'Master'
  : done >= 500 ? 'Strategist'
  : done >= 200 ? 'Tactician'
  : done >= 50 ? 'Solver'
  : 'Starter';

export const ageGroups = [
  { id: 'kids', label: 'Kids (<13)', short: 'Kids', profile: 'kids' },
  { id: 'teen', label: 'Teen (13–17)', short: 'Teen', profile: 'learner' },
  { id: 'adult', label: 'Adult (18–49)', short: 'Adult', profile: 'learner' },
  { id: 'senior', label: 'Senior (50+)', short: 'Senior', profile: 'elder' }
];

export const profiles = {
  kids: { label: 'Kids (6–12)', short: 'Kids Mode', desc: 'Larger text, relaxed pace, guided hints & voice help.' },
  learner: { label: 'Learner (13–45)', short: 'Learner Mode', desc: 'Balanced progression, streaks & timed rounds.' },
  elder: { label: 'Elder (50+)', short: 'Elder Comfort', desc: 'Large clear tiles, no timer & daily workout.' }
};

export function ageFromDob(dobStr, refDate = new Date()) {
  if (!dobStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(dobStr))) return null;
  const [y, m, d] = String(dobStr).split('-').map(Number);
  const birth = new Date(y, m - 1, d);
  if (Number.isNaN(birth.getTime()) || birth.getFullYear() !== y || birth.getMonth() !== m - 1 || birth.getDate() !== d) return null;
  let age = refDate.getFullYear() - y;
  const monthDiff = refDate.getMonth() - (m - 1);
  if (monthDiff < 0 || (monthDiff === 0 && refDate.getDate() < d)) age--;
  if (age < 3 || age > 115) return null;
  return age;
}

export function ageGroupFromAge(age) {
  if (age == null) return null;
  if (age < 13) return 'kids';
  if (age <= 17) return 'teen';
  if (age <= 49) return 'adult';
  return 'senior';
}

export function effectiveReminderTime(s) {
  const t = s.notifTime || '09:00';
  if (!s.quietEnabled) return { time: t, shifted: false };
  const toMin = v => { const [h, m] = String(v || '00:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const m = toMin(t), qs = toMin(s.quietStart || '22:00'), qe = toMin(s.quietEnd || '07:00');
  const inQuiet = qs <= qe ? (m >= qs && m < qe) : (m >= qs || m < qe);
  return inQuiet ? { time: s.quietEnd || '07:00', shifted: true } : { time: t, shifted: false };
}

export function applyProfilePreset(state, id) {
  if (!profiles[id]) return false;
  state.profile = id;
  if (id === 'kids' || id === 'elder') {
    if (state.experience) state.experience = 'Beginner';
    Object.assign(state.settings, { tutorial: true, largeText: true, largeTargets: true, fontScale: 1.15, tts: true, relaxedMode: true, confirmRestart: true });
  } else {
    if (state.experience) state.experience = 'Intermediate';
    Object.assign(state.settings, { tutorial: true, largeText: false, largeTargets: false, fontScale: 1, tts: false, relaxedMode: false, confirmRestart: true });
  }
  return true;
}

export function buildDefaultState(dateStr, defaultReduced = false) {
  return {
    schemaVersion: 2,
    experience: null,
    profile: null,
    player: {
      name: '',
      dob: '',
      profession: '',
      learningGoal: 'balanced',
      focusWorld: 0,
      startAt: 'campaign',
      ageGroup: 'adult',
      avatar: 'stars',
      dailyGoal: 3,
      onboardingDone: false,
      tourDone: false,
      joinedAt: dateStr
    },
    dailySolved: {},
    stars: {},
    clean: {},
    coins: 0,
    hintBalance: 3,
    adsRemoved: false,
    adCounter: 0,
    practice: 0,
    days: {},
    playedDays: {},
    streakShields: 0,
    shieldedDays: {},
    workout: {},
    dna: { skills: {}, baseline: null, history: [] },
    mistakes: {},
    badges: {},
    aptitude: { read: {}, bookmarks: {}, drills: {}, levels: {} },
    last: 1,
    theme: 'classic',
    lastLightTheme: 'classic',
    lastDarkTheme: 'midnight',
    unlockedThemes: { classic: true, midnight: true },
    stats: { solved: 0, totalTime: 0, bestTime: null, endless: 0, daily: 0 },
    settings: {
      appearance: 'light',
      fontScale: 1,
      effects: true,
      music: true,
      mute: false,
      haptics: true,
      largeText: false,
      largeTargets: false,
      colorVision: 'none',
      tts: false,
      ttsRate: 1,
      autoClearNotes: true,
      confirmRestart: true,
      adaptiveDifficulty: true,
      autoSave: true,
      showTimer: true,
      smartHints: true,
      mistakeHighlight: true,
      keepAwake: false,
      relaxedMode: false,
      notifDaily: false,
      notifWorkout: false,
      notifStreakSaver: false,
      notifTime: '09:00',
      quietEnabled: false,
      quietStart: '22:00',
      quietEnd: '07:00',
      effectsVolume: 45,
      musicVolume: 20,
      reduced: defaultReduced,
      high: false,
      symbols: false,
      tutorial: true
    },
    seen: {},
    session: null,
    profiles: { activeId: 'p1', order: ['p1'], list: {} }
  };
}

export function extractProfileSnapshot(state, base) {
  const snap = {};
  for (const k of PROFILE_KEYS) {
    snap[k] = structuredClone(state[k] ?? base[k]);
  }
  return snap;
}

export function sanitizeJsonValue(val, depth = 0) {
  if (depth > 8 || val === null || typeof val === 'string' || typeof val === 'boolean') return val;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (Array.isArray(val)) return val.slice(0, 1500).map(v => sanitizeJsonValue(v, depth + 1));
  if (typeof val === 'object') {
    const out = {};
    for (const k of Object.keys(val)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeJsonValue(val[k], depth + 1);
    }
    return out;
  }
  return undefined;
}

export function sanitizeBackupPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (!raw.stars || typeof raw.stars !== 'object' || Array.isArray(raw.stars)) return null;
  const clean = sanitizeJsonValue(raw);
  if (clean.coins != null) clean.coins = Math.max(0, Math.min(1000000, Math.floor(Number(clean.coins) || 0)));
  if (clean.hintBalance != null) clean.hintBalance = Math.max(0, Math.min(999, Math.floor(Number(clean.hintBalance) || 0)));
  if (clean.adsRemoved != null) clean.adsRemoved = Boolean(clean.adsRemoved);
  if (clean.adCounter != null) clean.adCounter = Math.max(0, Math.min(20, Math.floor(Number(clean.adCounter) || 0)));
  if (clean.streakShields != null) clean.streakShields = Math.max(0, Math.min(3, Math.floor(Number(clean.streakShields) || 0)));
  if (clean.settings && typeof clean.settings === 'object') {
    const numClamp = (v, min, max, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
    };
    if (clean.settings.fontScale != null) clean.settings.fontScale = numClamp(clean.settings.fontScale, 0.85, 1.5, 1);
    if (clean.settings.effectsVolume != null) clean.settings.effectsVolume = numClamp(clean.settings.effectsVolume, 0, 100, 45);
    if (clean.settings.musicVolume != null) clean.settings.musicVolume = numClamp(clean.settings.musicVolume, 0, 100, 20);
    if (clean.settings.ttsRate != null) clean.settings.ttsRate = numClamp(clean.settings.ttsRate, 0.6, 1.6, 1);
  }
  if (clean.player && typeof clean.player === 'object') {
    const validGoals = new Set(['aptitude', 'balanced', 'brain']);
    if (!validGoals.has(clean.player.learningGoal)) clean.player.learningGoal = 'balanced';
  }
  if (clean.aptitude && typeof clean.aptitude === 'object') {
    const normFlags = obj => (obj && typeof obj === 'object' && !Array.isArray(obj))
      ? Object.fromEntries(Object.entries(obj).filter(([, v]) => Boolean(v)).map(([k]) => [k, true]))
      : {};
    const normDrills = obj => {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        if (!v || typeof v !== 'object') continue;
        out[k] = {
          best: Math.max(0, Math.min(5, Math.floor(Number(v.best) || 0))),
          attempts: Math.max(0, Math.min(9999, Math.floor(Number(v.attempts) || 0))),
          lastDay: typeof v.lastDay === 'string' ? v.lastDay.slice(0, 10) : ''
        };
      }
      return out;
    };
    const normLevels = obj => {
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        if (!v || typeof v !== 'object') continue;
        out[k] = {
          stars: Math.max(0, Math.min(3, Math.floor(Number(v.stars) || 0))),
          best: Math.max(0, Math.min(5, Math.floor(Number(v.best) || 0))),
          attempts: Math.max(0, Math.min(9999, Math.floor(Number(v.attempts) || 0))),
          bestTime: v.bestTime == null ? null : Math.max(0, Math.min(3600, Math.floor(Number(v.bestTime) || 0))),
          lastDay: typeof v.lastDay === 'string' ? v.lastDay.slice(0, 10) : ''
        };
      }
      return out;
    };
    clean.aptitude = {
      read: normFlags(clean.aptitude.read),
      bookmarks: normFlags(clean.aptitude.bookmarks),
      drills: normDrills(clean.aptitude.drills),
      levels: normLevels(clean.aptitude.levels)
    };
  }
  return clean;
}

export function migrateState(raw, dateStr, defaultReduced = false) {
  const base = buildDefaultState(dateStr, defaultReduced);
  if (!raw || typeof raw !== 'object') {
    base.profiles.list.p1 = extractProfileSnapshot(base, base);
    return base;
  }
  const merged = {
    ...base,
    ...raw,
    schemaVersion: 2,
    player: {
      ...base.player,
      ...raw.player,
      learningGoal: ['aptitude', 'balanced', 'brain'].includes(raw.player?.learningGoal) ? raw.player.learningGoal : base.player.learningGoal,
      onboardingDone: Boolean(raw.player?.onboardingDone ?? (raw.experience && ((raw.player?.name || '').trim() || raw.player?.dob || Object.keys(raw.stars || {}).length > 0))),
      tourDone: Boolean(raw.player?.tourDone),
      joinedAt: raw.player?.joinedAt || dateStr
    },
    dailySolved: { ...raw.dailySolved },
    stars: { ...raw.stars },
    clean: { ...raw.clean },
    days: { ...raw.days },
    hintBalance: raw.hintBalance == null ? 3 : Math.max(0, Math.min(999, Math.floor(Number(raw.hintBalance) || 0))),
    adsRemoved: Boolean(raw.adsRemoved),
    adCounter: Math.max(0, Math.min(20, Math.floor(Number(raw.adCounter) || 0))),
    shieldedDays: { ...raw.shieldedDays },
    streakShields: Math.max(0, Math.min(3, Math.floor(Number(raw.streakShields) || 0))),
    workout: { ...raw.workout },
    dna: {
      skills: { ...raw.dna?.skills },
      baseline: raw.dna?.baseline || null,
      history: Array.isArray(raw.dna?.history) ? structuredClone(raw.dna.history) : []
    },
    mistakes: { ...raw.mistakes },
    badges: { ...raw.badges },
    aptitude: {
      read: { ...raw.aptitude?.read },
      bookmarks: { ...raw.aptitude?.bookmarks },
      drills: raw.aptitude?.drills && typeof raw.aptitude.drills === 'object' ? structuredClone(raw.aptitude.drills) : {},
      levels: raw.aptitude?.levels && typeof raw.aptitude.levels === 'object' ? structuredClone(raw.aptitude.levels) : {}
    },
    unlockedThemes: { ...base.unlockedThemes, ...raw.unlockedThemes, midnight: true },
    stats: { ...base.stats, ...raw.stats },
    settings: { ...base.settings, ...raw.settings }
  };
  merged.playedDays = { ...(raw.playedDays || Object.fromEntries(Object.keys(merged.days).map(k => [k, true]))) };
  if (merged.settings.largeText && (!raw.settings || raw.settings.fontScale == null)) {
    merged.settings.fontScale = 1.15;
  }
  if (!raw.settings?.appearance && (merged.theme === 'midnight' || merged.theme === 'neon')) {
    merged.settings.appearance = 'dark';
    merged.lastDarkTheme = merged.theme;
  }

  // Ensure multi-profile envelope exists & active profile matches top-level state.
  const rawProf = raw.profiles && typeof raw.profiles === 'object' ? raw.profiles : {};
  const list = rawProf.list && typeof rawProf.list === 'object' ? structuredClone(rawProf.list) : {};
  const activeId = rawProf.activeId && typeof rawProf.activeId === 'string' ? rawProf.activeId : 'p1';
  const order = Array.isArray(rawProf.order) && rawProf.order.length ? [...new Set(rawProf.order.filter(Boolean))] : Object.keys(list);
  if (!order.includes(activeId)) order.unshift(activeId);
  list[activeId] = extractProfileSnapshot(merged, base);
  for (const id of order) {
    if (!list[id]) list[id] = extractProfileSnapshot(base, base);
  }
  merged.profiles = { activeId, order, list };
  return merged;
}

export function syncActiveIntoRegistry(state, dateStr, defaultReduced = false) {
  const base = buildDefaultState(dateStr, defaultReduced);
  state.profiles ??= { activeId: 'p1', order: ['p1'], list: {} };
  const id = state.profiles.activeId || 'p1';
  if (!state.profiles.order.includes(id)) state.profiles.order.push(id);
  state.profiles.list[id] = extractProfileSnapshot(state, base);
}

export function applySnapshot(state, snap, dateStr, defaultReduced = false) {
  const base = buildDefaultState(dateStr, defaultReduced);
  for (const k of PROFILE_KEYS) {
    state[k] = structuredClone(snap?.[k] ?? base[k]);
  }
  state.player = {
    ...base.player,
    ...state.player,
    learningGoal: ['aptitude', 'balanced', 'brain'].includes(state.player?.learningGoal) ? state.player.learningGoal : base.player.learningGoal,
    onboardingDone: Boolean(state.player?.onboardingDone),
    tourDone: Boolean(state.player?.tourDone),
    joinedAt: state.player?.joinedAt || dateStr
  };
  state.settings = { ...base.settings, ...state.settings };
  state.aptitude = {
    read: { ...state.aptitude?.read },
    bookmarks: { ...state.aptitude?.bookmarks },
    drills: state.aptitude?.drills && typeof state.aptitude.drills === 'object' ? structuredClone(state.aptitude.drills) : {},
    levels: state.aptitude?.levels && typeof state.aptitude.levels === 'object' ? structuredClone(state.aptitude.levels) : {}
  };
  state.dna = {
    skills: { ...state.dna?.skills },
    baseline: state.dna?.baseline || null,
    history: Array.isArray(state.dna?.history) ? state.dna.history : []
  };
  state.unlockedThemes = { ...base.unlockedThemes, ...state.unlockedThemes, midnight: true };
  state.stats = { ...base.stats, ...state.stats };
}

export function switchLocalProfile(state, targetId, dateStr, defaultReduced = false) {
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  if (!state.profiles.list[targetId] || targetId === state.profiles.activeId) return false;
  state.profiles.activeId = targetId;
  applySnapshot(state, state.profiles.list[targetId], dateStr, defaultReduced);
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  return true;
}

export function createLocalProfile(state, { name = '', dob = '', profession = '', learningGoal = 'balanced', focusWorld = 0, ageGroup = 'adult', avatar = 'stars', experience = 'Beginner', profilePreset = null }, dateStr, defaultReduced = false) {
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  const id = 'p' + (Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
  const fresh = buildDefaultState(dateStr, defaultReduced);
  const cleanName = String(name).trim().slice(0, 24);
  fresh.player = {
    ...fresh.player,
    name: cleanName,
    dob: String(dob || ''),
    profession: String(profession || ''),
    learningGoal: ['aptitude', 'balanced', 'brain'].includes(learningGoal) ? learningGoal : 'balanced',
    focusWorld: Number.isFinite(Number(focusWorld)) ? Number(focusWorld) : 0,
    ageGroup,
    avatar,
    dailyGoal: 3,
    onboardingDone: true,
    tourDone: false,
    joinedAt: dateStr
  };
  fresh.experience = experience;
  if (profilePreset) applyProfilePreset(fresh, profilePreset);
  else fresh.profile = null;
  state.profiles.order.push(id);
  state.profiles.list[id] = extractProfileSnapshot(fresh, fresh);
  state.profiles.activeId = id;
  applySnapshot(state, state.profiles.list[id], dateStr, defaultReduced);
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  return id;
}

export function deleteLocalProfile(state, targetId, dateStr, defaultReduced = false) {
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  const order = state.profiles.order.filter(id => id !== targetId && state.profiles.list[id]);
  if (!order.length) return false;
  delete state.profiles.list[targetId];
  state.profiles.order = order;
  if (state.profiles.activeId === targetId) {
    state.profiles.activeId = order[0];
    applySnapshot(state, state.profiles.list[order[0]], dateStr, defaultReduced);
  }
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  return true;
}
