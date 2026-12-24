/* InspectApp · etapa 1: ingreso, registro, aprobación, menú, perfil y administrador */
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

  // ---------- Pantallas ----------
  const V = {};

  V.ingreso = function () {
    app.innerHTML = '<div class="ingreso"><div class="logo">' + ico('lista', 40) + '</div><h1>InspectApp</h1>' +
      '<p class="lema">Reportes de operativos de transporte terrestre en Tumbes, listos para enviar por WhatsApp con un toque.</p>' +
      '<div class="card"><h2>Acceso autorizado</h2><p>Elige cómo ingresar para iniciar tu jornada.</p>' +
      (CFG.GOOGLE_CLIENT_ID ? '<div id="gbtn"></div>' : '<div class="aviso info" style="margin-top:12px">El ingreso con Google se activará al terminar la configuración.</div>') +
      '<button class="btn suave" id="bSU">' + ico('lista') + 'Ingresar con Código SU</button>' +
      '<div id="panelSU" class="oculto"><label for="iSU">Código SU</label><div class="campo"><span class="pre">SU</span><input id="iSU" inputmode="numeric" maxlength="6" placeholder="006123" autocomplete="username"></div>' +
      '<label for="iClave">Contraseña</label><div class="campo"><input id="iClave" type="password" autocomplete="current-password" placeholder="Tu contraseña"></div>' +
      '<button class="btn" id="bEntrar">Ingresar</button><p class="ayuda">¿Olvidaste tu contraseña? Pídele al administrador que la restablezca.</p></div>' +
      '<button class="btn sec" id="bCrear">' + ico('persona_mas') + 'Crear usuario</button>' +
      '<p class="ayuda" style="text-align:center;margin-top:14px">Funciona sin señal: tus registros se guardan en el celular.</p></div></div>';
    document.getElementById('bSU').onclick = () => { document.getElementById('panelSU').classList.toggle('oculto'); document.getElementById('iSU').focus(); };
    document.getElementById('bCrear').onclick = () => { setRegistro({ metodo: 'su', datos: { sede: 'Tumbes', cargo: 'Inspector' } }); ir('registro'); };
    document.getElementById('bEntrar').onclick = e => conCarga(e.currentTarget, async () => {
      const su = document.getElementById('iSU').value.replace(/\D/g, ''), clave = document.getElementById('iClave').value;
      if (su.length !== 6) throw new Error('Escribe los 6 dígitos de tu código SU.');
      if (!clave) throw new Error('Escribe tu contraseña.');
      const r = await api('ingresoSU', { su: 'SU' + su, clave });
      setSesion(r.token, r.usuario); ir(destino());
    });
    if (CFG.GOOGLE_CLIENT_ID) cargarGoogle();
  };

  function cargarGoogle() {
    const pintar = () => {
      google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, callback: alGoogle, auto_select: false, ux_mode: 'popup' });
      const c = document.getElementById('gbtn');
      if (c) google.accounts.id.renderButton(c, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', locale: 'es', width: Math.min(c.clientWidth || 320, 360) });
    };
    if (window.google && google.accounts) return pintar();
    if (!navigator.onLine) { document.getElementById('gbtn').innerHTML = '<p class="ayuda">Necesitas señal para ingresar con Google.</p>'; return; }
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = pintar; document.head.appendChild(s);
  }
  async function alGoogle(resp) {
    try {
      const r = await api('ingresoGoogle', { idToken: resp.credential });
      if (r.registrar) {
        setRegistro({ metodo: 'google', idToken: resp.credential, correo: r.correo, datos: { nombres: r.nombres, apellidos: r.apellidos, sede: 'Tumbes', cargo: 'Inspector' } });
        ir('registro');
      } else { setSesion(r.token, r.usuario); ir(destino()); }
    } catch (e) { toast(e.message); }
  }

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
      fila('rSU', 'Código SU', '<span class="pre">SU</span><input id="rSU" inputmode="numeric" maxlength="6" value="' + esc((d.su || '').replace(/^SU/, '')) + '" placeholder="006123">', 'Revísalo bien, después no podrás cambiarlo.') +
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
    app.innerHTML = top('Inicio', 'Hola, ' + usuario.nombres.split(' ')[0]) + '<main>' +
      tarjetaMenu('transporte', 'bus', 'Transporte', 'Tenores y Reportes') +
      tarjetaMenu('internacional', 'mundo', 'Internacional', 'CEBAF') +
      tarjetaMenu('', 'lista', 'Complementarias', 'En espera', '', true) +
      tarjetaMenu('', 'balanza', 'Pesos y Medidas', 'En espera', '', true) +
      (adm ? '<div class="sec-title">Administración</div>' + tarjetaMenu('admin', 'escudo', 'Administrador', 'Usuarios por habilitar y permisos') : '') +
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
      tarjetaMenu('', 'bus', 'Terminales', 'Inicio, por vehículo y término', proxima, true) +
      tarjetaMenu('', 'reporte', 'Cancas', 'Inicio, por hora, término y Tenores', proxima, true) +
      '<div class="aviso info">Los reportes se activan en la siguiente etapa de construcción.</div></main>' + nav('inicio');
  };
  V.internacional = function () {
    app.innerHTML = top('Internacional', 'Inicio', 'inicio') + '<main>' +
      tarjetaMenu('', 'mundo', 'CEBAF', 'Inicio, por hora, término y Tenores', proxima, true) +
      '<div class="aviso info">Los reportes se activan en la siguiente etapa de construcción.</div></main>' + nav('inicio');
  };
  V.historial = function () {
    app.innerHTML = top('Historial de reportes', 'Registro inalterable') + '<main><div class="card" style="text-align:center"><div class="logo" style="background:var(--primary-container);color:var(--primary)">' + ico('historial', 36) + '</div>' +
      '<h2>Aún no hay reportes</h2><p>Aquí verás, solo para leer, cada reporte que envíes por WhatsApp. Se activa junto con los reportes.</p></div></main>' + nav('historial');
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

  // ---------- Administrador ----------
  let admLista = null, admFiltro = 'pendiente', admBusca = '';
  V.admin = async function (param) {
    if (usuario.rol !== 'administrador') return ir('inicio');
    app.innerHTML = top('Administrador', 'Región Tumbes · Control operativo', 'inicio') + '<main><div class="cargando">Cargando usuarios…</div></main>' + nav('');
    try { admLista = (await api('listarUsuarios', { token })).usuarios; }
    catch (e) { app.querySelector('main').innerHTML = '<div class="aviso err">' + esc(e.message) + '</div><button class="btn" data-ir="admin">Reintentar</button>'; return; }
    if (param) { const u = admLista.find(x => x.su === param); if (u) admFiltro = u.estado === 'habilitado' ? 'habilitado' : u.estado; }
    pintarAdmin(param);
  };
  function pintarAdmin(resaltar) {
    const cuenta = e => admLista.filter(u => u.estado === e).length;
    const q = admBusca.toLowerCase();
    const lista = admLista.filter(u => u.estado === admFiltro && (!q || (nombreCompleto(u) + ' ' + u.su).toLowerCase().includes(q)));
    const est = { habilitado: ['ok', 'Activo'], pendiente: ['pend', 'Pendiente'], deshabilitado: ['off', 'Deshabilitado'] };
    const main = app.querySelector('main');
    main.innerHTML = '<div class="kpis"><div class="kpi"><small>Activos</small><b style="color:var(--success)">' + pad(cuenta('habilitado')) + '</b></div>' +
      '<div class="kpi"><small>Pendientes</small><b style="color:var(--warning)">' + pad(cuenta('pendiente')) + '</b></div>' +
      '<div class="kpi"><small>Deshabilitados</small><b style="color:var(--muted)">' + pad(cuenta('deshabilitado')) + '</b></div></div>' +
      '<div class="campo" style="margin-top:14px"><input id="aBusca" placeholder="Buscar usuario o código SU" value="' + esc(admBusca) + '"></div>' +
      '<div class="filtros">' + [['pendiente', 'Pendientes'], ['habilitado', 'Activos'], ['deshabilitado', 'Deshabilitados']].map(f => '<button data-f="' + f[0] + '" class="' + (admFiltro === f[0] ? 'on' : '') + '">' + f[1] + '</button>').join('') + '</div>' +
      (lista.length ? lista.map(u => '<div class="card' + (u.su === resaltar ? ' resaltado' : '') + '" id="u-' + esc(u.su) + '"><div class="u-head"><div><b>' + esc(nombreCompleto(u)) + '</b><div class="u-sub">' + esc(u.su) + ' · ' + esc(u.cargo) + ' · ' + esc(u.sede) + '</div>' +
        '<div class="u-sub">+51 ' + esc(u.telefono) + (u.correo ? ' · ' + esc(u.correo) : ' · Ingresa con Código SU') + '</div></div><span class="tag ' + est[u.estado][0] + '">' + est[u.estado][1] + '</span></div>' +
        (u.rol === 'administrador' ? '<span class="tag info" style="margin-top:8px">Administrador</span>' : '') +
        '<div class="btn-row"><button class="btn sec" data-editar="' + esc(u.su) + '">Editar</button>' +
        (u.estado === 'habilitado' ? (u.su === usuario.su ? '' : '<button class="btn peligro" data-estado="deshabilitado" data-su="' + esc(u.su) + '">Deshabilitar</button>')
          : '<button class="btn ok" data-estado="habilitado" data-su="' + esc(u.su) + '">Habilitar</button>') + '</div></div>').join('')
        : '<div class="card" style="text-align:center"><p>No hay usuarios en esta lista.</p></div>');
    main.querySelector('#aBusca').oninput = e => { admBusca = e.target.value; const pos = e.target.selectionStart; pintarAdmin(); const i = app.querySelector('#aBusca'); i.focus(); i.setSelectionRange(pos, pos); };
    main.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { admFiltro = b.dataset.f; pintarAdmin(); });
    main.querySelectorAll('[data-estado]').forEach(b => b.onclick = () => conCarga(b, async () => {
      const r = await api('editarUsuario', { token, su: b.dataset.su, estado: b.dataset.estado });
      admLista = admLista.map(u => u.su === b.dataset.su ? r.usuario : u);
      toast(b.dataset.estado === 'habilitado' ? 'Usuario habilitado.' : 'Usuario deshabilitado.'); pintarAdmin();
    }));
    main.querySelectorAll('[data-editar]').forEach(b => b.onclick = () => editarUsuario(admLista.find(u => u.su === b.dataset.editar)));
    if (resaltar) { const el = document.getElementById('u-' + resaltar); el && el.scrollIntoView({ block: 'center' }); }
  }
  function editarUsuario(u) {
    const sel = (id, ops, val) => '<select id="' + id + '">' + ops.map(o => '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>';
    ventana('<h3>Editar usuario</h3><p class="ayuda">' + esc(nombreCompleto(u)) + '</p>' +
      fila('eSU', 'Código SU', '<span class="pre">SU</span><input id="eSU" inputmode="numeric" maxlength="6" value="' + esc(u.su.replace(/^SU/, '')) + '">') +
      fila('eCargo', 'Cargo', sel('eCargo', [['Inspector', 'Inspector'], ['Jefe de grupo', 'Jefe de grupo']], u.cargo)) +
      fila('eSede', 'Sede', sel('eSede', ['Tumbes', 'Piura', 'Lima', 'Tacna'].map(s => [s, s]), u.sede)) +
      fila('eRol', 'Rol', sel('eRol', [['inspector', 'Inspector'], ['administrador', 'Administrador']], u.rol)) +
      fila('eClave', 'Contraseña temporal (opcional)', '<input id="eClave" type="text" autocomplete="off" placeholder="Solo si olvidó su contraseña">', 'El inspector podrá cambiarla luego desde Mi perfil.', true) +
      '<div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn" id="eGuardar">Guardar</button></div>', v => {
      v.querySelector('#eGuardar').onclick = e => conCarga(e.currentTarget, async () => {
        const nuevoSU = 'SU' + v.querySelector('#eSU').value.replace(/\D/g, '');
        if (!/^SU\d{6}$/.test(nuevoSU)) throw new Error('El código SU debe tener 6 dígitos.');
        const clave = v.querySelector('#eClave').value.trim();
        if (clave && clave.length < 6) throw new Error('La contraseña temporal debe tener al menos 6 caracteres.');
        const datos = { token, su: u.su, cargo: v.querySelector('#eCargo').value, sede: v.querySelector('#eSede').value, rol: v.querySelector('#eRol').value };
        if (nuevoSU !== u.su) datos.nuevoSU = nuevoSU;
        if (clave) datos.claveTemporal = clave;
        const r = await api('editarUsuario', datos);
        admLista = admLista.map(x => x.su === u.su ? r.usuario : x);
        if (u.su === usuario.su) setSesion(token, Object.assign({}, usuario, r.usuario));
        v.remove(); toast(clave ? 'Datos guardados. Entrégale la contraseña temporal al inspector.' : 'Datos guardados.'); pintarAdmin();
      });
    });
  }

  // ---------- Navegación ----------
  function destino() {
    if (!token || !usuario) return 'ingreso';
    return usuario.estado === 'habilitado' ? (pendienteAdmin || 'inicio') : 'pendiente';
  }
  let pendienteAdmin = null;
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
    window.scrollTo(0, 0);
    V[ruta](param);
  }
  async function salir() {
    const t = token; setSesion(null, null);
    if (t && navigator.onLine && CFG.API_URL) api('salir', { token: t }).catch(() => {});
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    ir('ingreso');
  }

  document.addEventListener('input', e => { const c = e.target.closest('.campo'); if (c && c.classList.contains('err') && e.target.id) campoErr(e.target.id, ''); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) { e.preventDefault(); ir(b.dataset.ir); } });
  const red = () => document.querySelectorAll('[data-red]').forEach(p => { p.textContent = navigator.onLine ? 'En línea' : 'Sin señal'; p.classList.toggle('off', !navigator.onLine); });
  addEventListener('online', () => { red(); refrescar(); }); addEventListener('offline', red);
  addEventListener('hashchange', render);

  // Al abrir: la sesión sigue abierta; se actualizan los datos si hay señal.
  async function refrescar() {
    if (!token || !navigator.onLine || !CFG.API_URL) return;
    try {
      const r = await api('yo', { token });
      const antes = usuario && usuario.estado;
      setSesion(token, r.usuario);
      if (antes !== r.usuario.estado) render();
    } catch (e) { if (!token) render(); }
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  render();
  refrescar();
})();
