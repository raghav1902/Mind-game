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
    badge: 'Bundle',
    desc: 'No forced ads + 500 coins, 25 hints, and 3 shields',
    coins: 500,
    hints: 25,
    shields: 3,
    removeAds: true
  },
  {
    id: 'remove_ads',
    title: 'Remove Ads',
    price: '₹149',
    badge: 'Ad-Free',
    desc: 'Remove interstitial ads + 10 bonus hints',
    coins: 0,
    hints: 10,
    shields: 0,
    removeAds: true
  },
  {
    id: 'hints_25',
    title: '25 Hints',
    price: '₹49',
    badge: '',
    desc: '25 extra hints for any puzzle',
    coins: 0,
    hints: 25,
    shields: 0,
    removeAds: false
  },
  {
    id: 'coins_500',
    title: '500 Coins',
    price: '₹49',
    badge: '',
    desc: '500 coins for board themes and streak shields',
    coins: 500,
    hints: 0,
    shields: 0,
    removeAds: false
  }
];

export function isLocalPreview() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  if (cap?.isNativePlatform?.()) return false;
  if (typeof location === 'undefined') return false;
  return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
}

export function isBillingConfigured() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  return Boolean(cap?.Plugins?.Billing || cap?.Plugins?.Purchases);
}

async function configureAdMobPrivacy(AdMob, childDirected) {
  if (!AdMob || typeof AdMob.setRequestConfiguration !== 'function') return;
  try {
    await AdMob.setRequestConfiguration(
      childDirected
        ? { tagForChildDirectedTreatment: true, tagForUnderAgeOfConsent: true, maxAdContentRating: 'G' }
        : { tagForChildDirectedTreatment: false, tagForUnderAgeOfConsent: false }
    );
  } catch {}
}

export async function showRewardedAd({ adUnitId = '', childDirected = false, onTick } = {}) {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  const AdMob = cap?.Plugins?.AdMob;

  if (AdMob && adUnitId && typeof AdMob.prepareRewardVideoAd === 'function') {
    let rewardEarned = typeof AdMob.addListener !== 'function';
    let listener = null;
    try {
      await configureAdMobPrivacy(AdMob, childDirected);
      if (typeof AdMob.addListener === 'function') {
        listener = await AdMob.addListener('onRewardedVideoAdReward', () => {
          rewardEarned = true;
        });
      }
      await AdMob.prepareRewardVideoAd({ adId: adUnitId, ...(childDirected ? { npa: true } : {}) });
      const result = await AdMob.showRewardVideoAd();
      if (result && (result.amount > 0 || result.type)) rewardEarned = true;
      return { rewarded: rewardEarned, simulated: false };
    } catch {
      return { rewarded: false, simulated: false };
    } finally {
      try { await listener?.remove?.(); } catch {}
    }
  }

  if (!isLocalPreview()) {
    return { rewarded: false, simulated: false, unavailable: true };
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

export async function showInterstitialAd({ adUnitId = '', childDirected = false, onTick, signal } = {}) {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  const AdMob = cap?.Plugins?.AdMob;

  if (AdMob && adUnitId && typeof AdMob.prepareInterstitial === 'function') {
    try {
      await configureAdMobPrivacy(AdMob, childDirected);
      await AdMob.prepareInterstitial({ adId: adUnitId, ...(childDirected ? { npa: true } : {}) });
      await AdMob.showInterstitial();
      return { shown: true, simulated: false };
    } catch {
      return { shown: false, simulated: false };
    }
  }

  if (!isLocalPreview()) {
    return { shown: false, simulated: false };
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
