// Plano GC v2: funciona sin señal con lo que el usuario descargó
const C = 'gc-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.endsWith('archivos.json')) return;
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('data.json') || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  e.respondWith((async () => {
    const c = await caches.open(C);
    let hit = await c.match(req, { ignoreSearch: true });
    if (!hit && req.mode === 'navigate' && url.pathname.endsWith('/')) hit = await c.match('./index.html');
    if (!hit) return fetch(req);
    if (!fresh) return hit;
    try {
      return await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(rej, 4000))]);
    } catch (err) { return hit; }
  })());
});
