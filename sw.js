// Service worker: l'app funciona sense connexió i pot mostrar notificacions.
const CACHE = 'pastorets-v13';
const FITXERS = ['./', 'index.html', 'estil.css', 'app.js', 'google.js', 'config-google.js', 'config-supabase.js', 'nuvol.js', 'icona.svg', 'icona-180.png', 'icona-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Primer la xarxa i, si no n'hi ha, la còpia desada.
self.addEventListener('fetch', e => {
  // Només es desen els fitxers de l'app; les dades de la colla no es guarden a la memòria cau.
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // Sense la memòria cau del navegador (GitHub la guarda 10 minuts): sempre la versió publicada.
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(r => { const c = r.clone(); caches.open(CACHE).then(cc => cc.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request))
  );
});

// Notificacions que envia el servidor (funció "notifica" de Supabase).
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : { title: 'Pastorets de Ribes', body: '' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icona.svg' }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
