// Calepin : fonctionnement hors connexion.
// L'app s'ouvre depuis le cache, puis se met à jour en arrière-plan : une nouvelle version s'affiche au lancement suivant.
const CACHE = 'calepin-v6';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'crayon-180.png', 'crayon-192.png', 'crayon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
// cache: 'reload' : à l'installation, on prend la version neuve sur le serveur, jamais une copie gardée par le navigateur
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const enCache = await c.match(e.request, { ignoreSearch: true });
    const local = new URL(e.request.url).origin === self.location.origin;
    const reseau = (local ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return enCache || (await reseau) || new Response('Hors connexion', { status: 503 });
  }));
});
