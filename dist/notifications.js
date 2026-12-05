/* Smart streak-aware local notification planner (100% offline/on-device). */
import { effectiveReminderTime } from './settings-ui.js';

const DAILY_HOOKS = [
  (name, focus) => [`Good day, ${name}! Your ${focus} warm-up is ready`, 'Solve today’s Daily Challenge (+25 coins) to keep your brain sharp.'],
  (name, focus) => [`Fresh puzzles unlocked, ${name}`, `Take 3 minutes on ${focus} and protect your daily streak.`],
  (name) => [`Your Mindfinity Brain Walk awaits, ${name}`, 'Memory, Words, and Logic — finish all 3 pillars for +30 bonus coins!'],
  (name, focus, rank) => [`${rank} ${name}, ready to level up?`, `One clean ${focus} win boosts your Mind DNA today.`]
];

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

export function buildNotificationPlan({ state, todaySolved = false, streakCount = 0, focusName = 'Logic & Puzzles', hardestMech = '', rank = 'Curious Beginner', now = new Date() }) {
  const s = state.settings || {};
  const name = (state.player?.name || '').trim() || 'Explorer';
  const eff = effectiveReminderTime(s);
  const [prefH, prefM] = eff.time.split(':').map(Number);

  // Evening streak-saver defaults to 20:00 (shifted cleanly if Quiet Hours block it)
  const saverBase = effectiveReminderTime({ ...s, notifTime: '20:00' });
  const [savH, savM] = saverBase.time.split(':').map(Number);

  const notifications = [];
  const previews = [];

  if (s.notifDaily) {
    const dayIdx = Math.floor((now.getTime() || Date.now()) / 86400000) % DAILY_HOOKS.length;
    const [title, body] = DAILY_HOOKS[dayIdx](name, focusName, rank);
    notifications.push({
      id: 101,
      title,
      body,
      schedule: { on: { hour: prefH, minute: prefM }, isExactNotification: false }
    });
    previews.push({ tag: 'Daily Spark · ' + eff.time, title, body });
  }

  if (s.notifWorkout) {
    const title = '5-Minute Brain Walk';
    const body = `Hey ${name}, 3 quick rounds across Memory, Words & Logic (+30 coins)!`;
    notifications.push({
      id: 102,
      title,
      body,
      schedule: { on: { hour: prefH, minute: Math.min(59, prefM + 2) }, isExactNotification: false }
    });
    previews.push({ tag: 'Brain Workout · ' + eff.time, title, body });
  }

  if (s.notifStreakSaver) {
    if (!todaySolved) {
      let title, body;
      if (streakCount >= 3) {
        title = `Don't lose your ${streakCount}-day streak, ${name}!`;
        body = `One quick puzzle before midnight keeps your ${streakCount}-day streak alive.`;
      } else if (streakCount >= 1) {
        title = `Your ${streakCount}-day streak needs you, ${name}`;
        body = `Solve just 1 puzzle today to reach a ${streakCount + 1}-day streak!`;
      } else {
        title = `2 minutes for your mind today, ${name}?`;
        body = `Start a fresh streak in ${focusName} — your brain will thank you.`;
      }
      const targetAt = new Date(now);
      targetAt.setHours(savH, savM, 0, 0);
      if (targetAt <= now) targetAt.setDate(targetAt.getDate() + 1);
      notifications.push({
        id: 103,
        title,
        body,
        schedule: { at: targetAt, isExactNotification: false }
      });
      previews.push({ tag: 'Streak Saver · ' + saverBase.time, title, body });
    }

    // 36h inactivity comeback alert (automatically pushed forward each time a puzzle is finished)
    const comebackAt = new Date(now.getTime() + 36 * 3600 * 1000);
    const cbTitle = streakCount > 0
      ? `Your ${streakCount}-day streak is slipping away, ${name}!`
      : `Quick brain spark waiting, ${name}`;
    const cbBody = hardestMech
      ? `Come back and conquer ${hardestMech} in a 2-minute guided round!`
      : `Jump back into ${focusName} — 1 puzzle restores your momentum.`;
    notifications.push({
      id: 104,
      title: cbTitle,
      body: cbBody,
      schedule: { at: comebackAt, isExactNotification: false }
    });
    previews.push({ tag: 'Inactivity Rescue (+36h if idle)', title: cbTitle, body: cbBody });
  }

  return { notifications, previews, effectiveTime: eff.time, shifted: eff.shifted, saverTime: saverBase.time };
}
