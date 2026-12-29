// Código de notificaciones de este celular (Firebase Cloud Messaging). Estos datos son públicos: la clave secreta está solo en el Apps Script.
window.IAAvisos = {
  codigo: async reg => {
    const V = 'https://www.gstatic.com/firebasejs/10.14.1/', [{ initializeApp, getApps }, { getMessaging, getToken }] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-messaging.js')]);
    const a = getApps()[0] || initializeApp({ apiKey: 'AIzaSyDl4kuf_iruIU_cy1pBoIl7M35FGxsmZX0', authDomain: 'inspectapp-tumbes.firebaseapp.com', projectId: 'inspectapp-tumbes', storageBucket: 'inspectapp-tumbes.firebasestorage.app', messagingSenderId: '946652918273', appId: '1:946652918273:web:1f930719cbd73e16b64600' });
    const t = await getToken(getMessaging(a), { vapidKey: 'BCsc12H1F7jmBiKGMWz087rPzIWyNcQfHrYHLbEmjMDBEOpkP5HTAJQcHqt6NhnQa1C4iJzyMFulJ3Eie6UALfs', serviceWorkerRegistration: reg });
    if (!t) throw new Error('No se pudo activar el aviso en este celular.'); return t;
  }
};
