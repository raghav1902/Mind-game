/* AdMob + In-App Purchase bridge:
 * Uses @capacitor-community/admob on Android when configured in config.js,
 * and falls back to clean 3-second simulated ad previews on web/local builds. */

export const HINT_AD_REWARD = 2;
export const INTERSTITIAL_LEVEL_MIN = 5;
export const INTERSTITIAL_FREQUENCY = 3;

export const STORE_PACKS = [
  {
    id: 'starter',
    title: 'Starter Bundle',
    price: '₹99',
    badge: 'Best Value',
    desc: 'Remove forced ads + 500 Coins + 25 Hints + 3 Streak Shields',
    coins: 500,
    hints: 25,
    shields: 3,
    removeAds: true
  },
  {
    id: 'remove_ads',
    title: 'Remove Ads Pack',
    price: '₹149',
    badge: 'Ad-Free',
    desc: 'No interstitial ads forever + 10 Bonus Hints',
    coins: 0,
    hints: 10,
    shields: 0,
    removeAds: true
  },
  {
    id: 'hints_25',
    title: '25 Hints Bundle',
    price: '₹49',
    badge: 'Popular',
    desc: '+25 Hints to solve tough Sudoku, Maze & Logic levels',
    coins: 0,
    hints: 25,
    shields: 0,
    removeAds: false
  },
  {
    id: 'coins_500',
    title: '500 Coins Pack',
    price: '₹49',
    badge: '',
    desc: '+500 Coins for Streak Shields & Premium Board Themes',
    coins: 500,
    hints: 0,
    shields: 0,
    removeAds: false
  }
];

export async function showRewardedAd({ adUnitId = '', onTick } = {}) {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  const AdMob = cap?.Plugins?.AdMob;

  if (AdMob && adUnitId && typeof AdMob.prepareRewardVideoAd === 'function') {
    try {
      await AdMob.prepareRewardVideoAd({ adId: adUnitId });
      await AdMob.showRewardVideoAd();
      return { rewarded: true, simulated: false };
    } catch {
      return { rewarded: false, simulated: false };
    }
  }

  for (let sec = 3; sec > 0; sec--) {
    if (onTick) onTick(sec);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  return { rewarded: true, simulated: true };
}

export const showRewardedHintAd = showRewardedAd;

/**
 * Controlled interstitial frequency:
 * Never in Daily Challenge, Practice, Workout, or Endless;
 * Only in Campaign (adventure) after Level 5, every 3 completed levels, unless adsRemoved is true.
 */
export function shouldTriggerInterstitial(game, state) {
  if (!game || !state || state.adsRemoved) return false;
  if (game.mode !== 'adventure' || (game.id || 0) <= INTERSTITIAL_LEVEL_MIN) return false;
  const nextCount = Math.max(0, Math.floor(Number(state.adCounter) || 0)) + 1;
  if (nextCount >= INTERSTITIAL_FREQUENCY) {
    state.adCounter = 0;
    return true;
  }
  state.adCounter = nextCount;
  return false;
}

export async function showInterstitialAd({ adUnitId = '', onTick, signal } = {}) {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  const AdMob = cap?.Plugins?.AdMob;

  if (AdMob && adUnitId && typeof AdMob.prepareInterstitial === 'function') {
    try {
      await AdMob.prepareInterstitial({ adId: adUnitId });
      await AdMob.showInterstitial();
      return { shown: true, simulated: false };
    } catch {
      return { shown: false, simulated: false };
    }
  }

  for (let sec = 3; sec > 0; sec--) {
    if (signal?.aborted) return { shown: true, skipped: true, simulated: true };
    if (onTick) onTick(sec);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  return { shown: true, simulated: true };
}

export function applyStorePack(packId, state) {
  const pack = STORE_PACKS.find(p => p.id === packId);
  if (!pack || !state) return { ok: false, reason: 'not_found' };
  if (pack.removeAds && pack.id === 'remove_ads' && state.adsRemoved) {
    return { ok: false, reason: 'already_owned', pack };
  }
  if (pack.coins) state.coins = Math.max(0, Math.floor(Number(state.coins) || 0)) + pack.coins;
  if (pack.hints) state.hintBalance = Math.max(0, Math.floor(Number(state.hintBalance) || 0)) + pack.hints;
  if (pack.shields) state.streakShields = Math.min(3, Math.max(0, Math.floor(Number(state.streakShields) || 0)) + pack.shields);
  if (pack.removeAds) state.adsRemoved = true;
  return { ok: true, pack, simulated: true };
}
