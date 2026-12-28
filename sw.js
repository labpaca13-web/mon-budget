/* Mon budget : l'appli s'ouvre tout de suite, même sans réseau.
   1. La dernière page connue s'affiche immédiatement ; la nouvelle est cherchée en arrière-plan et servira à la prochaine ouverture.
   2. Quand l'appli a repéré une nouvelle version (?maj=…), la page vient du réseau.
   Ce fichier ne contient et ne garde aucune donnée personnelle : seulement la page, l'icône, les polices et les scripts de connexion. */
const C = 'monbudget-page-v2', A = 'monbudget-fichiers-v1';
const key = u => { const x = new URL(u); x.search = ''; x.hash = ''; if (x.pathname.endsWith('/')) x.pathname += 'index.html'; return x.href; };
const EXT = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs)\//;
const good = r => r && r.ok && r.type === 'basic' && !r.redirected;
async function fresh(k){ const r = await fetch(k, {cache: 'no-cache'}); if (good(r)){ const c = await caches.open(C); await c.put(k, r.clone()); } return r; }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fresh(key(self.registration.scope)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('monbudget-') && n !== C && n !== A) await caches.delete(n); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.mode === 'navigate' && u.origin === self.location.origin){
    const k = key(r.url);
    if (u.searchParams.has('maj')){ e.respondWith(fresh(k).catch(async () => (await caches.match(k)) || Response.error())); return; }
    e.respondWith((async () => { const hit = await caches.match(k); if (hit){ e.waitUntil(fresh(k).catch(() => {})); return hit; } return fresh(k); })()); return;
  }
  const own = u.origin === self.location.origin && /\.(png|webmanifest)$/.test(u.pathname);
  if (own || EXT.test(r.url)) e.respondWith((async () => { const c = await caches.open(A), hit = await c.match(r.url); const net = () => fetch(r).then(x => { if (x && (x.ok || x.type === 'opaque')) c.put(r.url, x.clone()); return x; }); if (hit){ if (own) e.waitUntil(net().catch(() => {})); return hit; } return net(); })());
});
