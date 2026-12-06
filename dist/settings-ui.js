/* Grouped Android-style Settings Hub & 8 Dedicated Subpages */
import {icon} from './ui.js';
import {appConfig} from './config.js';
import {rankTitleFor, effectiveReminderTime} from './profiles.js';
export {effectiveReminderTime};

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (a, t, i = '', c = 'secondary') => '<button class="' + c + '" data-act="' + a + '">' + (i ? icon(i) : '') + esc(t) + '</button>';
const actionRow = (a, t, i, sub = '') =>
  '<button class="actionListRow" data-act="' + a + '">' +
    '<span class="actionIco">' + icon(i) + '</span>' +
    '<span class="actionCopy"><strong>' + esc(t) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' +
    '<span class="setChev">' + icon('right') + '</span>' +
  '</button>';

export function toggleRow(k, n, desc = '', extra = '') {
  return '<label class="setting"><span><strong>' + esc(n) + '</strong>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span><span class="row"><span class="setExtra">' + extra + '</span><span class="switch"><input type="checkbox" data-setting="' + k + '" ' + (extra === '__CHECKED__' ? 'checked' : '') + '><i></i></span></span></label>';
}

function swRow(settings, k, n, desc = '') {
  return '<label class="setting"><span><strong>' + esc(n) + '</strong>' + (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span><span class="switch"><input type="checkbox" data-setting="' + k + '" ' + (settings[k] ? 'checked' : '') + '><i></i></span></label>';
}



export const professions = [
  'Student',
  'Working Professional',
  'Self-Employed / Founder',
  'Educator / Researcher',
  'Homemaker',
  'Retired / Lifelong Learner'
];

export const professionOptions = current =>
  '<option value="">Select profession (optional)</option>' +
  professions.map(p => '<option value="' + esc(p) + '" ' + (current === p ? 'selected' : '') + '>' + esc(p) + '</option>').join('');

export const subpageTitles = {
  profile: 'Player Profile',
  preferences: 'Preferences',
  gameplay: 'Gameplay',
  notifications: 'Notifications',
  accessibility: 'Accessibility',
  privacy: 'Privacy & Data',
  help: 'Help & Support',
  about: 'About'
};

export function renderSettingsView({ state, sub, profiles, ageGroups, avatars, experiences, experienceOptions, themes, categories = [], derivedAge = null, notifPlan = null, totalDone, starsTotal, runtimeInfo, storageBytes, cacheCount, isAndroid }) {
  const s = state.settings, pl = state.player || {};
  const done = totalDone, rank = rankTitleFor(done);
  const ageObj = ageGroups.find(a => a.id === pl.ageGroup) || ageGroups[2];
  const activeTheme = themes.find(t => t.id === state.theme) || themes[0];

  if (!sub) {
    const appLabel = s.appearance === 'dark' ? 'Dark' : s.appearance === 'system' ? 'System' : 'Light';
    const enabledNotifs = [s.notifDaily && 'Daily', s.notifWorkout && 'Workout', s.notifStreakSaver && 'Streak Guard'].filter(Boolean);
    const notifState = enabledNotifs.length
      ? enabledNotifs.join(' + ') + ' · ' + effectiveReminderTime(s).time
      : 'Reminders off';
    const accParts = [
      state.profile ? profiles[state.profile]?.short : null,
      s.largeText ? 'Large text' : null,
      s.high ? 'High contrast' : null,
      s.tts ? 'Voice on' : null
    ].filter(Boolean);
    const gpParts = [
      s.adaptiveDifficulty ? 'Adaptive' : 'Fixed level',
      s.autoSave ? 'Auto-save' : 'No auto-save',
      s.relaxedMode ? 'Relaxed' : (s.showTimer ? 'Timer on' : 'Timer hidden')
    ];

    const groups = [
      ['profile', 'users', '#7048da', 'Player Profile', (pl.name || 'Explorer') + (pl.profession ? ' · ' + pl.profession : '') + ' · ' + ageObj.short],
      ['preferences', 'sliders', '#0d9488', 'Preferences', appLabel + ' · ' + activeTheme.name + ' · ' + (s.mute ? 'Muted' : 'Audio ' + s.effectsVolume + '%')],
      ['gameplay', 'game', '#2563eb', 'Gameplay', gpParts.join(' · ')],
      ['notifications', 'bell', '#d97706', 'Notifications', notifState],
      ['accessibility', 'eye', '#db2777', 'Accessibility', accParts.length ? accParts.join(' · ') : 'Standard comfort & voice'],
      ['privacy', 'shield', '#16a34a', 'Privacy & Data', 'Saved progress and privacy policy'],
      ['help', 'help', '#6366f1', 'Help & Support', 'Guides, questions and puzzle reports'],
      ['about', 'info', '#64748b', 'About', appConfig.appName + ' v' + runtimeInfo.version + ' · ' + appConfig.developerName]
    ];

    return '<div class="settings">' +
      '<h1 class="pageTitle">Settings</h1>' +
      '<section class="setProfileHero">' +
        '<div class="avatarBadge big">' + icon(pl.avatar || 'stars') + '</div>' +
        '<div class="grow">' +
          '<div class="spread"><strong>' + esc(pl.name || 'Explorer') + '</strong><span class="badge">' + esc(rank) + '</span></div>' +
          '<small class="meta">' + esc(ageObj.label) + ' · ★ ' + starsTotal + ' · ' + state.coins + ' coins · Joined ' + esc(pl.joinedAt || '') + '</small>' +
        '</div>' +
        '<button class="secondary compactBtn" data-act="setSub:profile">Manage</button>' +
      '</section>' +
      '<div class="setCardList">' +
      groups.map(([key, ic, clr, title, summary]) =>
        '<button class="setRow" data-act="setSub:' + key + '">' +
          '<span class="setIco" style="color:' + clr + ';background:' + clr + '18">' + icon(ic) + '</span>' +
          '<span class="setBody"><strong>' + title + '</strong><small>' + esc(summary) + '</small></span>' +
          '<span class="setChev">' + icon('right') + '</span>' +
        '</button>'
      ).join('') +
      '</div></div>';
  }

  if (sub === 'profile') {
    const focusOptions = categories.map((c, i) => '<option value="' + i + '" ' + ((pl.focusWorld ?? 0) === i ? 'selected' : '') + '>' + esc(c) + '</option>').join('');
    const ageButtons = ageGroups.map(ag =>
      '<button class="segBtn ' + (pl.ageGroup === ag.id ? 'on' : '') + '" data-act="age:' + ag.id + '" ' + (pl.ageGroupChanged ? 'disabled' : '') + '>' + esc(ag.label) + '</button>'
    ).join('');
    const nameBlock = (pl.nameLocked && pl.name)
      ? '<label class="field"><span class="spread"><span>Display name</span><em class="lockPill">' + icon('lock') + ' Locked</em></span><input id="playerName" class="appInput lockedInput" type="text" value="' + esc(pl.name) + '" readonly aria-readonly="true"><small class="muted">Name is permanently set after onboarding.</small></label>'
      : '<label class="field">Display name<input id="playerName" class="appInput" type="text" maxlength="24" placeholder="Explorer" value="' + esc(pl.name) + '"><small class="muted">Locked once onboarding or profile naming is confirmed.</small></label>';

    return '<div class="settings">' +
      '<div class="setBannerCard">' +
        '<div class="avatarBadge big">' + icon(pl.avatar || 'stars') + '</div>' +
        '<div class="grow"><h2>' + esc(pl.name || 'Explorer') + '</h2>' +
        '<small class="meta">' + esc(rank) + (pl.profession ? ' · ' + esc(pl.profession) : '') + (derivedAge != null ? ' · Age ' + derivedAge : '') + ' · ' + done + ' / 1,200 levels · Joined ' + esc(pl.joinedAt || '') + '</small></div>' +
      '</div>' +
      '<section class="settingsGroup"><h2>Edit Current Profile</h2><div class="panel">' +
        nameBlock +
        (pl.dob
          ? '<div class="kvRow"><span>Date of birth</span><strong>' + esc(pl.dob) + (derivedAge != null ? ' (' + derivedAge + ' yrs)' : '') + '</strong></div>'
          : '<label class="field">Date of birth<input id="changeDob" class="appInput" type="date" max="' + esc(new Date().toISOString().slice(0, 10)) + '" value=""></label>') +
        '<label class="field">Profession<select id="changeProfession" class="appSelect">' + professionOptions(pl.profession || '') + '</select></label>' +
        (categories.length ? '<label class="field">Favorite category<select id="changeFocusWorld" class="appSelect">' + focusOptions + '</select></label>' : '') +
        '<div class="field"><span class="spread"><span>Age group</span>' + (pl.ageGroupChanged ? '<em class="lockPill">' + icon('lock') + ' Used 1/1</em>' : '<small class="meta">1 update allowed</small>') + '</span><div class="ageGrid">' + ageButtons + '</div><small class="muted">' + (pl.ageGroupChanged ? 'Age group has already been updated once in Settings and is now locked.' : 'You can update your age group once in Settings for this profile.') + '</small></div>' +
        '<label class="field">Skill level<select id="changeExperience" class="appSelect">' + experienceOptions(state.experience || 'Beginner') + '</select></label>' +
        '<div class="field">Daily goal<div class="seg threeCol">' + [1, 3, 5].map(g => btn('goal:' + g, g + ' / day', '', pl.dailyGoal === g ? 'on' : '')).join('') + '</div></div>' +
      '</div></section>' +
      '</div>';
  }

  if (sub === 'preferences') {
    const themeShop = '<div class="themeShop">' + themes.map(t => {
      const owned = !!state.unlockedThemes[t.id], equipped = state.theme === t.id;
      const label = equipped ? 'Equipped' : owned ? 'Equip' : t.cost + ' coins';
      return '<article class="themeCard ' + (equipped ? 'on' : '') + '"><div class="themeSwatches">' + t.preview.map(c => '<i style="background:' + c + '"></i>').join('') + '</div><h3>' + t.name + '</h3><p>' + t.desc + '</p>' + btn('theme:' + t.id, label, equipped ? 'check' : owned ? '' : 'coin', equipped ? 'primary' : 'secondary') + '</article>';
    }).join('') + '</div>';

    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>Appearance</h2><div class="panel">' +
        '<div class="field">Theme mode<div class="seg threeCol">' +
          btn('appearance:light', 'Light', 'stars', (s.appearance || 'light') === 'light' ? 'on' : '') +
          btn('appearance:dark', 'Dark', 'moon', s.appearance === 'dark' ? 'on' : '') +
          btn('appearance:system', 'System', 'sliders', s.appearance === 'system' ? 'on' : '') +
        '</div><small class="muted">System mode follows your device light or dark theme automatically.</small></div>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Board Themes</h2><div class="panel">' + themeShop + '</div></section>' +
      '<section class="settingsGroup"><h2>Audio &amp; Haptics</h2><div class="panel">' +
        swRow(s, 'effects', 'Sound effects', 'Soft chimes for taps, hints and wins') +
        '<label class="setting"><span><strong>Effects volume</strong><small>' + s.effectsVolume + '%</small></span><input type="range" min="0" max="100" value="' + s.effectsVolume + '" data-setting="effectsVolume"></label>' +
        swRow(s, 'music', 'Background music', 'Gentle ambient notes while open') +
        '<label class="setting"><span><strong>Music volume</strong><small>' + s.musicVolume + '%</small></span><input type="range" min="0" max="100" value="' + s.musicVolume + '" data-setting="musicVolume"></label>' +
        swRow(s, 'mute', 'Mute all audio') +
        swRow(s, 'haptics', 'Haptic feedback', 'Vibration pulse on moves and puzzle completion') +
      '</div></section></div>';
  }

  if (sub === 'gameplay') {
    const wakeSupport = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>Difficulty &amp; Pacing</h2><div class="panel">' +
        swRow(s, 'adaptiveDifficulty', 'Adaptive difficulty', 'Automatically balances Endless & Brain Workout difficulty using Mind DNA & recent mistakes') +
        swRow(s, 'relaxedMode', 'Relaxed gameplay', 'Turn off countdown timers in Endless mode') +
        swRow(s, 'showTimer', 'Show countdown timer', 'Display the clock during timed Endless sessions') +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Board Assistance</h2><div class="panel">' +
        swRow(s, 'smartHints', 'Smart hints', 'Show step-by-step reasoning clues; turn off for minimal tile highlight only') +
        swRow(s, 'mistakeHighlight', 'Mistake highlighting', 'Mark a wrong move with a coloured board border') +
        swRow(s, 'autoClearNotes', 'Auto-clear notes', 'Remove matching Sudoku notes automatically after filling a cell') +
        swRow(s, 'confirmRestart', 'Restart confirmation', 'Ask before clearing moves on an active board') +
        swRow(s, 'tutorial', 'Tutorial tips', 'Show a quick how-to-play card on first visit to a mechanic') +
        '<div class="actions">' + btn('resetTutorials', 'Reset seen tutorials', 'restart') + '</div>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Session &amp; Display</h2><div class="panel">' +
        swRow(s, 'autoSave', 'Auto-save & resume', 'Save mid-puzzle board moves locally so you can resume anytime') +
        (state.session ? '<div class="setting"><span><strong>Saved puzzle in progress</strong><small>Level ' + esc(state.session.id) + '</small></span>' + btn('clearSession', 'Discard saved board', 'trash', 'secondary compactBtn') + '</div>' : '') +
        (wakeSupport ? swRow(s, 'keepAwake', 'Keep screen awake', 'Keep the display on while solving a puzzle') : '') +
      '</div></section></div>';
  }

  if (sub === 'notifications') {
    const eff = effectiveReminderTime(s);
    const hasPlugin = !!(typeof window !== 'undefined' && window.Capacitor?.Plugins?.LocalNotifications);
    const anyOn = s.notifDaily || s.notifWorkout || s.notifStreakSaver;
    const previews = (notifPlan?.previews || []).map(p =>
      '<div class="notifPreviewItem"><small class="notifTag">' + esc(p.tag) + '</small><strong>' + esc(p.title) + '</strong><span>' + esc(p.body) + '</span></div>'
    ).join('');
    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>Reminder Status</h2><div class="panel">' +
        '<div class="spread"><strong>Local Notifications</strong><span class="badge">' + (hasPlugin ? 'Android Native Ready' : 'Web Preview Mode') + '</span></div>' +
        '<small class="muted">' +
          (anyOn
            ? 'Active schedule: ' + esc(eff.time) + (eff.shifted ? ' (adjusted outside Quiet Hours)' : '') + (s.notifStreakSaver ? ' · Streak Guard at ' + esc(notifPlan?.saverTime || '20:00') : '') + ' · 100% on-device with no backend server.'
            : 'All reminders are turned off. Enable smart streak or daily reminders below.') +
        '</small>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Smart Schedules</h2><div class="panel">' +
        swRow(s, 'notifStreakSaver', 'Smart Streak Saver alerts', 'Evening alert if you haven’t played today, plus a gentle comeback nudge after 36 hours') +
        swRow(s, 'notifDaily', 'Daily challenge reminder', 'Tailored morning/custom prompt using your favorite category and rank') +
        swRow(s, 'notifWorkout', 'Brain workout reminder', 'Daily nudge for your 5-minute 3-stage Brain Walk') +
        '<label class="setting"><span><strong>Preferred reminder time</strong><small>Local device time (24h)</small></span><input class="timeInput" type="time" value="' + esc(s.notifTime || '09:00') + '" data-setting="notifTime"></label>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Quiet Hours &amp; Test</h2><div class="panel">' +
        swRow(s, 'quietEnabled', 'Enable quiet hours', 'Shifts daily & streak alerts safely outside your rest window') +
        '<label class="setting"><span><strong>Quiet start</strong></span><input class="timeInput" type="time" value="' + esc(s.quietStart || '22:00') + '" data-setting="quietStart"></label>' +
        '<label class="setting"><span><strong>Quiet end</strong></span><input class="timeInput" type="time" value="' + esc(s.quietEnd || '07:00') + '" data-setting="quietEnd"></label>' +
        (previews ? '<div class="notifPreviewBox"><small class="fieldLabel">Upcoming Personalized Messages</small>' + previews + '</div>' : '') +
        '<div class="actions">' + btn('notifTest', 'Preview live notification', 'bell', 'primary') + '</div>' +
      '</div></section></div>';
  }

  if (sub === 'accessibility') {
    const scaleOpts = [[0.9, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'XL']];
    const cvOpts = [['none', 'Standard'], ['deut', 'Red-Green Aid'], ['trit', 'Blue-Yellow Aid']];
    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>All-Ages Comfort Presets</h2><div class="panel">' +
        '<div class="seg threeCol">' +
          btn('profile:kids', 'Kids Mode', '', state.profile === 'kids' ? 'on' : '') +
          btn('profile:learner', 'Learner', '', state.profile === 'learner' ? 'on' : '') +
          btn('profile:elder', 'Senior Comfort', '', state.profile === 'elder' ? 'on' : '') +
        '</div>' +
        '<small class="muted">' + (state.profile ? esc(profiles[state.profile].desc) : 'Presets configure large text, voice read-aloud, larger touch targets, and relaxed pacing automatically.') + '</small>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Vision &amp; Touch</h2><div class="panel">' +
        '<div class="field">Font size<div class="seg fourCol">' + scaleOpts.map(([val, lbl]) => btn('fontScale:' + val, lbl, '', Math.abs((s.fontScale || 1) - val) < 0.03 ? 'on' : '')).join('') + '</div></div>' +
        swRow(s, 'reduced', 'Reduced animations', 'Disable motion transitions across screens and splash') +
        swRow(s, 'largeTargets', 'Larger touch targets', 'Expands tiles, choice pills, and tool buttons to 50px+ height') +
        swRow(s, 'high', 'High contrast', 'Stronger borders and deeper muted text contrast') +
        swRow(s, 'symbols', 'Distinct tile lettering', 'Bold bordered color tokens for clearer symbol separation') +
        '<div class="field">Colour vision support<div class="seg threeCol">' + cvOpts.map(([id, lbl]) => btn('colorVision:' + id, lbl, '', (s.colorVision || 'none') === id ? 'on' : '')).join('') + '</div></div>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Voice Read-Aloud</h2><div class="panel">' +
        swRow(s, 'tts', 'Text-to-speech', 'Reads puzzle rules and hints aloud using device speech synthesis') +
        '<label class="setting"><span><strong>Reading speed</strong><small>' + Number(s.ttsRate || 1).toFixed(2) + 'x</small></span><input type="range" min="0.75" max="1.35" step="0.05" value="' + (s.ttsRate || 1) + '" data-setting="ttsRate"></label>' +
        '<div class="actions">' + btn('testTts', 'Test voice speed', 'sound') + '</div>' +
      '</div></section></div>';
  }

  if (sub === 'privacy') {
    const permRows = appConfig.permissionsAudit.map(p => '<li><strong>' + esc(p.name) + '</strong> (' + esc(p.status) + '): ' + esc(p.note) + '</li>').join('');
    const licRows = appConfig.openSourceLicenses.map(l => '<li><strong>' + esc(l.name) + '</strong> (' + esc(l.license) + ') · ' + esc(l.author) + '</li>').join('');

    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>Legal, Safety &amp; Transparency</h2><div class="panel legalAcc">' +
        '<details><summary>Privacy Policy</summary><p>Mindfinity processes and stores all puzzle saves, Mind DNA telemetry, reminders, and profile settings strictly on your device. No personal information is transmitted to servers.</p><p><a href="' + appConfig.privacyPolicyPath + '" target="_blank" rel="noopener">Open full standalone Privacy Policy</a></p></details>' +
        '<details><summary>Children’s Privacy</summary><p>Designed safely for all ages including Under-13 / Kids mode: zero behavioral ads, zero third-party SDKs, zero analytics, and zero external links inside puzzle screens.</p></details>' +
        '<details><summary>Terms of Use</summary><p>Provided offline for personal educational and recreational brain training. Clearing app storage erases progress saved on this device.</p></details>' +
        '<details><summary>Learning Disclaimer</summary><p>Mind DNA scores, ranks, and skill trends measure in-game puzzle accuracy, hint usage, difficulty, and pacing only. Mindfinity is not a medical device, diagnostic assessment, or clinical IQ test.</p></details>' +
        '<details><summary>Permissions Explained (Audited Manifest)</summary><ul class="cleanList">' + permRows + '</ul></details>' +
        '<details><summary>Open Source Licences</summary><ul class="cleanList">' + licRows + '</ul></details>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Settings defaults</h2><div class="panel">' +
        '<div class="dangerList">' +
          btn('resetSettingsConfirm', 'Reset settings to defaults', 'sliders') +
        '</div>' +
      '</div></section></div>';
  }

  if (sub === 'help') {
    const faqHtml = appConfig.faqs.map(([q, a]) => '<details><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join('');
    return '<div class="settings">' +
      '<section class="settingsGroup"><h2>Getting Started &amp; Guides</h2><div class="panel actionStack">' +
        btn('replayTour', 'Replay quick app tour', 'stars', 'primary') +
        btn('gameplayGuide', 'Gameplay controls & shortcuts', 'book') +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Help Centre &amp; FAQ</h2><div class="panel legalAcc">' + faqHtml + '</div></section>' +
      '<section class="settingsGroup"><h2>Feedback and support</h2><div class="panel">' +
        '<p class="muted" style="margin:0;font-size:.86rem">Diagnostic details (app version, theme, viewport, and unlocked count — no personal name) are previewed and attached only if you explicitly approve them.</p>' +
        '<div class="actionList">' +
          (appConfig.supportEmail ? actionRow('support:contact', 'Email support', 'users', appConfig.supportEmail) : '') +
          actionRow('support:bug', 'Report a bug', 'shield', 'Share UI glitches or audio/display issues') +
          actionRow('support:puzzle', 'Report a puzzle', 'flag', 'Flag an unclear clue or difficulty spike') +
        '</div>' +
      '</div></section></div>';
  }

  if (sub === 'about') {

    const notesHtml = appConfig.changelog.map(c =>
      '<div class="chgItem"><div class="spread"><strong>v' + esc(c.version) + '</strong><small class="meta">' + esc(c.date) + '</small></div><ul>' +
      c.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>'
    ).join('');

    return '<div class="settings">' +
      '<section class="aboutHero">' +
        '<img src="./icon.svg" alt="Mindfinity logo">' +
        '<h2>' + esc(runtimeInfo.name) + '</h2>' +
        '<p class="meta">Version ' + esc(runtimeInfo.version) + ' · Build ' + esc(runtimeInfo.build) + ' · ' + esc(runtimeInfo.platform) + '</p>' +
      '</section>' +
      ((appConfig.playStoreUrl || document.fullscreenEnabled) ? '<section class="settingsGroup"><h2>Actions</h2><div class="panel">' +
        '<div class="actionList">' +
          (appConfig.playStoreUrl ? actionRow('rateApp', 'Rate Mindfinity', 'star') : '') +
          (appConfig.playStoreUrl ? actionRow('shareApp', 'Share game', 'link') : '') +
        '</div>' +
        (document.fullscreenEnabled ? '<div class="actionStack">' + btn('fullscreen', 'Toggle fullscreen', 'grid') + '</div>' : '') +
      '</div></section>' : '') +
      '<section class="settingsGroup"><h2>Developer</h2><div class="panel">' +
        '<div class="kvRow"><span>Developer</span><strong>' + esc(appConfig.developerName) + '</strong></div>' +
        '<div class="kvRow"><span>Copyright</span><strong>© ' + esc(appConfig.copyrightYear + ' ' + appConfig.developerName) + '</strong></div>' +
      '</div></section>' +
      '<section class="settingsGroup"><h2>Recent Changelog</h2><div class="panel">' + notesHtml + '</div></section>' +
    '</div>';
  }

  return '';
}

