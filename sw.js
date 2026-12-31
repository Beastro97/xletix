/* Hält alle Dateien der App auf dem Gerät, damit sie ohne Internet startet. */
const V = 'xletix-d3d27217c0', F = ["./", "bilder.js", "essen.js", "manifest.webmanifest", "moves.js", "nahrung.js", "plan.js", "rechner.js", "schrift.css", "symbol-180.png", "symbol-192.png", "symbol-512.png", "tabelle.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('xletix-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => (e.request.mode === 'navigate' ? await c.match('./') : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
