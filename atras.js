/* InspectApp · botón o gesto de atrás del teléfono.
   Atrás vuelve a la pantalla anterior de la app; si hay una ventana abierta, solo la cierra. En la primera pantalla pide un segundo toque para salir.
   El historial del navegador tiene una entrada de respaldo (0) y encima las pantallas recorridas (1, 2, 3…). `pila` guarda la ruta de cada una.
   Ir a una pantalla ya recorrida regresa a ella en vez de repetirla: así, después de enviar un reporte, atrás no vuelve al formulario ya enviado. */
(function () {
  'use strict';
  // Pantallas de partida: siempre quedan justo encima del respaldo
  const RAICES = ['#inicio', '#ingreso', '#pendiente', '#condiciones'];
  // Pantallas que solo guardan al tocar su botón
  const SIN_GUARDAR = /^#(registro|perfil)$/;
  const igual = h => h === '#ter-inicio/1' ? '#ter-inicio' : h;
  let pila, n, hash, redirige = 0, avisado = 0, tSalir = 0;
  let viaje = null; // regreso en curso: { a: entrada, luego: qué hacer al llegar }
  let callar = 0;   // cambios de ruta que no deben volver a dibujar la pantalla
  const api = window.IAAtras = { avisar: () => { } };

  const guardar = () => { try { sessionStorage.setItem('ia_pila', JSON.stringify(pila)); } catch (e) { } };
  const aqui = () => location.hash || '#';
  const marcar = h => { history.replaceState({ ia: n }, '', h); pila[n] = hash = aqui(); guardar(); };
  function empezar() {
    const h = aqui();
    pila = [h]; n = 0; history.replaceState({ ia: 0 }, '');
    history.pushState({ ia: 1 }, ''); pila[1] = hash = h; n = 1; guardar();
  }
  history.scrollRestoration = 'manual';
  try { pila = JSON.parse(sessionStorage.getItem('ia_pila')); } catch (e) { }
  n = history.state && history.state.ia;
  if (Array.isArray(pila) && n >= 0 && pila[n] === aqui()) hash = aqui(); else empezar();

  function viajar(a, luego) {
    if (a === n) return luego && luego();
    const v = viaje = { a, luego }; history.go(a - n);
    // Si el navegador no se mueve, no se queda esperando
    setTimeout(() => { if (viaje === v) { viaje = null; luego && luego(); } }, 1000);
  }
  // Cambia la ruta de la entrada actual y dibuja la pantalla
  function cambiar(h) { if (h === aqui()) { marcar(h); dispatchEvent(new HashChangeEvent('hashchange')); } else { location.replace(h); marcar(h); } }
  function sumar(h) { location.hash = h; n++; pila.length = n; marcar(h); }
  const buscar = h => { for (let i = n; i > 0; i--) if (igual(pila[i]) === igual(h)) return i; return 0; };

  // modo: 'sube' es la flecha de la app; si la pantalla no está en el recorrido, ocupa el lugar de la actual
  api.ir = (h, modo) => {
    if (viaje) { viaje.luego = () => api.ir(h, modo); return; }
    if (n === 0 && pila.length > 1) return viajar(1, () => api.ir(h, modo));
    const k = buscar(h);
    if (k) return k < n ? viajar(k) : cambiar(h);
    if (RAICES.includes(h)) return viajar(1, () => cambiar(h));
    if (modo === 'sube' || redirige) return cambiar(h);
    sumar(h);
  };
  api.cambiar = cambiar;
  api.renombrar = marcar;
  // Flecha que vuelve a la pantalla de donde se vino
  api.volver = siNo => { if (n > 1) viajar(n - 1); else api.ir(siNo, 'sube'); };
  // Entrada o salida de la cuenta: solo queda la pantalla nueva y la app se carga otra vez
  api.recargar = h => viajar(1, () => { callar++; marcar(h); location.reload(); });
  // Lo que render() pida mientras dibuja es una redirección: no suma pantallas al recorrido
  api.dibujar = f => { redirige++; try { return f(); } finally { redirige--; } };

  // La capa abierta que atrás debe cerrar. Se cierra con el mismo toque que usa el inspector, para que haga lo mismo que siempre.
  function capa() {
    const u = s => [...document.querySelectorAll(s)].pop();
    const foto = u('.foto-full'), prep = u('.prep:not([data-fin])'), vista = u('.vista-full'), velo = u('.velo');
    if (foto) return () => foto.cerrar();
    if (prep) return () => prep.click();
    if (velo) return () => velo.click();
    if (vista) return () => { const x = vista.querySelector('.back'); if (x) x.click(); }; // sin flecha: está leyendo el acta, se espera
    return null;
  }

  // Lo escrito en una ventana, en el registro o en el perfil se pierde al salir. Los reportes se guardan solos mientras se llenan.
  function sinGuardar(de) {
    const raiz = document.querySelector('.velo') || (SIN_GUARDAR.test(de) ? document.querySelector('#app main') : null);
    return !!raiz && [...raiz.querySelectorAll('input, textarea')].some(c => c.type === 'checkbox' || c.type === 'radio' ? c.checked !== c.defaultChecked : c.type !== 'file' && c.value !== c.defaultValue);
  }

  addEventListener('popstate', e => {
    const s = e.state && e.state.ia, antes = n, cambio = aqui() !== hash;
    if (s == null) return; // enlace directo a una ruta: lo recibe hashchange
    if (cambio) callar++;
    n = s; hash = aqui();
    if (viaje) {
      const v = viaje; viaje = null;
      if (v.luego) v.luego(); else if (cambio) callar--;
      return;
    }
    if (n < antes) {
      const c = capa();
      if (sinGuardar(pila[antes]) && Date.now() - avisado > 4000) { avisado = Date.now(); api.avisar('No has guardado lo que escribiste. Pulsa atrás otra vez para descartarlo.'); return viajar(antes, () => { }); }
      if (c) { c(); return viajar(antes, () => { }); }
      if (n === 0) {
        // Se entró directo a una pantalla, por ejemplo desde un aviso: atrás sube a la que indica su flecha
        if (pila[1] !== '#' && !RAICES.includes(pila[1])) { const f = document.querySelector('.back[data-ir], .volver[data-ir]'); return viajar(1, () => cambiar('#' + (f ? f.dataset.ir : 'inicio'))); }
        if (pila[1] && pila[1] !== aqui()) marcar(pila[1]);
        api.avisar('Para salir de la app, pulsa atrás otra vez.'); clearTimeout(tSalir);
        tSalir = setTimeout(() => { if (n === 0 && !viaje) viajar(1, () => { }); }, 3000);
        return;
      }
    }
    if (pila[n] !== aqui()) { pila[n] = aqui(); guardar(); }
    if (cambio) callar--;
  });
  // Va primero que los demás: si la ruta solo pasó de largo, la pantalla no se vuelve a dibujar
  addEventListener('hashchange', e => {
    if (callar > 0 && e.isTrusted) { callar--; e.stopImmediatePropagation(); return; }
    if (e.isTrusted && !(history.state && history.state.ia != null)) { n++; pila.length = n; marcar(location.hash); }
  });

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hash.length < 2 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (a.hash !== location.hash || n === 0) api.ir(a.hash);
  });
})();
