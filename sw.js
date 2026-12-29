const CACHE = 'inspectapp-v55';
const ARCHIVOS = ['./', './index.html', './app.css', './app.js', './acta.js', './cronogramas.js', './charlas.js', './terminales.js', './formulario.js', './acceso.js', './pasajes.js', './motor.js', './horario.js', './avisos.js', './config.js', './inter.woff2', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('inspectapp-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Red primero para tener siempre la última versión; caché si no hay señal.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
// Aviso de las 8 p. m.: falta un día en Mi horario
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { }
  const d = j.data || j; if (d.tipo !== 'horario') return;
  e.waitUntil(self.registration.showNotification(d.titulo, { body: d.cuerpo, tag: 'horario', renotify: true, icon: './icon-192.png', badge: './icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  if (e.notification.tag !== 'horario') return;
  e.notification.close(); const u = new URL('./#horario/falta', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => x.url.split('#')[0].replace('index.html', '') === self.registration.scope); return c ? c.focus().then(f => (f || c).navigate(u)).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); }));
});
