// Use UTC only to compare civil date labels. The caller supplies the player's local date.
export const SHIELD_COST = 50;
export const MAX_SHIELDS = 3;

export function dayNumber(label) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(label)) return NaN;
  const ms = Date.parse(label + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(label)
    ? ms / 86400000 : NaN;
}

function dayLabel(n) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

export function streakInfo(played = {}, today, shielded = {}) {
  const end = dayNumber(today);
  const allKeys = new Set([...Object.keys(played || {}), ...Object.keys(shielded || {})]);
  const days = [...allKeys]
    .filter(key => played?.[key] || shielded?.[key])
    .map(dayNumber)
    .filter(n => Number.isInteger(n) && n <= end)
    .sort((a, b) => a - b);
  let previous, run = 0, best = 0;
  for (const day of days) {
    run = day === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = dayLabel(end - 6 + i);
    const isPlayed = !!played?.[key];
    return { key, played: isPlayed, shielded: !isPlayed && !!shielded?.[key] };
  });
  return {
    current: previous >= end - 1 ? run : 0,
    best,
    today: !!played?.[today],
    week
  };
}

/**
 * Automatically consumes Streak Shields to bridge missed gap days up to yesterday
 * only when the player has enough shields to keep the active streak intact.
 */
export function reconcileStreakShields(state, today) {
  const shields = Math.max(0, Math.floor(Number(state?.streakShields) || 0));
  if (!shields) return 0;
  const end = dayNumber(today);
  if (!Number.isInteger(end)) return 0;
  const played = state.playedDays || {};
  state.shieldedDays ??= {};
  const activeBeforeToday = [...new Set([...Object.keys(played), ...Object.keys(state.shieldedDays)])]
    .filter(k => played[k] || state.shieldedDays[k])
    .map(dayNumber)
    .filter(n => Number.isInteger(n) && n < end)
    .sort((a, b) => a - b);
  if (!activeBeforeToday.length) return 0;
  const lastActive = activeBeforeToday[activeBeforeToday.length - 1];
  const gapDays = (end - 1) - lastActive;
  if (gapDays <= 0 || gapDays > shields) return 0;
  for (let d = lastActive + 1; d <= end - 1; d++) {
    state.shieldedDays[dayLabel(d)] = true;
  }
  state.streakShields = shields - gapDays;
  return gapDays;
}

export function buyStreakShield(state) {
  const current = Math.max(0, Math.floor(Number(state?.streakShields) || 0));
  if (current >= MAX_SHIELDS) return { ok: false, reason: 'max', shields: current, coins: state?.coins || 0 };
  const coins = Math.max(0, Math.floor(Number(state?.coins) || 0));
  if (coins < SHIELD_COST) return { ok: false, reason: 'coins', shields: current, coins };
  state.coins = coins - SHIELD_COST;
  state.streakShields = current + 1;
  return { ok: true, shields: state.streakShields, coins: state.coins };
}

/**
 * Checks if the player missed exactly yesterday (1-day gap) and had an active streak
 * ending 2 days ago, so they can recover it via a Rewarded Ad.
 */
export function canRecoverStreak(played = {}, shielded = {}, today) {
  const end = dayNumber(today);
  if (!Number.isInteger(end)) return { canRecover: false, missedDay: null };
  const yesterday = dayLabel(end - 1);
  const twoDaysAgo = dayLabel(end - 2);
  if (played?.[yesterday] || shielded?.[yesterday]) return { canRecover: false, missedDay: null };
  if (!(played?.[twoDaysAgo] || shielded?.[twoDaysAgo])) return { canRecover: false, missedDay: null };
  return { canRecover: true, missedDay: yesterday };
}
