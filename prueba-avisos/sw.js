// Service worker solo de la prueba de avisos: muestra el aviso y anota a qué hora llegó.
self.window = self;
importScripts('../config.js');
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { }
  const d = j.data || j, llegada = Date.now();
  const api = (self.IA_CONFIG || {}).API_URL;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'Prueba de avisos', { body: d.cuerpo || '', tag: d.id || 'prueba', renotify: true, requireInteraction: true, vibrate: [400, 200, 400, 200, 400], icon: '../icon-192.png', badge: '../icon-192.png' }),
    api && d.id ? fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: 'avisoRecibido', id: d.id, hora: llegada }) }).catch(() => {}) : null
  ]));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.openWindow('./')); });
