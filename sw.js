// Service worker: l'app funciona sense connexió i pot mostrar notificacions.
const CACHE = 'pastorets-v41';
const FITXERS = ['./', 'index.html', 'estil.css', 'app.js', 'google.js', 'config-google.js', 'config-supabase.js', 'nuvol.js', 'icona.svg', 'icona-180.png', 'icona-512.png', 'insignia-96.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Primer la còpia desada (l'app s'obre a l'instant) i, alhora, es baixa la versió publicada.
// Si ha canviat, s'avisa l'app perquè es recarregui (o la mostri la propera vegada).
let avisat = false;
function avisaVersioNova() {
  if (avisat) return; avisat = true;
  self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => c.postMessage({ tipus: 'nova-versio' })));
}
self.addEventListener('fetch', e => {
  // Només es desen els fitxers de l'app; les dades de la colla no es guarden a la memòria cau.
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const desat = caches.match(e.request, { ignoreSearch: true });
  // Sense la memòria cau del navegador (GitHub la guarda 10 minuts): sempre la versió publicada.
  const xarxa = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => {
    if (r.ok) {
      const vell = await desat;
      if (vell && /\.(js|css|html)$|\/$/.test(new URL(e.request.url).pathname)) {
        const [a, b] = await Promise.all([vell.clone().text(), r.clone().text()]);
        if (a !== b) avisaVersioNova();
      }
      const cc = await caches.open(CACHE); await cc.put(e.request, r.clone());
    }
    return r;
  });
  e.waitUntil(xarxa.catch(() => {}));
  e.respondWith(desat.then(d => d || xarxa).catch(() => caches.match(e.request)));
});

// Notificacions que envia el servidor (funció "notifica" de Supabase).
self.addEventListener('push', e => {
  const d = e.data ? e.data.json() : { title: 'Pastorets de Ribes', body: '' };
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icona-512.png', badge: 'insignia-96.png' }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
