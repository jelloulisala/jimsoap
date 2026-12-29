/* Keeps Jimsoap on the phone so it opens without internet. build.py fills in the two values. */
const VERSION = '1f05606665', FILES = ["app.js", "apple.js", "banners.js", "basics.js", "card.js", "engine.js", "extra.js", "extra.mp3", "extra2.mp3", "extra3.mp3", "food.js", "foods.js", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "index.html", "inter.woff2", "l10n.js", "manifest.webmanifest", "moves.js", "phone.js", "program.js", "proof.js", "store.js", "trophies.js", "ui.js", "words.js"], NAME = 'jimsoap-' + VERSION;
addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jimsoap-') && n !== NAME).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return;
  const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(NAME).then(c => c.match(key, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
