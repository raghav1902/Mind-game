const CACHE = 'mindfinity-campaign-v1.0.54';
const assets = [
  './', './index.html', './privacy.html', './manifest.webmanifest', './app.js', './aptitude.js', './aptitude-quant.js', './aptitude-other.js', './controller.js', './ui.js', './dna.js', './config.js', './ads.js', './profiles.js', './settings-ui.js', './notifications.js', './early.js', './late.js',
  './engine.js', './rules.js', './expert.js', './streak.js', './style.css', './fonts/outfit-latin.woff2', './fonts/plus-jakarta-sans-latin.woff2', './icon.svg', './icon-192.png', './icon-512.png', './campaign.json',
  './tide-pool.ogg', './art/hero.svg', './art/practice.svg', './art/daily.svg', './art/endless.svg', './art/workout.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith('mindfinity-') && key !== CACHE);
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function serve(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(location.origin).hostname);
  if (cached && !local) return cached;

  let response;
  try {
    response = await fetch(request, local ? { cache: 'no-store' } : {});
  } catch (error) {
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const home = await cache.match('./index.html');
      if (home) return home;
    }
    throw error;
  }
  if (local && cached && response.ok) {
    try { await cache.put(request, response.clone()); } catch { /* A full cache can still serve the live file. */ }
  }
  return response;
}

self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && new URL(event.request.url).origin === location.origin) {
    event.respondWith(serve(event.request));
  }
});










