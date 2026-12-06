/* Smart streak-aware local notification planner (100% offline/on-device). */
import { ageFromDob, ageGroupFromAge, effectiveReminderTime } from './profiles.js';
export { ageFromDob, ageGroupFromAge };

const DAILY_HOOKS = [
  (name, focus) => [`${name}, today’s ${focus} puzzle is ready`, 'Solve today’s Daily Challenge for +25 coins.'],
  (name, focus) => [`Daily puzzle ready, ${name}`, `Play a quick ${focus} round to keep your streak going.`],
  (name) => [`3-round workout ready, ${name}`, 'Memory, Words, and Logic — finish all 3 for +30 coins.'],
  (name, focus, rank) => [`${rank} ${name}`, `Try a ${focus} round today.`]
];

export function buildNotificationPlan({ state, todaySolved = false, streakCount = 0, focusName = 'Logic & Puzzles', hardestMech = '', rank = 'Starter', now = new Date() }) {
  const s = state.settings || {};
  const name = (state.player?.name || '').trim() || 'Player';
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
    previews.push({ tag: 'Daily · ' + eff.time, title, body });
  }

  if (s.notifWorkout) {
    const title = 'Daily Workout';
    const body = `${name}, 3 quick rounds across Memory, Words & Logic (+30 coins).`;
    notifications.push({
      id: 102,
      title,
      body,
      schedule: { on: { hour: prefH, minute: Math.min(59, prefM + 2) }, isExactNotification: false }
    });
    previews.push({ tag: 'Workout · ' + eff.time, title, body });
  }

  if (s.notifStreakSaver) {
    if (!todaySolved) {
      let title, body;
      if (streakCount >= 3) {
        title = `Keep your ${streakCount}-day streak, ${name}`;
        body = `Finish one puzzle before midnight to keep your ${streakCount}-day streak.`;
      } else if (streakCount >= 1) {
        title = `${streakCount}-day streak reminder`;
        body = `Solve 1 puzzle today for a ${streakCount + 1}-day streak.`;
      } else {
        title = `Play a quick puzzle today?`;
        body = `Start a new streak in ${focusName}.`;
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
      previews.push({ tag: 'Streak · ' + saverBase.time, title, body });
    }

    // 36h inactivity comeback alert (automatically pushed forward each time a puzzle is finished)
    const comebackAt = new Date(now.getTime() + 36 * 3600 * 1000);
    const cbTitle = streakCount > 0
      ? `Your ${streakCount}-day streak is waiting`
      : `Ready for a puzzle, ${name}?`;
    const cbBody = hardestMech
      ? `Try ${hardestMech} again in Practice mode.`
      : `Jump back into ${focusName} with a quick round.`;
    notifications.push({
      id: 104,
      title: cbTitle,
      body: cbBody,
      schedule: { at: comebackAt, isExactNotification: false }
    });
    previews.push({ tag: 'Comeback (+36h)', title: cbTitle, body: cbBody });
  }

  return { notifications, previews, effectiveTime: eff.time, shifted: eff.shifted, saverTime: saverBase.time };
}
