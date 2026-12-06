/* Central release metadata & in-app configuration (no invented external links). */

export const appConfig = {
  appName: 'Mindfinity',
  packageId: 'com.hyperbytestudios.mindfinity',
  developerName: 'HyperByte Studios',
  copyrightYear: '2026',
  fallbackVersion: '1.0.0',
  fallbackBuild: '1',
  // Set these values before public Google Play release:
  supportEmail: '',
  websiteUrl: '',
  playStoreUrl: '',
  admobRewardedHintId: '',
  admobRewardedCoinsId: '',
  admobRewardedStreakId: '',
  admobInterstitialId: '',
  privacyPolicyPath: './privacy.html',
  changelog: [
    {
      version: '1.0.0 (Build 1)',
      date: '2026-12-05',
      notes: [
        '1,200 validated offline puzzles across 12 worlds and 84 mechanics',
        'Personalized 6-axis Mind DNA skill profile & Learn From Mistakes review queue',
        'Multi-profile local saves, all-ages comfort modes & 5 custom board themes',
        'Organized 8-section Android Settings hub, local reminders & full backup controls'
      ]
    }
  ],
  faqs: [
    ['How do stars, hints, and coins work?', 'Solving cleanly earns 3★ (+5 coins per new best star on campaign levels). The first 3 hints in a puzzle are free; additional hints cost 1 coin while coins are available, and remain accessible even at 0 coins.'],
    ['What is Mind DNA?', 'Mind DNA visualizes your in-game performance across 6 puzzle categories using accuracy, hint independence, star quality, difficulty, and pacing. It is strictly a learning and fun reflection tool—never a medical assessment or IQ score.'],
    ['How do multiple local profiles work?', 'Create profiles in Settings → Player Profile for family members. Each profile keeps its own campaign progress, coins, streaks, Mind DNA, and settings saved strictly on this device.'],
    ['Does Mindfinity work completely offline?', 'Yes. All 1,200 campaign levels, procedural generators, solvers, audio tones, and saves work 100% offline with zero accounts or tracking.'],
    ['How do local reminders and quiet hours work?', 'Reminders use native local device notifications (no external push server). If a reminder time falls inside your Quiet Hours window, it automatically shifts to the end of Quiet Hours.']
  ],
  permissionsAudit: [
    { name: 'INTERNET', status: 'Declared by Capacitor WebView container', note: 'Required by Android WebView container metadata; Mindfinity makes zero analytics, ad, or remote API requests during use.' },
    { name: 'VIBRATE', status: 'Optional UX', note: 'Powers tactile haptic feedback on moves and wins when enabled in Preferences.' },
    { name: 'POST_NOTIFICATIONS', status: 'Optional (Android 13+ runtime prompt)', note: 'Requested only if you enable Daily Challenge or Brain Workout reminders in Notifications.' },
    { name: 'RECEIVE_BOOT_COMPLETED & WAKE_LOCK', status: 'Local Notification plugin', note: 'Restores scheduled local reminders across device reboots without exact-alarm privileges (SCHEDULE_EXACT_ALARM removed).' }
  ],
  openSourceLicenses: [
    { name: '@capacitor/core', version: '9.x', license: 'MIT', author: 'Ionic / Drifty Co.' },
    { name: '@capacitor/android', version: '9.x', license: 'MIT', author: 'Ionic / Drifty Co.' },
    { name: '@capacitor/app', version: '9.x', license: 'MIT', author: 'Ionic / Drifty Co.' },
    { name: '@capacitor/haptics', version: '9.x', license: 'MIT', author: 'Ionic / Drifty Co.' },
    { name: '@capacitor/status-bar', version: '9.x', license: 'MIT', author: 'Ionic / Drifty Co.' },
    { name: '@capacitor/local-notifications', version: '8.x / 9.x', license: 'MIT', author: 'Ionic / Drifty Co.' }
  ]
};

export function missingReleaseFields() {
  const missing = [];
  if (!appConfig.supportEmail) missing.push('Developer supportEmail');
  if (!appConfig.websiteUrl) missing.push('Official websiteUrl');
  if (!appConfig.playStoreUrl) missing.push('Google Play Store URL (playStoreUrl)');
  return missing;
}

export async function readRuntimeAppInfo() {
  const base = {
    name: appConfig.appName,
    id: appConfig.packageId,
    version: appConfig.fallbackVersion,
    build: appConfig.fallbackBuild,
    platform: 'Web / PWA',
    dynamic: false
  };
  try {
    const cap = typeof window !== 'undefined' ? window.Capacitor : null;
    const AppPlugin = cap?.Plugins?.App;
    const plat = cap?.getPlatform ? cap.getPlatform() : null;
    if (plat) base.platform = plat === 'android' ? 'Android (Capacitor)' : plat;
    if (AppPlugin?.getInfo) {
      const info = await AppPlugin.getInfo();
      if (info) {
        base.name = info.name || base.name;
        base.id = info.id || base.id;
        base.version = info.version || base.version;
        base.build = info.build || base.build;
        base.dynamic = true;
      }
    }
  } catch {}
  return base;
}
