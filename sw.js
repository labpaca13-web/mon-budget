/* Mon budget : permet d'ouvrir l'application même sans réseau (métro, magasin…).
   Toujours la version en ligne d'abord ; la dernière copie gardée seulement si le réseau ne répond pas en 4 secondes.
   Ce fichier ne contient et ne garde aucune donnée personnelle : seulement la page de l'application. */
const C = 'monbudget-page-v1';
const key = u => { const x = new URL(u); x.search = ''; x.hash = ''; if (x.pathname.endsWith('/')) x.pathname += 'index.html'; return x.href; };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const k = key(r.url);
    try {
      const res = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(() => no(new Error('lent')), 4000))]);
      if (res && res.ok && res.type === 'basic'){ const c = await caches.open(C); await c.put(k, res.clone()); }
      return res;
    } catch (err) {
      const hit = await caches.match(k);
      return hit || fetch(r);
    }
  })());
});
