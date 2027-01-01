const CACHE = 'inspectapp-v67';
const ARCHIVOS = ['./', './index.html', './app.css', './app.js', './acta.js', './cronogramas.js', './charlas.js', './terminales.js', './formulario.js', './acceso.js', './pasajes.js', './motor.js', './horario.js', './avisos.js', './balotario.js', './atras.js', './config.js', './marco.js', './inter.woff2', './manifest.json', './icon-192.png', './icon-512.png'];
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
// Avisos que envía el servidor: el de las 8 p. m. (Mi horario) y los del operativo
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { }
  const d = j.data || j; if (['horario', 'corte', 'invitacion', 'recordar'].indexOf(d.tipo) < 0) return;
  const op = d.tipo !== 'horario', tag = op ? d.tipo + '-' + d.ap : 'horario', o = { body: d.cuerpo, tag, data: { ir: op ? d.ir : '#horario/falta', clave: d.clave || '' }, icon: './icon-192.png', badge: './icon-192.png' };
  // Si la app ya mostró el aviso de ese mismo corte, se reemplaza sin volver a sonar
  e.waitUntil(self.registration.getNotifications({ tag }).then(l => self.registration.showNotification(d.titulo, Object.assign(o, { renotify: !(d.clave && l.some(n => n.data && n.data.clave === d.clave)) }, op ? { requireInteraction: true, vibrate: [400, 200, 400] } : null))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const ir = (e.notification.data || {}).ir || (e.notification.tag === 'horario' ? '#horario/falta' : '');
  const u = new URL('./' + (/^#[a-z\/-]+$/.test(ir) ? ir : ''), self.registration.scope).href, base = x => x.split('#')[0].replace('index.html', '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => base(x.url) === self.registration.scope); if (!c) return self.clients.openWindow(u);
    if (new URL(c.url).hash === new URL(u).hash) { c.postMessage({ aviso: true }); return c.focus(); }
    return c.focus().then(f => (f || c).navigate(u)).catch(() => self.clients.openWindow(u));
  }));
});
