/* InspectApp · etapa 1 (ingreso, registro, perfil, administrador) y etapa 2 (reportes de Terminales) */
(function () {
  'use strict';
  const CFG = window.IA_CONFIG || {};
  const app = document.getElementById('app');
  const K = 'ia_';
  const leer = k => { try { return JSON.parse(localStorage.getItem(K + k)); } catch (e) { return null; } };
  const guardar = (k, v) => v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const fecha = d => { d = new Date(d); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };

  // ---------- Íconos (SVG, funcionan sin señal) ----------
  const P = {
    atras: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
    inicio: 'M12 3 2 12h3v8h6v-6h2v6h6v-8h3z',
    historial: 'M13 3a9 9 0 0 0-9 9H1l4 4 4-4H6a7 7 0 1 1 2.05 4.95l-1.42 1.42A9 9 0 1 0 13 3zm-1 5v5l4.25 2.52.77-1.28-3.52-2.09V8z',
    perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    bus: 'M4 16c0 .88.39 1.67 1 2.22V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4S4 2.5 4 6v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm1.5-6H6V6h12v5z',
    mundo: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26zm.81 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.07 16zm2.95-8H5.07a7.99 7.99 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.2 8.2 0 0 1 0 4h-3.38z',
    lista: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 14H7v-2h3v2zm0-4H7v-2h3v2zm0-4H7V7h3v2zm7 8h-5v-2h5v2zm0-4h-5v-2h5v2zm0-4h-5V7h5v2z',
    balanza: 'M12 3c-1.27 0-2.4.8-2.82 2H3v2h1.95L2 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3L6.05 7h3.12c.33.85 1 1.52 1.83 1.83V20H2v2h20v-2h-9V8.82A3 3 0 0 0 14.82 7h3.13L15 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3l-2.95-7H21V5h-6.17A3 3 0 0 0 12 3zm-6.5 6.62L7.5 14h-4l2-4.38zm13 0 2 4.38h-4l2-4.38z',
    escudo: 'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 16-4-4 1.41-1.41L11 14.17l5.59-5.59L18 10l-7 7z',
    reporte: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
    candado: 'M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2z',
    reloj: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7-.8 1.3z',
    flecha: 'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
    clave: 'M12.65 10A6 6 0 1 0 12.65 14H17v4h4v-4h2v-4H12.65zM7 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
    llave: 'M21 10h-8.35A5.99 5.99 0 0 0 1 12a6 6 0 0 0 11.65 2H13l2 2 2-2 2 2 4-4.04L21 10zM7 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
    persona_mas: 'M15 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    alerta: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    bandera: 'M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z',
    basura: 'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    campana: 'M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    compartir: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11A2.99 2.99 0 0 0 21 5a3 3 0 1 0-5.91.7L8.04 9.81A2.99 2.99 0 0 0 3 12a3 3 0 0 0 5.04 2.19l7.12 4.16c-.05.21-.08.43-.08.65A2.92 2.92 0 1 0 18 16.08z',
    doblecheck: 'M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41zM.41 13.41 6 19l1.41-1.41L1.83 12 .41 13.41z',
    editar: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
    enviar: 'M2.01 21 23 12 2.01 3 2 10l15 2-15 2z',
    escaner: 'M4 4h4V2H4a2 2 0 0 0-2 2v4h2V4zm0 12H2v4a2 2 0 0 0 2 2h4v-2H4v-4zm16 4h-4v2h4a2 2 0 0 0 2-2v-4h-2v4zm0-18h-4v2h4v4h2V4a2 2 0 0 0-2-2zM5 11h14v2H5z',
    foco: 'M9 21a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-1H9v1zm3-19a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2z',
    mas_circulo: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
    ojo: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    quitar_persona: 'M15 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-9-2H1v2h5v-2zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    camara: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3.17L15 2H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z',
    subir: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
    lupa: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    usuarios: 'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    ajustes: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    credencial: 'M20 7h-5V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v3H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zM9 12a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm3 6H6v-.75c0-1 2-1.5 3-1.5s3 .5 3 1.5V18zm1-11h-2V4h2v3zm5 9.5h-4V15h4v1.5zm0-3h-4V12h4v1.5z',
    ruta: 'M19 15.18V7c0-2.21-1.79-4-4-4s-4 1.79-4 4v10c0 1.1-.9 2-2 2s-2-.9-2-2V8.82A2.996 2.996 0 0 0 5 3a3 3 0 0 0-1 5.82V17c0 2.21 1.79 4 4 4s4-1.79 4-4V7c0-1.1.9-2 2-2s2 .9 2 2v8.18A2.996 2.996 0 0 0 18 21a3 3 0 0 0 1-5.82z',
    ok: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z'
  };
  const ico = (n, t) => '<svg viewBox="0 0 24 24" width="' + (t || 24) + '" height="' + (t || 24) + '" fill="currentColor" aria-hidden="true"><path d="' + P[n] + '"/></svg>';

  // ---------- Estado ----------
  let usuario = leer('usuario');
  let token = leer('token');
  let registro = JSON.parse(sessionStorage.getItem('ia_registro') || 'null');
  const setRegistro = r => { registro = r; r ? sessionStorage.setItem('ia_registro', JSON.stringify(r)) : sessionStorage.removeItem('ia_registro'); };
  const setSesion = (t, u) => { token = t; usuario = u; guardar('token', t); guardar('usuario', u); };

  // ---------- Servidor ----------
  async function api(accion, datos) {
    if (!CFG.API_URL) throw new Error('La app aún no está conectada al servidor. Falta completar la configuración.');
    if (!navigator.onLine) throw new Error('Sin señal. Intenta cuando tengas internet.');
    const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ accion }, datos || {})) });
    const j = await r.json();
    if (!j.ok) {
      if (/Sesión no válida/.test(j.error)) { setSesion(null, null); }
      throw new Error(j.error || 'Error del servidor.');
    }
    return j;
  }

  // ---------- Utilidades de pantalla ----------
  function toast(t) {
    const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d);
    setTimeout(() => d.remove(), 3500);
  }
  const redPill = () => '<span class="red' + (navigator.onLine ? '' : ' off') + '" data-red>' + (navigator.onLine ? 'En línea' : 'Sin señal') + '</span>';
  function top(titulo, sub, atras) {
    return '<header class="top">' + (atras ? '<button class="back" data-ir="' + atras + '" aria-label="Volver">' + ico('atras') + '</button>' : '') +
      '<div class="tt">' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '<h1>' + esc(titulo) + '</h1></div>' + redPill() + '</header>';
  }
  function nav(activo) {
    const a = (r, n, t) => '<a href="#' + r + '" class="' + (activo === r ? 'on' : '') + '"><span class="i">' + ico(n) + '</span>' + t + '</a>';
    return '<nav class="nav">' + a('inicio', 'inicio', 'Inicio') + a('historial', 'historial', 'Historial') + a('perfil', 'perfil', 'Perfil') + '</nav>';
  }
  const tarjetaMenu = (ruta, icono, titulo, sub, extra, bloq) =>
    '<' + (bloq ? 'div' : 'a href="#' + ruta + '"') + ' class="card menu' + (bloq ? ' bloq' : '') + '"><span class="ico">' + ico(icono, 28) + '</span>' +
    '<span class="txt"><b>' + esc(titulo) + '</b>' + (extra || '') + '<span>' + esc(sub) + '</span></span>' +
    '<span class="flecha">' + ico(bloq ? 'candado' : 'flecha') + '</span></' + (bloq ? 'div' : 'a') + '>';
  const nombreCompleto = u => (u.nombres + ' ' + u.apellidos).trim();
  const ir = r => { if (location.hash === '#' + r) render(); else location.hash = r; };

  function cuandoListo(fn) { setTimeout(fn, 0); }
  function campoErr(id, msg) {
    const c = document.getElementById(id); if (!c) return;
    const box = c.closest('.campo'); box && box.classList.toggle('err', !!msg);
    const e = document.getElementById(id + '-err'); if (e) { e.textContent = msg || ''; e.classList.toggle('oculto', !msg); }
  }
  async function conCarga(btn, fn) {
    const t = btn.innerHTML; btn.disabled = true; btn.textContent = 'Un momento…';
    try { await fn(); } catch (e) { toast(e.message); } finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = t; } }
  }

  // ---------- Movimiento ----------
  // Solo transform, opacity y clip-path, sin bucles: cuida la batería. Si el celular pide menos movimiento, todo es instantáneo.
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SUAVE = 'cubic-bezier(.2,.9,.25,1)';
  const mover = (el, k, ms, o) => el.animate(k, Object.assign({ duration: ms, easing: SUAVE, fill: 'both' }, o, quieto ? { duration: 1, delay: 0 } : null));
  const esperar = ms => new Promise(ok => setTimeout(ok, quieto ? 0 : ms));
  // Cifras que ruedan: cada dígito es una columna del 0 al 9
  const columnas = n => p2(n).split('').map(c => '<i style="transform:translateY(-' + c * 10 + '%)">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => '<span>' + x + '</span>').join('') + '</i>').join('');
  const cifra = n => '<span class="od" role="img" aria-label="' + (Number(n) || 0) + '">' + columnas(n) + '</span>';
  function ponerCifra(caja, n) {
    const od = caja && caja.querySelector('.od'); if (!od || od.getAttribute('aria-label') === String(n)) return;
    od.setAttribute('aria-label', n);
    const cols = od.children, t = p2(n);
    if (cols.length !== t.length) { od.innerHTML = columnas(n); return; }
    t.split('').forEach((c, i) => { cols[i].style.transform = 'translateY(-' + c * 10 + '%)'; });
  }
  // Al enviar se abre WhatsApp y la app queda detrás: la animación espera a que el inspector vuelva para que la vea
  let salioA = 0;
  function alVolver(fn) {
    const ver = () => {
      if (!document.hidden) return requestAnimationFrame(() => fn());
      const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); salioA = 0; setTimeout(fn, 250); };
      document.addEventListener('visibilitychange', f);
    };
    if (Date.now() - salioA < 1500) setTimeout(ver, 450); else ver();
  }

  // ---------- Firma de autor (BJ PROYECTOS) ----------
  // Firma 1 al final de cada pantalla; Firma 4 (monograma) en el ingreso. Nunca en los mensajes de WhatsApp.
  const MONO_BJ = '<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="6" fill="#1E3A5F"/><path d="M7 8.5H12.2C13.7 8.5 14.6 9.3 14.6 10.6C14.6 11.6 14 12.2 13.1 12.5C14.2 12.7 14.9 13.5 14.9 14.7C14.9 16.2 13.8 17 12.1 17H7V8.5ZM9.2 11.8H11.7C12.3 11.8 12.6 11.5 12.6 11C12.6 10.5 12.3 10.2 11.7 10.2H9.2V11.8ZM9.2 15.3H11.9C12.5 15.3 12.8 15 12.8 14.4C12.8 13.8 12.5 13.5 11.9 13.5H9.2V15.3Z" fill="#FFFFFF"/><path d="M18.6 8.5H20.8V14.3C20.8 16.2 19.7 17.2 17.9 17.2C16.8 17.2 16 16.7 15.6 15.9L17.2 14.8C17.4 15.2 17.7 15.4 18.1 15.4C18.5 15.4 18.6 15.1 18.6 14.5V8.5Z" fill="#D5E3FF"/></svg>';
  function ponerFirma() {
    const ing = document.querySelector('.ingreso');
    if (ing) { if (!ing.querySelector('.firma4')) ing.insertAdjacentHTML('beforeend', '<div class="firma4">' + MONO_BJ + '<div><b>BJ PROYECTOS</b><small>Diseño y desarrollo</small></div></div>'); return; }
    document.querySelectorAll('#app main').forEach(m => { if (!m.querySelector(':scope > .firma1')) m.insertAdjacentHTML('beforeend', '<div class="firma1"><span class="bj">BJ</span><span>Desarrollado por <b>BJ PROYECTOS</b></span></div>'); });
  }
  new MutationObserver(ponerFirma).observe(document.getElementById('app'), { childList: true, subtree: true });

  // Apartados que el administrador le quitó al usuario
  const puede = f => !((usuario && usuario.sinAcceso) || []).includes(f);
  const RUTA_FUNC = r => /^(transporte|reportes|terminales|ter-)/.test(r) ? 'transporte' : /^(internacional|cebaf|ceb-)/.test(r) ? 'internacional' : null;
  // ---------- Pantallas ----------
  const V = {};

  V.ingreso = function () {
    app.innerHTML = '<div class="ingreso"><div class="logo">' + ico('lista', 40) + '</div><h1>InspectApp</h1>' +
      '<p class="lema">Reportes de operativos de transporte terrestre en Tumbes, listos para enviar por WhatsApp con un toque.</p>' +
      '<div class="card"><h2>Acceso autorizado</h2><p>Ingresa con tu código SU y tu contraseña.</p>' +
      '<div id="panelSU"><label for="iSU">Código SU</label><div class="campo"><span class="pre">SU</span><input id="iSU" inputmode="numeric" maxlength="6" placeholder="6 dígitos" autocomplete="username"></div>' +
      '<label for="iClave">Contraseña</label><div class="campo"><input id="iClave" type="password" autocomplete="current-password" placeholder="Tu contraseña"></div>' +
      '<button class="btn" id="bEntrar">Ingresar</button><p class="ayuda">¿Olvidaste tu contraseña? Pídele al administrador que la restablezca.</p></div>' +
      '<button class="btn sec" id="bCrear">' + ico('persona_mas') + 'Crear usuario</button>' +
      '<p class="ayuda" style="text-align:center;margin-top:14px">Funciona sin señal: tus registros se guardan en el celular.</p></div></div>';
    document.getElementById('bCrear').onclick = () => { setRegistro({ metodo: 'su', datos: { sede: 'Tumbes', cargo: 'Inspector' } }); ir('registro'); };
    document.getElementById('bEntrar').onclick = e => conCarga(e.currentTarget, async () => {
      const su = document.getElementById('iSU').value.replace(/\D/g, ''), clave = document.getElementById('iClave').value;
      if (su.length !== 6) throw new Error('Escribe los 6 dígitos de tu código SU.');
      if (!clave) throw new Error('Escribe tu contraseña.');
      const r = await api('ingresoSU', { su: 'SU' + su, clave });
      setSesion(r.token, r.usuario); ir(destino());
    });
  };


  V.registro = function () {
    if (!registro) return ir('ingreso');
    const d = registro.datos || {}, g = registro.metodo === 'google';
    const ini = ((d.nombres || 'I')[0] + (d.apellidos || 'A')[0]).toUpperCase();
    app.innerHTML = '<header class="top alto"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tag info">Paso 1 de 2</span><button class="link" style="color:#fff" id="bOtra">Usar otra cuenta</button></div>' +
      '<div style="display:flex;gap:12px;align-items:center;margin-top:10px"><span class="logo" style="width:52px;height:52px;font-size:18px;margin:0;background:#D5E3FF;color:#001C3B;font-weight:700">' + esc(ini) + '</span><div><h1 style="font-size:24px">Completa tus datos</h1><small>Los usaremos para llenar tus reportes automáticamente</small></div></div><div class="pasos"><i style="width:50%"></i></div></header>' +
      '<main><div class="card"><h2>Datos personales</h2>' +
      fila('rNombres', 'Nombres', '<input id="rNombres" autocomplete="given-name" value="' + esc(d.nombres) + '" placeholder="Ejemplo: Carlos Alberto">') +
      fila('rApellidos', 'Apellidos', '<input id="rApellidos" autocomplete="family-name" value="' + esc(d.apellidos) + '" placeholder="Ejemplo: Mendoza Quispe">') +
      '</div><div class="card"><h2>Datos institucionales</h2>' +
      fila('rSU', 'Código SU', '<span class="pre">SU</span><input id="rSU" inputmode="numeric" maxlength="6" value="' + esc((d.su || '').replace(/^SU/, '')) + '" placeholder="6 dígitos">', 'Revísalo bien, después no podrás cambiarlo.') +
      fila('rTel', 'Teléfono institucional', '<span class="pre">+51</span><input id="rTel" inputmode="tel" maxlength="9" value="' + esc(d.telefono) + '" placeholder="9XXXXXXXX">') +
      fila('rCargo', 'Cargo', '<select id="rCargo">' + ['Inspector', 'Jefe de grupo'].map(c => '<option' + (d.cargo === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>') +
      fila('rSede', 'Sede o región', '<select id="rSede">' + ['Tumbes', 'Piura', 'Lima', 'Tacna'].map(c => '<option' + ((d.sede || 'Tumbes') === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select>') +
      (g ? fila('rCorreo', 'Correo', '<input id="rCorreo" readonly value="' + esc(registro.correo) + '">', null, true) : '') +
      (!g ? fila('rClave', 'Contraseña', '<input id="rClave" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres">') +
        fila('rClave2', 'Repite la contraseña', '<input id="rClave2" type="password" autocomplete="new-password" placeholder="Vuelve a escribirla">') : '') +
      '</div><button class="btn" id="bSeguir">Continuar</button><button class="link" style="width:100%" id="bCancelar">Cancelar</button></main>';
    const cancelar = () => { setRegistro(null); ir('ingreso'); };
    document.getElementById('bOtra').onclick = cancelar; document.getElementById('bCancelar').onclick = cancelar;
    if (!g) { document.getElementById('bOtra').textContent = 'Volver'; }
    document.getElementById('bSeguir').onclick = () => {
      const v = id => document.getElementById(id) ? document.getElementById(id).value.trim() : '';
      const n = { nombres: v('rNombres').replace(/\s+/g, ' '), apellidos: v('rApellidos').replace(/\s+/g, ' '), su: 'SU' + v('rSU').replace(/\D/g, ''), telefono: v('rTel').replace(/\D/g, ''), cargo: v('rCargo'), sede: v('rSede') };
      let ok = true;
      const chk = (id, mal, msg) => { campoErr(id, mal ? msg : ''); if (mal) ok = false; };
      chk('rNombres', !n.nombres, 'Este campo es obligatorio.');
      chk('rApellidos', !n.apellidos, 'Este campo es obligatorio.');
      chk('rSU', !/^SU\d{6}$/.test(n.su), 'Escribe los 6 dígitos de tu código SU.');
      chk('rTel', !/^9\d{8}$/.test(n.telefono), 'Debe tener 9 dígitos y empezar con 9.');
      if (!g) {
        const c1 = v('rClave'), c2 = v('rClave2');
        chk('rClave', c1.length < 6, 'Mínimo 6 caracteres.');
        chk('rClave2', c1 !== c2 || !c2, 'Las contraseñas no coinciden.');
        registro.clave = c1;
      }
      registro.datos = n; setRegistro(registro);
      if (ok) ir('confirma'); else toast('Revisa los campos marcados en rojo.');
    };
  };
  function fila(id, etq, dentro, ayuda, opcional) {
    return '<label for="' + id + '">' + etq + (opcional ? '' : ' <span class="req">*</span>') + '</label><div class="campo">' + dentro + '</div>' +
      (ayuda ? '<div class="ayuda">' + ayuda + '</div>' : '') + '<div class="error-txt oculto" id="' + id + '-err"></div>';
  }

  V.confirma = function () {
    if (!registro || !registro.datos) return ir('ingreso');
    const d = registro.datos, g = registro.metodo === 'google';
    const it = (k, v) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>';
    app.innerHTML = '<header class="top alto"><div style="display:flex;justify-content:space-between;align-items:center"><span class="tag info">Paso 2 de 2</span><button class="link" style="color:#fff" data-ir="registro">Corregir</button></div>' +
      '<h1 style="font-size:24px;margin-top:10px">Confirma tus datos</h1><small>Verifica que todo esté correcto antes de enviar tu solicitud.</small><div class="pasos"><i style="width:100%"></i></div></header>' +
      '<main><div class="card"><div class="u-head"><h2>Resumen del registro</h2><button class="tag info" style="border:0;cursor:pointer" data-ir="registro">Corregir</button></div><dl class="dl">' +
      it('Nombres', d.nombres) + it('Apellidos', d.apellidos) + it('Código SU', d.su) + it('Teléfono', '+51 ' + d.telefono) + it('Cargo', d.cargo) + it('Sede o región', d.sede) +
      (g ? it('Correo', registro.correo) : it('Ingreso', 'Código SU y contraseña')) + '</dl></div>' +
      '<div class="card"><p style="font-weight:600;font-size:13px">Así aparecerás en los reportes</p><div class="aviso info" style="margin:8px 0 0"><b style="font-size:17px">' + esc(d.nombres + ' ' + d.apellidos) + '</b><br>' + esc(d.su) + ' · +51 ' + esc(d.telefono) + '</div></div>' +
      '<div class="aviso pend">Después podrás cambiar tu nombre completo, tu teléfono y tu contraseña. El código SU, el cargo y la sede solo los corrige el administrador.</div>' +
      '<label class="card check"><input type="checkbox" id="cOk"> Confirmo que mis datos son correctos</label>' +
      '<button class="btn" id="bEnviar" disabled>Guardar y enviar</button></main>';
    const c = document.getElementById('cOk'), b = document.getElementById('bEnviar');
    c.onchange = () => { b.disabled = !c.checked; };
    b.onclick = () => conCarga(b, async () => {
      const r = await api('registrar', { metodo: registro.metodo, idToken: registro.idToken, clave: registro.clave, datos: d });
      setRegistro(null); setSesion(r.token, r.usuario); ir(destino());
    });
  };

  V.pendiente = function () {
    const des = usuario && usuario.estado === 'deshabilitado';
    app.innerHTML = '<div class="ingreso" style="justify-content:space-between"><div><span class="tag pend">' + (des ? 'Cuenta deshabilitada' : 'Pendiente de habilitación') + '</span></div>' +
      '<div style="text-align:center"><div class="logo" style="background:var(--warning-container);color:var(--warning)">' + ico(des ? 'candado' : 'reloj', 40) + '</div>' +
      '<h1 style="font-size:24px">' + (des ? 'Tu cuenta está deshabilitada' : 'Tus datos fueron enviados') + '</h1>' +
      '<p class="lema">' + (des ? 'Comunícate con el administrador para volver a usar la app.' : 'El administrador debe habilitar tu cuenta para que puedas ingresar.') + '</p>' +
      '<div class="aviso info oculto" id="estadoMsg"></div></div>' +
      '<div><button class="btn" id="bRevisar">Revisar estado</button><button class="btn sec" id="bSalir">Cerrar sesión</button></div></div>';
    document.getElementById('bRevisar').onclick = e => conCarga(e.currentTarget, async () => {
      const r = await api('yo', { token }); setSesion(token, r.usuario);
      if (r.usuario.estado === 'habilitado') { toast('¡Tu cuenta ya está habilitada!'); ir('inicio'); }
      else { const m = document.getElementById('estadoMsg'); m.textContent = 'Aún pendiente. Revisado a las ' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()) + ' horas.'; m.classList.remove('oculto'); }
    });
    document.getElementById('bSalir').onclick = salir;
  };

  V.inicio = function () {
    const adm = usuario.rol === 'administrador';
    const ningun = !['transporte', 'internacional', 'complementarias', 'pesos'].some(puede), op = operativoActivo();
    app.innerHTML = top('Inicio', 'Hola, ' + usuario.nombres.split(' ')[0]) + '<main>' +
      (op ? '<div class="aviso info chico">' + ico('candado', 20) + '<span>Estás en el operativo de <b>' + NOMBRE_OP[op] + '</b>. Los demás apartados se liberan al terminar el turno.</span></div>' : '') +
      (puede('transporte') ? (op === 'ceb' ? tarjetaMenu('', 'bus', 'Transporte', 'Estás en el operativo de CEBAF', '', true) : tarjetaMenu('transporte', 'bus', 'Transporte', 'Tenores y Reportes')) : '') +
      (puede('internacional') ? (op === 'ter' ? tarjetaMenu('', 'mundo', 'Internacional', 'Estás en el operativo de Terminales', '', true) : tarjetaMenu('internacional', 'mundo', 'Internacional', 'CEBAF')) : '') +
      (puede('complementarias') ? tarjetaMenu('', 'lista', 'Complementarias', op ? 'Estás en el operativo de ' + NOMBRE_OP[op] : 'En espera', '', true) : '') +
      (puede('pesos') ? tarjetaMenu('', 'balanza', 'Pesos y Medidas', op ? 'Estás en el operativo de ' + NOMBRE_OP[op] : 'En espera', '', true) : '') +
      (ningun ? '<div class="card" style="text-align:center"><p>No tienes apartados habilitados. Consulta con el administrador.</p></div>' : '') +
      (adm ? '<div class="sec-title">Administración</div>' + tarjetaMenu('admin', 'escudo', 'Administrador', 'Usuarios, funciones, empresas, rutas e historial') : '') +
      '</main>' + nav('inicio');
  };

  const proxima = '<span class="tag pend" style="margin:2px 0 4px">Siguiente etapa</span>';
  V.transporte = function () {
    app.innerHTML = top('Transporte', 'Inicio', 'inicio') + '<main>' +
      tarjetaMenu('', 'reporte', 'Tenores', 'Disponible próximamente', '<span class="tag pend" style="margin:2px 0 4px">En construcción</span>', true) +
      tarjetaMenu('reportes', 'lista', 'Reportes', 'Terminales y Cancas') + '</main>' + nav('inicio');
  };
  V.reportes = function () {
    app.innerHTML = top('Reportes', 'Transporte', 'transporte') + '<main>' +
      tarjetaMenu('terminales', 'bus', 'Terminales', 'Inicio, por vehículo y término') +
      tarjetaMenu('', 'reporte', 'Cancas', 'Inicio, por hora, término y Tenores', proxima, true) +
      '<div class="aviso info">Cancas se activa en una próxima entrega.</div></main>' + nav('inicio');
  };
  V.perfil = function () {
    const u = usuario, ini = ((u.nombres || 'I')[0] + (u.apellidos || 'A')[0]).toUpperCase();
    const it = (k, v) => '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>';
    app.innerHTML = '<header class="top"><span class="logo" style="width:56px;height:56px;font-size:20px;margin:0;background:#D5E3FF;color:#001C3B;font-weight:700;flex:none">' + esc(ini) + '</span>' +
      '<div class="tt"><h1 style="font-size:20px">' + esc(nombreCompleto(u)) + '</h1><small>' + esc(u.su) + ' · <span class="tag ok" style="padding:1px 8px">Habilitado</span></small></div></header>' +
      '<main><div class="card"><h2>Puedes editar</h2>' +
      fila('pNombres', 'Nombres', '<input id="pNombres" value="' + esc(u.nombres) + '">') +
      fila('pApellidos', 'Apellidos', '<input id="pApellidos" value="' + esc(u.apellidos) + '">') +
      fila('pTel', 'Teléfono institucional', '<span class="pre">+51</span><input id="pTel" inputmode="tel" maxlength="9" value="' + esc(u.telefono) + '">') +
      '<button class="btn" id="bGuardar">Guardar cambios</button>' +
      '<button class="btn sec" id="bClave">' + ico('llave') + (u.tieneClave ? 'Cambiar contraseña' : 'Crear contraseña para ingresar con Código SU') + '</button></div>' +
      '<div class="card"><h2>' + ico('candado', 20) + ' Solo lectura</h2><p>Para corregirlos, comunícate con el administrador.</p><dl class="dl">' +
      it('Código SU', u.su) + it('Cargo', u.cargo) + it('Sede', u.sede) + (u.correo ? it('Correo', u.correo) : '') + it('Rol', u.rol === 'administrador' ? 'Administrador' : 'Inspector') + '</dl></div>' +
      '<button class="btn peligro" id="bSalir">Cerrar sesión</button></main>' + nav('perfil');
    document.getElementById('bGuardar').onclick = e => conCarga(e.currentTarget, async () => {
      const g = id => document.getElementById(id).value;
      const n = { nombres: g('pNombres').trim().replace(/\s+/g, ' '), apellidos: g('pApellidos').trim().replace(/\s+/g, ' '), telefono: g('pTel').replace(/\D/g, '') };
      campoErr('pNombres', n.nombres ? '' : 'Este campo es obligatorio.'); campoErr('pApellidos', n.apellidos ? '' : 'Este campo es obligatorio.');
      campoErr('pTel', /^9\d{8}$/.test(n.telefono) ? '' : 'Debe tener 9 dígitos y empezar con 9.');
      if (!n.nombres || !n.apellidos || !/^9\d{8}$/.test(n.telefono)) throw new Error('Revisa los campos marcados en rojo.');
      const r = await api('actualizarPerfil', Object.assign({ token }, n)); setSesion(token, r.usuario); toast('Cambios guardados.'); render();
    });
    document.getElementById('bClave').onclick = ventanaClave;
    document.getElementById('bSalir').onclick = salir;
  };

  function ventana(html, alAbrir) {
    const v = document.createElement('div'); v.className = 'velo'; v.innerHTML = '<div class="hoja" role="dialog">' + html + '</div>';
    v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-cerrar]')) v.remove(); });
    document.body.appendChild(v); alAbrir && alAbrir(v); return v;
  }
  function ventanaClave() {
    const tiene = usuario.tieneClave;
    ventana('<h3>' + (tiene ? 'Cambiar contraseña' : 'Crear contraseña') + '</h3><p class="ayuda">Mínimo 6 caracteres.</p>' +
      (tiene ? fila('cAct', 'Contraseña actual', '<input id="cAct" type="password" autocomplete="current-password">') : '') +
      fila('cNueva', 'Nueva contraseña', '<input id="cNueva" type="password" autocomplete="new-password">') +
      fila('cNueva2', 'Repite la nueva contraseña', '<input id="cNueva2" type="password" autocomplete="new-password">') +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="cGuardar">Guardar</button></div>', v => {
      v.querySelector('#cGuardar').onclick = e => conCarga(e.currentTarget, async () => {
        const a = tiene ? v.querySelector('#cAct').value : '', n1 = v.querySelector('#cNueva').value, n2 = v.querySelector('#cNueva2').value;
        if (n1.length < 6) throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
        if (n1 !== n2) throw new Error('Las contraseñas no coinciden.');
        await api('cambiarClave', { token, actual: a, nueva: n1 });
        usuario.tieneClave = true; setSesion(token, usuario); v.remove(); toast('Contraseña guardada.'); render();
      });
    });
  }

  // ---------- Administrador (según el diseño de Stitch) ----------
  let ADM = null, admPest = 'usuarios', admBusca = {}, admHistAp = 'Todos';
  const FUNC = [['transporte', 'Transporte'], ['internacional', 'Internacional'], ['pesos', 'Pesos y Medidas'], ['complementarias', 'Complementarias']];
  const ESTADO_U = { habilitado: ['ok', 'Activo'], pendiente: ['pend', 'Pendiente'], deshabilitado: ['off', 'Deshabilitado'] };
  V.admin = async function (param) {
    if (usuario.rol !== 'administrador') return ir('inicio');
    if (param && ['usuarios', 'funciones', 'inspectores', 'empresas', 'cronograma', 'rutas', 'historial'].indexOf(param) >= 0) { admPest = param; param = null; }
    if (param) admPest = 'usuarios';
    if (!ADM) pintarAdmin(null, true);
    try { ADM = await api('adminDatos', { token }); }
    catch (e) { if (!ADM) { app.querySelector('main').innerHTML = '<div class="aviso err">' + esc(e.message) + '</div><button class="btn" data-ir="admin">Reintentar</button>'; return; } toast(e.message); }
    pintarAdmin(param);
  };
  const recargarAdm = async () => { ADM = await api('adminDatos', { token }); pintarAdmin(); };
  function pintarAdmin(resaltar, cargando) {
    const pest = [['usuarios', 'usuarios', 'Usuarios'], ['funciones', 'ajustes', 'Funciones'], ['inspectores', 'credencial', 'Inspectores'], ['empresas', 'bus', 'Empresas'], ['cronograma', 'reloj', 'Cronograma'], ['rutas', 'ruta', 'Rutas'], ['historial', 'historial', 'Historial']];
    app.innerHTML = '<header class="top adm"><div class="adm-fila"><button class="volver" data-ir="inicio">' + ico('atras', 20) + 'Volver</button>' + redPill() + '</div>' +
      '<div class="adm-tit"><span class="adm-ico">' + ico('escudo', 30) + '</span><div><h1>Administrador</h1><small>Región Tumbes · Control operativo</small></div></div>' +
      '<div class="adm-tabs">' + pest.map(p => '<button data-pest="' + p[0] + '" class="' + (admPest === p[0] ? 'on' : '') + '">' + ico(p[1], 18) + p[2] + '</button>').join('') + '</div></header><main id="admMain">' +
      (cargando || !ADM ? '<div class="cargando">Cargando…</div>' : '') + '</main>' + nav('');
    app.querySelectorAll('[data-pest]').forEach(b => b.onclick = () => { admPest = b.dataset.pest; history.replaceState(null, '', '#admin/' + admPest); pintarAdmin(); });
    const on = app.querySelector('.adm-tabs .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (!ADM) return;
    const m = document.getElementById('admMain');
    const cuenta = e => ADM.usuarios.filter(u => u.estado === e).length;
    const kpis = '<div class="dos"><div class="kpi5"><div class="kh"><small>Activos</small><span class="c-ok">' + ico('escudo', 20) + '</span></div><b class="c-ok">' + pad(cuenta('habilitado')) + '</b></div>' +
      '<div class="kpi5"><div class="kh"><small>Pendientes</small><span class="c-pend">' + ico('reloj', 20) + '</span></div><b class="c-pend">' + pad(cuenta('pendiente')) + '</b></div></div>' +
      '<div class="kpi5 ancho"><div><small>Reportes hoy</small><b>' + pad(ADM.reportesHoy) + '</b></div><span class="kico info">' + ico('reporte', 26) + '</span></div>';
    const buscador = (k, ph) => '<div class="campo buscar">' + ico('lupa', 20) + '<input id="aBusca" data-k="' + k + '" placeholder="' + ph + '" value="' + esc(admBusca[k] || '') + '"></div>';
    const q = k => (admBusca[k] || '').toLowerCase().trim();
    const nom = u => nombreCompleto(u);
    let html = kpis;
    if (admPest === 'usuarios') {
      const orden = { pendiente: 0, habilitado: 1, deshabilitado: 2 };
      const lista = ADM.usuarios.filter(u => !q('u') || (nom(u) + ' ' + u.su).toLowerCase().includes(q('u'))).sort((a, b) => orden[a.estado] - orden[b.estado] || nom(a).localeCompare(nom(b), 'es'));
      html += '<h2 class="sec-h">Usuarios activos y pendientes</h2>' + buscador('u', 'Buscar usuario o código SU…') +
        (lista.length ? lista.map(u => '<div class="card ucard' + (u.su === resaltar ? ' resaltado' : '') + '" id="u-' + esc(u.su) + '"><div class="u-head"><div><b>' + esc(nom(u)) + '</b><div class="u-sub">' + esc(u.su) + ' · ' + esc(u.cargo) + ' · ' + esc(u.sede) + '</div></div><span class="tag ' + ESTADO_U[u.estado][0] + '">' + ESTADO_U[u.estado][1] + '</span></div>' +
          '<div class="dos"><div class="campo"><select data-rol="' + esc(u.su) + '"' + (u.su === usuario.su ? ' disabled' : '') + '><option value="inspector"' + (u.rol !== 'administrador' ? ' selected' : '') + '>Inspector</option><option value="administrador"' + (u.rol === 'administrador' ? ' selected' : '') + '>Administrador</option></select></div>' +
          (u.estado === 'habilitado' ? (u.su === usuario.su ? '<span></span>' : '<button class="btn sec rojo-t m0" data-estado="deshabilitado" data-su="' + esc(u.su) + '">Deshabilitar</button>') : '<button class="btn m0" data-estado="habilitado" data-su="' + esc(u.su) + '">Habilitar</button>') + '</div></div>').join('')
          : '<div class="card" style="text-align:center"><p>No hay usuarios con ese nombre.</p></div>');
    }
    if (admPest === 'funciones') {
      const lista = ADM.usuarios.filter(u => u.estado === 'habilitado' && (!q('f') || (nom(u) + ' ' + u.su).toLowerCase().includes(q('f')))).sort((a, b) => nom(a).localeCompare(nom(b), 'es'));
      html += '<h2 class="sec-h">Funciones habilitadas por usuario</h2><p class="ayuda" style="margin:-6px 2px 10px">Si quitas un apartado, deja de aparecer en la app de ese inspector.</p>' + buscador('f', 'Buscar usuario o código SU…') +
        lista.map(u => '<div class="card"><div class="u-head" style="padding-bottom:8px;border-bottom:1px solid var(--outline-variant)"><div><b>' + esc(nom(u)) + '</b><div class="u-sub">' + esc(u.su) + '</div></div></div>' +
          FUNC.map(f => '<label class="fila-func"><span>' + f[1] + '</span><input type="checkbox" data-func="' + f[0] + '" data-su="' + esc(u.su) + '"' + ((u.sinAcceso || []).indexOf(f[0]) < 0 ? ' checked' : '') + '></label>').join('') + '</div>').join('');
    }
    if (admPest === 'inspectores') {
      const lista = ADM.usuarios.filter(u => u.estado !== 'deshabilitado' && (!q('i') || (nom(u) + ' ' + u.su + ' ' + u.telefono).toLowerCase().includes(q('i')))).sort((a, b) => String(a.apellidos).localeCompare(String(b.apellidos), 'es'));
      html += '<h2 class="sec-h">Directorio de inspectores</h2>' + buscador('i', 'Buscar por nombre, código o celular…') +
        lista.map(u => '<div class="card"><div class="u-head"><div><b>' + esc(nom(u)) + '</b><div class="u-sub">' + esc(u.su) + ' · +51 ' + esc(u.telefono) + '</div><div class="u-sub">Sede: ' + esc(u.sede) + ' · ' + esc(u.cargo) + '</div></div>' +
          '<button class="btn-mini" data-edit-u="' + esc(u.su) + '">' + ico('editar', 16) + 'Editar</button></div></div>').join('');
    }
    if (admPest === 'empresas') {
      const lista = ADM.empresas.filter(e => !q('e') || (e.razon + ' ' + e.ruc + ' ' + e.direccion).toLowerCase().includes(q('e'))).sort((a, b) => a.razon.localeCompare(b.razon, 'es'));
      html += '<div class="u-head"><h2 class="sec-h">Empresas autorizadas</h2><button class="btn-mini" id="aNuevaE">' + ico('mas_circulo', 16) + 'Agregar</button></div>' + buscador('e', 'Buscar por razón social, RUC o dirección…') +
        (lista.length ? lista.map(e => '<div class="card"><div class="u-head"><div><b>' + esc(e.razon) + '</b><div class="u-sub">' + (e.ruc ? 'RUC ' + esc(e.ruc) : '<span class="c-pend">RUC por completar</span>') + '</div><div class="u-sub">' + esc(e.direccion) + '</div>' + (e.zona ? '<span class="tag ' + (e.zona === 'cercano' ? 'ok' : 'info') + '" style="margin-top:6px">' + (e.zona === 'cercano' ? 'Cercano' : 'Lejano') + '</span>' : '') + '</div>' +
          '<button class="btn-mini" data-edit-e="' + e.id + '">' + ico('editar', 16) + 'Editar</button></div></div>').join('') : '<div class="card" style="text-align:center"><p>No hay empresas con ese dato.</p></div>');
    }
    if (admPest === 'cronograma') {
      const c = ADM.cronograma || { filas: [] };
      html += '<div class="u-head"><h2 class="sec-h">Cronograma de terminales</h2><button class="btn-mini" id="aNuevaF">' + ico('mas_circulo', 16) + 'Agregar</button></div>' +
        '<div class="card"><div class="u-head"><div><b>Vigencia</b><div class="u-sub">' + (c.inicio ? 'Del ' + esc(c.inicio) + ' al ' + esc(c.fin) : 'Sin fechas') + '</div></div><button class="btn-mini" id="aVig">' + ico('editar', 16) + 'Editar</button></div><p class="ayuda" style="margin:8px 0 0">Fuera de estas fechas, Terminales funciona sin cronograma. La zona (cercano o lejano) se cambia en Empresas.</p></div>' +
        (c.filas.length ? '<div class="card lista-cat">' + c.filas.map(f => '<div class="cat"><div><span class="tag ' + (f.zona === 'cercano' ? 'ok' : 'info') + '">' + (f.zona === 'cercano' ? 'Cercano' : 'Lejano') + '</span><b>' + esc(f.desde) + ' a ' + esc(f.hasta) + ' · ' + esc(f.razon) + '</b><div class="u-sub">' + esc(f.direccion) + '</div></div><button class="btn-mini" data-edit-f="' + f.id + '">' + ico('editar', 16) + 'Editar</button></div>').join('') + '</div>'
          : '<div class="card" style="text-align:center"><p>Aún no hay horarios.</p></div>');
    }
    if (admPest === 'rutas') {
      const grupo = (tipo, titulo) => { const l = ADM.catalogo.filter(c => c.tipo === tipo); return '<div class="sec-title">' + titulo + ' (' + l.length + ')</div>' + (l.length ? '<div class="card lista-cat">' + l.map(c => '<div class="cat"><div><span class="tag ' + (tipo === 'ruta' ? 'info' : 'ok') + '">' + (tipo === 'ruta' ? 'Ruta' : 'Institución') + '</span><b>' + esc(c.nombre) + '</b></div><button class="btn-mini" data-edit-c="' + c.id + '">' + ico('editar', 16) + 'Editar</button></div>').join('') + '</div>' : '<p class="ayuda">Aún no hay ' + titulo.toLowerCase() + '.</p>'); };
      html += '<div class="u-head"><h2 class="sec-h">Rutas e instituciones</h2><button class="btn-mini" id="aNuevoC">' + ico('mas_circulo', 16) + 'Agregar</button></div>' +
        '<p class="ayuda" style="margin:-6px 2px 4px">Las rutas aparecen en el reporte por vehículo. Las instituciones se sugieren en el reporte inicial.</p>' + grupo('ruta', 'Rutas') + grupo('institucion', 'Instituciones');
    }
    if (admPest === 'historial') {
      const aps = ['Todos'].concat([...new Set(ADM.historial.map(h => h.apartado))]);
      const lista = ADM.historial.filter(h => (admHistAp === 'Todos' || h.apartado === admHistAp) && (!q('h') || (h.inspector + ' ' + h.su + ' ' + h.tipo + ' ' + h.texto + ' ' + h.fecha).toLowerCase().includes(q('h'))));
      html += '<div class="u-head"><h2 class="sec-h">Historial general</h2><span class="tag off">' + ico('candado', 14) + 'Solo lectura</span></div>' + buscador('h', 'Buscar inspector, placa, empresa o fecha…') +
        '<div class="filtros">' + aps.map(a => '<button data-ap="' + esc(a) + '" class="' + (admHistAp === a ? 'on' : '') + '">' + esc(a) + '</button>').join('') + '</div>' +
        (lista.length ? lista.slice(0, 150).map((h, i) => '<button class="card hcard" data-hist="' + ADM.historial.indexOf(h) + '"><div class="u-head"><b>' + esc(h.apartado) + ' · ' + esc(h.tipo) + '</b><small class="ayuda">' + esc(h.fecha) + ' · ' + esc(h.hora) + ' horas</small></div><div class="u-sub">' + esc(h.inspector) + ' · ' + esc(h.su) + '</div><span class="tag off" style="margin-top:6px">' + ico('candado', 14) + 'Solo lectura</span></button>').join('')
          + (lista.length > 150 ? '<p class="ayuda" style="text-align:center">Se muestran los 150 más recientes. Usa el buscador para encontrar otros.</p>' : '')
          : '<div class="card" style="text-align:center"><p>No hay reportes con esos filtros.</p></div>');
    }
    m.innerHTML = html;
    const b = document.getElementById('aBusca');
    if (b) b.oninput = e => { admBusca[b.dataset.k] = e.target.value; const pos = e.target.selectionStart; pintarAdmin(); const i = document.getElementById('aBusca'); i.focus(); i.setSelectionRange(pos, pos); };
    m.querySelectorAll('[data-estado]').forEach(x => x.onclick = () => conCarga(x, async () => {
      const r = await api('editarUsuario', { token, su: x.dataset.su, estado: x.dataset.estado });
      ADM.usuarios = ADM.usuarios.map(u => u.su === x.dataset.su ? r.usuario : u);
      toast(x.dataset.estado === 'habilitado' ? 'Usuario habilitado.' : 'Usuario deshabilitado.'); pintarAdmin();
    }));
    m.querySelectorAll('[data-rol]').forEach(x => x.onchange = async () => {
      try { const r = await api('editarUsuario', { token, su: x.dataset.rol, rol: x.value }); ADM.usuarios = ADM.usuarios.map(u => u.su === x.dataset.rol ? r.usuario : u); toast('Rol actualizado.'); }
      catch (e) { toast(e.message); pintarAdmin(); }
    });
    m.querySelectorAll('[data-func]').forEach(x => x.onchange = async () => {
      const su = x.dataset.su, sin = [...m.querySelectorAll('[data-func][data-su="' + su + '"]')].filter(c => !c.checked).map(c => c.dataset.func);
      try { const r = await api('editarUsuario', { token, su, sinAcceso: sin }); ADM.usuarios = ADM.usuarios.map(u => u.su === su ? r.usuario : u); toast('Funciones guardadas.'); if (su === usuario.su) setSesion(token, Object.assign({}, usuario, r.usuario)); }
      catch (e) { toast(e.message); pintarAdmin(); }
    });
    m.querySelectorAll('[data-edit-u]').forEach(x => x.onclick = () => editarUsuario(ADM.usuarios.find(u => u.su === x.dataset.editU)));
    m.querySelectorAll('[data-edit-e]').forEach(x => x.onclick = () => editarEmpresaAdm(ADM.empresas.find(e => String(e.id) === x.dataset.editE)));
    m.querySelectorAll('[data-edit-c]').forEach(x => x.onclick = () => editarCatalogo(ADM.catalogo.find(c => String(c.id) === x.dataset.editC)));
    m.querySelectorAll('[data-ap]').forEach(x => x.onclick = () => { admHistAp = x.dataset.ap; pintarAdmin(); });
    m.querySelectorAll('[data-hist]').forEach(x => x.onclick = () => { const h = ADM.historial[x.dataset.hist];
      ventana('<div class="u-head"><h3>Detalle del reporte</h3><button class="cerrar" data-cerrar>×</button></div><p class="ayuda">' + esc(h.apartado) + ' · ' + esc(h.tipo) + ' · ' + esc(h.fecha) + ' ' + esc(h.hora) + ' horas<br>' + esc(h.inspector) + ' · ' + esc(h.su) + '</p>' +
        '<div class="aviso info chico">' + ico('candado', 18) + 'Solo lectura. Este reporte no se puede cambiar.</div><div class="burbuja">' + wsp(h.texto) + '</div><div class="btn-row"><button class="btn sec" data-cerrar>Cerrar</button><button class="btn" id="hCop">Copiar</button></div>', v => {
        v.querySelector('#hCop').onclick = () => copiarTexto(h.texto); }); });
    const ne = document.getElementById('aNuevaE'); if (ne) ne.onclick = () => editarEmpresaAdm(null);
    m.querySelectorAll('[data-edit-f]').forEach(x => x.onclick = () => editarFilaCrono(ADM.cronograma.filas.find(f => String(f.id) === x.dataset.editF)));
    const nf = document.getElementById('aNuevaF'); if (nf) nf.onclick = () => editarFilaCrono(null);
    const av = document.getElementById('aVig'); if (av) av.onclick = () => editarVigencia();
    const nc = document.getElementById('aNuevoC'); if (nc) nc.onclick = () => editarCatalogo(null);
    if (resaltar) { const el = document.getElementById('u-' + resaltar); el && el.scrollIntoView({ block: 'center' }); }
  }
  function editarUsuario(u) {
    const sel = (id, ops, val) => '<select id="' + id + '">' + ops.map(o => '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    ventana('<div class="u-head"><div><h3>Editar inspector</h3><p class="ayuda">Actualiza los datos registrados</p></div><button class="cerrar" data-cerrar>×</button></div>' +
      fila('eNom', 'Nombres', '<input id="eNom" value="' + esc(u.nombres) + '">') + fila('eApe', 'Apellidos', '<input id="eApe" value="' + esc(u.apellidos) + '">') +
      fila('eTel', 'Celular', '<span class="pre">+51</span><input id="eTel" inputmode="numeric" maxlength="9" value="' + esc(u.telefono) + '">') +
      fila('eSede', 'Sede', sel('eSede', ['Tumbes', 'Piura', 'Lima', 'Tacna'].map(s => [s, s]), u.sede)) +
      fila('eSU', 'Código SU', '<span class="pre">SU</span><input id="eSU" inputmode="numeric" maxlength="6" value="' + esc(u.su.replace(/^SU/, '')) + '">') +
      fila('eCargo', 'Cargo', sel('eCargo', [['Inspector', 'Inspector'], ['Jefe de grupo', 'Jefe de grupo']], u.cargo)) +
      fila('eClave', 'Contraseña temporal (opcional)', '<input id="eClave" type="text" autocomplete="off" placeholder="Solo si olvidó su contraseña">', 'El inspector podrá cambiarla luego desde Mi perfil.', true) +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="eGuardar">Guardar cambios</button></div>', v => {
      v.querySelector('#eGuardar').onclick = e => conCarga(e.currentTarget, async () => {
        const nuevoSU = 'SU' + v.querySelector('#eSU').value.replace(/\D/g, '');
        if (!/^SU\d{6}$/.test(nuevoSU)) throw new Error('El código SU debe tener 6 dígitos.');
        const clave = v.querySelector('#eClave').value.trim();
        if (clave && clave.length < 6) throw new Error('La contraseña temporal debe tener al menos 6 caracteres.');
        const datos = { token, su: u.su, nombres: v.querySelector('#eNom').value, apellidos: v.querySelector('#eApe').value, telefono: v.querySelector('#eTel').value, cargo: v.querySelector('#eCargo').value, sede: v.querySelector('#eSede').value };
        if (!datos.nombres.trim() || !datos.apellidos.trim() || !/^9\d{8}$/.test(datos.telefono.replace(/\D/g, ''))) throw new Error('Completa todos los campos obligatorios. El celular tiene 9 dígitos.');
        if (nuevoSU !== u.su) datos.nuevoSU = nuevoSU;
        if (clave) datos.claveTemporal = clave;
        const r = await api('editarUsuario', datos);
        ADM.usuarios = ADM.usuarios.map(x => x.su === u.su ? r.usuario : x);
        if (u.su === usuario.su) setSesion(token, Object.assign({}, usuario, r.usuario));
        v.remove(); toast(clave ? 'Datos guardados. Entrégale la contraseña temporal al inspector.' : 'Datos guardados.'); pintarAdmin();
      });
    });
  }
  function editarEmpresaAdm(e) {
    ventana('<div class="u-head"><h3>' + (e ? 'Editar empresa' : 'Agregar empresa') + '</h3><button class="cerrar" data-cerrar>×</button></div>' +
      fila('eRaz', 'Razón social', '<input id="eRaz" value="' + esc(e ? e.razon : '') + '">') + fila('eRuc', 'RUC', '<input id="eRuc" inputmode="numeric" maxlength="11" value="' + esc(e ? e.ruc : '') + '">', 'Si aún no lo tienes, déjalo vacío: la app lo completa con la primera acta.', true) +
      fila('eDir', 'Dirección del terminal', '<input id="eDir" value="' + esc(e ? e.direccion : '') + '">') +
      '<label>Zona del terminal</label>' + seg('eZona', [['cercano', 'Cercano'], ['lejano', 'Lejano'], ['', 'No es terminal']], e ? (e.zona || '') : '') +
      '<div class="btn-row">' + (e ? '<button class="btn peligro" id="eBorrar">Borrar</button>' : '<button class="btn sec" data-cerrar>Cancelar</button>') + '<button class="btn" id="eOk">Guardar</button></div>', v => {
      let zona = e ? (e.zona || '') : ''; enlazarSeg(v, (n, x) => { zona = x; });
      v.querySelector('#eOk').onclick = x => conCarga(x.currentTarget, async () => {
        await api('adminEmpresa', { token, id: e ? e.id : 0, razon: v.querySelector('#eRaz').value, ruc: v.querySelector('#eRuc').value, direccion: v.querySelector('#eDir').value, zona });
        v.remove(); toast('Empresa guardada.'); await recargarAdm(); bajarBases();
      });
      if (e) v.querySelector('#eBorrar').onclick = x => { if (x.currentTarget.dataset.seguro) return conCarga(x.currentTarget, async () => { await api('adminEmpresa', { token, id: e.id, borrar: true }); v.remove(); toast('Empresa borrada.'); await recargarAdm(); }); x.currentTarget.dataset.seguro = '1'; x.currentTarget.textContent = 'Toca otra vez para borrar'; };
    });
  }
  function editarFilaCrono(f) {
    const terms = ADM.empresas.filter(e => e.zona).map(e => e.razon).sort((a, b) => a.localeCompare(b, 'es'));
    ventana('<div class="u-head"><h3>' + (f ? 'Editar horario' : 'Agregar horario') + '</h3><button class="cerrar" data-cerrar>×</button></div>' +
      '<div class="dos"><div>' + fila('fDe', 'Desde', '<input id="fDe" type="time" value="' + esc(f ? f.desde : '') + '">') + '</div><div>' + fila('fA', 'Hasta', '<input id="fA" type="time" value="' + esc(f ? f.hasta : '') + '">') + '</div></div>' +
      fila('fRaz', 'Terminal', '<select id="fRaz"><option value="">Elige el terminal</option>' + terms.map(r => '<option' + (f && r === f.razon ? ' selected' : '') + '>' + esc(r) + '</option>').join('') + '</select>', 'Solo aparecen las empresas marcadas como cercano o lejano.', true) +
      '<div class="btn-row">' + (f ? '<button class="btn peligro" id="fBorrar">Borrar</button>' : '<button class="btn sec" data-cerrar>Cancelar</button>') + '<button class="btn" id="fOk">Guardar</button></div>', v => {
      v.querySelector('#fOk').onclick = x => conCarga(x.currentTarget, async () => { const r = await api('adminCronograma', { token, id: f ? f.id : 0, desde: v.querySelector('#fDe').value, hasta: v.querySelector('#fA').value, razon: v.querySelector('#fRaz').value }); ADM.cronograma = r.cronograma; v.remove(); toast('Horario guardado.'); pintarAdmin(); bajarBases(); });
      if (f) v.querySelector('#fBorrar').onclick = x => { if (x.currentTarget.dataset.seguro) return conCarga(x.currentTarget, async () => { const r = await api('adminCronograma', { token, id: f.id, borrar: true }); ADM.cronograma = r.cronograma; v.remove(); toast('Horario borrado.'); pintarAdmin(); bajarBases(); }); x.currentTarget.dataset.seguro = '1'; x.currentTarget.textContent = 'Toca otra vez para borrar'; };
    });
  }
  function editarVigencia() {
    const c = ADM.cronograma || {}, iso = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; }, dmy = f => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
    ventana('<div class="u-head"><h3>Vigencia del cronograma</h3><button class="cerrar" data-cerrar>×</button></div><div class="dos"><div>' + fila('vIni', 'Desde', '<input id="vIni" type="date" value="' + iso(c.inicio) + '">') + '</div><div>' + fila('vFin', 'Hasta', '<input id="vFin" type="date" value="' + iso(c.fin) + '">') + '</div></div>' +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="vOk">Guardar</button></div>', v => {
      v.querySelector('#vOk').onclick = x => conCarga(x.currentTarget, async () => { const r = await api('adminCronograma', { token, vigencia: true, inicio: dmy(v.querySelector('#vIni').value), fin: dmy(v.querySelector('#vFin').value) }); ADM.cronograma = r.cronograma; v.remove(); toast('Vigencia guardada.'); pintarAdmin(); bajarBases(); });
    });
  }
  function editarCatalogo(c) {
    let tipo = c ? c.tipo : 'ruta';
    ventana('<div class="u-head"><h3>' + (c ? 'Editar' : 'Agregar ruta o institución') + '</h3><button class="cerrar" data-cerrar>×</button></div><label>Tipo</label>' + seg('cTipo', [['ruta', 'Ruta'], ['institucion', 'Institución']], tipo) +
      fila('cNom', 'Nombre o tramo', '<input id="cNom" value="' + esc(c ? c.nombre : '') + '" placeholder="' + (tipo === 'ruta' ? 'Ejemplo: Tumbes - Lima' : 'Ejemplo: PNP Tránsito') + '">', 'Las rutas se escriben Origen - Destino, siempre con Tumbes.', true) +
      '<div class="btn-row">' + (c ? '<button class="btn peligro" id="cBorrar">Borrar</button>' : '<button class="btn sec" data-cerrar>Cancelar</button>') + '<button class="btn" id="cOk">Guardar</button></div>', v => {
      enlazarSeg(v, (n, x) => { tipo = x; v.querySelector('#cNom').placeholder = x === 'ruta' ? 'Ejemplo: Tumbes - Lima' : 'Ejemplo: PNP Tránsito'; });
      v.querySelector('#cOk').onclick = x => conCarga(x.currentTarget, async () => { await api('adminCatalogo', { token, id: c ? c.id : 0, tipo, nombre: v.querySelector('#cNom').value }); v.remove(); toast('Guardado.'); await recargarAdm(); bajarBases(); });
      if (c) v.querySelector('#cBorrar').onclick = x => { if (x.currentTarget.dataset.seguro) return conCarga(x.currentTarget, async () => { await api('adminCatalogo', { token, id: c.id, borrar: true }); v.remove(); toast('Borrado.'); await recargarAdm(); bajarBases(); }); x.currentTarget.dataset.seguro = '1'; x.currentTarget.textContent = 'Toca otra vez para borrar'; };
    });
  }

  // ======================================================================
  // ---------- Etapa 2: Terminales ----------
  // ======================================================================
  const hoyTxt = () => fecha(new Date());
  const horaTxt = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const p2 = n => pad(Number(n) || 0);
  let RUTAS = ['Tumbes - Piura', 'Piura - Tumbes', 'Tumbes - Lima', 'Lima - Tumbes', 'Tumbes - Chiclayo', 'Chiclayo - Tumbes', 'Tumbes - Trujillo', 'Trujillo - Tumbes', 'Tumbes - Ancash', 'Ancash - Tumbes'];
  if ((leer('rutas') || []).length) RUTAS = leer('rutas');
  const CELULAR = 'Durante el operativo el celular institucional presento calentamiento y una acelerada descarga de la batería, incluso sin estar usando.';
  const porApellido = (a, b) => String(a.apellidos || a).localeCompare(String(b.apellidos || b), 'es');
  function redondeaMedia(hm) {
    if (!/^\d{1,2}:\d{2}$/.test(hm || '')) return '';
    const [h, m] = hm.split(':').map(Number); let t = Math.round((h * 60 + m) / 30) * 30; t = (t + 1440) % 1440;
    return pad(Math.floor(t / 60)) + ':' + pad(t % 60);
  }
  // Vista previa: *texto* en negrita, como en WhatsApp
  const wsp = t => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>');

  // ---- Turno guardado en el celular (se borra al terminar o al día siguiente) ----
  function turno() {
    let t = leer('ter_turno');
    if (t && t.dia !== hoyTxt()) { t = null; guardar('ter_turno', null); }
    return t || { dia: hoyTxt(), inicio: null, vehiculos: [], partes: [] };
  }
  const guardarTurno = t => guardar('ter_turno', t);

  // ---- Bases que baja del servidor y guarda para usar sin señal ----
  async function bajarBases() {
    if (!navigator.onLine || !CFG.API_URL) return;
    try {
      const r = await api('datosTurno', { token });
      guardar('inspectores', r.inspectores);
      const e = leer('empresas') || {}, n = {};
      r.empresas.forEach(x => { if (x.ruc) e[x.ruc] = { razon: x.razon, direccion: x.direccion }; else if (x.razon) n[claveRazon(x.razon)] = { razon: x.razon, direccion: x.direccion }; });
      guardar('empresas', e); guardar('empresas_nombre', n);
      if (r.rutas && r.rutas.length) { guardar('rutas', r.rutas); RUTAS = r.rutas; }
      if (r.instituciones) guardar('instituciones', r.instituciones);
      if (r.cronograma) guardar('cronograma', r.cronograma);
    } catch (e) { /* sin señal o sin permiso: se usa lo guardado */ }
  }

  const claveRazon = r => String(r || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, '');
  // "EMPRESA DE TRANSPORTES EL DORADO S.A.C." y "EL DORADO S.A.C." son la misma empresa
  function mismaRazon(a, b) {
    const x = claveRazon(a), y = claveRazon(b);
    if (!x || !y) return false; if (x === y) return true;
    const corta = x.length < y.length ? x : y, larga = corta === x ? y : x;
    return corta.length >= 8 && larga.slice(-corta.length) === corta;
  }
  // Empresa por RUC; si el RUC aún no tiene dirección, se busca por razón social
  function empresaDe(ruc, razon) {
    const e = (leer('empresas') || {})[ruc];
    if (e && e.direccion) return e;
    const nombres = leer('empresas_nombre') || {}, buscada = razon || (e && e.razon);
    const n = nombres[claveRazon(buscada)] || Object.values(nombres).find(x => mismaRazon(x.razon, buscada));
    return n ? { razon: (e && e.razon) || razon || n.razon, direccion: n.direccion } : (e || null);
  }
  // ---- Historial: se guarda en el celular y sube a la hoja cuando hay señal ----
  function registrarEnvio(apartado, tipo, texto) {
    const h = leer('historial') || [];
    const r = { id: nid(), fecha: hoyTxt(), hora: horaTxt(), apartado, tipo, texto, subido: false };
    h.unshift(r); guardar('historial', h.slice(0, 500));
    subirHistorial();
    return r;
  }
  let subiendo = false;
  async function subirHistorial() {
    if (subiendo || !navigator.onLine || !CFG.API_URL || !token) return;
    const h = leer('historial') || [], pend = h.filter(r => !r.subido).slice(0, 20);
    if (!pend.length) return;
    subiendo = true;
    try {
      const r = await api('guardarReportes', { token, reportes: pend });
      const ok = new Set(r.guardados);
      const h2 = (leer('historial') || []).map(x => ok.has(x.id) ? Object.assign(x, { subido: true }) : x);
      guardar('historial', h2);
    } catch (e) { /* se reintenta luego */ } finally { subiendo = false; }
  }
  function enviarWhatsApp(apartado, tipo, texto) {
    registrarEnvio(apartado, tipo, texto);
    salioA = Date.now();
    window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
  }
  async function copiarTexto(t) {
    try { await navigator.clipboard.writeText(t); toast('Texto copiado.'); }
    catch (e) { toast('No se pudo copiar.'); }
  }

  function campo(id, etq, dentro, ayuda, opcional) { return fila(id, etq, dentro, ayuda, opcional); }
  const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  const num = id => Math.max(0, parseInt(val(id), 10) || 0);
  const seg = (nombre, ops, actual) => '<div class="seg" data-seg="' + nombre + '">' + ops.map(o => '<button type="button" data-v="' + o[0] + '" class="' + (actual === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>';
  function enlazarSeg(raiz, alCambiar) {
    raiz.querySelectorAll('[data-seg]').forEach(s => s.querySelectorAll('button').forEach(b => b.onclick = () => {
      s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); alCambiar(s.dataset.seg, b.dataset.v);
    }));
  }
  const vistaPrevia = (id, titulo) => '<div class="sec-title">' + (titulo || 'Vista previa del mensaje') + '</div><div class="vista" id="' + id + '"></div>';
  const estado = ok => '<span class="tag ' + (ok ? 'ok' : 'pend') + '">' + (ok ? 'Enviado' : 'Pendiente') + '</span>';

  // ---------- Menú de Terminales ----------
  // ---------- Grupo operativo (solo Terminales) ----------
  const miGrupo = () => { const g = leer('ter_grupo'); return g && g.fecha === hoyTxt() ? g : null; };
  const esMiembro = () => { const g = miGrupo(); return !!(g && g.miEstado === 'en_grupo'); };
  const esResponsable = () => { const g = miGrupo(); return !!(g && g.soyResponsable); };
  const ESTADO_M = { invitado: ['pend', 'Invitado'], en_grupo: ['ok', 'En el grupo'], rechazo: ['off', 'Rechazó'], sin_app: ['info', 'Sin app'], salio: ['off', 'Salió del grupo'] };
  function avisosGrupo(a) { (a || []).forEach((m, i) => setTimeout(() => toast(m), i * 3600)); }
  let sincronizando = null;
  // Si llega un pedido mientras ya se sincroniza (por ejemplo, un borrado), se repite al terminar
  // para que ese cambio también suba y no quede esperando a la próxima vez que se abra la app.
  let otraVez = false;
  function syncGrupo() {
    if (!navigator.onLine || !CFG.API_URL || !token || !usuario || usuario.estado !== 'habilitado') return Promise.resolve(miGrupo());
    if (sincronizando) { otraVez = true; return sincronizando.then(() => { if (otraVez) { otraVez = false; return syncGrupo(); } return miGrupo(); }); }
    sincronizando = (async () => {
      try {
        const t = turno();
        if (t.grupoPendiente && t.inicio) {
          const r = await api('grupoAbrir', { token, miembros: t.inicio.personal, crono: t.inicio.crono || '' });
          const tt = turno(); tt.grupoPendiente = false; guardarTurno(tt); guardar('ter_grupo', r.grupo); avisosGrupo(r.avisos);
        }
        const g0 = miGrupo();
        if (g0 && g0.miEstado === 'en_grupo') {
          const pend = turno().vehiculos.filter(x => !x.sync);
          if (pend.length) {
            const r = await api('intervGuardar', { token, intervenciones: pend.map(x => ({ id: x.id, grupo: g0.id, su: usuario.su, nombre: nombreCompleto(usuario), datos: x, borrado: !!x.borrado })) });
            const ok = new Set(r.guardadas), tt = turno();
            tt.vehiculos.forEach(x => { if (ok.has(x.id)) x.sync = true; });
            tt.vehiculos = tt.vehiculos.filter(x => !(x.borrado && x.sync)); guardarTurno(tt);
          }
        }
        // Marcas "Sin vehículos" guardadas sin señal
        const tm = turno().cronoMarcas || {};
        for (const k of Object.keys(tm)) { if (!tm[k].sync && miGrupo()) { try { await api('cronoMarcar', { token, clave: k, motivo: tm[k].motivo }); const t2 = turno(); delete t2.cronoMarcas[k]; guardarTurno(t2); } catch (e) { } } }
        const t1 = turno();
        const r = await api('grupoEstado', { token, pendientes: t1.vehiculos.filter(x => !x.sync).length, porEnviar: vivos(t1.vehiculos).filter(x => !x.enviado).length,
          horas: esResponsable() ? vivos(t1.vehiculos).map(x => ({ razon: x.razon, hora: x.hora })) : undefined });
        guardar('ter_grupo', r.grupo);
        // Correcciones del responsable a mis intervenciones: se copian a mi celular
        if (r.grupo && r.grupo.miEstado === 'en_grupo') {
          const tt = turno(); let cambio = false;
          tt.vehiculos.forEach((x, i) => {
            const srv = (r.grupo.intervenciones || []).find(y => y.id === x.id && y.su === usuario.su);
            if (!x.sync || !srv || !srv.datos) return;
            const nuevo = Object.assign({}, srv.datos, { sync: true, enviado: !!(x.enviado || srv.datos.enviado) });
            if (JSON.stringify(nuevo) !== JSON.stringify(x)) { tt.vehiculos[i] = nuevo; cambio = true; }
          });
          if (cambio) guardarTurno(tt);
        }
        return r.grupo;
      } catch (e) { return miGrupo(); } finally { sincronizando = null; }
    })();
    return sincronizando;
  }
  // Con un grupo abierto, se sincroniza cada minuto mientras la app está abierta: los borrados y correcciones
  // del personal llegan solos a la app del responsable, y lo pendiente del inspector sube al volver la señal.
  // Cada 30 segundos, con la app abierta y un grupo activo, se pregunta al servidor si algo cambió (consulta
  // ligera, sin leer la hoja). Solo si cambió, o si hay algo propio por subir, se sincroniza completo.
  let verGrupos = null, consultando = false, vueltas = 0;
  // Botón "Actualizar": trae al instante lo nuevo del grupo, sin esperar los 30 segundos
  const botonActualizar = id => '<button type="button" class="btn sec chico act-grupo" id="' + id + '">' + ico('historial', 18) + 'Actualizar</button>';
  const enlazarActualizar = (id, sync, vista) => { const b = document.getElementById(id); if (b) b.onclick = e => conCarga(e.currentTarget, async () => { if (!navigator.onLine) throw new Error('Sin señal.'); await sync(); toast('Actualizado.'); vista(); }); };
  setInterval(async () => {
    const g = miGrupo(), c = cebGrupo();
    if ((!g && !c) || document.visibilityState !== 'visible' || !navigator.onLine || !CFG.API_URL || consultando) return;
    consultando = true;
    try {
      const pendTer = g && turno().vehiculos.some(x => !x.sync), pendCeb = c && (cebTurno().aportes || []).some(a => !a.sync);
      let cambio = pendTer || pendCeb || (++vueltas % 4 === 0);
      if (!cambio) { const r = await api('gruposVersion', {}); cambio = verGrupos === null || r.v !== verGrupos; verGrupos = r.v; }
      if (!cambio) return;
      const antesT = JSON.stringify(miGrupo()), antesC = JSON.stringify(cebGrupo());
      await Promise.all([g ? syncGrupo() : null, c ? syncCeb() : null]);
      try { verGrupos = (await api('gruposVersion', {})).v; } catch (e) { }
      if (document.querySelector('.velo') || (document.activeElement && document.activeElement.matches('input,textarea,select'))) return;
      const h = location.hash;
      if (JSON.stringify(miGrupo()) !== antesT) { if (h === '#terminales') V.terminales(); else if (h === '#ter-vehiculos') V['ter-vehiculos'](); else if (h === '#ter-grupo') V['ter-grupo'](); else if (h === '#ter-crono') V['ter-crono'](); }
      if (JSON.stringify(cebGrupo()) !== antesC) { if (h === '#cebaf' || h === '') V.cebaf(); else if (h === '#ceb-hora') V['ceb-hora'](); }
    } catch (e) { } finally { consultando = false; }
  }, 30000);
  addEventListener('online', () => { if (miGrupo()) syncGrupo(); if (cebGrupo()) syncCeb(); });
  // Intervenciones del personal que llegaron a la app del responsable (sin las propias)
  function intervsGrupo() {
    const g = miGrupo(); if (!g || !g.soyResponsable) return [];
    const propias = new Set(turno().vehiculos.map(x => x.id));
    return (g.intervenciones || []).filter(i => !propias.has(i.id)).map(i => Object.assign({}, i.datos, { id: i.id, _su: i.su, _nombre: i.nombre, _remota: true }));
  }
  const vivos = v => v.filter(x => !x.borrado);



  // ---------- Reporte de inicio ----------
  const porApellido2 = (a, b) => { const ap = x => (x.nombre || '').split(' ').slice(-2).join(' '); return ap(a).localeCompare(ap(b), 'es'); };
  function textoInicio(d) {
    let n = 2;
    const inc = ['1. El operativo comenzó a las ' + d.hIni + ' horas, en Terminales Varios -Tumbes.',
      '2. ' + (d.pnp > 0 ? 'Se cuenta con apoyo Policial de ' + p2(d.pnp) + ' efectivos.' : 'No se cuenta con apoyo Policial.')]
      .concat(d.insts.map(i => (++n) + '. Se cuenta con el apoyo de ' + i.n + ' con ' + p2(i.c) + ' personal.'));
    return '*UD-TUMBES INFORMA*\n*INICIO DEL OPERATIVO DE FISCALIZACION AL TRANSPORTE TERRESTRE DE PERSONAS EN TERMINALES HABILITADOS*\n\n' +
      '*Fecha:* ' + d.fecha + '\n*Inicio:* ' + d.hIni + ' horas\n*Término:* ' + d.hFin + ' horas\n*Lugar:* Terminales Varios\n*Ciudad:* Tumbes\n\n' +
      '*Responsable del operativo:*\n. Insp. ' + d.resp.nombre + '\n  Cell Inst: ' + d.resp.tel + '\n\n' +
      '*Personal Operativo*\n' + [d.resp.nombre].concat(d.personal.map(x => x.nombre)).map(x => '. Insp. ' + x).join('\n') + '\n\n' +
      '*Incidencias al inicio del operativo:*\n' + inc.join('\n');
  }

  // ---------- Registro de un vehículo ----------
  function textoVehiculo(d) {
    const g = x => x || '-';
    if (d.tipo === 'EMBARQUE') return '*UD TUMBES INFORMA*\n*REPORTE DE FISCALIZACIÓN EN TERMINALES*\n\n*EMPRESA:* ' + g(d.razon) + '\n*PLACA:* ' + g(d.placa) + '\n*HORA:* ' + g(d.hora) + ' horas\n*FECHA DE SALIDA:* ' + d.fecha + '\n\n' +
      d.conductores.map((c, i) => '*CONDUCTOR ' + p2(i + 1) + ':* ' + g(c.n) + '\n*N.° DE LICENCIA:* ' + g(c.l)).join('\n\n') +
      '\n\n*RUTA:* ' + g(d.ruta) + '\n\n*LUGAR DE INTERVENCIÓN:* ' + g(d.dir) + '\n*N.° DE PASAJEROS:* ' + d.pasajeros + '\n\n*OBSERVACIÓN:* EMBARQUE' + d.obs.map((o, i) => '\n' + (i + 1) + '. ' + o).join('');
    return '*UD TUMBES INFORMA*\n*REPORTE DE FISCALIZACIÓN DE TERMINALES:*\n\n*EMPRESA:* ' + g(d.razon) + '\n*PLACA:* ' + g(d.placa) + '\n*HORA:* ' + g(d.hora) + ' horas\n*FECHA DE LLEGADA:* ' + d.fecha + '\n\n*RUTA:* ' + g(d.ruta) + '\n\n*LUGAR DE INTERVENCIÓN:* ' + g(d.dir) + '\n\n*N° PASAJEROS:* ' + d.pasajeros + '\n\n*OBSERVACIÓN:* DESEMBARQUE';
  }
  // ---- Lectura del acta: PDF en el teléfono, captura con el Google Drive del administrador ----
  let actaLeida = null;
  function achicarImagen(file) {
    return new Promise((ok, mal) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 2000, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo abrir la imagen.')); };
      img.src = url;
    });
  }
  async function leerArchivoActa(file) {
    let texto;
    if (/pdf$/i.test(file.type) || /\.pdf$/i.test(file.name)) {
      texto = await window.IALector.textoDePDF(new Uint8Array(await file.arrayBuffer()));
      if (texto.replace(/\s/g, '').length < 40) throw new Error('Este PDF no tiene texto (parece escaneado). Sube una captura del acta.');
    } else {
      if (!navigator.onLine) throw new Error('Para leer una captura necesitas señal. También puedes escribir los datos a mano.');
      texto = (await api('leerActa', { token, imagen: await achicarImagen(file), tipo: 'image/jpeg' })).texto;
    }
    const r = window.IALector.analizar(texto);
    if (!r.acta && !r.placa && !r.ruc) throw new Error('No se reconoció un acta en el archivo. Revisa que sea el acta completa.');
    return r;
  }
  function desdeActa(r, dia) {
    const emb = r.tipo === 'EMBARQUE';
    const emp = empresaDe(r.ruc, r.razon) || {};
    return { acta: r.acta || 'conforme', tipo: r.tipo || '', razon: r.razon || '', ruc: r.ruc || '', placa: r.placa || '',
      hActa: r.horaFin || '', hora: emb ? redondeaMedia(r.horaFin || '') : (r.tipo ? r.horaIni || '' : ''), fecha: r.fecha || dia,
      conductores: r.conductores && r.conductores.length ? r.conductores : [{ n: '', l: '' }], ruta: r.ruta || '', dir: emp.direccion || r.lugar || '', dirDeActa: !emp.direccion && !!r.lugar,
      pasajeros: r.pasajeros === '' || r.pasajeros == null ? '' : r.pasajeros, codigo: r.codigo || '', obs: [], numActa: r.numero || '', horaIniActa: r.horaIni || '', horaFinActa: r.horaFin || '' };
  }


  // ---------- Reporte de término ----------
  function textosTermino(ini, v, o) {
    const IC = v.filter(x => x.acta !== 'control').length, AC = v.filter(x => x.acta === 'control').length, TI = IC + AC;
    const empresas = [...new Set(v.map(x => x.razon))].sort((a, b) => a.localeCompare(b, 'es'));
    const rutas = {}; v.forEach(x => { rutas[x.ruta] = (rutas[x.ruta] || 0) + 1; });
    const emb = v.filter(x => x.tipo === 'EMBARQUE');
    const pasTot = v.reduce((s, x) => s + (Number(x.pasajeros) || 0), 0), pasEmb = emb.reduce((s, x) => s + (Number(x.pasajeros) || 0), 0);
    const dest = {}; emb.forEach(x => { const d = (x.ruta || '').split(' - ')[1]; if (d) dest[d] = (dest[d] || 0) + 1; });
    const region = (Object.entries(dest).sort((a, b) => b[1] - a[1])[0] || [])[0] || '--';
    const porCod = {}; v.filter(x => x.acta === 'control' && x.codigo).forEach(x => { const k = x.codigo.replace(/\s+/g, ' ').trim(); porCod[k] = (porCod[k] || 0) + 1; });
    const cods = Object.keys(porCod).map((k, i) => (i + 1) + '. ' + k + ': ' + p2(porCod[k]));
    const insts = ini.insts.map(i => i.n + ' (' + p2(i.c) + ')').concat(o.instNueva ? [o.instNueva] : []);
    const r = o.todoReg ? [IC, 0, 0] : [o.r1, o.r2, o.r3];
    const resp = ini.resp, personal = [resp.nombre].concat(ini.personal.map(x => x.nombre));
    const p1 = '*UD TUMBES INFORMA*\n*TÉRMINO DE OPERATIVO DE FISCALIZACIÓN AL TRANSPORTE TERRESTRE DE PERSONAS EN TERMINALES Y ESTACIONES DE RUTA*\n\n' +
      '*Fecha:* ' + ini.fecha + '\n*Inicio:* ' + ini.hIni + ' horas\n*Término:* ' + o.hFin + ' horas\n*Ciudad:* Tumbes\n\n' +
      '*Nombre de terminales:*\n' + (empresas.map((e, i) => '(' + (i + 1) + ') E.T. ' + e).join('\n') || '--') + '\n\n' +
      '*Responsable del operativo:*\n. Insp. ' + resp.nombre + '\n  Cell Inst: ' + resp.tel + '\n\n' +
      '*Inspectores:*\n' + personal.map(n => '. ' + n + ' (Insp.)').join('\n') + '\n\n' +
      '*Resultados:*\n*Interv. Conformes (IC):* ' + p2(IC) + '\n*IC TTP Regular:* ' + p2(IC) + '\n*Actas de Control (AC):* ' + p2(AC) + '\n*AC TTP Regular:* ' + p2(AC) + '\n*Constancia de Ocurrencia (CO):* 00\n*Total Intervenciones (TI): ' + p2(TI) + '*\n\n' +
      '*Cantidad de Pasajeros:* ' + pasTot + '\n\n*Rutas fiscalizadas*\n' + (Object.entries(rutas).map(([k, n]) => ' ' + k + ': ' + p2(n)).join('\n') || ' --') + '\n\n' +
      '*Región más solicitada:* ' + region + '\n*Códigos y cantidades de faltas detectadas:* ' + (cods.length ? '\n' + cods.join('\n') : '--') + '\n*De Instituciones participantes:*' + (insts.length ? insts.map((x, i) => '\n' + (i + 1) + '. ' + x).join('') : ' --') + '\n\n' +
      '*- Incidencias durante el operativo:*\n1. Sobre puntualidad de inspectores: Todo el personal operativo se constituyó a la hora indicada.\n2. Sobre hora inicio del operativo: El operativo se inicio a las ' + ini.hIni + ' horas.\n3. Sobre hora término del operativo: El operativo termino a las ' + o.hFin + ' horas.\n4. Sobre agresiones verbales: No hubieron agresiones verbales.\n5. Sobre agresiones físicas: No hubieron agresiones físicas.\n6. Sobre otras instituciones:' + (insts.length ? insts.map((x, i) => '\n   ' + (i + 1) + '. ' + x).join('') : ' Ninguna') + '\n7. Se utilizó impresora Rongta para fiscalización.\n8. Otras incidencias:\n   .' + CELULAR + o.extra.map(e => '\n   .' + e).join('') + '\n\n' +
      '*- Incidencias sobre no Siscott móvil:*\n*1. Cant. IC registradas y almacenadas en App:* ' + p2(r[0]) + '\n*2. Cant. IC NO registradas x falla de App:* ' + p2(r[1]) + '\n*3. Cant. IC NO registradas x falta de celulares:* ' + p2(r[2]);
    const p2t = '*UD TUMBES - REPORTE DE SITUACIÓN DE TERMINALES HABILITADOS PRIVADOS*\n\n*FECHA: ' + ini.fecha + '*\n\n' +
      (empresas.map(e => { const ve = v.filter(x => x.razon === e), rr = {}; ve.forEach(x => { rr[x.ruta] = (rr[x.ruta] || 0) + 1; }); return '*Terminal E.T* ' + e + '\n*Situación:* Abierto\n*Rutas:*\n' + Object.entries(rr).map(([k, n]) => k + ': ' + p2(n)).join('\n') + '\n*Cantidad de Vehículos:* ' + p2(ve.length); }).join('\n\n') || '--') +
      '\n\n*Observación:*\n' + (o.accidente ? (o.accTxt || '-') : 'No se reportaron accidentes de transito según Unidad de Carreteras Tumbes.');
    const hacia = emb.filter(x => x.ruta === 'Tumbes - Lima').length;
    const p3 = '*UD TUMBES - REPORTE DE FISCALIZACIÓN DE TERMINALES TERRESTRES*\n*FECHA:* ' + ini.fecha + '\n\nCANTIDAD DE TERMINALES CON PRESENCIA SUTRAN: *' + p2(empresas.length) + '*\nCANTIDAD DE EMBARQUES: *' + p2(emb.length) + '*\nCANTIDAD DE PASAJEROS EMBARCADOS: *' + p2(pasEmb) + '*\nCANTIDAD DE VIAJES HACIA LIMA: *' + p2(hacia) + '*\nCANTIDAD DE VIAJES A OTRA REGIÓN: *' + p2(emb.length - hacia) + '*\nCANTIDAD DE VIAJES DENTRO DE LA MISMA REGIÓN: *00*\nCANTIDAD TOTAL DE VIAJES: *' + p2(emb.length) + '*';
    return [p1, p2t, p3];
  }

  // ======================================================================
  // ---------- Pantallas de Terminales según el diseño de Stitch ----------
  // ======================================================================
  const pie = (html, sobreNav) => '<div class="pie' + (sobreNav ? ' sobre-nav' : '') + '"><div class="pie-in">' + html + '</div></div>';
  const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const fechaLarga = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); if (!m) return f || ''; const d = new Date(+m[3], +m[2] - 1, +m[1]); return DIAS[d.getDay()] + ' ' + +m[1] + ' ' + MESES[+m[2] - 1] + ' ' + m[3]; };
  const rutaBonita = r => (r || '').replace(' - ', ' — ');

  // ---- Borrador del vehículo que se está registrando o corrigiendo ----
  let borradorV = JSON.parse(sessionStorage.getItem('ia_borradorV') || 'null');
  let archivoActaURL = null;
  const setBorrador = d => { borradorV = d; d ? sessionStorage.setItem('ia_borradorV', JSON.stringify(d)) : sessionStorage.removeItem('ia_borradorV'); };
  function borradorNuevo(extra) {
    return Object.assign({ id: nid(), modo: 'manual', acta: 'conforme', tipo: '', razon: '', ruc: '', placa: '', hActa: '', hora: '', horaAprobada: false, fecha: turno().dia,
      conductores: [{ n: '', l: '' }], ruta: '', dir: '', pasajeros: '', codigo: '', obs: [], numActa: '', dudoso: [], revisados: [], editados: [], enviado: false, aNombre: null, nuevo: true }, extra || {});
  }
  function faltantes(d) {
    const f = new Set(), emb = d.tipo === 'EMBARQUE';
    if (!d.tipo) f.add('tipo');
    if (!/^\d{11}$/.test(d.ruc || '')) f.add('ruc');
    if (!d.razon) f.add('razon');
    if (!/^[A-Z0-9-]{5,8}$/.test(d.placa || '')) f.add('placa');
    if (!d.dir) f.add('dir');
    if (!d.hora && d.tipo) f.add('hora');
    if (!d.ruta) f.add('ruta');
    if (d.pasajeros === '' || d.pasajeros == null) f.add('pasajeros');
    if (d.acta === 'control' && !d.codigo) f.add('codigo');
    if (emb && !d.conductores.some(c => c.n)) f.add('conductores');
    return f;
  }
  // Guarda el vehículo en el turno (o en el grupo si es de otro inspector). Devuelve el vehículo guardado.
  async function guardarVehiculo(d0, enviado) {
    const d = JSON.parse(JSON.stringify(d0));
    const f = faltantes(d);
    if (f.size) throw new Error('Completa los datos que dicen "Falta".');
    if (enviado) d.enviado = true;
    const limpio = Object.assign({}, d); ['nuevo', 'dirDeActa', 'modo', 'dudoso', 'revisados', 'editados', '_remota', '_su', '_nombre'].forEach(k => delete limpio[k]);
    limpio.origen = d.modo === 'manual' ? 'manual' : 'acta';
    const delGrupo = ((miGrupo() || {}).intervenciones || []).map(x => Object.assign({}, x.datos, { id: x.id }));
    if (delGrupo.some(x => x.id !== d.id && x.placa === d.placa && x.hora === d.hora && x.tipo === d.tipo)) toast('Aviso: otro inspector del grupo ya registró esta placa a la misma hora.');
    if (d._remota) {
      if (!navigator.onLine) throw new Error('Necesitas señal para corregir la intervención de tu personal.');
      await api('intervGuardar', { token, intervenciones: [{ id: d.id, grupo: miGrupo().id, su: d._su, nombre: d._nombre, datos: limpio, borrado: false }] });
      await syncGrupo(); return limpio;
    }
    const tt = turno(), i = tt.vehiculos.findIndex(x => x.id === d.id);
    if (d.numActa && tt.vehiculos.some(x => x.id !== d.id && !x.borrado && x.numActa === d.numActa)) throw new Error('Esta acta (N° ' + d.numActa + ') ya está registrada en el turno.');
    if (tt.vehiculos.some(x => x.id !== d.id && !x.borrado && x.placa === d.placa && x.hora === d.hora && x.tipo === d.tipo)) toast('Aviso: ya registraste esta placa a la misma hora.');
    if (esMiembro()) limpio.sync = false;
    if (i >= 0) tt.vehiculos[i] = limpio; else tt.vehiculos.push(limpio);
    guardarTurno(tt);
    const emp = leer('empresas') || {}, e0 = emp[d.ruc];
    if (!e0 || e0.razon !== d.razon || e0.direccion !== d.dir) {
      emp[d.ruc] = { razon: d.razon, direccion: d.dir }; guardar('empresas', emp);
      if (navigator.onLine && CFG.API_URL) api('guardarEmpresa', { token, ruc: d.ruc, razon: d.razon, direccion: d.dir }).catch(() => {});
    }
    if (esMiembro()) syncGrupo();
    return limpio;
  }
  function cargarVehiculo(id) {
    if (id.indexOf('g:') === 0) {
      const x = intervsGrupo().find(i => 'g:' + i.id === id); if (!x) return null;
      return Object.assign(borradorNuevo(), JSON.parse(JSON.stringify(x)), { nuevo: false, modo: x.origen === 'acta' ? 'acta' : 'manual', horaAprobada: true, dudoso: [], revisados: [], editados: [] });
    }
    const x = vivos(turno().vehiculos).find(v => v.id === id); if (!x) return null;
    return Object.assign(borradorNuevo(), JSON.parse(JSON.stringify(x)), { nuevo: false, modo: x.origen === 'acta' ? 'acta' : 'manual', horaAprobada: true, dudoso: [], revisados: [], editados: [] });
  }

  // ---------- 1. Reporte por vehículo: cómo ingresar los datos ----------
  V['ter-vehiculo'] = function (id) {
    if (id) { const d = cargarVehiculo(id); if (!d) return ir('ter-vehiculos'); setBorrador(d); return ir(d.modo === 'manual' ? 'ter-manual' : 'ter-revisar'); }
    bajarBases();
    const t = turno(), n = vivos(t.vehiculos).length + 1;
    const aNom = borradorV && borradorV.nuevo && borradorV.aNombre ? borradorV.aNombre : null;
    const opcion = (idb, cls, icono, titulo, sub) => '<button type="button" id="' + idb + '" class="opcion ' + cls + '"><span class="oi">' + ico(icono, 28) + '</span><span class="ot"><b>' + titulo + '</b><small>' + sub + '</small></span><span class="of">' + ico('flecha') + '</span></button>';
    app.innerHTML = top('Reporte por vehículo', 'Terminales · Vehículo #' + p2(n), esMiembro() ? 'terminales' : 'ter-vehiculos') + '<main>' +
      (aNom ? '<div class="aviso info">Registrarás esta intervención a nombre de <b>' + esc(aNom.nombre) + '</b>.</div>' : '') +
      '<section class="card"><h2>¿Cómo deseas ingresar los datos?</h2><p>Elige si vas a subir el acta o si llenarás los datos manualmente.</p><div class="opciones">' +
      opcion('mFoto', 'llena', 'camara', 'Tomar foto del acta', 'Lectura automática de datos') +
      opcion('mPdf', 'borde', 'subir', 'Subir PDF del acta', 'Cargar documento digital') +
      opcion('mManual', 'suave2', 'editar', 'Ingresar datos manualmente', 'Llenar campos sin subir acta') +
      '</div><input id="fCam" type="file" accept="image/*" capture="environment" hidden><input id="fPdf" type="file" accept="application/pdf,image/*" hidden></section></main>' + nav('inicio');
    const conArchivo = (inp, modo) => inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const b = document.getElementById(modo === 'foto' ? 'mFoto' : 'mPdf');
      conCarga(b, async () => {
        const r = await leerArchivoActa(f); inp.value = '';
        if (archivoActaURL) URL.revokeObjectURL(archivoActaURL); archivoActaURL = URL.createObjectURL(f);
        const base = desdeActa(r, t.dia);
        setBorrador(borradorNuevo(Object.assign(base, { modo, dudoso: r.dudoso.filter(k => k !== 'dir' || base.dirDeActa), aNombre: aNom, fechaCaptura: hoyTxt() })));
        ir('ter-revisar');
      });
    };
    conArchivo(document.getElementById('fCam'), 'foto'); conArchivo(document.getElementById('fPdf'), 'pdf');
    document.getElementById('mFoto').onclick = () => document.getElementById('fCam').click();
    document.getElementById('mPdf').onclick = () => document.getElementById('fPdf').click();
    document.getElementById('mManual').onclick = () => { setBorrador(borradorNuevo({ aNombre: aNom })); ir('ter-manual'); };
    // Hoja inferior de recomendación (una vez por turno)
    const tt = turno();
    if (!tt.avisoActa) {
      const v = document.createElement('div'); v.className = 'velo';
      v.innerHTML = '<div class="hoja"><div class="asa"></div><div class="u-head"><h3>' + ico('foco', 22) + ' Antes de registrar el acta</h3><button class="cerrar" id="aX" aria-label="Cerrar">×</button></div>' +
        '<p class="ayuda" style="font-size:15px;line-height:24px">Se recomienda que en la observación del Acta Conforme se ingrese la palabra <b>EMBARQUE</b> o <b>DESEMBARQUE</b>, la ruta <b>(TUMBES - LIMA)</b> y la <b>cantidad de pasajeros</b>, con la finalidad que la app pueda cargar los datos de manera automática.</p>' +
        '<div class="ejemplo"><small>Ejemplo en observación del acta:</small><b>EMBARQUE · TUMBES - LIMA · 42 PASAJEROS</b></div><button class="btn" id="aOk">Entendido</button></div>';
      document.body.appendChild(v);
      const cerrar = () => { v.remove(); const t2 = turno(); t2.avisoActa = true; guardarTurno(t2); };
      v.querySelector('#aOk').onclick = cerrar; v.querySelector('#aX').onclick = cerrar;
    }
  };

  // ---------- 2. Revisa los datos del acta (bloques con Editar) ----------
  V['ter-revisar'] = function () {
    const d = borradorV; if (!d) return ir('ter-vehiculo');
    const f = faltantes(d), rev = new Set(d.revisados), dud = new Set(d.dudoso.filter(k => !rev.has(k))), emb = d.tipo === 'EMBARQUE';
    const dato = (k, etq, v, linea) => '<div class="dato' + (linea ? ' linea' : '') + (f.has(k) ? ' falta' : dud.has(k) ? ' duda' : '') + '"><div class="de"><small>' + etq + '</small>' +
      (f.has(k) ? '<em>Falta este dato</em>' : dud.has(k) ? '<em>Revisa este dato</em>' : '') + '</div><b>' + (v === '' || v == null ? '—' : esc(v)) + '</b></div>';
    const bloque = (id, titulo, cuerpo) => '<section class="card bloque"><div class="u-head"><h2>' + titulo + '</h2><button class="btn-mini" data-editar="' + id + '">' + ico('editar', 18) + 'Editar</button></div>' +
      (d.editados.indexOf(id) >= 0 ? '<span class="tag info" style="margin-bottom:8px">Editado a mano</span>' : '') + cuerpo + '</section>';
    const leido = d.modo !== 'manual' && d.nuevo;
    const titulo = d.nuevo ? 'Revisa los datos del acta' : 'Vehículo ' + (d.placa || '');
    let cab;
    if (d.nuevo) cab = '<div class="captura"><div class="doc">' + ico('reporte', 26) + '<small>' + esc(d.fechaCaptura || d.fecha) + '</small></div><div class="cb"><b>Acta capturada</b>' +
      (archivoActaURL ? '<button class="pill" id="bVerActa">Ver acta completa</button>' : '') + '<button class="pill sec" id="bOtraVez">' + (d.modo === 'foto' ? 'Volver a tomar foto' : 'Subir otro archivo') + '</button></div></div>';
    else cab = '<div class="captura"><div class="doc">' + ico('bus', 26) + '</div><div class="cb"><b>' + (d._remota ? 'Intervención de ' + esc(d._nombre) : 'Vehículo registrado') + '</b><span class="tag ' + (d.enviado ? 'ok' : 'pend') + '">' + (d.enviado ? 'Reportado' : 'Pendiente') + '</span></div></div>';
    let horaHtml;
    if (emb) horaHtml = '<p class="ayuda" style="margin:0">Hora de término del acta: ' + esc(d.hActa || '—') + (d.hActa ? ' horas' : '') + '</p>' +
      (d.horaAprobada ? '<p class="hora-ok">Hora aprobada: ' + esc(d.hora) + ' horas</p>'
        : d.hora ? '<p class="hora-prop">Hora propuesta: ' + esc(d.hora) + ' horas</p><button class="btn ok" id="bAprobar">Aprobar ' + esc(d.hora) + ' horas</button><button class="btn sec" id="bOtraHora">Escribir otra hora</button>'
          : dato('hora', 'Hora del reporte', '') + '<button class="btn sec" id="bOtraHora">Escribir la hora</button>');
    else if (d.tipo) horaHtml = dato('hora', 'Hora de inicio del acta', d.hora ? d.hora + ' horas' : '', true);
    else horaHtml = ((d.horaIniActa || d.hActa) ? dato('hIniA', 'Hora de inicio del acta', d.horaIniActa ? d.horaIniActa + ' horas' : '', true) + dato('hFinA', 'Hora de término del acta', d.hActa ? d.hActa + ' horas' : '', true) : '') +
      '<p class="ayuda">Elige Embarque o Desembarque en "Viaje" y la app calcula la hora del reporte.</p>';
    app.innerHTML = top(titulo, 'Terminales · ' + (d.nuevo ? 'Vehículo #' + p2(vivos(turno().vehiculos).length + 1) : 'Corregir'), d.nuevo ? 'ter-vehiculo' : (d._remota ? 'ter-grupo' : 'ter-vehiculos')) +
      '<div class="cab-ext">' + cab + '</div><main class="con-pie">' +
      (d.nuevo ? '<div class="aviso info chico">' + ico('escaner', 20) + (leido ? 'La app leyó estos datos. Revísalos antes de guardar.' : 'Revisa los datos antes de guardar.') + '</div>' : '') +
      (d.aNombre ? '<div class="aviso info chico">A nombre de <b>' + esc(d.aNombre.nombre) + '</b> (registrado por ti).</div>' : '') +
      bloque('b-tipo', 'Tipo de acta', '<div class="dato linea"><b>' + (d.acta === 'control' ? 'Acta de control' : 'Acta conforme') + '</b>' + (leido ? '<span class="tag ok">Leído del acta</span>' : '') + '</div>' +
        (d.numActa ? dato('num', 'N° de acta', d.numActa, true) : '') + (d.acta === 'control' ? dato('codigo', 'Código de la infracción', d.codigo, true) : '')) +
      bloque('b-veh', 'Vehículo y empresa', dato('placa', 'Placa', d.placa) + dato('razon', 'Razón social (según acta)', d.razon) + dato('ruc', 'RUC', d.ruc) + dato('dir', 'Lugar de intervención', d.dir)) +
      bloque('b-viaje', 'Viaje', dato('tipo', 'Tipo', d.tipo ? (emb ? 'Embarque' : 'Desembarque') : '', true) + dato('fecha', emb ? 'Fecha de salida' : 'Fecha de llegada', d.fecha, true) +
        dato('ruta', 'Ruta', d.ruta, true) + dato('pasajeros', 'Pasajeros', d.pasajeros === '' ? '' : String(d.pasajeros), true)) +
      '<section class="card bloque' + (emb && !d.horaAprobada ? ' destacado' : '') + '"><div class="u-head"><h2>Hora</h2><button class="btn-mini" data-editar="b-hora">' + ico('editar', 18) + 'Editar</button></div>' + horaHtml + '</section>' +
      (emb ? bloque('b-cond', 'Conductores', d.conductores.map((c, i) => dato('conductores', 'Conductor ' + p2(i + 1), c.n) + dato('lic', 'N.° de licencia', c.l)).join('') +
        (d.obs.length ? dato('obs', 'Observaciones adicionales', d.obs.map((o, i) => (i + 1) + '. ' + o).join('  ')) : '')) : '') +
      (!d.nuevo ? '<button class="btn peligro" id="bBorrar">Borrar ' + (d._remota ? 'intervención' : 'vehículo') + '</button>' : '') +
      '</main>' + pie('<button class="btn sec" id="bVista">Vista previa</button><button class="btn" id="bGuardar">Guardar vehículo</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s);
    if ($('bVerActa')) $('bVerActa').onclick = () => window.open(archivoActaURL, '_blank');
    if ($('bOtraVez')) $('bOtraVez').onclick = () => { setBorrador(null); ir('ter-vehiculo'); };
    if ($('bAprobar')) $('bAprobar').onclick = () => { d.horaAprobada = true; d.revisados.push('hora'); setBorrador(d); V['ter-revisar'](); };
    if ($('bOtraHora')) $('bOtraHora').onclick = () => editarBloque('b-hora');
    app.querySelectorAll('[data-editar]').forEach(b => b.onclick = () => editarBloque(b.dataset.editar));
    $('bVista').onclick = () => ir('ter-vista/vehiculo');
    $('bGuardar').onclick = e => conCarga(e.currentTarget, async () => {
      if (emb && !d.horaAprobada && d.hora) { d.horaAprobada = true; }
      const g = await guardarVehiculo(d, false); d.nuevo = false; d.id = g.id; setBorrador(d);
      toast(d._remota ? 'Intervención corregida.' : 'Vehículo guardado. Revisa la vista previa y envíalo.'); ir('ter-vista/vehiculo');
    });
    if ($('bBorrar')) $('bBorrar').onclick = () => borrarVehiculo(d);
  };
  function borrarVehiculo(d) {
    ventana('<h3>¿Borrar ' + (d._remota ? 'esta intervención' : 'este vehículo') + '?</h3><p class="ayuda">No se sumará en el término. Lo que ya se envió queda en el historial.</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="bSi">Borrar</button></div>', v => {
      v.querySelector('#bSi').onclick = e => conCarga(e.currentTarget, async () => {
        if (d._remota) {
          if (!navigator.onLine) throw new Error('Necesitas señal.');
          await api('intervGuardar', { token, intervenciones: [{ id: d.id, grupo: miGrupo().id, su: d._su, nombre: d._nombre, datos: d, borrado: true }] });
          await syncGrupo(); v.remove(); setBorrador(null); toast('Intervención borrada.'); return ir('ter-grupo');
        }
        const tt = turno();
        if (esMiembro()) { const x = tt.vehiculos.find(y => y.id === d.id); if (x) { x.borrado = true; x.sync = false; } }
        else tt.vehiculos = tt.vehiculos.filter(x => x.id !== d.id);
        guardarTurno(tt);
        if (esMiembro()) {
          await syncGrupo();
          const queda = turno().vehiculos.some(x => x.id === d.id);
          v.remove(); setBorrador(null); toast(queda ? 'Borrado en tu celular. Se quitará de la app del responsable cuando tengas señal.' : 'Borrado. Ya se quitó de la app del responsable.'); return ir('terminales');
        }
        v.remove(); setBorrador(null); toast('Vehículo borrado.'); ir('ter-vehiculos');
      });
    });
  }
  // Ventana emergente para escribir a mano los datos de un bloque
  function editarBloque(id) {
    const d = borradorV, emb = d.tipo === 'EMBARQUE';
    const inp = (k, etq, v, extra) => campo('e_' + k, etq, '<input id="e_' + k + '" value="' + esc(v == null ? '' : v) + '" ' + (extra || '') + '>', null, true);
    const rutas = tipo => RUTAS.filter(r => tipo === 'EMBARQUE' ? /^Tumbes /.test(r) : tipo === 'DESEMBARQUE' ? / Tumbes$/.test(r) : true);
    const fISO = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
    let html = '';
    if (id === 'b-tipo') html = '<label>Tipo de acta</label>' + seg('e_acta', [['conforme', 'Acta conforme'], ['control', 'Acta de control']], d.acta) + inp('numActa', 'N° de acta', d.numActa, 'inputmode="numeric"') +
      '<div id="e_codBox"' + (d.acta === 'control' ? '' : ' class="oculto"') + '>' + inp('codigo', 'Código de la infracción', d.codigo, 'placeholder="Ejemplo: C.4c 42.1.11"') + '</div>';
    if (id === 'b-veh') html = inp('placa', 'Placa', d.placa, 'maxlength="8" style="text-transform:uppercase"') + inp('razon', 'Razón social (según acta)', d.razon) + inp('ruc', 'RUC', d.ruc, 'inputmode="numeric" maxlength="11"') +
      inp('dir', 'Lugar de intervención', d.dir, 'placeholder="Dirección del terminal"') + '<p class="ayuda">La dirección se guarda para este RUC.</p>';
    if (id === 'b-viaje') html = '<label>Tipo</label>' + seg('e_tipo', [['EMBARQUE', 'Embarque'], ['DESEMBARQUE', 'Desembarque']], d.tipo) +
      campo('e_fecha', 'Fecha', '<input id="e_fecha" type="date" value="' + fISO(d.fecha) + '">', null, true) +
      campo('e_ruta', 'Ruta', '<select id="e_ruta"></select>', null, true) + inp('pasajeros', 'Pasajeros', d.pasajeros, 'type="number" min="0" inputmode="numeric"');
    if (id === 'b-hora') html = emb ? campo('e_hActa', 'Hora de término del acta', '<input id="e_hActa" type="time" value="' + esc(d.hActa) + '">', null, true) + campo('e_hora', 'Hora del reporte', '<input id="e_hora" type="time" value="' + esc(d.hora) + '">', 'Formato 24 horas. Al cambiar la hora del acta se propone la media hora más cercana.', true)
      : campo('e_hora', 'Hora de inicio del acta', '<input id="e_hora" type="time" value="' + esc(d.hora) + '">', null, true);
    if (id === 'b-cond') html = '<div id="e_conds"></div><button class="btn sec" id="e_mas">+ Agregar conductor</button>' + campo('e_obs', 'Observaciones adicionales (opcional, una por línea)', '<textarea id="e_obs" rows="3">' + esc(d.obs.join('\n')) + '</textarea>', null, true);
    const titulos = { 'b-tipo': 'Tipo de acta', 'b-veh': 'Vehículo y empresa', 'b-viaje': 'Viaje', 'b-hora': 'Hora', 'b-cond': 'Conductores' };
    ventana('<h3>' + titulos[id] + '</h3>' + html + '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="e_ok">Guardar</button></div>', v => {
      const q = s => v.querySelector('#' + s);
      let acta = d.acta, tipo = d.tipo;
      enlazarSeg(v, (n, x) => { if (n === 'e_acta') { acta = x; q('e_codBox').classList.toggle('oculto', x !== 'control'); } else { tipo = x; pintaRutas(); } });
      const pintaRutas = () => { const s = q('e_ruta'); if (!s) return; const act = s.value || d.ruta; s.innerHTML = '<option value="">Elige la ruta</option>' + rutas(tipo).map(r => '<option' + (r === act ? ' selected' : '') + '>' + r + '</option>').join(''); };
      pintaRutas();
      if (q('e_hActa')) q('e_hActa').oninput = () => { q('e_hora').value = redondeaMedia(q('e_hActa').value); };
      if (q('e_ruc')) q('e_ruc').oninput = () => { const r = q('e_ruc').value.replace(/\D/g, ''), emp = empresaDe(r, q('e_razon').value); if (r.length === 11 && emp) { if (!q('e_razon').value) q('e_razon').value = emp.razon || ''; if (!q('e_dir').value) q('e_dir').value = emp.direccion || ''; } };
      const conds = q('e_conds');
      const filaC = c => { const x = document.createElement('div'); x.className = 'cond'; x.innerHTML = '<div class="campo"><input class="cn" placeholder="Nombre del conductor" value="' + esc(c.n) + '"></div><div class="dos"><div class="campo"><input class="cl" placeholder="N.° de licencia" value="' + esc(c.l) + '"></div><button class="quitar" aria-label="Quitar">×</button></div>'; x.querySelector('.quitar').onclick = () => { if (conds.children.length > 1) x.remove(); }; conds.appendChild(x); };
      if (conds) { d.conductores.forEach(filaC); q('e_mas').onclick = () => filaC({ n: '', l: '' }); }
      q('e_ok').onclick = () => {
        const val2 = s => q(s) ? q(s).value.trim() : null;
        const antes = JSON.stringify(d);
        if (id === 'b-tipo') { d.acta = acta; d.numActa = val2('e_numActa') || ''; d.codigo = acta === 'control' ? (val2('e_codigo') || '').replace(/\s+/g, ' ') : ''; }
        if (id === 'b-veh') { d.placa = (val2('e_placa') || '').toUpperCase().replace(/\s+/g, ''); d.razon = (val2('e_razon') || '').replace(/\s+/g, ' '); d.ruc = (val2('e_ruc') || '').replace(/\D/g, ''); d.dir = val2('e_dir') || ''; }
        if (id === 'b-viaje') {
          const cambioTipo = tipo !== d.tipo; d.tipo = tipo; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val2('e_fecha') || ''); if (m) d.fecha = m[3] + '/' + m[2] + '/' + m[1];
          d.ruta = val2('e_ruta') || ''; const p = val2('e_pasajeros'); d.pasajeros = p === '' ? '' : Math.max(0, parseInt(p, 10) || 0);
          if (cambioTipo) { d.hora = tipo === 'EMBARQUE' ? redondeaMedia(d.hActa || d.horaFinActa || '') : (d.horaIniActa || ''); d.horaAprobada = tipo !== 'EMBARQUE'; }
        }
        if (id === 'b-hora') { if (q('e_hActa')) d.hActa = val2('e_hActa'); d.hora = val2('e_hora') || ''; d.horaAprobada = !!d.hora; }
        if (id === 'b-cond') { d.conductores = [...conds.querySelectorAll('.cond')].map(c => ({ n: c.querySelector('.cn').value.trim().replace(/\s+/g, ' '), l: c.querySelector('.cl').value.trim().toUpperCase() })); if (!d.conductores.length) d.conductores = [{ n: '', l: '' }]; d.obs = (val2('e_obs') || '').split('\n').map(s => s.trim()).filter(Boolean); }
        ({ 'b-tipo': ['tipo'], 'b-veh': ['razon', 'placa'], 'b-viaje': ['tipo', 'ruta', 'pasajeros'], 'b-hora': ['hora'], 'b-cond': ['conductores'] }[id]).forEach(k => d.revisados.push(k));
        if (JSON.stringify(d) !== antes && d.editados.indexOf(id) < 0) d.editados.push(id);
        setBorrador(d); v.remove(); render();
      };
    });
  }

  // ---------- Ingreso manual (sin acta) ----------
  V['ter-manual'] = function () {
    const d = borradorV; if (!d) return ir('ter-vehiculo');
    const emb = d.tipo === 'EMBARQUE', f = faltantes(d), mostrarF = d._intento;
    const err = k => mostrarF && f.has(k) ? ' err' : '';
    const inp = (k, etq, v, extra) => '<label for="m_' + k + '">' + etq + '</label><div class="campo' + err(k) + '"><input id="m_' + k + '" value="' + esc(v == null ? '' : v) + '" ' + (extra || '') + '></div>';
    const rutas = RUTAS.filter(r => emb ? /^Tumbes /.test(r) : d.tipo === 'DESEMBARQUE' ? / Tumbes$/.test(r) : true);
    const fISO = x => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(x || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
    const empAuto = empresaDe(d.ruc, d.razon);
    app.innerHTML = top('Reporte por vehículo', 'Terminales · ' + (d.nuevo ? 'Vehículo #' + p2(vivos(turno().vehiculos).length + 1) : 'Corregir ' + d.placa), d.nuevo ? 'ter-vehiculo' : (d._remota ? 'ter-grupo' : 'ter-vehiculos')) + '<main class="con-pie">' +
      '<div class="card fila-modo"><span class="tag info">Modo: Ingreso manual</span>' + (d.nuevo ? '<button class="btn-mini" id="mCambiar">Cambiar método</button>' : '') + '</div>' +
      (d.aNombre ? '<div class="aviso info chico">A nombre de <b>' + esc(d.aNombre.nombre) + '</b> (registrado por ti).</div>' : '') +
      '<section class="card"><div class="u-head"><h2>1. Tipo de movimiento</h2>' + (d.tipo ? '<span class="tag info">' + (emb ? 'Embarque' : 'Desembarque') + '</span>' : '') + '</div>' +
      '<div class="dos-btn' + (mostrarF && f.has('tipo') ? ' err' : '') + '"><button class="mov' + (emb ? ' on' : '') + '" data-mov="EMBARQUE">EMBARQUE</button><button class="mov' + (d.tipo === 'DESEMBARQUE' ? ' on' : '') + '" data-mov="DESEMBARQUE">DESEMBARQUE</button></div></section>' +
      '<section class="card"><h2>2. Datos del acta y vehículo</h2><label>Tipo de acta</label><div class="dos-btn"><button class="act' + (d.acta !== 'control' ? ' on-ok' : '') + '" data-act="conforme">Conforme</button><button class="act' + (d.acta === 'control' ? ' on-err' : '') + '" data-act="control">De control</button></div>' +
      (d.acta === 'control' ? inp('codigo', 'Código de infracción', d.codigo, 'placeholder="Ejemplo: C.4c 42.1.11"') : '') +
      inp('placa', 'Placa', d.placa, 'maxlength="8" style="text-transform:uppercase" placeholder="Ej. ABC123"') + inp('razon', 'Razón social', d.razon, 'placeholder="Nombre de la empresa"') +
      '<div class="dos"><div>' + inp('ruc', 'RUC', d.ruc, 'inputmode="numeric" maxlength="11" placeholder="20XXXXXXXXX"') + '</div><div><label for="m_fecha">' + (emb ? 'Fecha de salida' : 'Fecha de llegada') + '</label><div class="campo"><input id="m_fecha" type="date" value="' + fISO(d.fecha) + '"></div></div></div>' +
      (emb ? '<label>Conductores y licencias</label><div id="m_conds"></div><button class="btn sec" id="m_mas">+ Agregar conductor</button>' : '') + '</section>' +
      '<section class="card"><h2>3. Ruta y pasajeros</h2><div class="dos"><div><label for="m_ruta">Ruta</label><div class="campo' + err('ruta') + '"><select id="m_ruta"><option value="">Elige la ruta</option>' + rutas.map(r => '<option' + (r === d.ruta ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></div></div><div>' +
      inp('pasajeros', emb ? 'Pasajeros embarcados' : d.tipo === 'DESEMBARQUE' ? 'Pasajeros desembarcados' : 'Pasajeros', d.pasajeros, 'type="number" min="0" inputmode="numeric"') + '</div></div>' +
      inp('dir', 'Dirección automática según RUC', d.dir, 'placeholder="' + (empAuto ? '' : 'Primera vez con este RUC: escríbela') + '"') + '</section>' +
      (emb ? '<section class="card"><div class="u-head"><div><h2>Hora de salida propuesta</h2><small class="' + (d.horaAprobada ? 'txt-ok' : 'ayuda') + '">' + (d.horaAprobada ? 'Hora aprobada (' + esc(d.hora) + ' horas)' : 'Pendiente de confirmar') + '</small></div><span class="hora-grande">' + esc(d.hora || '--:--') + '</span></div>' +
        '<label for="m_hActa">Hora de término del acta</label><div class="campo"><input id="m_hActa" type="time" value="' + esc(d.hActa) + '"></div>' +
        '<div class="dos"><button class="btn ok" id="m_aprobar">Aprobar</button><button class="btn sec" id="m_cambiar">Cambiar</button></div>' +
        '<label for="m_obs">Observaciones (opcional, una por línea)</label><div class="campo"><textarea id="m_obs" rows="2" placeholder="Sin novedades en el embarque...">' + esc(d.obs.join('\n')) + '</textarea></div></section>'
        : d.tipo === 'DESEMBARQUE' ? '<section class="card"><h2>Hora de llegada</h2>' + '<label for="m_hora">Hora de inicio del acta</label><div class="campo' + err('hora') + '"><input id="m_hora" type="time" value="' + esc(d.hora) + '"></div></section>' : '') +
      '<button class="link" id="m_guardar" style="width:100%">Guardar sin enviar</button>' +
      (!d.nuevo ? '<button class="btn peligro" id="m_borrar">Borrar vehículo</button>' : '') +
      '</main>' + pie('<button class="btn sec" id="bVista">' + ico('ojo', 20) + 'Vista previa</button><button class="btn ok" id="bEnviarV">' + ico('enviar', 20) + 'Enviar</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s);
    const leerForm = () => {
      const g = s => $(s) ? $(s).value.trim() : null;
      if ($('m_codigo')) d.codigo = g('m_codigo').replace(/\s+/g, ' ');
      d.placa = g('m_placa').toUpperCase().replace(/\s+/g, ''); d.razon = g('m_razon').replace(/\s+/g, ' '); d.ruc = g('m_ruc').replace(/\D/g, '');
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(g('m_fecha') || ''); if (m) d.fecha = m[3] + '/' + m[2] + '/' + m[1];
      d.ruta = g('m_ruta') || ''; const p = g('m_pasajeros'); d.pasajeros = p === '' ? '' : Math.max(0, parseInt(p, 10) || 0); d.dir = g('m_dir');
      if ($('m_hActa')) { const h = g('m_hActa'); if (h !== d.hActa) { d.hActa = h; if (!d.horaManual) { d.hora = redondeaMedia(h); d.horaAprobada = false; } } }
      if ($('m_hora')) d.hora = g('m_hora');
      if ($('m_obs')) d.obs = g('m_obs').split('\n').map(s => s.trim()).filter(Boolean);
      if ($('m_conds')) d.conductores = [...$('m_conds').querySelectorAll('.cond')].map(c => ({ n: c.querySelector('.cn').value.trim().replace(/\s+/g, ' '), l: c.querySelector('.cl').value.trim().toUpperCase() }));
      setBorrador(d);
    };
    if ($('m_conds')) {
      const conds = $('m_conds');
      const filaC = c => { const x = document.createElement('div'); x.className = 'cond'; x.innerHTML = '<div class="campo' + (mostrarF && f.has('conductores') && !c.n ? ' err' : '') + '"><input class="cn" placeholder="Nombre completo del conductor" value="' + esc(c.n) + '"></div><div class="dos"><div class="campo"><input class="cl" placeholder="N.° de licencia" value="' + esc(c.l) + '"></div><button class="quitar" aria-label="Quitar">×</button></div>'; x.querySelector('.quitar').onclick = () => { if (conds.children.length > 1) { x.remove(); leerForm(); } }; conds.appendChild(x); };
      d.conductores.forEach(filaC); $('m_mas').onclick = () => { filaC({ n: '', l: '' }); };
    }
    if (mostrarF) ['codigo', 'placa', 'razon', 'ruc', 'pasajeros', 'dir', 'hora'].forEach(k => { const e = $('m_' + k); if (e && f.has(k)) e.closest('.campo').classList.add('err'); });
    app.querySelector('main').addEventListener('input', leerForm); app.querySelector('main').addEventListener('change', leerForm);
    const autoDir = () => { const emp = d.ruc.length === 11 ? empresaDe(d.ruc, d.razon) : empresaDe('', d.razon); if (emp) { if (!d.razon && emp.razon) $('m_razon').value = emp.razon; if (!d.dir && emp.direccion) $('m_dir').value = emp.direccion; leerForm(); } };
    $('m_ruc').addEventListener('input', autoDir); $('m_razon').addEventListener('change', autoDir);
    app.querySelectorAll('[data-mov]').forEach(b => b.onclick = () => { leerForm(); if (d.tipo !== b.dataset.mov) { d.tipo = b.dataset.mov; d.ruta = ''; d.hora = d.tipo === 'EMBARQUE' ? redondeaMedia(d.hActa) : ''; d.horaAprobada = false; } setBorrador(d); V['ter-manual'](); });
    app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { leerForm(); d.acta = b.dataset.act; setBorrador(d); V['ter-manual'](); });
    if ($('mCambiar')) $('mCambiar').onclick = () => { setBorrador(null); ir('ter-vehiculo'); };
    if ($('m_aprobar')) $('m_aprobar').onclick = () => { leerForm(); if (!d.hora) return toast('Escribe primero la hora de término del acta.'); d.horaAprobada = true; setBorrador(d); V['ter-manual'](); };
    if ($('m_cambiar')) $('m_cambiar').onclick = () => { leerForm(); ventanaHora(d.hora, h => { d.hora = h; d.horaAprobada = true; d.horaManual = true; setBorrador(d); V['ter-manual'](); }); };
    const intento = () => { d._intento = true; setBorrador(d); };
    $('bVista').onclick = () => { leerForm(); ir('ter-vista/vehiculo'); };
    $('bEnviarV').onclick = e => conCarga(e.currentTarget, async () => {
      leerForm(); if (faltantes(d).size) { intento(); V['ter-manual'](); throw new Error('Completa los campos marcados en rojo.'); }
      if (d.tipo === 'EMBARQUE' && !d.horaAprobada) d.horaAprobada = true;
      const g = await guardarVehiculo(d, true); enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + g.placa, textoVehiculo(g)); setBorrador(null); ir(d._remota ? 'ter-grupo' : esMiembro() ? 'terminales' : 'ter-vehiculos');
    });
    $('m_guardar').onclick = e => conCarga(e.currentTarget, async () => {
      leerForm(); if (faltantes(d).size) { intento(); V['ter-manual'](); throw new Error('Completa los campos marcados en rojo.'); }
      await guardarVehiculo(d, false); setBorrador(null); toast('Vehículo guardado como pendiente.'); ir(d._remota ? 'ter-grupo' : esMiembro() ? 'terminales' : 'ter-vehiculos');
    });
    if ($('m_borrar')) $('m_borrar').onclick = () => borrarVehiculo(d);
  };
  // Ventana para escribir la hora a mano (HH : MM, formato 24 horas)
  function ventanaHora(actual, alAplicar) {
    const [h, m] = (actual || '').split(':');
    ventana('<h3>Ingresar hora manualmente</h3><p class="ayuda">Formato 24 horas (ej. 14:30 horas)</p><div class="hhmm"><div><label>Hora</label><input id="hh" type="number" min="0" max="23" inputmode="numeric" value="' + (h || '') + '"></div><span>:</span><div><label>Minutos</label><input id="mm" type="number" min="0" max="59" inputmode="numeric" value="' + (m || '') + '"></div></div>' +
      '<button class="btn suave" id="hAhora">Usar hora actual</button><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="hOk">Aplicar hora</button></div>', v => {
      v.querySelector('#hAhora').onclick = () => { const n = new Date(); v.querySelector('#hh').value = pad(n.getHours()); v.querySelector('#mm').value = pad(n.getMinutes()); };
      v.querySelector('#hOk').onclick = () => { const hh = Math.min(23, Math.max(0, parseInt(v.querySelector('#hh').value, 10) || 0)), mm = Math.min(59, Math.max(0, parseInt(v.querySelector('#mm').value, 10) || 0)); v.remove(); alAplicar(pad(hh) + ':' + pad(mm)); };
    });
  }

  // ---------- 3. Vista previa ----------
  V['ter-vista'] = function (cual) {
    const t = turno(), miem = esMiembro();
    cual = cual || 'vehiculo';
    let texto = '', enviar = null, nota = '';
    if (cual === 'inicial') {
      if (t.inicio) { texto = textoInicio(t.inicio); enviar = () => { enviarInicio(); ir('terminales'); }; }
      else nota = 'Aún no registras el reporte inicial de este turno.';
    } else if (cual === 'vehiculo') {
      const d = borradorV || vivos(t.vehiculos).slice(-1)[0];
      if (d && d.tipo) {
        texto = textoVehiculo(d);
        enviar = async () => { const g = await guardarVehiculo(d, true); enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + g.placa, textoVehiculo(g)); const remota = d._remota; setBorrador(null); ir(remota ? 'ter-grupo' : miem ? 'terminales' : 'ter-vehiculos'); };
      } else nota = d ? 'Elige embarque o desembarque para ver el reporte.' : 'Aún no registras vehículos.';
    } else {
      const parte = Number((cual.split('-')[1]) || 1);
      if (t.inicio && !miem) {
        const g = textosTermino(t.inicio, vivos(t.vehiculos).concat(intervsGrupo()), cierreDe(t));
        texto = g[parte - 1];
        enviar = () => { const tt = turno(); if (tt.partes.indexOf(parte) < 0) tt.partes.push(parte); guardarTurno(tt); enviarWhatsApp('Terminales', 'Reporte de término · parte ' + parte, texto); V['ter-vista'](cual); };
      } else nota = miem ? 'El término lo envía el responsable del grupo.' : 'El término se arma después del reporte inicial.';
    }
    const tab = (k, n) => '<button class="' + (cual.indexOf(k) === 0 ? 'on' : '') + '" data-tab="' + k + '">' + n + '</button>';
    const parteAct = cual.indexOf('termino') === 0 ? Number(cual.split('-')[1] || 1) : 0;
    app.innerHTML = top('Vista previa', 'Listo para enviar', 'BACK') + '<main class="con-pie">' +
      '<div class="tabs3">' + tab('inicial', 'Inicial') + tab('vehiculo', 'Vehículo') + tab('termino', 'Término') + '</div>' +
      (parteAct ? '<div class="filtros" style="justify-content:center">' + [1, 2, 3].map(i => '<button data-parte="' + i + '" class="' + (parteAct === i ? 'on' : '') + '">Parte ' + i + (t.partes.indexOf(i) >= 0 ? ' ✓' : '') + '</button>').join('') + '</div>' : '') +
      (texto ? '<div class="burbuja">' + wsp(texto) + '<span class="hora-b">' + horaTxt() + ' horas ' + ico('doblecheck', 16) + '</span></div><button class="link" id="bCopiar" style="width:100%">Copiar texto</button>' : '<div class="card" style="text-align:center"><p>' + esc(nota) + '</p></div>') +
      '</main>' + (enviar ? pie('<button class="btn ok" id="bWsp">' + ico('enviar', 20) + 'Enviar por WhatsApp</button>') : '');
    const back = app.querySelector('[data-ir="BACK"]'); if (back) { back.removeAttribute('data-ir'); back.onclick = () => history.back(); }
    const pill = app.querySelector('.top .red'); if (pill) { pill.textContent = 'WhatsApp'; pill.removeAttribute('data-red'); pill.className = 'red'; }
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { location.replace('#ter-vista/' + (b.dataset.tab === 'termino' ? 'termino-1' : b.dataset.tab)); });
    app.querySelectorAll('[data-parte]').forEach(b => b.onclick = () => location.replace('#ter-vista/termino-' + b.dataset.parte));
    if (texto) document.getElementById('bCopiar').onclick = () => copiarTexto(texto);
    if (enviar) document.getElementById('bWsp').onclick = e => conCarga(e.currentTarget, async () => { await enviar(); });
  };

  // ---------- Tablero del turno: aro de avance, luz en lo que toca y envío desde la tarjeta ----------
  let aroAntes = null, luzEn = '';
  addEventListener('hashchange', () => { luzEn = ''; });
  const aroTurno = (n, total, etq) => {
    const a = aroAntes || { n: 0, total };
    return '<div class="aro" id="aro"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90"/><circle class="p" cx="100" cy="100" r="90" pathLength="100" style="' + trazoAro(a.n, a.total) + '"/></svg>' +
      '<div><b class="aro-n">' + cifra(a.n) + '</b><small>de ' + p2(total) + ' ' + etq + '</small>' + (total ? '<small class="' + (n < total ? 'c-pend' : 'c-ok') + '">' + (n < total ? 'Falta' + (total - n > 1 ? 'n ' : ' ') + p2(total - n) : 'Todo al día') + '</small>' : '') + '</div></div>';
  };
  const trazoAro = (n, total) => 'stroke-dashoffset:' + (100 - (total ? n / total * 100 : 0)) + ';opacity:' + (n && total ? 1 : 0);
  function moverTablero(n, total) {
    const aro = document.getElementById('aro'); if (!aro) return;
    alVolver(() => {
      if (!aro.isConnected) return;
      const p = aro.querySelector('.p'); p.getBoundingClientRect(); p.style.cssText = trazoAro(n, total); p.classList.toggle('lleno', !!total && n === total);
      ponerCifra(aro, n); aroAntes = { n, total };
    });
    // La luz recorre una sola vez el primer vehículo pendiente
    const c = app.querySelector('.veh.pendiente[data-veh]'), id = c ? c.dataset.veh : '';
    if (!c || id === luzEn || quieto) return;
    luzEn = id;
    c.insertAdjacentHTML('beforeend', '<svg class="luz" aria-hidden="true"><rect x="1" y="1" rx="19" pathLength="100"/></svg>');
    alVolver(() => { const l = c.querySelector('.luz'); if (l) mover(l.firstChild, [{ strokeDashoffset: 100, opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { strokeDashoffset: 0, opacity: 0 }], 1500, { easing: 'ease-in-out' }).onfinish = () => l.remove(); });
  }
  // El vehículo ya se guardó como enviado: su tarjeta entra al aro y las demás suben
  function entrarAlAro(id, pintar) {
    const h = location.hash, tarjetas = () => [...app.querySelectorAll('[data-veh]')], c = tarjetas().find(x => x.dataset.veh === id), aro = document.getElementById('aro');
    if (!c || !aro) return pintar();
    c.querySelectorAll('[data-enviar]').forEach(b => b.remove());
    alVolver(async () => {
      if (!c.isConnected || location.hash !== h) return;
      const r = c.getBoundingClientRect(), a = aro.getBoundingClientRect(), antes = new Map(tarjetas().map(x => [x.dataset.veh, x.getBoundingClientRect().top]));
      c.style.zIndex = 4;
      mover(c, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(' + (a.top + a.height / 2 - r.top - r.height / 2) + 'px) scale(.12)', opacity: 0 }], 460, { easing: 'cubic-bezier(.5,0,.3,1)' });
      await esperar(380);
      if (!c.isConnected || location.hash !== h) return;
      pintar();
      tarjetas().forEach(x => {
        if (x.dataset.veh === id) return mover(x, [{ opacity: 0 }, { opacity: 1 }], 300, { fill: 'backwards' });
        const dy = antes.has(x.dataset.veh) ? antes.get(x.dataset.veh) - x.getBoundingClientRect().top : 0;
        if (dy) mover(x, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], 380, { fill: 'backwards' });
      });
    });
  }

  // ---------- 4. Vehículos del turno ----------
  V['ter-vehiculos'] = function () {
    if (esMiembro()) return ir('terminales');
    const g0 = miGrupo(); if (g0 && g0.soyResponsable && !V['ter-vehiculos']._sync) { V['ter-vehiculos']._sync = true; syncGrupo().then(() => { V['ter-vehiculos']._sync = false; if (location.hash === '#ter-vehiculos' && JSON.stringify(miGrupo()) !== JSON.stringify(g0) && !document.querySelector('.velo')) V['ter-vehiculos'](); }); }
    const t = turno(), v = vivos(t.vehiculos), rep = v.filter(x => x.enviado).length;
    const orden = v.slice().sort((a, b) => (a.enviado - b.enviado) || String(b.hora).localeCompare(String(a.hora)));
    const tarjeta = x => '<div class="card veh' + (x.enviado ? '' : ' pendiente') + '" data-veh="' + esc(x.id) + '"><a href="#ter-vehiculo/' + esc(x.id) + '"><b class="placa">' + esc(x.placa) + '</b>' +
      '<div class="vemp">' + esc(x.razon) + '</div><small>' + (x.tipo === 'EMBARQUE' ? 'Embarque' : 'Desembarque') + ' · ' + esc(rutaBonita(x.ruta)) + ' · ' + esc(x.pasajeros) + ' pax · ' + esc(x.hora) + ' horas' + (x.acta === 'control' ? ' · Acta de control' : '') + (x.aNombre ? '<br>A nombre de ' + esc(x.aNombre.nombre) : '') + '</small><span class="vf">' + ico('flecha') + '</span></a>' +
      (x.enviado ? '<span class="tag ok">Reportado</span>' : '<button class="btn ok" data-enviar="' + esc(x.id) + '">' + ico('enviar', 18) + 'Enviar</button>') + '</div>';
    const pend = orden.filter(x => !x.enviado), listos = orden.filter(x => x.enviado);
    app.innerHTML = '<div class="tv">' + top('Vehículos del turno', 'Terminales · ' + fechaLarga(t.dia), 'terminales') + '<main class="con-pie">' +
      (!t.inicio ? '<div class="aviso pend">Aún no envías el reporte inicial de este turno.</div>' : '') +
      aroTurno(rep, v.length, 'reportados') +
      (g0 && g0.soyResponsable ? '<div class="act-fila"><span class="ayuda">Lo de tu personal se actualiza solo cada 30 segundos.</span>' + botonActualizar('vAct') + '</div>' : '') +
      (pend.length ? '<div class="sec-title">Por enviar</div>' + pend.map(tarjeta).join('') : '') +
      (listos.length ? '<div class="sec-title">Reportados</div>' + listos.map(tarjeta).join('') : '') +
      (orden.length ? '' : '<div class="card" style="text-align:center"><p>Todavía no registras vehículos en este turno.</p></div>') +
      '</main>' + pie('<button class="btn" id="bNuevo">' + ico('mas_circulo', 22) + 'Registrar nuevo vehículo</button>', true) + nav('inicio') + '</div>';
    moverTablero(rep, v.length);
    app.querySelectorAll('[data-enviar]').forEach(b => b.onclick = () => conCarga(b, async () => {
      const d = cargarVehiculo(b.dataset.enviar); if (!d) return;
      const g = await guardarVehiculo(d, true); enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + g.placa, textoVehiculo(g));
      entrarAlAro(g.id, V['ter-vehiculos']);
    }));
    const pill = app.querySelector('.top .red'); if (pill) { pill.textContent = p2(v.length) + ' registros'; pill.removeAttribute('data-red'); pill.className = 'red info'; }
    document.getElementById('bNuevo').onclick = () => { setBorrador(null); ir('ter-vehiculo'); };
    enlazarActualizar('vAct', syncGrupo, () => V['ter-vehiculos']());
  };

  // ---------- 5. Mi grupo (responsable) ----------
  let grupoAbierto = {};
  V['ter-grupo'] = function () {
    const g = miGrupo();
    if (!g || !g.soyResponsable) return ir('terminales');
    const t = turno(), intervs = g.intervenciones || [], propias = vivos(t.vehiculos);
    const ins = leer('inspectores') || [], tel = su => (ins.find(i => i.su === su) || {}).telefono;
    const deOtros = intervs.filter(i => i.su !== usuario.su && !propias.some(p => p.id === i.id));
    const todas = propias.map(x => ({ id: x.id, su: x.aNombre ? x.aNombre.su : usuario.su, datos: x, local: true })).concat(deOtros);
    const env = todas.filter(i => i.datos.enviado).length;
    const pax = todas.reduce((s, i) => s + (Number(i.datos.pasajeros) || 0), 0);
    const faltan = g.miembros.reduce((s, m) => s + (m.pendientes || 0), 0);
    // posibles duplicados: misma placa a la misma hora
    const ignorar = new Set(leer('dup_ok') || []), dups = [];
    todas.forEach((a, i) => todas.slice(i + 1).forEach(b => { const k = [a.id, b.id].sort().join('|'); if (a.datos.placa === b.datos.placa && a.datos.hora === b.datos.hora && !ignorar.has(k)) dups.push({ a, b, k }); }));
    const nombreDe = su => su === usuario.su ? nombreCompleto(usuario) : ((g.miembros.find(m => m.su === su) || {}).nombre || su);
    const itemInterv = i => { const d = i.datos; const reg = i.registradoPor && i.registradoPor !== i.su ? '<p class="regpor">Registrado por ' + esc(g.nombreResponsable) + ' a nombre de ' + esc(nombreDe(i.su)) + '</p>' : (i.local && d.aNombre ? '<p class="regpor">Registrado por ti a nombre de ' + esc(d.aNombre.nombre) + '</p>' : '');
      return '<div class="interv"><div class="vt"><b class="placa">' + esc(d.placa) + '</b><span class="tag ' + (d.enviado ? 'ok' : 'pend') + '">' + (d.enviado ? 'Enviado' : 'Pendiente') + '</span></div><small>' + esc(rutaBonita(d.ruta)) + ' · ' + esc(d.pasajeros) + ' pasajeros · ' + esc(d.hora) + ' horas</small>' + reg +
        '<div class="dos"><button class="btn-mini" data-corregir="' + esc(i.local ? i.id : 'g:' + i.id) + '">' + ico('editar', 16) + 'Corregir</button><button class="btn-mini rojo" data-borrar="' + esc(i.local ? i.id : 'g:' + i.id) + '">' + ico('basura', 16) + 'Borrar</button></div></div>'; };
    const persona = (su, nombre, estado, esResp) => {
      const suyas = todas.filter(i => i.su === su), envs = suyas.filter(i => i.datos.enviado).length, m = g.miembros.find(x => x.su === su) || {};
      const pend = suyas.length - envs + (m.pendientes || 0), abierto = !!grupoAbierto[su];
      const tg = esResp ? ['ok', 'En el grupo'] : (ESTADO_M[estado] || ['off', estado]);
      let cuerpo = '';
      if (abierto) {
        if (!esResp && (estado === 'en_grupo' || estado === 'invitado')) cuerpo += '<div class="dos"><button class="btn naranja" data-recordar="' + esc(su) + '">' + ico('campana', 18) + 'Recordar</button><button class="btn sec rojo-t" data-quitar="' + esc(su) + '">' + ico('quitar_persona', 18) + 'Quitar del grupo</button></div>';
        if (estado === 'sin_app') cuerpo += '<button class="btn" data-anombre="' + esc(su) + '">' + ico('mas_circulo', 20) + 'Registrar a su nombre</button><button class="btn verde-t sec" data-invitar="' + esc(su) + '">' + ico('compartir', 18) + 'Invitar a la app</button><button class="btn sec rojo-t" data-quitar="' + esc(su) + '">' + ico('quitar_persona', 18) + 'Quitar del grupo</button>';
        if (estado === 'rechazo') cuerpo += '<p class="ayuda">Rechazó la invitación: trabaja solo, con sus propios reportes.</p><button class="btn sec rojo-t" data-quitar="' + esc(su) + '">' + ico('quitar_persona', 18) + 'Quitar del grupo</button>';
        if (esResp) cuerpo += '<button class="btn sec" data-ir="ter-vehiculos">Ver mis vehículos</button>';
        else cuerpo += suyas.map(itemInterv).join('');
      }
      return '<div class="card persona"><button class="ph" data-abrir="' + esc(su) + '"><div><b>' + esc(nombre) + (esResp ? ' (Responsable)' : '') + '</b><small>Código ' + esc(su) + '</small><small>Intervenciones ' + p2(suyas.length) + ' · Enviadas ' + p2(envs) + ' · Pendientes ' + p2(pend) + '</small></div>' +
        '<div class="pd"><span class="tag ' + tg[0] + '">' + tg[1] + '</span><span class="chev' + (abierto ? ' arriba' : '') + '">' + ico('flecha') + '</span></div></button>' + cuerpo + '</div>';
    };
    app.innerHTML = '<header class="top"><button class="back" data-ir="terminales" aria-label="Volver">' + ico('atras') + '</button><div class="tt"><h1>Terminales · Mi grupo</h1><small>Turno ' + esc(t.inicio ? t.inicio.hIni + ' horas a ' + t.inicio.hFin + ' horas' : g.fecha) + '</small></div></header><main>' +
      '<section class="card"><div class="u-head"><h2>Resumen del grupo</h2><small class="ayuda">' + esc(g.fecha) + '</small></div><div class="grid2">' +
      '<div class="kpi4"><small>Intervenciones del grupo</small><b>' + p2(todas.length) + '</b></div><div class="kpi4"><small>Pasajeros</small><b>' + pax + '</b></div>' +
      '<div class="kpi4 ok"><small>Enviadas</small><b>' + p2(env) + '</b></div><div class="kpi4 pend"><small>Pendientes</small><b>' + p2(todas.length - env + faltan) + '</b></div></div>' +
      (faltan ? '<p class="ayuda" style="margin-top:10px">' + faltan + ' intervención(es) de tu personal aún no llegan: se sincronizan cuando tengan señal.</p>' : '') + '</section>' +
      '<label class="card interruptor"><span>Mi personal puede ver las intervenciones del grupo</span><input type="checkbox" id="gVer"' + (g.verGrupo ? ' checked' : '') + '><i></i></label>' +
      dups.map(x => '<section class="card dup"><b>' + ico('alerta', 20) + ' Posible duplicado</b><p class="ayuda">La placa ' + esc(x.a.datos.placa) + ' fue registrada dos veces a las ' + esc(x.a.datos.hora) + ' horas (' + esc(nombreDe(x.a.su)) + ' y ' + esc(nombreDe(x.b.su)) + ').</p><div class="dos"><button class="btn-mini" data-mantener="' + esc(x.k) + '">Mantener ambas</button><button class="btn-mini lleno-rojo" data-borrar="' + esc(x.b.local ? x.b.id : 'g:' + x.b.id) + '">Borrar una</button></div></section>').join('') +
      '<div class="sec-title">Personal del operativo</div>' +
      persona(usuario.su, nombreCompleto(usuario), 'en_grupo', true) + g.miembros.map(m => persona(m.su, m.nombre, m.estado, false)).join('') +
      '<button class="btn sec" id="gAgregar">' + ico('persona_mas', 20) + 'Agregar personal</button>' +
      '<section class="card"><button class="btn ok" data-ir="ter-termino">' + ico('bandera', 20) + 'Ir al reporte de término</button><p class="ayuda" style="text-align:center">El término suma las intervenciones de todo el grupo.</p></section>' +
      botonActualizar('gAct') + '</main>' + nav('inicio');
    const q = s => app.querySelectorAll(s);
    q('[data-abrir]').forEach(b => b.onclick = () => { grupoAbierto[b.dataset.abrir] = !grupoAbierto[b.dataset.abrir]; V['ter-grupo'](); });
    document.getElementById('gVer').onchange = e => conCarga(document.getElementById('gAct'), async () => { const r = await api('grupoVer', { token, ver: e.target.checked }); guardar('ter_grupo', r.grupo); });
    document.getElementById('gAct').onclick = e => conCarga(e.currentTarget, async () => { if (!navigator.onLine) throw new Error('Sin señal.'); await syncGrupo(); V['ter-grupo'](); });
    document.getElementById('gAgregar').onclick = () => editarPersonal(g, () => V['ter-grupo']());
    q('[data-recordar]').forEach(b => b.onclick = () => conCarga(b, async () => { await api('grupoRecordar', { token, su: b.dataset.recordar }); toast('Le aparecerá el recordatorio al abrir la app.'); const tl = tel(b.dataset.recordar); if (tl) window.open('https://wa.me/51' + tl + '?text=' + encodeURIComponent('Hola, tienes intervenciones pendientes de enviar en InspectApp. Ábrela con señal para que lleguen al grupo.'), '_blank'); }));
    q('[data-quitar]').forEach(b => b.onclick = () => { const m = g.miembros.find(x => x.su === b.dataset.quitar); ventana('<h3>¿Quitar a ' + esc(m.nombre) + ' del grupo?</h3><p class="ayuda">Sus intervenciones ya registradas se mantienen en el término.</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="qSi">Quitar</button></div>', v => {
      v.querySelector('#qSi').onclick = e => conCarga(e.currentTarget, async () => { const lista = g.miembros.filter(x => x.su !== m.su).map(x => ({ su: x.su, nombre: x.nombre })); const r = await api('grupoMiembros', { token, miembros: lista }); guardar('ter_grupo', r.grupo); const tt = turno(); if (tt.inicio) { tt.inicio.personal = tt.inicio.personal.filter(x => x.su !== m.su); guardarTurno(tt); } v.remove(); V['ter-grupo'](); });
    }); });
    q('[data-invitar]').forEach(b => b.onclick = () => { const m = g.miembros.find(x => x.su === b.dataset.invitar); window.open('https://wa.me/?text=' + encodeURIComponent('Hola ' + m.nombre.split(' ')[0] + ', te invito a usar InspectApp para registrar tus intervenciones en Terminales. Entra aquí y toca "Crear usuario": ' + location.href.split('#')[0]), '_blank'); });
    q('[data-anombre]').forEach(b => b.onclick = () => { const m = g.miembros.find(x => x.su === b.dataset.anombre); setBorrador(borradorNuevo({ aNombre: { su: m.su, nombre: m.nombre } })); ir('ter-vehiculo'); });
    q('[data-corregir]').forEach(b => b.onclick = () => ir('ter-vehiculo/' + b.dataset.corregir));
    q('[data-borrar]').forEach(b => b.onclick = () => { const d = cargarVehiculo(b.dataset.borrar); if (d) borrarVehiculo(d); });
    q('[data-mantener]').forEach(b => b.onclick = () => { const s = leer('dup_ok') || []; s.push(b.dataset.mantener); guardar('dup_ok', s); V['ter-grupo'](); });
    syncGrupo().then(() => { if (location.hash === '#ter-grupo' && JSON.stringify(miGrupo()) !== JSON.stringify(g)) V['ter-grupo'](); });
  };
  function editarPersonal(g, alTerminar) {
    const ins = (leer('inspectores') || []).filter(i => i.su !== usuario.su).sort(porApellido);
    const actuales = new Set(g.miembros.map(m => m.su));
    const sinApp = g.miembros.filter(m => !ins.some(i => i.su === m.su));
    ventana('<h3>Personal a cargo</h3><div id="ePers">' + ins.map(i => '<label class="check fila-check"><input type="checkbox" data-su="' + esc(i.su) + '" data-n="' + esc(i.nombres + ' ' + i.apellidos) + '"' + (actuales.has(i.su) ? ' checked' : '') + '> ' + esc(i.apellidos + ', ' + i.nombres) + '</label>').join('') +
      sinApp.map(m => '<label class="check fila-check"><input type="checkbox" data-su="' + esc(m.su) + '" data-n="' + esc(m.nombre) + '" checked> ' + esc(m.nombre) + ' (sin app)</label>').join('') + '</div>' +
      '<label>Inspector sin app (opcional)</label><div class="dos"><div class="campo"><input id="eNom" placeholder="Nombre completo"></div><div class="campo"><span class="pre">SU</span><input id="eSU" inputmode="numeric" maxlength="6" placeholder="6 dígitos"></div></div>' +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="eOk">Guardar</button></div>', v => {
      v.querySelector('#eOk').onclick = e => conCarga(e.currentTarget, async () => {
        const lista = [...v.querySelectorAll('#ePers input:checked')].map(c => ({ su: c.dataset.su, nombre: c.dataset.n }));
        const n = v.querySelector('#eNom').value.trim().replace(/\s+/g, ' '), su = v.querySelector('#eSU').value.replace(/\D/g, '');
        if (n || su) { if (!n || su.length !== 6) throw new Error('Para el inspector sin app escribe su nombre y los 6 dígitos de su código SU.'); lista.push({ su: 'SU' + su, nombre: n, sinApp: true }); }
        const r = await api('grupoMiembros', { token, miembros: lista });
        guardar('ter_grupo', r.grupo); avisosGrupo(r.avisos);
        const t = turno(); if (t.inicio) { t.inicio.personal = lista.map(x => { const o = { su: x.su, nombre: x.nombre }; if (x.sinApp || !ins.some(i => i.su === x.su)) o.sinApp = true; return o; }); guardarTurno(t); }
        v.remove(); toast('Personal actualizado.'); alTerminar();
      });
    });
  }
  const cierreDe = t => t.cierre || { hFin: t.inicio ? t.inicio.hFin : '', instNueva: '', extra: [], todoReg: true, r1: 0, r2: 0, r3: 0, accidente: false, accTxt: '', hayInst: false, hayObs: false };
  const kpiTurno = v => ({ n: v.length, pax: v.reduce((s, x) => s + (Number(x.pasajeros) || 0), 0), emb: v.filter(x => x.tipo === 'EMBARQUE').length, des: v.filter(x => x.tipo === 'DESEMBARQUE').length });
  const siNo = (id, txt, valor) => '<div class="sino"><span>' + txt + '</span><div class="seg chico" data-seg="' + id + '"><button type="button" data-v="si" class="' + (valor ? 'on' : '') + '">Sí</button><button type="button" data-v="no" class="' + (valor ? '' : 'on') + '">No</button></div></div>';

  // ---------- Menú de Terminales ----------
  V.terminales = function () {
    const t = turno(), v = vivos(t.vehiculos), g = miGrupo();
    const firma = JSON.stringify(g);
    const luego = () => syncGrupo().then(() => { if (location.hash === '#terminales' && JSON.stringify(miGrupo()) !== firma) V.terminales(); else revisarInvitacion(); });
    refrescarCrono(() => { if (location.hash === '#terminales') V.terminales(); });
    if (g && g.miEstado === 'en_grupo') { vistaMiembro(t, g); luego(); return; }
    const resp = g && g.soyResponsable;
    const todas = v.concat(intervsGrupo()), k = kpiTurno(todas), pend = v.filter(x => !x.enviado).length;
    if (t.inicio && t.inicioEnviado == null) t.inicioEnviado = true; // turnos de la versión anterior
    const tarjeta = (ruta, icono, titulo, tag, numero, sub, claseTag) => '<a class="card grande" href="#' + ruta + '"><div class="gt"><span class="gi">' + ico(icono, 26) + '</span><span class="tag ' + claseTag + '">' + tag + '</span></div>' +
      '<div class="gb"><div><b>' + titulo + '</b><small>' + sub + '</small></div><span class="gn">' + numero + '</span></div></a>';
    app.innerHTML = top('Terminales', 'Reportes · ' + fechaLarga(t.dia), 'reportes') + '<main>' +
      '<section class="card resumen"><div class="u-head"><h2>Resumen del turno</h2><small class="ayuda">' + (t.inicio ? esc(t.inicio.hIni) + ' horas – ' + esc(t.inicio.hFin) + ' horas' : 'Sin iniciar') + '</small></div><div class="grid2">' +
      '<div class="kpi4"><small>Intervenciones</small><b>' + p2(k.n) + '</b></div><div class="kpi4"><small>Pasajeros</small><b>' + k.pax + '</b></div>' +
      '<div class="kpi4"><small>Embarques</small><b>' + p2(k.emb) + '</b></div><div class="kpi4"><small>Desembarques</small><b>' + p2(k.des) + '</b></div></div></section>' +
      tarjeta('ter-inicio', 'reloj', 'Reporte inicial', t.inicioEnviado ? 'Enviado' : t.inicio ? 'Por enviar' : 'Pendiente', t.inicioEnviado ? '01' : '00', t.inicio ? 'Turno iniciado a las ' + esc(t.inicio.hIni) + ' horas' : 'Horas, personal a cargo y apoyo', t.inicioEnviado ? 'ok' : 'pend') +
      tarjetaCrono() +
      tarjeta('ter-vehiculos', 'bus', 'Reporte por vehículo', pend ? pend + ' por enviar' : 'Activo', p2(v.length), 'Vehículos registrados hoy', pend ? 'pend' : 'info') +
      tarjeta('ter-termino', 'bandera', 'Reporte de término', t.partes.length === 3 ? 'Enviado' : t.partes.length ? t.partes.length + ' de 3 partes' : 'Pendiente', p2(t.partes.length), 'Tres partes con los totales ya sumados', t.partes.length === 3 ? 'ok' : 'pend') +
      (resp ? tarjeta('ter-grupo', 'persona_mas', 'Mi grupo', 'Responsable', p2(g.miembros.length), 'Personal en tu grupo · ' + intervsGrupo().length + ' intervenciones recibidas', 'info') : '') +
      '<div class="aviso pend chico">' + ico('alerta', 20) + 'Los datos del turno se borran al terminar el turno o a las 23:59. El historial se conserva.</div></main>' + nav('inicio');
    luego();
  };

  // ---------- Vista del inspector que está en un grupo ----------
  let pestanaMiembro = 'mias';
  function vistaMiembro(t, g) {
    const v = vivos(t.vehiculos), env = v.filter(x => x.enviado).length, yo = (g.miembros || []).find(m => m.su === usuario.su) || {};
    const sinSync = v.filter(x => !x.sync).length, pendEnv = v.length - env;
    const tarjeta = (d, mia) => '<div class="card veh' + (d.enviado ? '' : ' pendiente') + '"' + (mia ? ' data-veh="' + esc(d.id) + '"' : '') + '><div class="vt"><b class="placa">' + esc(d.placa) + '</b><span class="tag ' + (d.enviado ? 'ok' : 'pend') + '">' + (d.enviado ? 'Enviado' : 'Pendiente de enviar') + '</span></div><div class="vemp">' + esc(d.razon) + '</div>' +
      '<div class="grid2 mini"><div><small>Movimiento</small><b>' + (d.tipo === 'EMBARQUE' ? 'Embarque' : 'Desembarque') + '</b></div><div><small>Hora</small><b>' + esc(d.hora) + ' horas</b></div><div><small>Ruta</small><b>' + esc(rutaBonita(d.ruta)) + '</b></div><div><small>Pasajeros</small><b>' + esc(d.pasajeros) + '</b></div></div>' +
      (mia ? '<div class="dos"><button class="btn sec" data-ir="ter-vehiculo/' + esc(d.id) + '">' + ico('editar', 18) + 'Corregir</button>' + (d.enviado ? '' : '<button class="btn ok" data-enviar="' + esc(d.id) + '">' + ico('enviar', 18) + 'Enviar</button>') + '</div>' : '<small class="ayuda">De ' + esc(d._nombre || '') + '</small>') + '</div>';
    const delGrupo = (g.intervenciones || []).filter(i => i.su !== usuario.su).map(i => Object.assign({}, i.datos, { _nombre: i.nombre }));
    const pest = g.verGrupo ? pestanaMiembro : 'mias';
    app.innerHTML = '<div class="tv"><header class="top"><button class="back" data-ir="reportes" aria-label="Volver">' + ico('atras') + '</button><div class="tt"><h1>Terminales · Grupo operativo</h1><small>Responsable: ' + esc(g.nombreResponsable) + '</small></div>' + redPill() + '</header><main>' +
      (yo.recordar && (pendEnv || sinSync || yo.pendientes) ? '<div class="aviso pend recordar">' + ico('campana', 22) + '<span><b>' + esc(g.nombreResponsable) + '</b> te recuerda: tienes ' + Math.max(pendEnv, sinSync, yo.pendientes || 0) + ' intervención(es) pendiente(s) de enviar.</span></div>' : '') +
      (g.verGrupo ? '<div class="tabs3 dos-t"><button class="' + (pest === 'mias' ? 'on' : '') + '" data-pest="mias">Mis intervenciones</button><button class="' + (pest === 'grupo' ? 'on' : '') + '" data-pest="grupo">Grupo</button></div>' : '') +
      (pest === 'mias' ?
        '<button class="btn" id="bReg">' + ico('mas_circulo', 22) + 'Registrar intervención</button>' + tarjetaCrono() +
        '<section class="card"><div class="u-head"><h2>Mis intervenciones hoy: ' + p2(v.length) + '</h2><small class="ayuda">' + esc(t.dia) + '</small></div>' +
        aroTurno(env, v.length, 'enviadas') +
        (sinSync ? '<p class="ayuda" style="margin-top:10px">' + sinSync + ' aún no llegan a la app del responsable: se envían solas cuando tengas señal.</p>' : '<p class="ayuda" style="margin-top:10px">Todas tus intervenciones ya están en la app del responsable.</p>') + '</section>' +
        '<div class="sec-title">Mis registros del turno</div>' + (v.length ? v.slice().sort((a, b) => (a.enviado - b.enviado) || String(b.hora).localeCompare(String(a.hora))).map(d => tarjeta(d, true)).join('') : '<div class="card" style="text-align:center"><p>Aún no registras intervenciones.</p></div>')
        : '<div class="sec-title">Intervenciones del grupo (solo lectura)</div>' + (delGrupo.length ? delGrupo.map(d => tarjeta(d, false)).join('') : '<div class="card" style="text-align:center"><p>Aún no hay intervenciones de tus compañeros.</p></div>')) +
      '<p class="ayuda" style="text-align:center">El responsable envía los reportes de inicio y término. El grupo termina con el término o a las 23:59.</p><button class="link salir-g" id="bSalirG">Salir del grupo</button></main>' + nav('inicio') + '</div>';
    moverTablero(env, v.length);
    document.getElementById('bSalirG').onclick = () => salirDelGrupo('ter', g);
    app.querySelectorAll('[data-pest]').forEach(b => b.onclick = () => { pestanaMiembro = b.dataset.pest; V.terminales(); });
    const bReg = document.getElementById('bReg'); if (bReg) bReg.onclick = () => { setBorrador(null); ir('ter-vehiculo'); };
    app.querySelectorAll('[data-enviar]').forEach(b => b.onclick = () => {
      const tt = turno(), x = tt.vehiculos.find(y => y.id === b.dataset.enviar); if (!x) return;
      x.enviado = true; x.sync = false; guardarTurno(tt); enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + x.placa, textoVehiculo(x)); syncGrupo(); entrarAlAro(x.id, V.terminales);
    });
  }

  // ---------- Un solo operativo a la vez ----------
  // Quien está en un grupo (responsable o aceptado) solo puede usar el apartado de ese operativo
  const NOMBRE_OP = { ter: 'Terminales', ceb: 'CEBAF' };
  function operativoActivo() {
    const g = miGrupo(); if (g && (g.miEstado === 'en_grupo' || g.soyResponsable)) return 'ter';
    const c = cebGrupo(); if (c && (c.miEstado === 'en_grupo' || c.soyResponsable)) return 'ceb';
    return null;
  }
  const apartadoDe = r => /^(transporte|reportes|terminales|ter-)/.test(r) ? 'ter' : /^(internacional|cebaf|ceb-)/.test(r) ? 'ceb' : null;
  function salirDelGrupo(ap, g) {
    ventana('<h3>Salir del grupo</h3><p>Dejarás el grupo operativo de <b>' + esc(g.nombreResponsable) + '</b>. El responsable verá que saliste.</p><p class="ayuda">Lo que ya enviaste se queda en su app. Podrás usar los demás apartados.</p>' +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="sgOk">Salir</button></div>', v => {
      v.querySelector('#sgOk').onclick = e => conCarga(e.currentTarget, async () => {
        if (!navigator.onLine) throw new Error('Necesitas señal para salir del grupo.');
        await api('grupoSalir', { token, apartado: ap === 'ceb' ? 'cebaf' : 'ter' });
        if (ap === 'ceb') { const tt = cebTurno(); tt.misCortes = (tt.misCortes || []).concat((tt.aportes || []).map(x => Object.assign({ resp: g.nombreResponsable }, x))); tt.aportes = []; guardarCeb(tt); guardarCebGrupo(null); } else guardar('ter_grupo', null);
        v.remove(); toast('Saliste del grupo.'); ir(ap === 'ceb' ? 'cebaf' : 'terminales');
      });
    });
  }

  // ---------- Invitación al grupo ----------
  let invitacionAbierta = false;
  function revisarInvitacion() {
    const g = miGrupo();
    if (!g || g.miEstado !== 'invitado' || invitacionAbierta || document.querySelector('.velo')) return;
    invitacionAbierta = true;
    ventana('<div class="invit"><span class="ii">' + ico('persona_mas', 34) + '</span><h3>Invitación a grupo operativo</h3><p><b>' + esc(g.nombreResponsable) + '</b> te agregó a su grupo operativo de Terminales hoy, ' + esc(g.fecha) + '.</p>' +
      '<p class="ayuda">Si aceptas, solo registrarás tus intervenciones. El responsable envía los reportes de inicio y término.</p>' +
      '<button class="btn ok" id="gSi">' + ico('ok', 20) + 'Aceptar</button><button class="btn sec" id="gNo">Rechazar</button><p class="ayuda">Si rechazas, trabajarás solo con tus propios reportes.</p></div>', v => {
      const responder = acepta => conCarga(v.querySelector(acepta ? '#gSi' : '#gNo'), async () => {
        if (acepta && operativoActivo() === 'ceb') throw new Error('Primero termina tu operativo de CEBAF.');
        const r = await api('grupoResponder', { token, grupo: g.id, acepta });
        guardar('ter_grupo', r.grupo); v.remove(); invitacionAbierta = false;
        toast(acepta ? 'Estás en el grupo de ' + g.nombreResponsable + '.' : 'Trabajarás solo, con tus propios reportes.');
        if (/^#(terminales|ter-)/.test(location.hash)) ir('terminales');
      });
      v.querySelector('#gSi').onclick = () => responder(true);
      v.querySelector('#gNo').onclick = () => responder(false);
      v.addEventListener('click', e => { if (e.target === v) invitacionAbierta = false; });
    });
  }

  // ---------- Reporte inicial en 4 pasos ----------
  V['ter-inicio'] = function (paso) {
    if (esMiembro()) return ir('terminales');
    const t = turno();
    const d = t.inicioBorrador || (t.inicio ? JSON.parse(JSON.stringify(t.inicio)) : { fecha: t.dia, hIni: '', hFin: '', pnp: 0, hayPnp: false, insts: [], hayInst: false, personal: [] });
    if (d.hayPnp == null) d.hayPnp = d.pnp > 0; if (d.hayInst == null) d.hayInst = d.insts.length > 0;
    const guardarB = () => { const tt = turno(); tt.inicioBorrador = d; guardarTurno(tt); };
    let p = Math.min(4, Math.max(1, Number(paso) || 1));
    const g = miGrupo(), estadoDe = su => { const m = g && g.soyResponsable ? g.miembros.find(x => x.su === su) : null; return m ? m.estado : null; };
    const titulos = ['Fecha y horario del turno', 'Personal a cargo', '¿Hay apoyo policial?', '¿Apoyan otras instituciones?'];
    let cuerpo = '';
    if (p === 1) cuerpo = '<p class="ayuda">La fecha se asigna automáticamente.</p><label>Fecha automática</label><div class="campo"><input id="tFecha" readonly value="' + esc(fechaLarga(t.dia)) + '"></div>' +
      '<div class="dos"><div>' + campo('tIni', 'Hora de inicio', '<input id="tIni" type="time" value="' + esc(d.hIni) + '">') + '</div><div>' + campo('tFin', 'Hora de término', '<input id="tFin" type="time" value="' + esc(d.hFin) + '">') + '</div></div>' +
      '<div class="aviso info chico" style="margin-top:14px">Responsable: <b>' + esc(nombreCompleto(usuario)) + '</b> · Cell Inst: ' + esc(usuario.telefono) + '</div>' +
      (cronoHoy() ? '<label style="margin-top:16px">Terminales a fiscalizar según el cronograma</label>' + seg('tCrono', [['cercanos', 'Cercanos'], ['lejanos', 'Lejanos'], ['todos', 'Todos']], d.crono || '') +
        '<p class="ayuda" id="tCronoAy">' + (d.crono ? esc(listaZona(d.crono)) : 'Lo que elijas vale para todo tu grupo.') + '</p>' : '');
    if (p === 2) cuerpo = '<p class="ayuda">Eres el responsable de este operativo. Agrega a tu personal: recibirán una invitación a tu grupo y sus intervenciones llegarán a tu app.</p>' +
      '<div class="campo buscar">' + ico('lupa', 20) + '<input id="tBus" placeholder="Directorio de inspectores" autocomplete="off"></div><div id="tRes" class="resultados"></div>' +
      '<button class="btn sec" id="bSinApp">' + ico('persona_mas', 20) + 'Agregar inspector sin app</button>' +
      '<div class="u-head" style="margin-top:18px"><h3 style="margin:0">Personal agregado</h3><span class="tag info">' + p2(d.personal.length) + ' inspectores</span></div>' +
      (d.personal.length ? d.personal.map(x => { const e = x.sinApp ? 'sin_app' : (estadoDe(x.su) || 'nuevo'); const tg = e === 'nuevo' ? ['info', 'Por invitar'] : (ESTADO_M[e] || ['off', e]);
        return '<div class="persona-a"><div><b>' + esc(x.nombre) + '</b><small>Código ' + esc(x.su) + '</small>' + (e === 'invitado' ? '<small>Tiene app, aún no acepta la invitación.</small>' : '') + '</div><div class="pd"><span class="tag ' + tg[0] + '">' + tg[1] + '</span>' +
          (x.sinApp ? '<button class="btn-mini verde" data-inv="' + esc(x.su) + '">' + ico('compartir', 16) + 'Invitar a la app</button>' : '') + '<button class="quitar" data-quita="' + esc(x.su) + '" aria-label="Quitar">×</button></div></div>'; }).join('')
        : '<p class="ayuda">Si trabajas solo, deja la lista vacía y sigue.</p>');
    if (p === 3) cuerpo = '<p class="ayuda">Indica la cantidad de efectivos en el operativo.</p>' + seg('tPnpSN', [['si', 'Sí'], ['no', 'No']], d.hayPnp ? 'si' : 'no') +
      '<div id="pnpBox"' + (d.hayPnp ? '' : ' class="oculto"') + '>' + campo('tPnp', 'Efectivos policiales', '<input id="tPnp" type="number" min="1" inputmode="numeric" value="' + (d.pnp || '') + '">') + '</div>';
    if (p === 4) cuerpo = '<p class="ayuda">Escribe cada institución con la cantidad de personal.</p>' + seg('tInstSN', [['si', 'Sí'], ['no', 'No']], d.hayInst ? 'si' : 'no') +
      '<datalist id="instLista">' + (leer('instituciones') || []).map(i => '<option value="' + esc(i) + '">').join('') + '</datalist><div id="instBox"' + (d.hayInst ? '' : ' class="oculto"') + '><div id="insts"></div><button class="btn sec" id="bInst">+ Agregar institución</button></div>';
    app.innerHTML = top('Reporte inicial', 'Terminales · Paso ' + p + ' de 4', p > 1 ? 'ter-inicio/' + (p - 1) : 'terminales') + '<main class="con-pie">' +
      '<div class="pasos2"><small>Paso ' + p + ' de 4</small><div class="barra"><i style="width:' + (p * 25) + '%"></i></div></div>' +
      '<section class="card"><h2>' + titulos[p - 1] + '</h2>' + cuerpo + '</section>' +
      (t.inicioEnviado !== false && t.inicio ? '<div class="aviso info chico">Ya enviaste el reporte inicial. Si lo corriges, vuelve a enviarlo.</div>' : '') +
      '</main>' + pie((p > 1 ? '<button class="btn sec" id="bAnt">Anterior</button>' : '') + '<button class="btn" id="bSig">' + (p < 4 ? 'Guardar y seguir' : 'Ver vista previa') + '</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s);
    enlazarSeg(app, (n, x) => { if (n === 'tCrono') { d.crono = x; $('tCronoAy').textContent = listaZona(x); campoErr('tCrono', ''); } if (n === 'tPnpSN') { d.hayPnp = x === 'si'; $('pnpBox').classList.toggle('oculto', !d.hayPnp); } if (n === 'tInstSN') { d.hayInst = x === 'si'; $('instBox').classList.toggle('oculto', !d.hayInst); if (d.hayInst && !$('insts').children.length) filaInst('', 1); } guardarB(); });
    let filaInst = () => {};
    if (p === 4) {
      const insts = $('insts');
      filaInst = (n, c) => { const r = document.createElement('div'); r.className = 'dos inst'; r.innerHTML = '<div class="campo"><input class="in" list="instLista" placeholder="Institución" value="' + esc(n || '') + '"></div><div class="campo"><input class="ic" type="number" min="0" inputmode="numeric" placeholder="Personal" value="' + (c == null ? 1 : c) + '"></div><button class="quitar" aria-label="Quitar">×</button>'; r.querySelector('.quitar').onclick = () => { r.remove(); leerP(); }; insts.appendChild(r); };
      d.insts.forEach(i => filaInst(i.n, i.c)); $('bInst').onclick = () => filaInst('', 1);
    }
    const leerP = () => {
      if (p === 1) { d.hIni = val('tIni'); d.hFin = val('tFin'); }
      if (p === 3) d.pnp = d.hayPnp ? num('tPnp') : 0;
      if (p === 4) d.insts = d.hayInst ? [...document.querySelectorAll('.inst')].map(r => ({ n: r.querySelector('.in').value.trim(), c: Math.max(0, parseInt(r.querySelector('.ic').value, 10) || 0) })).filter(x => x.n) : [];
      guardarB();
    };
    app.querySelector('main').addEventListener('input', leerP);
    if (p === 2) {
      const pintarRes = () => {
        const q = $('tBus').value.trim().toLowerCase(), ya = new Set(d.personal.map(x => x.su));
        const lista = (leer('inspectores') || []).filter(i => i.su !== usuario.su && !ya.has(i.su)).sort(porApellido)
          .filter(i => !q || (i.nombres + ' ' + i.apellidos + ' ' + i.su).toLowerCase().indexOf(q) >= 0);
        $('tRes').innerHTML = lista.length ? lista.slice(0, q ? 20 : 8).map(i => '<button class="res" data-add="' + esc(i.su) + '"><span><b>' + esc(i.apellidos + ', ' + i.nombres) + '</b><small>Código ' + esc(i.su) + '</small></span>' + ico('persona_mas', 20) + '</button>').join('')
          : '<p class="ayuda">' + ((leer('inspectores') || []).length ? 'No hay más inspectores con ese nombre.' : navigator.onLine ? 'Cargando inspectores…' : 'Sin señal: la lista se descargará cuando tengas internet.') + '</p>';
        $('tRes').querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const i = (leer('inspectores') || []).find(x => x.su === b.dataset.add); d.personal.push({ su: i.su, nombre: i.nombres + ' ' + i.apellidos }); d.personal.sort(porApellido2); guardarB(); V['ter-inicio'](2); });
      };
      $('tBus').oninput = pintarRes; pintarRes();
      bajarBases().then(() => { if ($('tRes')) pintarRes(); });
      app.querySelectorAll('[data-quita]').forEach(b => b.onclick = () => { d.personal = d.personal.filter(x => x.su !== b.dataset.quita); guardarB(); V['ter-inicio'](2); });
      app.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => { const x = d.personal.find(y => y.su === b.dataset.inv); window.open('https://wa.me/?text=' + encodeURIComponent('Hola ' + x.nombre.split(' ')[0] + ', te invito a usar InspectApp para registrar tus intervenciones en Terminales. Entra aquí y toca "Crear usuario": ' + location.href.split('#')[0]), '_blank'); });
      $('bSinApp').onclick = () => ventana('<h3>Agregar inspector sin app</h3><p class="ayuda">Podrás registrar sus intervenciones a su nombre.</p>' + campo('sNom', 'Nombre completo', '<input id="sNom">') +
        '<label for="sSU">Código SU</label><div class="campo"><span class="pre">SU</span><input id="sSU" inputmode="numeric" maxlength="6" placeholder="6 dígitos"></div><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="sOk">Agregar</button></div>', v => {
        v.querySelector('#sOk').onclick = () => {
          const n = v.querySelector('#sNom').value.trim().replace(/\s+/g, ' '), su = v.querySelector('#sSU').value.replace(/\D/g, '');
          if (!n || su.length !== 6) return toast('Escribe el nombre completo y los 6 dígitos del código SU.');
          if (d.personal.some(x => x.su === 'SU' + su)) return toast('Ese código ya está en tu personal.');
          d.personal.push({ su: 'SU' + su, nombre: n, sinApp: true }); d.personal.sort(porApellido2); guardarB(); v.remove(); V['ter-inicio'](2);
        };
      });
    }
    if (p === 1 && !leer('cronograma')) bajarBases().then(() => { if (cronoHoy() && location.hash.indexOf('#ter-inicio') === 0 && !$('tCrono')) { leerP(); V['ter-inicio'](1); } });
    if ($('bAnt')) $('bAnt').onclick = () => { leerP(); ir('ter-inicio/' + (p - 1)); };
    $('bSig').onclick = () => {
      leerP();
      if (p === 1) { campoErr('tIni', d.hIni ? '' : 'Escribe la hora de inicio.'); campoErr('tFin', d.hFin ? '' : 'Escribe la hora de término.'); if (!d.hIni || !d.hFin) return;
        if (cronoHoy() && !d.crono) return toast('Elige cercanos, lejanos o todos.'); }
      if (p === 3 && d.hayPnp && !d.pnp) return campoErr('tPnp', 'Escribe cuántos efectivos hay.');
      if (p < 4) return ir('ter-inicio/' + (p + 1));
      if (d.hayInst && !d.insts.length) return toast('Escribe al menos una institución o marca "No".');
      const tt = turno();
      const fin = { fecha: tt.dia, hIni: d.hIni, hFin: d.hFin, crono: d.crono || '', pnp: d.hayPnp ? d.pnp : 0, insts: d.hayInst ? d.insts : [], personal: d.personal.map(x => { const o = { su: x.su, nombre: x.nombre }; if (x.sinApp) o.sinApp = true; return o; }),
        resp: { su: usuario.su, nombre: nombreCompleto(usuario), tel: usuario.telefono } };
      if (!fin.hIni || !fin.hFin) return ir('ter-inicio/1');
      tt.inicio = fin; tt.inicioBorrador = null; tt.inicioEnviado = false; guardarTurno(tt);
      ir('ter-vista/inicial');
    };
  };
  function enviarInicio() {
    const tt = turno(), d = tt.inicio; if (!d) return;
    const abrirGrupo = d.personal.length > 0 || esResponsable();
    if (abrirGrupo) tt.grupoPendiente = true;
    tt.inicioEnviado = true; guardarTurno(tt);
    enviarWhatsApp('Terminales', 'Reporte de inicio', textoInicio(d));
    if (abrirGrupo) syncGrupo();
  }

  const listaZona = z => { const c = cronoHoy(); if (!c) return ''; const l = [...new Set(filasCrono(z).map(f => f.razon))]; return l.length ? 'Terminales: ' + l.join(', ') + '.' : ''; };
  // ---------- Cronograma de terminales (lo envía la UD; el administrador lo edita) ----------
  const ZONA_TXT = { cercanos: 'Terminales cercanos', lejanos: 'Terminales lejanos', todos: 'Todos los terminales' };
  const isoDe = f => String(f || '').split('/').reverse().join('');
  function cronoHoy() {
    const c = leer('cronograma'); if (!c || !(c.filas || []).length) return null;
    const hoy = isoDe(hoyTxt());
    if (c.inicio && hoy < isoDe(c.inicio)) return null;
    if (c.fin && hoy > isoDe(c.fin)) return null;
    return c;
  }
  // Zona elegida para el turno: la del responsable (grupo) o la propia
  function zonaTurno() {
    const g = miGrupo();
    if (g && g.miEstado === 'en_grupo') return g.crono || '';
    const t = turno(); return (t.inicio && t.inicio.crono) || (t.inicioBorrador && t.inicioBorrador.crono) || '';
  }
  function filasCrono(zona, hIni, hFin) {
    const c = cronoHoy(); if (!c || !zona) return [];
    return c.filas.filter(f => zona === 'todos' || (zona === 'cercanos' ? f.zona === 'cercano' : f.zona !== 'cercano'))
      .filter(f => !hIni || !hFin || hFin <= hIni || (f.hasta > hIni && f.desde < hFin));
  }
  const marcasCrono = () => { const g = miGrupo(); return Object.assign({}, (g && g.marcas) || {}, turno().cronoMarcas || {}); };
  function vehiculosCrono() {
    const g = miGrupo(), t = turno(), mios = vivos(t.vehiculos);
    if (g && g.soyResponsable) return mios.concat(intervsGrupo());
    if (g && g.miEstado === 'en_grupo') return mios.concat(g.horasEmp || []);
    return mios;
  }
  function estadoCrono(filas) {
    const ahora = horaTxt(), veh = vehiculosCrono(), marcas = marcasCrono();
    return filas.map(f => {
      const n = veh.filter(x => x.hora && x.hora >= f.desde && x.hora < f.hasta && mismaRazon(x.razon, f.razon)).length;
      const m = marcas[f.desde];
      const est = n ? 'cumplido' : m ? 'sinveh' : ahora >= f.desde && ahora < f.hasta ? 'ahora' : ahora < f.desde ? 'pendiente' : 'sinreg';
      return Object.assign({}, f, { n, marca: m, est, actual: ahora >= f.desde && ahora < f.hasta });
    });
  }
  const EST_CRONO = { cumplido: ['ok', 'Cumplido'], sinveh: ['info', 'Sin vehículos'], ahora: ['pend', 'Ahora'], pendiente: ['off', 'Pendiente'], sinreg: ['err', 'Sin registro'] };
  function tarjetaCrono() {
    const z = zonaTurno(), t = turno(), g = miGrupo();
    if (!cronoHoy()) return '';
    const ini = (t.inicio && t.inicio.hIni) || '', fin = (t.inicio && t.inicio.hFin) || '';
    if (!z) return '<a class="card grande" href="#ter-crono"><div class="gt"><span class="gi">' + ico('ruta', 26) + '</span><span class="tag pend">Elige la zona</span></div><div class="gb"><div><b>Cronograma de terminales</b><small>' + (g && g.miEstado === 'en_grupo' ? 'El responsable aún no elige cercanos, lejanos o todos.' : 'Elige cercanos, lejanos o todos en el reporte inicial.') + '</small></div></div></a>';
    const e = estadoCrono(filasCrono(z, ini, fin)), act = e.find(x => x.actual), sig = e.find(x => x.desde > horaTxt());
    const ok = e.filter(x => x.est === 'cumplido' || x.est === 'sinveh').length;
    return '<a class="card grande crono-c" href="#ter-crono"><div class="gt"><span class="gi">' + ico('ruta', 26) + '</span><span class="tag info">' + ZONA_TXT[z] + '</span></div>' +
      '<div class="gb"><div><b>Cronograma de terminales</b><small>' + (act ? 'Ahora: ' + esc(act.razon) + ' · ' + esc(act.desde) + ' a ' + esc(act.hasta) + ' horas' : 'Ahora no toca ningún terminal') + '</small>' +
      (sig ? '<small>Sigue: ' + esc(sig.razon) + ' · ' + esc(sig.desde) + ' horas</small>' : '') + '</div><span class="gn">' + p2(ok) + '/' + p2(e.length) + '</span></div></a>';
  }
  // El cronograma se actualiza una vez por sesión al abrir Terminales (el administrador puede cambiarlo)
  let cronoBajado = false;
  function refrescarCrono(alCambiar) {
    if (cronoBajado) return; cronoBajado = true;
    const antes = JSON.stringify(leer('cronograma'));
    bajarBases().then(() => { if (JSON.stringify(leer('cronograma')) !== antes) alCambiar(); });
  }
  V['ter-crono'] = function () {
    refrescarCrono(() => { if (location.hash === '#ter-crono') V['ter-crono'](); });
    const c = cronoHoy(), z = zonaTurno(), t = turno(), g = miGrupo(), miembro = g && g.miEstado === 'en_grupo';
    const ini = (t.inicio && t.inicio.hIni) || '', fin = (t.inicio && t.inicio.hFin) || '';
    let cuerpo;
    if (!c) cuerpo = '<div class="card" style="text-align:center"><p>No hay un cronograma vigente hoy.</p></div>';
    else if (!z) cuerpo = '<div class="card" style="text-align:center"><p>' + (miembro ? 'El responsable aún no elige cercanos, lejanos o todos.' : 'Primero elige cercanos, lejanos o todos en el reporte inicial.') + '</p>' + (miembro ? '' : '<button class="btn" data-ir="ter-inicio">Ir al reporte inicial</button>') + '</div>';
    else {
      const e = estadoCrono(filasCrono(z, ini, fin));
      cuerpo = '<div class="aviso info chico">' + ico('ruta', 20) + '<span><b>' + ZONA_TXT[z] + '</b> · Vigente del ' + esc(c.inicio) + ' al ' + esc(c.fin) + '. Es una guía: puedes reportar vehículos de cualquier terminal.</span></div>' +
        (e.length ? e.map(f => '<div class="card crono' + (f.actual ? ' actual' : '') + '"><div class="u-head"><div><b>' + esc(f.desde) + ' a ' + esc(f.hasta) + ' horas</b><div class="u-sub">' + esc(f.razon) + '</div><div class="u-sub">' + esc(f.direccion) + '</div></div><span class="tag ' + EST_CRONO[f.est][0] + '">' + EST_CRONO[f.est][1] + (f.n ? ' · ' + f.n : '') + '</span></div>' +
          (f.marca ? '<p class="ayuda" style="margin:8px 0 0">Motivo: ' + esc(f.marca.motivo) + (f.marca.por ? ' · ' + esc(f.marca.por) : '') + (f.marca.hora ? ' · ' + esc(f.marca.hora) + ' horas' : '') + '</p><button class="link" data-quitam="' + esc(f.desde) + '">Quitar marca</button>' : '') +
          (!f.n && !f.marca && (f.est === 'ahora' || f.est === 'sinreg') ? '<button class="btn sec chico" data-sinveh="' + esc(f.desde) + '" style="margin-top:10px">Sin vehículos</button>' : '') + '</div>').join('')
          : '<div class="card" style="text-align:center"><p>No hay terminales de esta zona dentro del horario de tu turno.</p></div>');
    }
    app.innerHTML = top('Cronograma', 'Terminales · ' + fechaLarga(t.dia), 'terminales') + '<main>' + cuerpo + '</main>' + nav('inicio');
    const marcar = async (clave, motivo, borrar) => {
      const tt = turno(); tt.cronoMarcas = tt.cronoMarcas || {};
      if (borrar) delete tt.cronoMarcas[clave]; else tt.cronoMarcas[clave] = { motivo, por: nombreCompleto(usuario), hora: horaTxt(), sync: false };
      guardarTurno(tt);
      if (miGrupo() && navigator.onLine && CFG.API_URL) {
        try { const r = await api('cronoMarcar', { token, clave, motivo, borrar: !!borrar }); guardar('ter_grupo', r.grupo); const t2 = turno(); if (t2.cronoMarcas) delete t2.cronoMarcas[clave]; guardarTurno(t2); }
        catch (e) { toast(e.message); }
      }
    };
    app.querySelectorAll('[data-sinveh]').forEach(b => b.onclick = () => ventana('<h3>Sin vehículos</h3><p class="ayuda">Escribe el motivo. Quedará como cumplido en el cronograma.</p>' + campo('mMot', 'Motivo', '<textarea id="mMot" rows="3" placeholder="Ejemplo: El terminal estaba cerrado."></textarea>') +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="mOk">Guardar</button></div>', v => {
      v.querySelector('#mOk').onclick = x => { const mot = v.querySelector('#mMot').value.replace(/\s+/g, ' ').trim(); if (!mot) return toast('Escribe el motivo.'); conCarga(x.currentTarget, async () => { await marcar(b.dataset.sinveh, mot); v.remove(); V['ter-crono'](); }); };
    }));
    app.querySelectorAll('[data-quitam]').forEach(b => b.onclick = () => conCarga(b, async () => { await marcar(b.dataset.quitam, '', true); V['ter-crono'](); }));
    if (g) syncGrupo().then(() => { if (location.hash === '#ter-crono' && JSON.stringify(miGrupo()) !== JSON.stringify(g) && !document.querySelector('.velo')) V['ter-crono'](); });
  };

  // ---------- Reporte de término ----------
  V['ter-termino'] = function () {
    if (esMiembro()) return ir('terminales');
    const t = turno(), g = miGrupo(), v = vivos(t.vehiculos).concat(intervsGrupo()), ini = t.inicio;
    if (!ini) {
      app.innerHTML = top('Reporte de término', 'Terminales · Cierre', 'terminales') + '<main><div class="card" style="text-align:center"><h2>Primero haz el reporte inicial</h2><p>El término usa las horas y el personal del reporte inicial.</p><button class="btn" data-ir="ter-inicio">Ir al reporte inicial</button></div></main>' + nav('inicio');
      return;
    }
    const pend = vivos(t.vehiculos).filter(x => !x.enviado).length;
    const faltanG = g && g.soyResponsable ? g.miembros.reduce((s, m) => s + (m.pendientes || 0), 0) : 0;
    const invitados = g && g.soyResponsable ? g.miembros.filter(m => m.estado === 'invitado').length : 0;
    if (g && g.soyResponsable && location.hash === '#ter-termino' && !V['ter-termino']._sync) { V['ter-termino']._sync = true; syncGrupo().then(() => { if (location.hash === '#ter-termino' && JSON.stringify(miGrupo()) !== JSON.stringify(g)) V['ter-termino'](); V['ter-termino']._sync = false; }); }
    const o = cierreDe(t); if (o.hayInst == null) o.hayInst = !!o.instNueva; if (o.hayObs == null) o.hayObs = o.extra.length > 0;
    const k = kpiTurno(v);
    app.innerHTML = top('Reporte de término', 'Terminales · Cierre', 'terminales') + '<main class="con-pie">' +
      (pend ? '<div class="aviso pend chico">Tienes ' + pend + ' vehículo(s) pendiente(s) de enviar. Igual se suman en el término.</div>' : '') +
      (faltanG ? '<div class="aviso pend chico">Faltan sincronizar ' + faltanG + ' intervención(es) de tu personal. Pídeles que abran la app con señal antes de enviar el término.</div>' : '') +
      (invitados ? '<div class="aviso info chico">' + invitados + ' inspector(es) aún no aceptan la invitación a tu grupo.</div>' : '') +
      '<section class="card"><label for="kFin">Hora de término</label><div class="campo"><input id="kFin" type="time" value="' + esc(o.hFin || ini.hFin) + '"></div></section>' +
      '<section class="card preguntas">' +
      siNo('kInstSN', '¿Llegó otra institución?', o.hayInst) + '<div id="kInstBox"' + (o.hayInst ? '' : ' class="oculto"') + '><div class="campo"><input id="kInst" placeholder="Ejemplo: Fiscalía (02)" value="' + esc(o.instNueva) + '"></div></div>' +
      siNo('kAccSN', '¿Hubo accidentes de tránsito?', o.accidente) + '<div id="kAccBox"' + (o.accidente ? '' : ' class="oculto"') + '><div class="campo"><textarea id="kAccTxt" rows="3" placeholder="Describe el accidente">' + esc(o.accTxt) + '</textarea></div></div>' +
      siNo('kTodoSN', '¿Todo se registró en el sistema de actas?', o.todoReg) + '<div id="kNo"' + (o.todoReg ? ' class="oculto"' : '') + '><div class="tres"><div>' + campo('kR1', 'IC en App', '<input id="kR1" type="number" min="0" value="' + o.r1 + '">', null, true) + '</div><div>' + campo('kR2', 'Falla de App', '<input id="kR2" type="number" min="0" value="' + o.r2 + '">', null, true) + '</div><div>' + campo('kR3', 'Falta de celular', '<input id="kR3" type="number" min="0" value="' + o.r3 + '">', null, true) + '</div></div></div>' +
      siNo('kObsSN', '¿Hay otra observación?', o.hayObs) + '<div id="kObsBox"' + (o.hayObs ? '' : ' class="oculto"') + '><div class="campo"><textarea id="kExtra" rows="3" placeholder="Una por línea">' + esc(o.extra.join('\n')) + '</textarea></div><p class="ayuda">El texto del celular institucional siempre va primero.</p></div>' +
      '</section>' +
      '<div class="dos"><div class="kpi4"><small>Intervenciones</small><b>' + p2(k.n) + '</b></div><div class="kpi4"><small>Pasajeros</small><b>' + k.pax + '</b></div></div>' +
      '<div class="sec-title">Envía las tres partes</div>' +
      [['Parte 1', 'Resumen'], ['Parte 2', 'Terminales'], ['Parte 3', 'Embarques']].map((x, i) => '<div class="card parte"><div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>' + estado(t.partes.indexOf(i + 1) >= 0) +
        '<div class="dos"><button class="btn sec" data-ver="' + (i + 1) + '">' + ico('ojo', 18) + 'Vista previa</button><button class="btn ok" data-parte="' + (i + 1) + '">' + ico('enviar', 18) + 'Enviar</button></div></div>').join('') +
      '</main>' + pie('<button class="btn peligro" id="bCerrar">' + ico('bandera', 20) + 'Terminar turno</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s);
    const leerO = () => {
      const c = cierreDe(turno());
      c.hFin = val('kFin') || ini.hFin; c.instNueva = o.hayInst ? val('kInst') : ''; c.hayInst = o.hayInst;
      c.accidente = o.accidente; c.accTxt = val('kAccTxt'); c.todoReg = o.todoReg; c.r1 = num('kR1'); c.r2 = num('kR2'); c.r3 = num('kR3');
      c.hayObs = o.hayObs; c.extra = o.hayObs ? val('kExtra').split('\n').map(s => s.trim()).filter(Boolean) : [];
      const tt = turno(); tt.cierre = c; guardarTurno(tt); return c;
    };
    enlazarSeg(app, (n, x) => {
      const si = x === 'si';
      if (n === 'kInstSN') { o.hayInst = si; $('kInstBox').classList.toggle('oculto', !si); }
      if (n === 'kAccSN') { o.accidente = si; $('kAccBox').classList.toggle('oculto', !si); }
      if (n === 'kTodoSN') { o.todoReg = si; $('kNo').classList.toggle('oculto', si); }
      if (n === 'kObsSN') { o.hayObs = si; $('kObsBox').classList.toggle('oculto', !si); }
      leerO();
    });
    app.querySelector('main').addEventListener('input', leerO); leerO();
    app.querySelectorAll('[data-ver]').forEach(b => b.onclick = () => { leerO(); ir('ter-vista/termino-' + b.dataset.ver); });
    app.querySelectorAll('[data-parte]').forEach(b => b.onclick = () => {
      const c = leerO(), i = Number(b.dataset.parte), tt = turno();
      if (tt.partes.indexOf(i) < 0) tt.partes.push(i); guardarTurno(tt);
      enviarWhatsApp('Terminales', 'Reporte de término · parte ' + i, textosTermino(ini, v, c)[i - 1]);
      b.closest('.card').querySelector('.tag').outerHTML = estado(true);
    });
    $('bCerrar').onclick = () => {
      const faltan = [1, 2, 3].filter(i => turno().partes.indexOf(i) < 0);
      ventana('<h3>¿Terminar el turno?</h3><p class="ayuda">' + (faltan.length ? '<b>Aún no envías la parte ' + faltan.join(' y ') + '.</b> ' : '') + 'Se borrarán los datos del turno de este celular. El historial se conserva.</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="bSi">Terminar</button></div>', w => {
        w.querySelector('#bSi').onclick = () => {
          if (esResponsable() && navigator.onLine && CFG.API_URL) api('grupoCerrar', { token }).catch(() => {});
          guardar('ter_turno', null); guardar('ter_grupo', null); guardar('dup_ok', null); setBorrador(null); w.remove(); toast('Turno terminado. El historial se conserva.'); ir('terminales');
        };
      });
    };
  };

  // ======================================================================
  // ---------- CEBAF (Internacional) ----------
  // ======================================================================
  const CEB_LUGAR = 'PE-1N PANAMERICANA NORTE KM. 1293 - CEBAF';
  const CEB_IC = [['ttmC', 'IC TTM CARGA'], ['ttp', 'IC TTP'], ['mat', 'IC TTMATPEL'], ['ttmV', 'IC TTM VACIO'], ['ttpV', 'IC TTP VACIO'], ['matV', 'IC TTMATPEL VACIO']];
  const CEB_AC = [['acTtp', 'AC TTP'], ['acTtm', 'AC TTM']];
  const CEB_ALL = CEB_IC.concat(CEB_AC);
  // El turno de CEBAF puede pasar la medianoche: dura hasta que se termina o 30 horas desde que empezó
  function cebTurno() {
    let t = leer('ceb_turno');
    if (t && Date.now() - (t.creado || 0) > 30 * 3600000) { t = null; guardar('ceb_turno', null); }
    return t || { creado: Date.now(), dia: hoyTxt(), inicio: null, inicioEnviado: false, horas: [], partes: [], cierre: null, rec: { on: false, modo: 'hora' } };
  }
  const guardarCeb = t => { if (!t.creado) t.creado = Date.now(); guardar('ceb_turno', t); };
  const sumaCeb = (h, k) => h.reduce((s, x) => s + (Number(x.q[k]) || 0), 0);
  const totalCorte = q => CEB_ALL.reduce((s, x) => s + (Number(q[x[0]]) || 0), 0);
  // Detalle de lo que un inspector registró en un corte del grupo
  function detalleCorte(a) {
    ventana('<h3>Corte de ' + esc(a.desde) + ' a ' + esc(a.hasta) + ' horas</h3>' + (a.resp ? '<p class="ayuda">Grupo de ' + esc(a.resp) + '</p>' : '') + (a.nombre ? '<p class="ayuda">Enviado por <b>' + esc(a.nombre) + '</b></p>' : '') +
      '<div class="sec-title">' + (a.nombre ? 'Intervenciones' : 'Mis intervenciones') + '</div>' + CEB_IC.map(x => '<div class="fila-det"><span>' + x[1] + '</span><b>' + p2(Number(a.q[x[0]]) || 0) + '</b></div>').join('') +
      '<div class="sec-title">Actas de control</div>' + CEB_AC.map(x => '<div class="fila-det"><span>' + x[1] + '</span><b>' + p2(Number(a.q[x[0]]) || 0) + '</b></div>').join('') +
      '<div class="fila-det total"><span>Total</span><b>' + p2(totalCorte(a.q)) + '</b></div>' + (a.nombre ? '' : '<p class="ayuda">' + (a.sync ? 'Enviado al responsable.' : 'Aún no llega al responsable: se envía al tener señal.') + '</p>') + '<button class="btn sec" data-cerrar>Cerrar</button>');
  }
  const listaMisCortes = (lista, id) => lista.slice().reverse().map((a, i) => '<button class="card corte toca" data-' + id + '="' + (lista.length - 1 - i) + '"><b>' + esc(a.desde) + ' a ' + esc(a.hasta) + ' horas</b><span>' + p2(totalCorte(a.q)) + (a.sync ? ' · Enviado' : ' · Por enviar') + ' ' + ico('flecha', 16) + '</span></button>').join('');
  // Frecuencia fija del reporte por hora (minutos); el responsable la elige y la puede cambiar en el turno
  const FRECS = [[30, '30 min'], [60, '1 h'], [120, '2 h'], [180, '3 h'], [240, '4 h']];
  const frecTxt = m => m === 30 ? 'cada 30 minutos' : m === 60 ? 'cada hora' : 'cada ' + (m / 60) + ' horas';
  const sumaMin = (hm, min) => { const [h, m] = hm.split(':').map(Number); const t = ((h * 60 + m + min) % 1440 + 1440) % 1440; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); };
  const frecDe = t => Number((t.inicio && t.inicio.frec) || 60);
  function corteSiguiente(t) {
    const ult = t.horas[t.horas.length - 1];
    if (t.corteManual) return { desde: t.corteManual.desde, hasta: t.corteManual.hasta };
    const desde = ult ? ult.hasta : (t.inicio ? t.inicio.hIni : horaTxt().slice(0, 3) + '00');
    return { desde, hasta: sumaMin(desde, frecDe(t)) };
  }
  // Corte que le toca a este celular: el del responsable o el que pidió el responsable del grupo
  function corteActual() {
    const g = cebGrupo();
    if (g && g.miEstado === 'en_grupo' && !g.soyResponsable) {
      if (!g.corte) return null;
      const ya = (cebTurno().aportes || []).some(a => a.desde === g.corte.desde && a.hasta === g.corte.hasta && a.sync);
      return ya ? null : Object.assign({ miembro: true }, g.corte);
    }
    const t = leer('ceb_turno'); if (!t || !t.inicioEnviado || (t.partes || []).length) return null;
    return corteSiguiente(t);
  }
  // Aviso 3 minutos antes del corte: banner grande, sonido, vibración y notificación del celular
  const minDe = hm => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  function estadoCorte() {
    const c = corteActual(); if (!c) return null;
    const ahora = new Date(), n = ahora.getHours() * 60 + ahora.getMinutes(), fin = minDe(c.hasta);
    const falta = (fin - n + 1440) % 1440, paso = (n - fin + 1440) % 1440;
    if (falta > 0 && falta <= 3) return Object.assign({ falta }, c);
    if (paso <= 120) return Object.assign({ falta: 0 }, c);
    return null;
  }
  function sonar() {
    try { navigator.vibrate && navigator.vibrate([400, 200, 400, 200, 400]); } catch (e) { }
    try {
      const A = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.45, 0.9].forEach(t0 => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(A.destination); o.start(A.currentTime + t0); o.stop(A.currentTime + t0 + 0.3); });
    } catch (e) { }
  }
  function avisoCorte() {
    document.querySelectorAll('.aviso-corte').forEach(x => x.remove());
    const c = estadoCorte(); if (!c) return;
    const clave = c.desde + '-' + c.hasta;
    if (leer('ceb_avisado') !== clave) {
      guardar('ceb_avisado', clave); sonar();
      const txt = c.falta ? 'Faltan ' + c.falta + ' minuto(s) para el corte de ' + c.desde + ' a ' + c.hasta + ' horas.' : 'Ya toca el corte de ' + c.desde + ' a ' + c.hasta + ' horas.';
      if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification('CEBAF · Reporte por hora', { body: txt, tag: 'corte-ceb', renotify: true, requireInteraction: true, vibrate: [400, 200, 400] })).catch(() => {});
    }
    if (location.hash === '#ceb-hora' || (c.miembro && /^#(cebaf)?$/.test(location.hash) && document.getElementById('mEnv'))) return;
    const main = document.querySelector('main'); if (!main) return;
    const d = document.createElement('a'); d.className = 'aviso-corte'; d.href = c.miembro ? '#cebaf' : '#ceb-hora';
    d.innerHTML = ico('campana', 28) + '<span><b>' + (c.falta ? 'En ' + c.falta + ' minuto(s) toca el reporte por hora' : 'Toca enviar el reporte por hora de CEBAF') + '</b><small>Corte de ' + c.desde + ' a ' + c.hasta + ' horas. Toca aquí para ' + (c.miembro ? 'enviar tus cantidades.' : 'llenarlo.') + '</small></span>';
    main.prepend(d);
  }
  setInterval(avisoCorte, 15000);
  const botonAvisos = () => 'Notification' in window && Notification.permission === 'default' ? '<button class="btn sec chico" id="bAvisos" style="margin-top:10px">' + ico('campana', 18) + 'Activar avisos del celular</button>' : '';
  function enlazarAvisos() { const b = document.getElementById('bAvisos'); if (b) b.onclick = () => Notification.requestPermission().then(r => { toast(r === 'granted' ? 'Avisos activados.' : 'No se activaron los avisos.'); b.remove(); }); }

  // Conteo: cada categoría es una fila; al tocarla crece y se vuelve la ventana para contar, y al cerrar vuelve a su sitio
  const filaConteo = (k, l, v) => '<button type="button" class="cuenta" data-cuenta="' + k + '"><span>' + l + '</span>' + cifra(v) + '</button><input id="q_' + k + '" type="hidden" value="' + (v || 0) + '">';
  function enlazarConteo(raiz, alCambiar) { raiz.querySelectorAll('[data-cuenta]').forEach(b => b.onclick = () => abrirConteo(raiz, b, alCambiar)); }
  function abrirConteo(raiz, fila, alCambiar) {
    if (document.querySelector('.velo')) return;
    const filas = [...raiz.querySelectorAll('[data-cuenta]')].filter(x => x.offsetParent), nombre = f => f.querySelector('span').firstChild.textContent;
    const v = document.createElement('div'); v.className = 'velo conteo';
    v.innerHTML = '<div class="fondo"></div><div class="det"><div class="det-in" role="dialog" aria-modal="true"><div class="u-head"><h3></h3><small class="det-tot"></small></div>' +
      '<label class="gran">' + cifra(0) + '<input type="number" min="0" max="999" inputmode="numeric" aria-label="Escribir la cantidad"></label><p class="ayuda det-ay"></p>' +
      '<div class="mm"><button type="button" data-d="-1" aria-label="Menos">−</button><button type="button" data-d="1" aria-label="Más">+</button></div>' +
      '<div class="btn-row"><button type="button" class="btn sec" id="cnListo">Listo</button><button type="button" class="btn" id="cnSig"></button></div></div></div>';
    document.body.appendChild(v);
    const $ = s => v.querySelector(s), det = $('.det'), dentro = $('.det-in'), fondo = $('.fondo'), gran = $('.gran'), inp = $('.gran input'), oculto = () => document.getElementById('q_' + fila.dataset.cuenta);
    const pintar = () => {
      const n = Number(oculto().value) || 0, grp = fila.querySelector('.grp'), sig = filas[filas.indexOf(fila) + 1], tot = raiz.querySelector('.total-azul .od');
      $('h3').textContent = nombre(fila); ponerCifra(gran, n); if (document.activeElement !== inp) inp.value = n;
      $('.det-tot').textContent = tot ? 'Total ' + p2(tot.getAttribute('aria-label')) : '';
      $('.det-ay').textContent = (grp && grp.textContent) || 'Toca el número para escribirlo.';
      $('#cnSig').classList.toggle('oculto', !sig); if (sig) $('#cnSig').textContent = 'Sigue ' + nombre(sig);
    };
    const poner = n => { n = Math.min(999, Math.max(0, n || 0)); oculto().value = n; ponerCifra(fila, n); alCambiar(); pintar(); };
    v.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { poner((Number(oculto().value) || 0) + Number(b.dataset.d)); try { navigator.vibrate && navigator.vibrate(10); } catch (e) { } });
    inp.onfocus = () => { gran.classList.add('escr'); inp.select(); };
    inp.onblur = () => { gran.classList.remove('escr'); pintar(); };
    inp.oninput = () => poner(parseInt(inp.value, 10));
    inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
    // La forma va del rectángulo de la fila al de la ventana
    const recorte = () => {
      let r = fila.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) { fila.scrollIntoView({ block: 'center' }); r = fila.getBoundingClientRect(); }
      const d = det.getBoundingClientRect();
      return ['inset(' + r.top + 'px ' + (d.right - r.right) + 'px ' + (d.bottom - r.bottom) + 'px ' + (r.left - d.left) + 'px round 20px)', 'inset(' + dentro.offsetTop + 'px 0px 0px 0px round 28px)'];
    };
    let cerrando = false;
    const quitar = () => { removeEventListener('hashchange', quitar); document.removeEventListener('keydown', tecla); v.remove(); };
    const cerrar = async () => {
      if (cerrando) return; cerrando = true; inp.blur();
      if (!fila.isConnected) return quitar();
      const [de, a] = recorte(); det.classList.add('mov');
      mover(dentro, [{ opacity: 1 }, { opacity: 0 }], 130); mover(fondo, [{ opacity: 1 }, { opacity: 0 }], 260); mover(det, [{ clipPath: a, opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: de, opacity: 0 }], 300);
      await esperar(290); quitar(); fila.focus({ preventScroll: true });
      mover(fila, [{ transform: 'scale(.97)' }, { transform: 'none' }], 220, { fill: 'none' });
    };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    $('#cnListo').onclick = cerrar; fondo.onclick = cerrar; addEventListener('hashchange', quitar); document.addEventListener('keydown', tecla);
    $('#cnSig').onclick = () => { fila = filas[filas.indexOf(fila) + 1]; pintar(); mover($('.u-head'), [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], 220); };
    pintar();
    const [de, a] = recorte(); det.classList.add('mov');
    mover(fondo, [{ opacity: 0 }, { opacity: 1 }], 260); mover(dentro, [{ opacity: 0 }, { opacity: 1 }], 180, { delay: 90 });
    const an = mover(det, [{ clipPath: de }, { clipPath: a }], 340); an.onfinish = () => { if (!cerrando) { det.classList.remove('mov'); an.cancel(); } };
    $('[data-d="1"]').focus({ preventScroll: true });
  }

  // ---------- CEBAF: grupo operativo ----------
  // El responsable fija el rango del corte; cada inspector del grupo llena sus cantidades y las envía a la app
  // del responsable, que suma todo y envía el reporte por WhatsApp.
  const cebGrupo = () => { const x = leer('ceb_grupo'); return x && x.g && Date.now() - x.t < 30 * 3600000 ? x.g : null; };
  const guardarCebGrupo = g => guardar('ceb_grupo', g ? { g, t: (leer('ceb_grupo') || {}).t || Date.now() } : null);
  const cebMiembro = () => { const g = cebGrupo(); return g && !g.soyResponsable && (g.miEstado === 'en_grupo' || g.miEstado === 'invitado') ? g : null; };
  const telDe = su => ((leer('inspectores') || []).find(i => i.su === su) || {}).telefono;
  const aportesDe = (g, desde, hasta) => ((g && g.aportes) || []).filter(a => a.desde === desde && a.hasta === hasta && a.su !== usuario.su);
  let cebSync = null, cebOtraVez = false;
  function syncCeb() {
    if (!navigator.onLine || !CFG.API_URL || !token || !usuario || usuario.estado !== 'habilitado') return Promise.resolve(cebGrupo());
    if (cebSync) { cebOtraVez = true; return cebSync.then(() => { if (cebOtraVez) { cebOtraVez = false; return syncCeb(); } return cebGrupo(); }); }
    cebSync = (async () => {
      try {
        let t = cebTurno();
        if (t.grupoPendiente && t.inicio) {
          const r = await api('grupoAbrir', { token, apartado: 'cebaf', miembros: t.inicio.personal.map(x => ({ su: x.su, nombre: x.nombre })) });
          const tt = cebTurno(); tt.grupoPendiente = false; guardarCeb(tt); guardarCebGrupo(r.grupo); avisosGrupo(r.avisos);
        }
        const g0 = cebGrupo(); t = cebTurno();
        const pend = (t.aportes || []).filter(a => !a.sync);
        if (g0 && g0.miEstado === 'en_grupo' && pend.length) {
          const r = await api('cebAporte', { token, aportes: pend.map(a => ({ desde: a.desde, hasta: a.hasta, q: a.q })) });
          const tt = cebTurno(); (tt.aportes || []).forEach(a => { if (pend.some(p => p.desde === a.desde && p.hasta === a.hasta && p.env === a.env)) a.sync = true; }); guardarCeb(tt);
          if (r.grupo) guardarCebGrupo(r.grupo);
        }
        const r = await api('grupoEstado', { token, apartado: 'cebaf' });
        // El grupo terminó: el inspector vuelve a trabajar solo
        if (!r.grupo && g0 && !g0.soyResponsable) { const tt = cebTurno(); tt.misCortes = (tt.misCortes || []).concat((tt.aportes || []).map(a => Object.assign({ resp: g0.nombreResponsable }, a))); tt.aportes = []; guardarCeb(tt); }
        if (!r.grupo && g0 && g0.soyResponsable && t.grupoPendiente) return g0;
        guardarCebGrupo(r.grupo);
        return r.grupo;
      } catch (e) { return cebGrupo(); } finally { cebSync = null; }
    })();
    return cebSync;
  }
  setInterval(() => { if (cebGrupo() || cebTurno().grupoPendiente) syncCeb().then(() => { avisoCorte(); if (/^#(cebaf)?$/.test(location.hash) && cebMiembro() && !document.querySelector('.velo') && !document.activeElement.matches('input')) V.cebaf(); }); }, 60000);

  let invCebAbierta = false;
  function revisarInvitacionCeb() {
    const g = cebGrupo();
    if (!g || g.miEstado !== 'invitado' || invCebAbierta || document.querySelector('.velo')) return;
    invCebAbierta = true;
    ventana('<div class="invit"><span class="ii">' + ico('persona_mas', 34) + '</span><h3>Invitación a grupo operativo</h3><p><b>' + esc(g.nombreResponsable) + '</b> te agregó a su grupo operativo de CEBAF.</p>' +
      '<p class="ayuda">Si aceptas, en cada corte solo llenarás tus cantidades y se las enviarás. El responsable suma todo y envía los reportes por WhatsApp.</p>' +
      '<button class="btn ok" id="gSi">' + ico('ok', 20) + 'Aceptar</button><button class="btn sec" id="gNo">Rechazar</button><p class="ayuda">Si rechazas, trabajarás solo, con tus propios reportes.</p></div>', v => {
      const responder = acepta => conCarga(v.querySelector(acepta ? '#gSi' : '#gNo'), async () => {
        if (acepta && operativoActivo() === 'ter') throw new Error('Primero termina tu operativo de Terminales.');
        const r = await api('grupoResponder', { token, apartado: 'cebaf', grupo: g.id, acepta });
        guardarCebGrupo(r.grupo); v.remove(); invCebAbierta = false;
        toast(acepta ? 'Estás en el grupo de ' + g.nombreResponsable + '.' : 'Trabajarás solo, con tus propios reportes.');
        if (/^#(cebaf|ceb-)/.test(location.hash)) V.cebaf();
      });
      v.querySelector('#gSi').onclick = () => responder(true);
      v.querySelector('#gNo').onclick = () => responder(false);
      v.addEventListener('click', e => { if (e.target === v) invCebAbierta = false; });
    });
  }

  // Pantalla del inspector que está en el grupo de CEBAF
  function vistaMiembroCeb(g) {
    const t = cebTurno(), c = g.corte, yo = (g.miembros || []).find(m => m.su === usuario.su) || {};
    t.aportes = t.aportes || [];
    const mio = c ? t.aportes.find(a => a.desde === c.desde && a.hasta === c.hasta) : null;
    const d = t.aporteBorrador && c && t.aporteBorrador.desde === c.desde && t.aporteBorrador.hasta === c.hasta ? t.aporteBorrador : { desde: c && c.desde, hasta: c && c.hasta, q: mio ? Object.assign({}, mio.q) : {}, hayAc: !!(mio && (mio.q.acTtp || mio.q.acTtm)) };
    const pendSync = t.aportes.filter(a => !a.sync).length;
    const fv = leer('ceb_frec_visto'), cambioFrec = fv && g.frec && fv !== g.frec;
    if (!fv && g.frec) guardar('ceb_frec_visto', g.frec);
    app.innerHTML = '<div class="continuo"><header class="top"><button class="back" data-ir="internacional" aria-label="Volver">' + ico('atras') + '</button><div class="tt"><h1>CEBAF · Grupo operativo</h1><small>Responsable: ' + esc(g.nombreResponsable) + '</small></div>' + redPill() + '</header><main class="con-pie">' +
      (cambioFrec ? '<div class="aviso info recordar" id="mFrec">' + ico('reloj', 22) + '<span>' + esc(g.nombreResponsable) + ' cambió la frecuencia: ahora el reporte es <b>' + frecTxt(g.frec) + '</b>. Toca para cerrar.</span></div>' : '') +
      (yo.recordar && c && !(mio && mio.sync) ? '<div class="aviso pend recordar">' + ico('campana', 22) + '<span><b>' + esc(g.nombreResponsable) + '</b> te recuerda enviar tus cantidades del corte de ' + esc(c.desde) + ' a ' + esc(c.hasta) + ' horas.</span></div>' : '') +
      (g.miEstado === 'invitado' ? '<div class="card" style="text-align:center"><p>Tienes una invitación al grupo de <b>' + esc(g.nombreResponsable) + '</b>.</p><button class="btn" id="mInv">Ver invitación</button></div></main>' + nav('inicio') + '</div>' :
      (!c ? '<div class="card" style="text-align:center"><h2>Esperando el rango del corte</h2><p class="ayuda">Cuando el responsable fije el rango, aquí llenarás tus cantidades.</p><button class="btn sec" id="mAct">Actualizar</button></div>' :
        '<div class="total-azul"><div><b>Corte de ' + esc(c.desde) + ' a ' + esc(c.hasta) + ' horas</b><small>Frecuencia: ' + frecTxt(g.frec || 60) + '</small><small>' + (mio ? (mio.sync ? 'Ya enviado al responsable · puedes corregirlo' : 'Guardado · se envía al tener señal') : 'Llena tus cantidades de este rango') + '</small></div><span id="mTot">' + cifra(0) + '</span></div>' +
        '<section class="card"><div class="u-head"><h2>Mis intervenciones</h2><span class="tag ok">' + p2(CEB_IC.length) + '</span></div><div class="cuentas">' + CEB_IC.map(x => filaConteo(x[0], x[1], d.q[x[0]])).join('') + '</div></section>' +
        '<section class="card"><h2>Actas de control</h2><p class="ayuda">¿Cuenta con actas de control?</p>' + seg('mAcSN', [['si', 'Sí'], ['no', 'No']], d.hayAc ? 'si' : 'no') +
        '<div id="mAcBox" class="cuentas' + (d.hayAc ? '' : ' oculto') + '" style="margin-top:12px">' + CEB_AC.map(x => filaConteo(x[0], x[1], d.q[x[0]])).join('') + '</div></section>') +
      (t.aportes.length ? '<div class="sec-title">Mis cortes enviados (' + t.aportes.length + ') · toca para ver el detalle</div>' + listaMisCortes(t.aportes, 'ap') : '') +
      (pendSync ? '<p class="ayuda">' + pendSync + ' corte(s) aún no llegan al responsable: se envían solos cuando tengas señal.</p>' : '') +
      '<p class="ayuda" style="text-align:center">El responsable suma las cantidades de todos y envía los reportes por WhatsApp.</p>' + botonAvisos() +
      '<button class="link salir-g" id="bSalirG">Salir del grupo</button></main>' +
      (c ? pie('<button class="btn ok" id="mEnv">' + ico('enviar', 20) + (mio ? 'Enviar corrección' : 'Enviar al responsable') + '</button>', true) : '') + nav('inicio') + '</div>');
    const $ = s => document.getElementById(s);
    if ($('mInv')) $('mInv').onclick = () => { invCebAbierta = false; revisarInvitacionCeb(); };
    if ($('mFrec')) $('mFrec').onclick = () => { guardar('ceb_frec_visto', g.frec); $('mFrec').remove(); };
    enlazarAvisos();
    if ($('bSalirG')) $('bSalirG').onclick = () => salirDelGrupo('ceb', g);
    app.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => detalleCorte(t.aportes[+b.dataset.ap]));
    if ($('mAct')) $('mAct').onclick = e => conCarga(e.currentTarget, async () => { if (!navigator.onLine) throw new Error('Sin señal.'); await syncCeb(); V.cebaf(); });
    if (!c || g.miEstado !== 'en_grupo') return;
    const leerM = () => {
      CEB_ALL.forEach(x => { d.q[x[0]] = Math.max(0, parseInt(($('q_' + x[0]) || {}).value, 10) || 0); });
      if (!d.hayAc) CEB_AC.forEach(x => { d.q[x[0]] = 0; });
      ponerCifra($('mTot'), totalCorte(d.q)); const tt = cebTurno(); tt.aporteBorrador = d; guardarCeb(tt);
    };
    app.querySelector('main').addEventListener('input', leerM); enlazarConteo(app, leerM); leerM();
    enlazarSeg(app, (n, x) => { if (n === 'mAcSN') { d.hayAc = x === 'si'; $('mAcBox').classList.toggle('oculto', !d.hayAc); leerM(); } });
    $('mEnv').onclick = e => conCarga(e.currentTarget, async () => {
      leerM(); const tt = cebTurno(); tt.aportes = (tt.aportes || []).filter(a => !(a.desde === c.desde && a.hasta === c.hasta));
      tt.aportes.push({ desde: c.desde, hasta: c.hasta, q: Object.assign({}, d.q), sync: false, env: Date.now() }); tt.aporteBorrador = null; guardarCeb(tt);
      await syncCeb();
      const ok = (cebTurno().aportes || []).find(a => a.desde === c.desde && a.hasta === c.hasta);
      toast(ok && ok.sync ? 'Tus cantidades llegaron al responsable.' : 'Guardado. Se enviará cuando tengas señal.'); V.cebaf();
    });
  }

  // Lista del personal en el reporte por hora del responsable
  // Botoncitos del personal: punto verde si ya envió, rojo si falta. Al tocar uno se ve lo que envió.
  const nombreCorto = n => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ');
  function personalCorte(g, desde, hasta) {
    const ms = (g.miembros || []);
    if (!ms.length) return '';
    const llegaron = aportesDe(g, desde, hasta);
    const chip = m => {
      const a = llegaron.find(x => x.su === m.su);
      const cls = a ? 'ok' : m.estado === 'en_grupo' ? 'falta' : 'off';
      const sub = a ? p2(totalCorte(a.q)) : m.estado === 'sin_app' ? 'Sin app' : m.estado === 'invitado' ? 'No acepta' : m.estado === 'rechazo' ? 'Rechazó' : m.estado === 'salio' ? 'Salió' : 'Falta';
      return '<button type="button" class="chip-insp ' + cls + '" data-insp="' + esc(m.su) + '"><i></i><span>' + esc(nombreCorto(m.nombre)) + '<small>' + sub + '</small></span></button>';
    };
    const faltan = ms.filter(m => m.estado === 'en_grupo' && !llegaron.some(a => a.su === m.su)).length;
    return '<section class="card"><div class="u-head"><h2>Personal del corte</h2><span class="tag ' + (faltan ? 'pend' : 'ok') + '">' + (faltan ? 'Faltan ' + p2(faltan) : 'Todos enviaron') + '</span></div>' +
      '<div class="chips-insp">' + ms.map(chip).join('') + '</div><p class="ayuda">Verde: ya envió · Rojo: falta. Toca un inspector para ver lo que envió o recordarle. Se actualiza solo cada 30 segundos.</p>' + botonActualizar('hAct') + '</section>';
  }
  function verInspCorte(g, su, desde, hasta, alRecordar) {
    const m = (g.miembros || []).find(x => x.su === su); if (!m) return;
    const a = aportesDe(g, desde, hasta).find(x => x.su === su);
    if (a) return detalleCorte({ desde, hasta, q: a.q, nombre: m.nombre });
    const puedeRec = m.estado !== 'sin_app' && m.estado !== 'rechazo' && m.estado !== 'salio';
    const est = m.estado === 'sin_app' ? 'No tiene la app: suma tú sus cantidades.' : m.estado === 'invitado' ? 'Aún no acepta la invitación al grupo.' : m.estado === 'rechazo' ? 'Rechazó la invitación al grupo.' : m.estado === 'salio' ? 'Salió del grupo.' : 'Aún no envía sus cantidades de este corte.';
    ventana('<h3>' + esc(m.nombre) + '</h3><p>Corte de ' + esc(desde) + ' a ' + esc(hasta) + ' horas.</p><p class="ayuda">' + est + '</p>' +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cerrar</button>' + (puedeRec ? '<button class="btn" id="iRec">' + ico('campana', 18) + (m.recordar ? 'Recordar otra vez' : 'Recordar') + '</button>' : '') + '</div>' + (m.recordar ? '<p class="ayuda">Recordado a las ' + esc(m.recordar) + '.</p>' : ''), w => {
      if (w.querySelector('#iRec')) w.querySelector('#iRec').onclick = e => conCarga(e.currentTarget, async () => { await alRecordar(su); w.remove(); });
    });
  }
  const sumarQ = (propio, aps) => { const q = {}; CEB_ALL.forEach(x => { q[x[0]] = (Number(propio[x[0]]) || 0) + aps.reduce((s, a) => s + (Number(a.q[x[0]]) || 0), 0); }); return q; };

  V.internacional = function () {
    if (!puede('internacional')) return ir('inicio');
    app.innerHTML = top('Internacional', 'Inicio', 'inicio') + '<main>' +
      tarjetaMenu('cebaf', 'mundo', 'CEBAF', 'Inicio, por hora, término y Tenores') + '</main>' + nav('inicio');
  };
  V.cebaf = function () {
    const gm = cebMiembro();
    if (gm) {
      vistaMiembroCeb(gm); revisarInvitacionCeb();
      const f0 = JSON.stringify(gm);
      syncCeb().then(() => { if (location.hash === '#cebaf' && JSON.stringify(cebGrupo()) !== f0 && !document.querySelector('.velo') && !(document.activeElement && document.activeElement.matches('input'))) V.cebaf(); });
      return;
    }
    const t = cebTurno(), h = t.horas, tot = h.reduce((s, x) => s + totalCorte(x.q), 0);
    const card = (ruta, icono, cls, titulo, tag, tagCls, numero, sub, bloq) => '<' + (bloq ? 'div' : 'a href="#' + ruta + '"') + ' class="card grande' + (bloq ? ' bloq' : '') + '"><div class="gt"><span class="gi ' + cls + '">' + ico(icono, 26) + '</span><span class="tag ' + tagCls + '">' + tag + '</span></div>' +
      '<div class="gb"><div><b>' + titulo + '</b><small>' + sub + '</small></div>' + (numero != null ? '<span class="gn">' + numero + '</span>' : bloq ? ico('candado', 22) : '') + '</div></' + (bloq ? 'div' : 'a') + '>';
    app.innerHTML = top('CEBAF', 'Internacional', 'internacional') + '<main>' +
      card('ceb-inicio', 'ok', 'verde', 'Reporte inicial', t.inicioEnviado ? 'Enviado · ' + esc(t.inicio.hIni) + ' horas' : t.inicio ? 'Por enviar' : 'Pendiente', t.inicioEnviado ? 'ok' : 'pend', null, 'Inicio de turno, personal e instituciones') +
      card('ceb-hora', 'reloj', 'azul', 'Reporte por hora', t.inicioEnviado ? 'Activo' : 'Después del inicio', t.inicioEnviado ? 'info' : 'off', p2(tot), 'intervenciones · ' + p2(h.length) + ' cortes hoy') +
      card('ceb-termino', 'reporte', 'naranja', 'Reporte de término', t.partes.length ? 'Enviado' : 'Pendiente', t.partes.length ? 'ok' : 'pend', null, 'Totales sumados, infracciones y cierre') +
      card('', 'reporte', 'naranja', 'Tenores', 'En construcción', 'pend', null, 'Disponible próximamente', true) +
      ((t.misCortes || []).length ? '<div class="sec-title">Mis cortes en el grupo (' + t.misCortes.length + ') · toca para ver el detalle</div>' + listaMisCortes(t.misCortes, 'mc') : '') +
      (cebGrupo() && cebGrupo().soyResponsable ? '<div class="aviso info chico">' + ico('usuarios', 20) + '<span>Grupo operativo: ' + p2(cebGrupo().miembros.length) + ' inspector(es). Sus cantidades llegan al reporte por hora.</span></div>' : '') +
      '</main>' + nav('inicio');
    app.querySelectorAll('[data-mc]').forEach(b => b.onclick = () => detalleCorte(t.misCortes[+b.dataset.mc]));
    const firma = JSON.stringify(cebGrupo());
    syncCeb().then(() => { if (location.hash === '#cebaf' && JSON.stringify(cebGrupo()) !== firma) V.cebaf(); else revisarInvitacionCeb(); });
  };

  // ---------- CEBAF: reporte inicial ----------
  function textoCebInicio(d) {
    const ext = d.insts.map(i => '*' + i.n + ':* ' + p2(i.c));
    const tot = [d.mpz, d.pnpCom, d.pnpCar, d.senasa].concat(d.insts.map(i => i.c)).filter(c => c > 0).length;
    const pol = d.pnpCom + d.pnpCar; let n = 3;
    return '*UD TUMBES INFORMA*\n*Inicio de Operativo de Fiscalización al Transporte Terrestre Internacional de Mercancías y Pasajeros.*\n\n*Fecha de inicio:* ' + d.fIni + '\n*Hora de inicio:* ' + d.hIni + ' horas\n*Fecha de termino:* ' + d.fFin + '\n*Hora de termino:* ' + d.hFin + ' horas\n*Punto de intervención:* ' + CEB_LUGAR + '\n\n' +
      '*Responsable del operativo:*\n . Insp. ' + d.resp.nombre + '\n   Cell Inst: ' + d.resp.tel + '\n\n*Personal Operativo*\n' + [d.resp.nombre].concat(d.personal.map(x => x.nombre)).map(x => ' . Insp. ' + x).join('\n') + '\n\n' +
      '*Instituciones Participantes:* ' + p2(tot) + '\n*Inspector MPZ:* ' + p2(d.mpz) + '\n*PNP Comisaria:* ' + p2(d.pnpCom) + '\n*PNP Carreteras:* ' + p2(d.pnpCar) + '\n*SENASA:* ' + p2(d.senasa) + (ext.length ? '\n' + ext.join('\n') : '') + '\n\n' +
      '*Incidencias al inicio del operativo:*\n(1) El operativo inicio a las ' + d.hIni + ' horas del día ' + d.fIni + ' en Panamericana Norte Km. 1293 - CEBAF PERÚ.\n(2) Se hace uso del celular institucional del inspector en las intervenciones de fiscalización del operativo.\n(3) ' +
      (pol > 0 ? 'Se cuenta con apoyo policial: ' + p2(pol) + ' efectivos (PNP Comisaría: ' + p2(d.pnpCom) + ', PNP Carreteras: ' + p2(d.pnpCar) + ').' : 'No se cuenta con apoyo policial.') + d.incExtra.map(i => '\n(' + (++n) + ') ' + i).join('');
  }
  const fISO = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
  const fDMY = f => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f || ''); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
  V['ceb-inicio'] = function () {
    if (cebMiembro()) return ir('cebaf');
    const t = cebTurno();
    const d = t.inicioBorrador || (t.inicio ? JSON.parse(JSON.stringify(t.inicio)) : { fIni: t.dia, hIni: '', fFin: t.dia, hFin: '', personal: [], hayPers: false, hayPol: false, pnpCom: 0, pnpCar: 0, hayInst: false, mpz: 0, senasa: 0, insts: [], incExtra: [] });
    const guardarB = () => { const tt = cebTurno(); tt.inicioBorrador = d; guardarCeb(tt); };
    const num2 = (id, l, v) => '<div>' + campo(id, l, '<input id="' + id + '" type="number" min="0" inputmode="numeric" value="' + (v || 0) + '">', null, true) + '</div>';
    app.innerHTML = top('Reporte inicial', 'CEBAF · Inicio de turno', 'cebaf') + '<main class="con-pie">' +
      '<section class="card"><h2>1. Horario y lugar</h2><label>Lugar fijo</label><div class="lugar-fijo">' + ico('ruta', 20) + CEB_LUGAR + '</div>' +
      '<div class="dos"><div>' + campo('cFI', 'Fecha de inicio', '<input id="cFI" type="date" value="' + fISO(d.fIni) + '">') + '</div><div>' + campo('cHI', 'Hora de inicio', '<input id="cHI" type="time" value="' + esc(d.hIni) + '">') + '</div></div>' +
      '<div class="dos"><div>' + campo('cFF', 'Fecha de término', '<input id="cFF" type="date" value="' + fISO(d.fFin) + '">') + '</div><div>' + campo('cHF', 'Hora de término', '<input id="cHF" type="time" value="' + esc(d.hFin) + '">') + '</div></div>' +
      '<label style="margin-top:14px">Frecuencia del reporte por hora</label>' + seg('cFrec', FRECS.map(f => [String(f[0]), f[1]]), String(d.frec || 60)) +
      '<p class="ayuda">La puedes cambiar durante el turno. Tu grupo ve la hora de cada corte.</p>' +
      '<div class="aviso info chico" style="margin-top:14px"><span>Responsable: <b>' + esc(nombreCompleto(usuario)) + '</b> · Cell Inst: ' + esc(usuario.telefono) + '</span></div></section>' +
      '<section class="card"><div class="u-head"><h2>2. Inspectores acompañantes</h2><span class="tag info">' + p2(d.personal.length) + '</span></div><p class="ayuda">¿Cuenta con personal a cargo?</p>' + seg('cPersSN', [['si', 'Sí'], ['no', 'No']], d.hayPers ? 'si' : 'no') +
      '<div id="cPersBox"' + (d.hayPers ? '' : ' class="oculto"') + '><div class="campo buscar" style="margin-top:12px">' + ico('lupa', 20) + '<input id="cBus" placeholder="Directorio de inspectores" autocomplete="off"></div><div id="cRes" class="resultados"></div>' +
      d.personal.map(x => '<div class="persona-a"><div><b>' + esc(x.nombre) + '</b><small>Código ' + esc(x.su) + '</small></div><div class="pd"><button class="quitar" data-quita="' + esc(x.su) + '" aria-label="Quitar">×</button></div></div>').join('') +
      '<button class="btn sec" id="cSinApp">' + ico('persona_mas', 20) + 'Agregar inspector sin app</button></div></section>' +
      '<section class="card"><h2>3. Apoyo policial</h2>' + seg('cPolSN', [['si', 'Sí'], ['no', 'No']], d.hayPol ? 'si' : 'no') +
      '<div id="cPolBox" class="dos' + (d.hayPol ? '' : ' oculto') + '">' + num2('cCom', 'PNP Comisaría', d.pnpCom) + num2('cCar', 'PNP Carreteras', d.pnpCar) + '</div></section>' +
      '<section class="card"><h2>4. Instituciones participantes</h2><p class="ayuda">¿Cuenta con la presencia de personal de otra institución?</p>' + seg('cInstSN', [['si', 'Sí'], ['no', 'No']], d.hayInst ? 'si' : 'no') +
      '<div id="cInstBox"' + (d.hayInst ? '' : ' class="oculto"') + '><div class="dos">' + num2('cMpz', 'Inspector MPZ', d.mpz) + num2('cSen', 'SENASA', d.senasa) + '</div><datalist id="instLista">' + (leer('instituciones') || []).map(i => '<option value="' + esc(i) + '">').join('') + '</datalist><div id="insts"></div><button class="btn sec" id="cInst">+ Agregar institución</button></div></section>' +
      '<section class="card"><div class="u-head"><h2>5. Incidencias adicionales</h2><span class="tag info">' + p2(d.incExtra.length) + '</span></div>' +
      (d.incExtra.length ? d.incExtra.map((x, i) => '<div class="persona-a"><div>(' + (i + 4) + ') ' + esc(x) + '</div><button class="quitar" data-qinc="' + i + '" aria-label="Quitar">×</button></div>').join('') : '<p class="ayuda">Ninguna incidencia registrada. Agrega una por una para mantener el orden en el reporte.</p>') +
      '<div class="fila-add"><div class="campo"><input id="cInc" placeholder="Escribe una incidencia…"></div><button class="btn m0" id="cIncAdd">Agregar</button></div></section>' +
      (t.inicioEnviado ? '<div class="aviso info chico">Ya enviaste el reporte inicial. Si lo corriges, vuelve a enviarlo.</div>' : '') +
      '</main>' + pie('<button class="btn sec" id="cVista">' + ico('ojo', 20) + 'Vista previa</button><button class="btn ok" id="cEnv">' + ico('enviar', 20) + 'Enviar</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s);
    const insts = $('insts');
    const filaInst = (n, c) => { const r = document.createElement('div'); r.className = 'dos inst'; r.innerHTML = '<div class="campo"><input class="in" list="instLista" placeholder="Institución" value="' + esc(n || '') + '"></div><div class="campo"><input class="ic" type="number" min="0" inputmode="numeric" placeholder="Personal" value="' + (c == null ? 1 : c) + '"></div><button class="quitar" aria-label="Quitar">×</button>'; r.querySelector('.quitar').onclick = () => { r.remove(); leerC(); }; insts.appendChild(r); };
    d.insts.forEach(i => filaInst(i.n, i.c)); $('cInst').onclick = () => filaInst('', 1);
    const leerC = () => {
      d.fIni = fDMY(val('cFI')) || d.fIni; d.hIni = val('cHI'); d.fFin = fDMY(val('cFF')) || d.fFin; d.hFin = val('cHF');
      d.pnpCom = d.hayPol ? num('cCom') : 0; d.pnpCar = d.hayPol ? num('cCar') : 0; d.mpz = d.hayInst ? num('cMpz') : 0; d.senasa = d.hayInst ? num('cSen') : 0;
      d.insts = d.hayInst ? [...document.querySelectorAll('.inst')].map(r => ({ n: r.querySelector('.in').value.trim(), c: Math.max(0, parseInt(r.querySelector('.ic').value, 10) || 0) })).filter(x => x.n) : [];
      guardarB();
    };
    app.querySelector('main').addEventListener('input', leerC); app.querySelector('main').addEventListener('change', leerC);
    enlazarSeg(app, (n, x) => { const si = x === 'si';
      if (n === 'cPersSN') { d.hayPers = si; if (!si) d.personal = []; $('cPersBox').classList.toggle('oculto', !si); }
      if (n === 'cPolSN') { d.hayPol = si; $('cPolBox').classList.toggle('oculto', !si); }
      if (n === 'cInstSN') { d.hayInst = si; $('cInstBox').classList.toggle('oculto', !si); }
      if (n === 'cFrec') d.frec = Number(x);
      leerC(); });
    const pintarRes = () => {
      const q = $('cBus').value.trim().toLowerCase(), ya = new Set(d.personal.map(x => x.su));
      const lista = (leer('inspectores') || []).filter(i => i.su !== usuario.su && !ya.has(i.su)).sort(porApellido).filter(i => !q || (i.nombres + ' ' + i.apellidos + ' ' + i.su).toLowerCase().indexOf(q) >= 0);
      $('cRes').innerHTML = lista.slice(0, q ? 20 : 6).map(i => '<button class="res" data-add="' + esc(i.su) + '"><span><b>' + esc(i.apellidos + ', ' + i.nombres) + '</b><small>Código ' + esc(i.su) + '</small></span>' + ico('persona_mas', 20) + '</button>').join('');
      $('cRes').querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const i = (leer('inspectores') || []).find(x => x.su === b.dataset.add); leerC(); d.personal.push({ su: i.su, nombre: i.nombres + ' ' + i.apellidos }); d.personal.sort(porApellido2); guardarB(); V['ceb-inicio'](); });
    };
    $('cBus').oninput = pintarRes; pintarRes(); bajarBases().then(() => { if ($('cRes')) pintarRes(); });
    app.querySelectorAll('[data-quita]').forEach(b => b.onclick = () => { leerC(); d.personal = d.personal.filter(x => x.su !== b.dataset.quita); guardarB(); V['ceb-inicio'](); });
    app.querySelectorAll('[data-qinc]').forEach(b => b.onclick = () => { leerC(); d.incExtra.splice(Number(b.dataset.qinc), 1); guardarB(); V['ceb-inicio'](); });
    $('cIncAdd').onclick = () => { const x = val('cInc').replace(/\s+/g, ' '); if (!x) return toast('Escribe la incidencia.'); leerC(); d.incExtra.push(x); guardarB(); V['ceb-inicio'](); };
    $('cSinApp').onclick = () => ventana('<h3>Agregar inspector sin app</h3>' + campo('sNom', 'Nombre completo', '<input id="sNom">') +
      '<label for="sSU">Código SU</label><div class="campo"><span class="pre">SU</span><input id="sSU" inputmode="numeric" maxlength="6" placeholder="6 dígitos"></div><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="sOk">Agregar</button></div>', v => {
      v.querySelector('#sOk').onclick = () => {
        const n = v.querySelector('#sNom').value.trim().replace(/\s+/g, ' '), su = v.querySelector('#sSU').value.replace(/\D/g, '');
        if (!n || su.length !== 6) return toast('Escribe el nombre completo y los 6 dígitos del código SU.');
        leerC(); d.personal.push({ su: 'SU' + su, nombre: n, sinApp: true }); d.personal.sort(porApellido2); guardarB(); v.remove(); V['ceb-inicio']();
      };
    });
    const final = () => {
      leerC();
      campoErr('cHI', d.hIni ? '' : 'Escribe la hora de inicio.'); campoErr('cHF', d.hFin ? '' : 'Escribe la hora de término.');
      if (!d.hIni || !d.hFin || !d.fIni || !d.fFin) throw new Error('Completa las fechas y horas del turno.');
      if (d.hayPol && !(d.pnpCom + d.pnpCar)) throw new Error('Escribe cuántos efectivos policiales hay, o marca "No".');
      return { fIni: d.fIni, hIni: d.hIni, fFin: d.fFin, hFin: d.hFin, frec: Number(d.frec) || 60, personal: d.personal, pnpCom: d.pnpCom, pnpCar: d.pnpCar, mpz: d.mpz, senasa: d.senasa, insts: d.insts, incExtra: d.incExtra,
        resp: { su: usuario.su, nombre: nombreCompleto(usuario), tel: usuario.telefono } };
    };
    $('cVista').onclick = () => { try { const f = final(); const tt = cebTurno(); tt.inicio = f; guardarCeb(tt); vistaWsp('Reporte inicial · CEBAF', textoCebInicio(f), () => enviarCebInicio()); } catch (e) { toast(e.message); } };
    $('cEnv').onclick = () => { try { const f = final(); const tt = cebTurno(); tt.inicio = f; guardarCeb(tt); enviarCebInicio(); } catch (e) { toast(e.message); } };
  };
  function enviarCebInicio() {
    const tt = cebTurno(); tt.inicioBorrador = null; tt.inicioEnviado = true;
    if (tt.inicio.personal.length || cebGrupo()) tt.grupoPendiente = true;
    guardarCeb(tt); syncCeb();
    enviarWhatsApp('CEBAF', 'Reporte de inicio', textoCebInicio(tt.inicio)); ir('cebaf');
  }
  // Vista previa a pantalla completa con burbuja de WhatsApp
  function vistaWsp(titulo, texto, alEnviar) {
    const v = document.createElement('div'); v.className = 'vista-full';
    v.innerHTML = '<header class="top"><button class="back" id="vwX" aria-label="Cerrar">' + ico('atras') + '</button><div class="tt"><small>Listo para enviar</small><h1>Vista previa</h1></div><span class="red">WhatsApp</span></header>' +
      '<main class="con-pie"><p class="ayuda" style="text-align:center">' + esc(titulo) + '</p><div class="burbuja">' + wsp(texto) + '<span class="hora-b">' + horaTxt() + ' horas ' + ico('doblecheck', 16) + '</span></div><button class="link" id="vwC" style="width:100%">Copiar texto</button></main>' +
      '<div class="pie"><div class="pie-in"><button class="btn ok" id="vwE">' + ico('enviar', 20) + 'Enviar por WhatsApp</button></div></div>';
    document.body.appendChild(v);
    v.querySelector('#vwX').onclick = () => v.remove(); v.querySelector('#vwC').onclick = () => copiarTexto(texto);
    v.querySelector('#vwE').onclick = () => { v.remove(); alEnviar(); };
  }

  // ---------- CEBAF: reporte por hora ----------
  function textoCebHora(d) {
    return '*Intervenciones conforme y actas de control impuestas, por horas:*\n De ' + d.desde + ' a ' + d.hasta + '\n' + CEB_ALL.map(x => ' *' + x[1] + ':* ' + p2(d.q[x[0]])).join('\n') + '\n *Total Intervenciones:* ' + p2(totalCorte(d.q)) + '\n *Observacion:* ' + d.obs;
  }
  V['ceb-hora'] = function () {
    if (cebMiembro()) return ir('cebaf');
    const t = cebTurno(), g = cebGrupo() && cebGrupo().soyResponsable ? cebGrupo() : null;
    if (!t.inicioEnviado) { app.innerHTML = top('Reporte por hora', 'CEBAF · Corte horario', 'cebaf') + '<main><div class="card" style="text-align:center"><h2>Primero envía el reporte inicial</h2><p>Los cortes empiezan a la hora de inicio del turno.</p><button class="btn" data-ir="ceb-inicio">Ir al reporte inicial</button></div></main>' + nav('inicio'); return; }
    const sig = corteSiguiente(t);
    const d = t.horaBorrador || { q: {}, hayAc: false, obsTipo: 'Baja afluencia vehicular', obsOtro: '' };
    d.desde = sig.desde; d.hasta = sig.hasta;
    const guardarB = () => { const tt = cebTurno(); tt.horaBorrador = d; guardarCeb(tt); };
    const obsOps = ['Baja afluencia vehicular', 'Ninguna', 'Otros'];
    const apsG = g ? aportesDe(g, d.desde, d.hasta) : [], delGrupo = sumarQ({}, apsG), grupoAc = CEB_AC.reduce((s, x) => s + delGrupo[x[0]], 0);
    const filaG = (k, l, v) => !g ? filaConteo(k, l, v) : filaConteo(k, l, v).replace('<span>' + l + '</span>', '<span>' + l + '<small class="grp" id="gq_' + k + '"></small></span>');
    app.innerHTML = '<div class="continuo">' + top('Reporte por hora', 'CEBAF · Corte horario', 'cebaf') + '<main class="con-pie">' +
      '<div class="total-azul"><div><b>' + (g ? 'Total general del corte' : 'Total de intervenciones') + '</b><small>Corte de ' + esc(d.desde) + ' a ' + esc(d.hasta) + ' horas</small><small id="hTotDet"></small></div><span id="hTot">' + cifra(0) + '</span></div>' +
      (g ? personalCorte(g, d.desde, d.hasta) : '') +
      '<section class="card"><div class="u-head"><h2>' + (g ? 'Intervenciones del corte' : 'Categorías CEBAF') + '</h2><span class="tag ok">' + p2(CEB_IC.length) + '</span></div>' + (g ? '<p class="ayuda">Pon tus cantidades. Debajo de cada apartado se suma lo que ya envió tu personal.</p>' : '') + '<div class="cuentas">' + CEB_IC.map(x => filaG(x[0], x[1], d.q[x[0]])).join('') + '</div></section>' +
      '<section class="card"><h2>Actas de control</h2><p class="ayuda">¿Cuenta con actas de control?</p>' + seg('hAcSN', [['si', 'Sí'], ['no', 'No']], d.hayAc ? 'si' : 'no') +
      '<div id="hAcBox" class="cuentas' + (d.hayAc ? '' : ' oculto') + '" style="margin-top:12px">' + CEB_AC.map(x => filaG(x[0], x[1], d.q[x[0]])).join('') + '</div>' + (g && !d.hayAc && grupoAc ? '<p class="ayuda" id="hAcGrupo">Tu personal registró ' + p2(grupoAc) + ' acta(s) de control: ya están en el total.</p>' : '') + '</section>' +
      '<section class="card"><h2>Observación</h2><div class="obs-ops">' + obsOps.map(o => '<button type="button" data-obs="' + o + '" class="' + (d.obsTipo === o ? 'on' : '') + '">' + o + '</button>').join('') + '</div>' +
      '<div id="hOtroBox"' + (d.obsTipo === 'Otros' ? '' : ' class="oculto"') + '><div class="campo" style="margin-top:10px"><input id="hOtro" placeholder="Especificar observación" value="' + esc(d.obsOtro) + '"></div></div></section>' +
      '<section class="card"><h2>Rango de tiempo</h2><label>Frecuencia</label>' + seg('hFrec', FRECS.map(f => [String(f[0]), f[1]]), String(frecDe(t))) +
      '<div class="dos" style="margin-top:12px"><div>' + campo('hDe', 'Desde', '<input id="hDe" type="time" value="' + esc(d.desde) + '" readonly>') + '</div><div>' + campo('hA', 'Hasta', '<input id="hA" type="time" value="' + esc(d.hasta) + '" readonly>') + '</div></div>' +
      '<button class="btn sec chico" id="hCambiar" style="margin-top:10px">' + ico('editar', 18) + 'Cambiar horas de este corte</button>' +
      '<div class="aviso pend chico" style="margin:12px 0 0">' + ico('reloj', 20) + '<span>La app avisa 3 minutos antes del corte' + (g ? ', a ti y a tu grupo' : '') + '. Pon también una alarma en tu teléfono para las <b>' + esc(sumaMin(d.hasta, -3)) + ' horas</b>: con el teléfono bloqueado, el aviso puede llegar tarde.</span></div>' + botonAvisos() + '</section>' +
      (t.horas.length ? '<div class="sec-title">Cortes enviados (' + t.horas.length + ')</div>' + t.horas.slice().reverse().map((x, i) => '<div class="card corte"><b>' + esc(x.desde) + ' a ' + esc(x.hasta) + ' horas</b><span>' + p2(totalCorte(x.q)) + ' intervenciones</span>' + (i === 0 && !t.partes.length ? '<button class="link" id="hDeshacer">Deshacer</button>' : '') + '</div>').join('') : '') +
      '</main>' + pie('<button class="btn sec" id="hVista">' + ico('ojo', 20) + 'Vista previa</button><button class="btn ok" id="hEnv">' + ico('enviar', 20) + 'Enviar</button>', true) + nav('inicio') + '</div>';
    const $ = s => document.getElementById(s);
    const leerH = () => {
      CEB_ALL.forEach(x => { d.q[x[0]] = Math.max(0, parseInt(($('q_' + x[0]) || {}).value, 10) || 0); });
      if (!d.hayAc) CEB_AC.forEach(x => { d.q[x[0]] = 0; });
      d.desde = val('hDe'); d.hasta = val('hA'); d.obsOtro = val('hOtro');
      ponerCifra($('hTot'), totalCorte(g ? sumarQ(d.q, apsG) : d.q)); guardarB();
      if (g) {
        CEB_ALL.forEach(x => { const e = $('gq_' + x[0]); if (e) e.textContent = delGrupo[x[0]] ? '+' + delGrupo[x[0]] + ' del personal = ' + (d.q[x[0]] + delGrupo[x[0]]) : ''; });
        $('hTotDet').textContent = 'Tú: ' + p2(totalCorte(d.q)) + ' · Personal: ' + p2(totalCorte(delGrupo)) + ' (' + apsG.length + (apsG.length === 1 ? ' envió' : ' enviaron') + ')';
      }
    };
    app.querySelector('main').addEventListener('input', leerH); enlazarConteo(app, leerH); leerH();
    enlazarSeg(app, (n, x) => {
      if (n === 'hFrec') {
        const nueva = Number(x); if (nueva === frecDe(t)) return;
        ventana('<h3>Cambiar la frecuencia</h3><p>El reporte por hora pasará a ser <b>' + frecTxt(nueva) + '</b>. El próximo corte será de ' + esc(d.desde) + ' a ' + esc(sumaMin(d.desde, nueva)) + ' horas.</p>' + (g ? '<p class="ayuda">Tu grupo verá el cambio y el nuevo corte.</p>' : '') +
          '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="fCam">Cambiar</button></div>', w => {
          w.querySelector('[data-cerrar]').addEventListener('click', () => V['ceb-hora']());
          w.querySelector('#fCam').onclick = () => { const tt = cebTurno(); tt.inicio.frec = nueva; tt.horaBorrador = d; guardarCeb(tt); w.remove(); toast('Frecuencia: ' + frecTxt(nueva) + '.'); V['ceb-hora'](); };
        });
        return;
      }
      if (n === 'hAcSN') { d.hayAc = x === 'si'; $('hAcBox').classList.toggle('oculto', !d.hayAc); leerH(); }
    });
    app.querySelectorAll('[data-obs]').forEach(b => b.onclick = () => { d.obsTipo = b.dataset.obs; app.querySelectorAll('[data-obs]').forEach(y => y.classList.toggle('on', y === b)); $('hOtroBox').classList.toggle('oculto', d.obsTipo !== 'Otros'); guardarB(); });
    enlazarAvisos();
    const final = () => {
      leerH();
      if (!/^\d{2}:\d{2}$/.test(d.desde) || !/^\d{2}:\d{2}$/.test(d.hasta)) throw new Error('Escribe el rango del corte.');
      if (d.obsTipo === 'Otros' && !d.obsOtro) throw new Error('Escribe la observación.');
      const aps = g ? aportesDe(g, d.desde, d.hasta) : [];
      return { id: nid(), desde: d.desde, hasta: d.hasta, q: sumarQ(d.q, aps), propio: Object.assign({}, d.q), aportes: aps.map(a => ({ su: a.su, nombre: a.nombre, q: a.q })), obs: d.obsTipo === 'Otros' ? d.obsOtro : d.obsTipo };
    };
    // Si falta alguien del grupo, el responsable decide si espera o envía con lo que llegó
    const siFaltan = alSeguir => {
      const faltan = g ? g.miembros.filter(m => m.estado === 'en_grupo' && !aportesDe(g, d.desde, d.hasta).some(a => a.su === m.su)) : [];
      if (!faltan.length) return alSeguir();
      ventana('<h3>Faltan cantidades</h3><p>Aún no envían: <b>' + faltan.map(m => esc(m.nombre)).join(', ') + '</b>.</p><p class="ayuda">Puedes esperar o enviar el corte con lo que llegó.</p><div class="btn-row"><button class="btn sec" data-cerrar>Esperar</button><button class="btn" id="fSeg">Enviar con lo que llegó</button></div>', w => { w.querySelector('#fSeg').onclick = () => { w.remove(); alSeguir(); }; });
    };
    // Aviso si el corte aún no termina (por ejemplo, enviar a las 10:46 el corte de 11:00 a 12:00)
    const siNoTermina = alSeguir => {
      const n = minDe(horaTxt()), ini = minDe(d.desde), fin = minDe(d.hasta), dur = (fin - ini + 1440) % 1440 || 1440, falta = (fin - n + 1440) % 1440;
      if (!falta || falta > dur + 120) return alSeguir();
      ventana('<h3>El corte aún no termina</h3><p>El corte de <b>' + esc(d.desde) + ' a ' + esc(d.hasta) + ' horas</b> termina en ' + (falta >= 60 ? Math.floor(falta / 60) + ' h ' + (falta % 60) + ' min' : falta + ' min') + '.</p><p class="ayuda">Si lo envías ahora, las intervenciones de lo que falta irán en el corte siguiente.</p>' +
        '<div class="btn-row"><button class="btn sec" data-cerrar>Esperar</button><button class="btn" id="nSeg">Enviar igual</button></div>', w => { w.querySelector('#nSeg').onclick = () => { w.remove(); alSeguir(); }; });
    };
    const enviar = f => { const tt = cebTurno(); tt.horas.push(f); tt.horaBorrador = null; tt.corteManual = null; guardarCeb(tt); enviarWhatsApp('CEBAF', 'Reporte por hora · ' + f.desde + ' a ' + f.hasta, textoCebHora(f)); toast('Corte enviado.'); V['ceb-hora'](); };
    $('hVista').onclick = () => { try { const f = final(); vistaWsp('Reporte por hora · CEBAF', textoCebHora(f), () => siNoTermina(() => siFaltan(() => enviar(f)))); } catch (e) { toast(e.message); } };
    $('hEnv').onclick = () => { try { const f = final(); siNoTermina(() => siFaltan(() => enviar(f))); } catch (e) { toast(e.message); } };
    $('hCambiar').onclick = () => ventana('<h3>Cambiar horas de este corte</h3><div class="dos"><div>' + campo('cDe', 'Desde', '<input id="cDe" type="time" value="' + esc(d.desde) + '">') + '</div><div>' + campo('cA', 'Hasta', '<input id="cA" type="time" value="' + esc(d.hasta) + '">') + '</div></div>' +
      '<p class="ayuda">Los cortes siguientes seguirán la frecuencia (' + frecTxt(frecDe(t)) + ') desde la nueva hora de término.' + (g ? ' Tu grupo verá el nuevo rango.' : '') + '</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="cOk">Guardar</button></div>', w => {
      w.querySelector('#cOk').onclick = () => {
        const de = w.querySelector('#cDe').value, a = w.querySelector('#cA').value;
        if (!/^\d{2}:\d{2}$/.test(de) || !/^\d{2}:\d{2}$/.test(a)) return toast('Escribe las dos horas.');
        if (de === a) return toast('La hora de inicio y la de término no pueden ser iguales.');
        const tt = cebTurno(); tt.corteManual = { desde: de, hasta: a }; tt.horaBorrador = d; guardarCeb(tt); w.remove(); toast('Horas del corte cambiadas.'); V['ceb-hora']();
      };
    });
    if ($('hDeshacer')) $('hDeshacer').onclick = () => {
      const ult = t.horas[t.horas.length - 1];
      ventana('<h3>Deshacer el último corte</h3><p>El corte de <b>' + esc(ult.desde) + ' a ' + esc(ult.hasta) + ' horas</b> volverá a quedar pendiente, con sus cantidades, para que lo corrijas y lo envíes de nuevo.</p><p class="ayuda">El mensaje que ya salió por WhatsApp no se borra: avisa en el grupo que enviarás la corrección.</p>' +
        '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="dOk">Deshacer</button></div>', w => {
        w.querySelector('#dOk').onclick = () => {
          const tt = cebTurno(), x = tt.horas.pop();
          const obsOps = ['Baja afluencia vehicular', 'Ninguna'];
          tt.horaBorrador = { q: Object.assign({}, x.propio || x.q), hayAc: !!((x.propio || x.q).acTtp || (x.propio || x.q).acTtm), obsTipo: obsOps.indexOf(x.obs) >= 0 ? x.obs : 'Otros', obsOtro: obsOps.indexOf(x.obs) >= 0 ? '' : x.obs };
          tt.corteManual = { desde: x.desde, hasta: x.hasta }; guardarCeb(tt); w.remove(); toast('Corte de ' + x.desde + ' a ' + x.hasta + ' listo para corregir.'); V['ceb-hora']();
        };
      });
    };
    if (g) {
      // El rango que elige el responsable es el que llena su personal
      let tRango = null;
      const publicar = () => { clearTimeout(tRango); tRango = setTimeout(() => {
        const gg = cebGrupo(); if (!/^\d{2}:\d{2}$/.test(d.desde) || !/^\d{2}:\d{2}$/.test(d.hasta) || !navigator.onLine) return;
        if (gg && gg.corte && gg.corte.desde === d.desde && gg.corte.hasta === d.hasta && gg.frec === frecDe(t)) return;
        api('cebRango', { token, desde: d.desde, hasta: d.hasta, frec: frecDe(t) }).then(r => { guardarCebGrupo(r.grupo); }).catch(() => {});
      }, 800); };
      publicar(); $('hDe').addEventListener('change', publicar); $('hA').addEventListener('change', publicar);
      const recordar = async su => {
        await api('grupoRecordar', { token, apartado: 'cebaf', su }); toast('Le aparecerá el recordatorio al abrir la app.');
        const tl = telDe(su); if (tl) window.open('https://wa.me/51' + tl + '?text=' + encodeURIComponent('Hola, envía tus cantidades del corte de ' + d.desde + ' a ' + d.hasta + ' horas en InspectApp (CEBAF).'), '_blank');
        await syncCeb(); V['ceb-hora']();
      };
      enlazarActualizar('hAct', syncCeb, () => V['ceb-hora']());
      app.querySelectorAll('[data-insp]').forEach(b => b.onclick = () => verInspCorte(cebGrupo() || g, b.dataset.insp, d.desde, d.hasta, recordar));
      const firma = JSON.stringify(g);
      syncCeb().then(() => { const g2 = cebGrupo(); if (location.hash === '#ceb-hora' && JSON.stringify(g2) !== firma && !document.querySelector('.velo') && !(document.activeElement && document.activeElement.matches('input'))) V['ceb-hora'](); });
    }
  };

  // ---------- CEBAF: reporte de término ----------
  function textoCebTermino(ini, h, c) {
    const ttpI = sumaCeb(h, 'ttp') + sumaCeb(h, 'ttpV'), ttmI = sumaCeb(h, 'ttmC') + sumaCeb(h, 'ttmV'), mat = sumaCeb(h, 'mat') + sumaCeb(h, 'matV'), reg = Number(c.reg) || 0;
    const IC = reg + ttpI + ttmI + mat, AC = sumaCeb(h, 'acTtp') + sumaCeb(h, 'acTtm'), TI = IC + AC;
    const r = c.todoReg ? [IC, 0, 0] : [c.r1, c.r2, c.r3];
    const cods = (c.hayCod ? c.cods : []).filter(x => x.c).map((x, i) => (i + 1) + '. ' + x.c.replace(/\s+/g, ' ').trim() + ': ' + p2(x.n));
    const inst = [['Inspector MPZ', ini.mpz], ['PNP Comisaría', ini.pnpCom], ['PNP Carreteras', ini.pnpCar], ['SENASA', ini.senasa]].concat(ini.insts.map(i => [i.n, i.c])).filter(x => x[1] > 0).map(x => x[0] + ' (' + p2(x[1]) + ')');
    const obs = [...new Set(h.map(x => x.obs).filter(o => o && o !== 'Ninguna'))].join(', ') || 'Ninguna';
    return '*UD TUMBES INFORMA*\n*TÉRMINO DE OPERATIVO DE FISCALIZACIÓN AL TRANSPORTE TERRESTRE INTERNACIONAL DE MERCANCIAS Y PASAJEROS*\n\n*Fecha de inicio:* ' + ini.fIni + '\n*Hora de inicio:* ' + ini.hIni + ' horas\n*Fecha de termino:* ' + ini.fFin + '\n*Hora de termino:* ' + c.hFin + ' horas\n*Punto de intervención:* ' + CEB_LUGAR + '\n\n*Rutas fiscalizadas:* Ecuador - Perú\n\n' +
      '*Responsable del operativo:*\n . Insp. ' + ini.resp.nombre + '\n   Cell Inst: ' + ini.resp.tel + '\n\n*Personal Operativo*\n' + [ini.resp.nombre].concat(ini.personal.map(x => x.nombre)).map(x => ' . Insp. ' + x).join('\n') + '\n\n' +
      '*Resultados:*\n\n*Interv. Conformes (IC):* ' + p2(IC) + '\n*IC TTP Regular:* ' + p2(reg) + '\n*IC TTP Internacional:* ' + p2(ttpI) + '\n*IC TTM Nacional:* 00\n*IC TTM Internacional:* ' + p2(ttmI) + '\n*IC TTM MATPEL Internacional:* ' + p2(mat) + '\n\n' +
      '*Actas de Control (AC):* ' + p2(AC) + '\n*Constancia de Ocurrencia (CO):* 00\n*CO TTM:* 00\n*Total de Intervenciones (TI):* ' + p2(TI) + '\n\n*Códigos y cantidades de faltas detectadas:*' + cods.map(x => '\n' + x).join('') + '\n\n' +
      '*Instituciones participantes:* ' + (inst.join(', ') || 'Ninguna') + '\n\n*Incidencias durante el operativo:*\n 1. El operativo inició desde las ' + ini.hIni + ' horas del ' + ini.fIni + '\n 2. El término del operativo fue a las ' + c.hFin + ' horas de ' + ini.fFin + '\n 3. *Se registraron:* ' + p2(TI) + ' vehículos.\n\n' +
      '*Incidencias sobre Siscott móvil:*\n *1. Cant. IC registradas y almacenadas App FISCAMOVIL:* ' + p2(r[0]) + '\n *2. Cant. IC NO registradas x falla del App:* ' + p2(r[1]) + '\n *3. Cant. IC NO registradas x falta de celulares:* ' + p2(r[2]) + '\n *4. ' + obs + '*\n 5. ' + CELULAR;
  }
  V['ceb-termino'] = function () {
    if (cebMiembro()) return ir('cebaf');
    const t = cebTurno(), ini = t.inicio, h = t.horas;
    if (!ini || !t.inicioEnviado) { app.innerHTML = top('Reporte de término', 'CEBAF · Cierre de turno', 'cebaf') + '<main><div class="card" style="text-align:center"><h2>Primero envía el reporte inicial</h2><p>El término usa las horas, el personal y las instituciones del inicio.</p><button class="btn" data-ir="ceb-inicio">Ir al reporte inicial</button></div></main>' + nav('inicio'); return; }
    const c = t.cierre || { hFin: ini.hFin, reg: 0, hayCod: false, cods: [{ c: '', n: 1 }], todoReg: true, r1: 0, r2: 0, r3: 0 };
    const tot = h.reduce((s, x) => s + totalCorte(x.q), 0) + (Number(c.reg) || 0);
    const ttmC = sumaCeb(h, 'ttmC'), ttpMat = sumaCeb(h, 'ttp') + sumaCeb(h, 'mat'), ac = sumaCeb(h, 'acTtp') + sumaCeb(h, 'acTtm');
    app.innerHTML = top('Reporte de término', 'CEBAF · Cierre de turno', 'cebaf') + '<main class="con-pie">' +
      '<div class="dos"><div class="kpi4"><small>Total intervenciones</small><b id="tTot">' + p2(tot) + '</b></div><div class="kpi4"><small>IC TTM Carga</small><b>' + p2(ttmC) + '</b></div><div class="kpi4"><small>IC TTP / Matpel</small><b>' + p2(ttpMat) + '</b></div><div class="kpi4 ok"><small>AC TTP / TTM</small><b>' + p2(ac) + '</b></div></div>' +
      '<p class="ayuda" style="margin:8px 2px 14px">Suma de ' + h.length + ' corte(s) enviados.</p>' +
      '<section class="card"><h2>Datos de cierre CEBAF</h2>' + campo('tHF', 'Hora de término', '<input id="tHF" type="time" value="' + esc(c.hFin) + '">') + campo('tReg', 'IC TTP Regular (manual)', '<input id="tReg" type="number" min="0" inputmode="numeric" value="' + (c.reg || 0) + '">') + '</section>' +
      '<section class="card"><h2>Códigos de infracción</h2><p class="ayuda">¿Se registraron infracciones?</p>' + seg('tCodSN', [['si', 'Sí'], ['no', 'No']], c.hayCod ? 'si' : 'no') +
      '<div id="tCodBox"' + (c.hayCod ? '' : ' class="oculto"') + '><div id="tCods"></div><button class="btn sec" id="tCodMas">+ Agregar</button></div></section>' +
      '<section class="card">' + siNo('tTodoSN', '¿Todo se registró en el sistema de actas?', c.todoReg) + '<div id="tNo"' + (c.todoReg ? ' class="oculto"' : '') + '><div class="tres">' +
      ['r1', 'r2', 'r3'].map((k, i) => '<div>' + campo('t' + k, ['IC en App', 'Falla de App', 'Falta de celular'][i], '<input id="t' + k + '" type="number" min="0" value="' + (c[k] || 0) + '">', null, true) + '</div>').join('') + '</div></div></section>' +
      '</main>' + pie('<button class="btn sec" id="tVista">' + ico('ojo', 20) + 'Vista previa</button><button class="btn ok" id="tEnv">' + ico('enviar', 20) + 'Enviar</button>', true) + nav('inicio');
    const $ = s => document.getElementById(s), cods = $('tCods');
    const filaCod = x => { const r = document.createElement('div'); r.className = 'dos inst cod'; r.innerHTML = '<div class="campo"><input class="cc" placeholder="Ej.: C.4c 42.1.11" value="' + esc(x.c) + '"></div><div class="campo"><input class="cn" type="number" min="1" inputmode="numeric" value="' + (x.n || 1) + '"></div><button class="quitar" aria-label="Quitar">×</button>'; r.querySelector('.quitar').onclick = () => { r.remove(); leerT(); }; cods.appendChild(r); };
    c.cods.forEach(filaCod); $('tCodMas').onclick = () => filaCod({ c: '', n: 1 });
    const leerT = () => {
      c.hFin = val('tHF') || ini.hFin; c.reg = num('tReg'); c.r1 = num('tr1'); c.r2 = num('tr2'); c.r3 = num('tr3');
      c.cods = [...cods.querySelectorAll('.cod')].map(r => ({ c: r.querySelector('.cc').value.trim(), n: Math.max(1, parseInt(r.querySelector('.cn').value, 10) || 1) }));
      if (!c.cods.length) c.cods = [{ c: '', n: 1 }];
      $('tTot').textContent = p2(h.reduce((s, x) => s + totalCorte(x.q), 0) + c.reg);
      const tt = cebTurno(); tt.cierre = c; guardarCeb(tt);
    };
    app.querySelector('main').addEventListener('input', leerT);
    enlazarSeg(app, (n, x) => { const si = x === 'si';
      if (n === 'tCodSN') { c.hayCod = si; $('tCodBox').classList.toggle('oculto', !si); }
      if (n === 'tTodoSN') { c.todoReg = si; $('tNo').classList.toggle('oculto', si); }
      leerT(); });
    leerT();
    const enviar = () => {
      const tt = cebTurno(); tt.partes = [1]; guardarCeb(tt);
      enviarWhatsApp('CEBAF', 'Reporte de término', textoCebTermino(ini, h, c));
      ventana('<h3>Término enviado</h3><p class="ayuda">¿Terminar el turno? Se borrarán los datos del turno de este celular. El historial se conserva.</p><div class="btn-row"><button class="btn sec" data-cerrar>Todavía no</button><button class="btn peligro" id="tFin">Terminar turno</button></div>', w => {
        w.querySelector('#tFin').onclick = () => { if (cebGrupo() && navigator.onLine && CFG.API_URL) api('grupoCerrar', { token, apartado: 'cebaf' }).catch(() => {}); guardar('ceb_grupo', null); guardar('ceb_turno', null); w.remove(); toast('Turno terminado. El historial se conserva.'); ir('cebaf'); };
      });
    };
    const validar = () => { leerT(); if (c.hayCod && !c.cods.some(x => x.c)) throw new Error('Escribe al menos un código, o marca "No".'); };
    $('tVista').onclick = () => { try { validar(); vistaWsp('Reporte de término · CEBAF', textoCebTermino(ini, h, c), enviar); } catch (e) { toast(e.message); } };
    $('tEnv').onclick = () => { try { validar(); enviar(); } catch (e) { toast(e.message); } };
  };

  // ---------- Historial ----------
  V.historial = async function (id) {
    const pintar = () => {
      const h = leer('historial') || [];
      if (id) {
        const r = h.find(x => x.id === id);
        if (!r) return ir('historial');
        app.innerHTML = top(r.tipo, r.apartado + ' · ' + r.fecha + ' · ' + r.hora + ' horas', 'historial') + '<main><div class="aviso info">Solo lectura. Este reporte no se puede cambiar.</div><div class="vista">' + wsp(r.texto) + '</div><button class="btn" id="bCopiar">Copiar texto</button></main>' + nav('historial');
        document.getElementById('bCopiar').onclick = () => copiarTexto(r.texto);
        return;
      }
      const pend = h.filter(x => !x.subido).length;
      let dia = '';
      app.innerHTML = top('Historial de reportes', 'Registro inalterable') + '<main>' +
        (pend ? '<div class="aviso pend">' + pend + ' reporte(s) se subirán a la hoja cuando tengas señal.</div>' : '') +
        (h.length ? h.map(r => (r.fecha !== dia ? '<div class="sec-title">' + esc(dia = r.fecha) + '</div>' : '') +
          '<a class="card menu" href="#historial/' + esc(r.id) + '"><span class="ico">' + ico('reporte', 24) + '</span><span class="txt"><b style="font-size:16px">' + esc(r.tipo) + '</b><span>' + esc(r.apartado) + ' · ' + esc(r.hora) + ' horas</span></span><span class="flecha">' + ico('flecha') + '</span></a>').join('')
          : '<div class="card" style="text-align:center"><div class="logo" style="background:var(--primary-container);color:var(--primary)">' + ico('historial', 36) + '</div><h2>Aún no hay reportes</h2><p>Aquí verás, solo para leer, cada reporte que envíes por WhatsApp.</p></div>') +
        '</main>' + nav('historial');
    };
    pintar();
    if (!id && navigator.onLine && CFG.API_URL) {
      await subirHistorial();
      try {
        const r = await api('misReportes', { token });
        const local = leer('historial') || [], ids = new Set(local.map(x => x.id));
        const unidos = local.concat(r.reportes.filter(x => !ids.has(x.id)).map(x => Object.assign(x, { subido: true })));
        const clave = x => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(x.fecha) || []; return (m[3] || '') + (m[2] || '') + (m[1] || '') + x.hora; };
        unidos.sort((a, b) => clave(b).localeCompare(clave(a)));
        guardar('historial', unidos.slice(0, 500));
        if (location.hash === '#historial') pintar();
      } catch (e) { /* se queda con lo guardado */ }
    }
  };

  // ---------- Navegación ----------
  function destino() {
    if (!token || !usuario) return 'ingreso';
    return usuario.estado === 'habilitado' ? (pendienteAdmin || 'inicio') : 'pendiente';
  }
  let pendienteAdmin = null, ultimoSync = 0;
  const PUBLICAS = ['ingreso', 'registro', 'confirma'];
  function render() {
    const [ruta, param] = (location.hash.slice(1) || '').split('/');
    if (ruta === 'admin' && param && (!token || !usuario)) pendienteAdmin = 'admin/' + param;
    if (!token || !usuario) {
      if (PUBLICAS.indexOf(ruta) < 0) return ir('ingreso');
    } else if (usuario.estado !== 'habilitado') {
      if (ruta !== 'pendiente') return ir('pendiente');
    } else if (PUBLICAS.indexOf(ruta) >= 0 || ruta === 'pendiente' || !V[ruta]) {
      const d = pendienteAdmin || 'inicio'; pendienteAdmin = null; return ir(d);
    }
    if (ruta === 'admin') pendienteAdmin = null;
    if (token && usuario && RUTA_FUNC(ruta) && !puede(RUTA_FUNC(ruta))) { toast('Ese apartado no está habilitado para ti.'); return ir('inicio'); }
    if (token && usuario && usuario.estado === 'habilitado') {
      const op = operativoActivo(), ap = apartadoDe(ruta);
      if (op && ap && ap !== op) { toast('Estás en el operativo de ' + NOMBRE_OP[op] + '. Los demás apartados se liberan al terminar el turno.'); return ir(op === 'ter' ? 'terminales' : 'cebaf'); }
    }
    window.scrollTo(0, 0);
    V[ruta](param);
    try { avisoCorte(); } catch (e) { }
    if (token && usuario && usuario.estado === 'habilitado' && Date.now() - ultimoSync > 60000) { ultimoSync = Date.now(); syncGrupo().then(revisarInvitacion); }
  }
  async function salir() {
    const t = token; setSesion(null, null);
    if (t && navigator.onLine && CFG.API_URL) api('salir', { token: t }).catch(() => {});
    ir('ingreso');
  }

  document.addEventListener('input', e => { const c = e.target.closest('.campo'); if (c && c.classList.contains('err') && e.target.id) campoErr(e.target.id, ''); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) { e.preventDefault(); ir(b.dataset.ir); } });
  const red = () => document.querySelectorAll('[data-red]').forEach(p => { p.textContent = navigator.onLine ? 'En línea' : 'Sin señal'; p.classList.toggle('off', !navigator.onLine); });
  addEventListener('online', () => { red(); refrescar(); subirHistorial(); });
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && token && usuario && usuario.estado === 'habilitado') syncGrupo().then(revisarInvitacion); }); addEventListener('offline', red);
  addEventListener('hashchange', render);

  // Al abrir: la sesión sigue abierta; se actualizan los datos si hay señal.
  async function refrescar() {
    if (!token || !navigator.onLine || !CFG.API_URL) return;
    try {
      const r = await api('yo', { token });
      const antes = usuario && usuario.estado;
      setSesion(token, r.usuario);
      if (antes !== r.usuario.estado) render();
      if (r.usuario.estado === 'habilitado') syncGrupo().then(revisarInvitacion);
    } catch (e) { if (!token) render(); }
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  render();
  refrescar();
  subirHistorial();
})();
