/* Multi-profile local state management & safe legacy save migration. */

export const PROFILE_KEYS = [
  'experience', 'profile', 'player', 'dailySolved', 'stars', 'clean', 'coins',
  'practice', 'days', 'playedDays', 'workout', 'dna', 'mistakes', 'badges',
  'last', 'theme', 'unlockedThemes', 'stats', 'settings', 'seen', 'session'
];

export const rankTitleFor = done =>
  done >= 900 ? 'Mindfinity Grandmaster'
  : done >= 500 ? 'Logic Architect'
  : done >= 200 ? 'Pattern Scholar'
  : done >= 50 ? 'Puzzle Explorer'
  : 'Curious Beginner';

export function buildDefaultState(dateStr, defaultReduced = false) {
  return {
    schemaVersion: 2,
    experience: null,
    profile: null,
    player: {
      name: '',
      dob: '',
      profession: '',
      focusWorld: 0,
      startAt: 'campaign',
      ageGroup: 'adult',
      avatar: 'stars',
      dailyGoal: 3,
      nameLocked: false,
      ageGroupChanged: false,
      onboardingDone: false,
      tourDone: false,
      joinedAt: dateStr
    },
    dailySolved: {},
    stars: {},
    clean: {},
    coins: 0,
    practice: 0,
    days: {},
    playedDays: {},
    workout: {},
    dna: { skills: {}, baseline: null, history: [] },
    mistakes: {},
    badges: {},
    last: 1,
    theme: 'classic',
    lastLightTheme: 'classic',
    lastDarkTheme: 'midnight',
    unlockedThemes: { classic: true },
    stats: { solved: 0, totalTime: 0, bestTime: null, endless: 0, daily: 0 },
    settings: {
      appearance: 'light',
      fontScale: 1,
      effects: true,
      music: false,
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
      nameLocked: Boolean(raw.player?.nameLocked ?? (raw.experience && (raw.player?.name || '').trim())),
      ageGroupChanged: Boolean(raw.player?.ageGroupChanged),
      onboardingDone: Boolean(raw.player?.onboardingDone ?? (raw.experience && ((raw.player?.name || '').trim() || raw.player?.dob || Object.keys(raw.stars || {}).length > 0))),
      tourDone: Boolean(raw.player?.tourDone),
      joinedAt: raw.player?.joinedAt || dateStr
    },
    dailySolved: { ...raw.dailySolved },
    stars: { ...raw.stars },
    clean: { ...raw.clean },
    days: { ...raw.days },
    workout: { ...raw.workout },
    dna: {
      skills: { ...raw.dna?.skills },
      baseline: raw.dna?.baseline || null,
      history: Array.isArray(raw.dna?.history) ? structuredClone(raw.dna.history) : []
    },
    mistakes: { ...raw.mistakes },
    badges: { ...raw.badges },
    unlockedThemes: { ...base.unlockedThemes, ...raw.unlockedThemes },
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
    nameLocked: Boolean(state.player?.nameLocked),
    ageGroupChanged: Boolean(state.player?.ageGroupChanged),
    onboardingDone: Boolean(state.player?.onboardingDone),
    tourDone: Boolean(state.player?.tourDone),
    joinedAt: state.player?.joinedAt || dateStr
  };
  state.settings = { ...base.settings, ...state.settings };
  state.dna = {
    skills: { ...state.dna?.skills },
    baseline: state.dna?.baseline || null,
    history: Array.isArray(state.dna?.history) ? state.dna.history : []
  };
  state.unlockedThemes = { ...base.unlockedThemes, ...state.unlockedThemes };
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

export function createLocalProfile(state, { name = '', dob = '', profession = '', focusWorld = 0, ageGroup = 'adult', avatar = 'stars', experience = 'Beginner', profilePreset = null }, dateStr, defaultReduced = false) {
  syncActiveIntoRegistry(state, dateStr, defaultReduced);
  const id = 'p' + (Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
  const fresh = buildDefaultState(dateStr, defaultReduced);
  const cleanName = String(name).trim().slice(0, 24);
  fresh.player = {
    ...fresh.player,
    name: cleanName,
    dob: String(dob || ''),
    profession: String(profession || ''),
    focusWorld: Number.isFinite(Number(focusWorld)) ? Number(focusWorld) : 0,
    ageGroup,
    avatar,
    dailyGoal: 3,
    nameLocked: !!cleanName,
    ageGroupChanged: false,
    onboardingDone: true,
    tourDone: false,
    joinedAt: dateStr
  };
  fresh.experience = experience;
  fresh.profile = profilePreset;
  if (profilePreset === 'kids' || profilePreset === 'elder') {
    Object.assign(fresh.settings, { largeText: true, fontScale: 1.15, tts: true, largeTargets: true, relaxedMode: true, tutorial: true });
  }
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
