// Shivar service worker: keeps the app screens available offline.
// Data always comes live from the back end (never cached).
// Updates: every release changes CACHE below; phones pick up the new version on their own (no reinstall).
const CACHE = 'shivar-v2.8.8';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/android-192.png', './icons/android-512.png', './img/drop.png', './img/logo_drop.png', './img/logo_word.png', './img/logo_sub.png', './lib/html-to-image.js', './lib/jspdf.umd.min.js', './fonts/geist.woff2', './fonts/martel-bold.woff2', './fonts/cinzel-600.woff2', './fonts/anek-deva.woff2', './img/logo_word_cream.png', './img/shivar_farm.jpg', './img/cards/green.webp', './img/cards/silver.webp', './img/cards/gold.webp', './img/cards/champion.webp', './fonts/inter-latin-500-normal.woff2', './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-600-normal.woff2', './fonts/inter-latin-700-normal.woff2', './fonts/martel-sans-devanagari-400-normal.woff2', './fonts/martel-sans-devanagari-600-normal.woff2', './fonts/martel-sans-devanagari-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API calls go straight to the network
  // the app page itself is always checked with GitHub first (no 10-minute browser cache), so a new version shows on the next open
  const fresh = e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/') ? new Request(e.request, { cache: 'no-cache' }) : e.request;
  e.respondWith(fetch(fresh).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
