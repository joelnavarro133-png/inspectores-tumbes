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
      tarjetaMenu('terminales', 'bus', 'Terminales', 'Inicio, por vehículo y término') +
      tarjetaMenu('', 'reporte', 'Cancas', 'Inicio, por hora, término y Tenores', proxima, true) +
      '<div class="aviso info">Cancas se activa en una próxima entrega.</div></main>' + nav('inicio');
  };
  V.internacional = function () {
    app.innerHTML = top('Internacional', 'Inicio', 'inicio') + '<main>' +
      tarjetaMenu('', 'mundo', 'CEBAF', 'Inicio, por hora, término y Tenores', proxima, true) +
      '<div class="aviso info">Los reportes se activan en la siguiente etapa de construcción.</div></main>' + nav('inicio');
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
        '<div class="u-sub">+51 ' + esc(u.telefono) + (u.correo ? ' · ' + esc(u.correo) : '') + '</div></div><span class="tag ' + est[u.estado][0] + '">' + est[u.estado][1] + '</span></div>' +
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

  // ======================================================================
  // ---------- Etapa 2: Terminales ----------
  // ======================================================================
  const hoyTxt = () => fecha(new Date());
  const horaTxt = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const p2 = n => pad(Number(n) || 0);
  const RUTAS = ['Tumbes - Piura', 'Piura - Tumbes', 'Tumbes - Lima', 'Lima - Tumbes', 'Tumbes - Chiclayo', 'Chiclayo - Tumbes', 'Tumbes - Trujillo', 'Trujillo - Tumbes', 'Tumbes - Ancash', 'Ancash - Tumbes'];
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
      const e = leer('empresas') || {};
      r.empresas.forEach(x => { e[x.ruc] = { razon: x.razon, direccion: x.direccion }; });
      guardar('empresas', e);
    } catch (e) { /* sin señal o sin permiso: se usa lo guardado */ }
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
  const ESTADO_M = { invitado: ['pend', 'Invitado'], en_grupo: ['ok', 'En el grupo'], rechazo: ['off', 'Rechazó'], sin_app: ['info', 'Sin app'] };
  function avisosGrupo(a) { (a || []).forEach((m, i) => setTimeout(() => toast(m), i * 3600)); }
  let sincronizando = null;
  function syncGrupo() {
    if (!navigator.onLine || !CFG.API_URL || !token || !usuario || usuario.estado !== 'habilitado') return Promise.resolve(miGrupo());
    if (sincronizando) return sincronizando;
    sincronizando = (async () => {
      try {
        const t = turno();
        if (t.grupoPendiente && t.inicio) {
          const r = await api('grupoAbrir', { token, miembros: t.inicio.personal });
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
        const r = await api('grupoEstado', { token, pendientes: turno().vehiculos.filter(x => !x.sync).length });
        guardar('ter_grupo', r.grupo);
        return r.grupo;
      } catch (e) { return miGrupo(); } finally { sincronizando = null; }
    })();
    return sincronizando;
  }
  let invitacionAbierta = false;
  function revisarInvitacion() {
    const g = miGrupo();
    if (!g || g.miEstado !== 'invitado' || invitacionAbierta || document.querySelector('.velo')) return;
    invitacionAbierta = true;
    ventana('<h3>Grupo operativo</h3><p style="font-size:16px;margin:10px 0 4px"><b>' + esc(g.nombreResponsable) + '</b> te agregó a su grupo operativo de Terminales hoy. ¿Aceptas?</p>' +
      '<p class="ayuda">Si aceptas, solo registrarás tus intervenciones; el reporte de inicio y el de término los hace el responsable. Igual envías tu reporte por vehículo al WhatsApp.</p>' +
      '<div class="btn-row"><button class="btn sec" id="gNo">No, trabajo solo</button><button class="btn ok" id="gSi">Aceptar</button></div>', v => {
      const responder = acepta => conCarga(v.querySelector(acepta ? '#gSi' : '#gNo'), async () => {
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
  // Intervenciones del personal que llegaron a la app del responsable (sin las propias)
  function intervsGrupo() {
    const g = miGrupo(); if (!g || !g.soyResponsable) return [];
    const propias = new Set(turno().vehiculos.map(x => x.id));
    return (g.intervenciones || []).filter(i => !propias.has(i.id)).map(i => Object.assign({}, i.datos, { id: i.id, _su: i.su, _nombre: i.nombre, _remota: true }));
  }
  const vivos = v => v.filter(x => !x.borrado);

  V['ter-grupo'] = function () {
    const g = miGrupo();
    if (!g || (!g.soyResponsable && !(g.miEstado === 'en_grupo' && g.verGrupo))) return ir('terminales');
    const pintar = () => {
      const g2 = miGrupo() || g, resp = g2.soyResponsable;
      const ins = leer('inspectores') || [];
      const tel = su => (ins.find(i => i.su === su) || {}).telefono;
      const intervs = g2.intervenciones || [];
      const faltan = g2.miembros.reduce((s, m) => s + (m.pendientes || 0), 0);
      const porPersona = su => intervs.filter(i => i.su === su);
      app.innerHTML = top(resp ? 'Mi grupo' : 'Intervenciones del grupo', 'Terminales · ' + g2.fecha, 'terminales') + '<main>' +
        (resp ? (faltan ? '<div class="aviso pend">Faltan sincronizar ' + faltan + ' intervención(es) de tu personal. Llegarán cuando tengan señal.</div>' : '') +
          '<div class="card"><h2>Personal</h2>' + (g2.miembros.length ? g2.miembros.map(m => '<div class="u-head" style="padding:10px 0;border-top:1px solid #EEF1F6"><div><b>' + esc(m.nombre) + '</b><div class="u-sub">' + esc(m.su) + ' · ' + porPersona(m.su).length + ' intervención(es)' + (m.pendientes ? ' · ' + m.pendientes + ' por sincronizar' : '') + '</div>' +
            (m.estado === 'sin_app' ? '<button class="link" data-invitar="' + esc(m.su) + '">Invitar a la app por WhatsApp</button>' : tel(m.su) ? '<button class="link" data-recordar="' + esc(m.su) + '">Recordar enviar pendientes</button>' : '') +
            '</div><span class="tag ' + (ESTADO_M[m.estado] || ['off', m.estado])[0] + '">' + (ESTADO_M[m.estado] || ['', m.estado])[1] + '</span></div>').join('') : '<p>Aún no agregas personal.</p>') +
          '<button class="btn sec" id="gEditar">' + ico('persona_mas') + 'Agregar o quitar personal</button></div>' +
          '<label class="card check"><input type="checkbox" id="gVer"' + (g2.verGrupo ? ' checked' : '') + '> Mi personal puede ver las intervenciones de todo el grupo</label>' : '') +
        '<div class="sec-title">Intervenciones del personal (' + intervs.filter(i => i.su !== usuario.su || !resp).length + ')</div>' +
        (intervs.length ? intervs.map(i => { const d = i.datos || {}; return (resp ? '<a class="card menu" href="#ter-vehiculo/g:' + esc(i.id) + '">' : '<div class="card menu">') +
          '<span class="ico">' + ico('bus', 26) + '</span><span class="txt"><b>' + esc(d.placa) + ' · ' + (d.tipo === 'EMBARQUE' ? 'Embarque' : 'Desembarque') + '</b><span>' + esc(i.nombre) + (i.registradoPor && i.registradoPor !== i.su ? ' (registrado por el responsable)' : '') + '<br>' + esc(d.hora) + ' horas · ' + esc(d.ruta) + ' · ' + (d.acta === 'control' ? 'Acta de control' : 'Acta conforme') + '</span></span>' +
          '<span class="tag ' + (d.enviado ? 'ok' : 'pend') + '">' + (d.enviado ? 'Enviado' : 'Pendiente') + '</span>' + (resp ? '</a>' : '</div>'); }).join('')
          : '<div class="card" style="text-align:center"><p>Todavía no llegan intervenciones.</p></div>') +
        '<button class="btn sec" id="gAct">Actualizar</button></main>' + nav('inicio');
      document.getElementById('gAct').onclick = e => conCarga(e.currentTarget, async () => { if (!navigator.onLine) throw new Error('Sin señal.'); await syncGrupo(); pintar(); });
      if (!resp) return;
      document.getElementById('gVer').onchange = e => conCarga(document.getElementById('gAct'), async () => { const r = await api('grupoVer', { token, ver: e.target.checked }); guardar('ter_grupo', r.grupo); });
      app.querySelectorAll('[data-recordar]').forEach(b => b.onclick = () => {
        const m = g2.miembros.find(x => x.su === b.dataset.recordar);
        window.open('https://wa.me/51' + tel(m.su) + '?text=' + encodeURIComponent('Hola ' + m.nombre.split(' ')[0] + ', tienes intervenciones pendientes de enviar en InspectApp. Ábrela con señal para que lleguen al grupo.'), '_blank');
      });
      app.querySelectorAll('[data-invitar]').forEach(b => b.onclick = () => {
        const m = g2.miembros.find(x => x.su === b.dataset.invitar);
        window.open('https://wa.me/?text=' + encodeURIComponent('Hola ' + m.nombre.split(' ')[0] + ', te invito a usar InspectApp para registrar tus intervenciones en Terminales. Entra aquí y toca "Crear usuario": ' + (CFG.APP_URL || location.href.split('#')[0])), '_blank');
      });
      document.getElementById('gEditar').onclick = () => editarPersonal(g2, pintar);
    };
    pintar();
    syncGrupo().then(() => { if (location.hash === '#ter-grupo') pintar(); });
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
        const t = turno(); if (t.inicio) { t.inicio.personal = lista.map(x => ({ su: x.su, nombre: x.nombre, sinApp: !!x.sinApp })).sort(porApellido2); guardarTurno(t); }
        v.remove(); toast('Personal actualizado.'); alTerminar();
      });
    });
  }
  const porApellido2 = (a, b) => { const ap = x => (x.nombre || '').split(' ').slice(-2).join(' '); return ap(a).localeCompare(ap(b), 'es'); };

  V.terminales = function () {
    const t = turno(), v = vivos(t.vehiculos), pend = v.filter(x => !x.enviado).length, g = miGrupo();
    const firma = JSON.stringify(g);
    const luego = () => syncGrupo().then(g2 => { if (location.hash === '#terminales' && JSON.stringify(miGrupo()) !== firma) V.terminales(); else revisarInvitacion(); });
    if (g && g.miEstado === 'en_grupo') {
      const sinSync = v.filter(x => !x.sync).length;
      app.innerHTML = top('Terminales', 'Reportes', 'reportes') + '<main>' +
        '<div class="aviso info">Estás en el grupo operativo de <b>' + esc(g.nombreResponsable) + '</b> (responsable). Tus intervenciones llegan a su app y su término las suma.</div>' +
        tarjetaMenu('ter-vehiculo', 'persona_mas', 'Registrar intervención', 'Sube el acta o escribe los datos') +
        tarjetaMenu('ter-vehiculos', 'bus', 'Mis intervenciones', v.length + ' registradas' + (sinSync ? ' · ' + sinSync + ' por sincronizar' : ' · todas en la app del responsable')) +
        (g.verGrupo ? tarjetaMenu('ter-grupo', 'lista', 'Intervenciones del grupo', 'Solo lectura') : '') +
        '<p class="ayuda" style="text-align:center">El grupo termina cuando el responsable envía el término, o a las 23:59.</p></main>' + nav('inicio');
      luego(); return;
    }
    const resp = g && g.soyResponsable;
    app.innerHTML = top('Terminales', 'Reportes', 'reportes') + '<main>' +
      '<div class="card"><div class="u-head"><div><b>Turno de hoy</b><div class="u-sub">' + esc(t.dia) + (t.inicio ? ' · ' + esc(t.inicio.hIni) + ' a ' + esc(t.inicio.hFin) + ' horas' : '') + '</div></div>' + estado(!!t.inicio) + '</div></div>' +
      tarjetaMenu('ter-inicio', 'reloj', 'Reporte de inicio', t.inicio ? 'Enviado. Puedes revisarlo o corregirlo.' : 'Horas, personal a cargo y apoyo') +
      tarjetaMenu('ter-vehiculos', 'bus', 'Vehículos del turno', v.length + ' registrados' + (pend ? ' · ' + pend + ' pendientes de enviar' : '')) +
      (resp ? tarjetaMenu('ter-grupo', 'persona_mas', 'Mi grupo', g.miembros.length + ' en tu personal · ' + (g.intervenciones || []).filter(i => i.su !== usuario.su).length + ' intervenciones recibidas') : '') +
      tarjetaMenu('ter-termino', 'ok', 'Reporte de término', t.partes.length ? 'Partes enviadas: ' + t.partes.sort().join(', ') + ' de 3' : 'Tres partes con los totales ya sumados') +
      '<p class="ayuda" style="text-align:center">Los datos del turno se borran al terminar el turno o a las 23:59. El historial se conserva.</p></main>' + nav('inicio');
    luego();
  };

  // ---------- Reporte de inicio ----------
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
  V['ter-inicio'] = function () {
    if (esMiembro()) return ir('terminales');
    const t = turno(), d0 = t.inicio || { hIni: '', hFin: '', pnp: 0, insts: [], personal: [] };
    const yoSU = usuario.su;
    const pintar = () => {
      const lista = (leer('inspectores') || []).filter(i => i.su !== yoSU).sort(porApellido);
      const marcados = new Set(d0.personal.map(x => x.su));
      const sinApp = d0.personal.filter(x => x.sinApp && !lista.some(i => i.su === x.su));
      document.getElementById('personal').innerHTML = (lista.length ? lista.map(i =>
        '<label class="check fila-check"><input type="checkbox" data-su="' + esc(i.su) + '"' + (marcados.has(i.su) ? ' checked' : '') + '> ' + esc(i.apellidos + ', ' + i.nombres) + '</label>').join('')
        : '<p class="ayuda">' + (navigator.onLine ? 'Aún no hay otros inspectores habilitados.' : 'Sin señal: la lista se descargará cuando tengas internet.') + '</p>') +
        sinApp.map(x => '<label class="check fila-check"><input type="checkbox" data-su="' + esc(x.su) + '" data-n="' + esc(x.nombre) + '" data-sinapp="1" checked> ' + esc(x.nombre) + ' (sin app)</label>').join('');
      document.getElementById('personal').querySelectorAll('input').forEach(c => c.onchange = act);
    };
    app.innerHTML = top('Reporte de inicio', 'Terminales', 'terminales') + '<main>' +
      '<div class="card"><h2>Datos del operativo</h2>' +
      campo('tFecha', 'Fecha', '<input id="tFecha" readonly value="' + esc(t.dia) + '">', null, true) +
      '<div class="dos"><div>' + campo('tIni', 'Hora de inicio', '<input id="tIni" type="time" value="' + esc(d0.hIni) + '">') + '</div><div>' + campo('tFin', 'Hora de término', '<input id="tFin" type="time" value="' + esc(d0.hFin) + '">') + '</div></div>' +
      '<div class="aviso info" style="margin:14px 0 0">Responsable: <b>' + esc(nombreCompleto(usuario)) + '</b><br>Cell Inst: ' + esc(usuario.telefono) + '</div></div>' +
      '<div class="card"><h2>Personal a cargo</h2><p>Elige a los inspectores que van contigo. Recibirán una invitación a tu grupo operativo y sus intervenciones llegarán a tu app.</p><div id="personal"></div>' +
      '<label>¿Alguien de tu personal aún no tiene la app?</label><div class="dos"><div class="campo"><input id="sNom" placeholder="Nombre completo"></div><div class="campo"><span class="pre">SU</span><input id="sSU" inputmode="numeric" maxlength="6" placeholder="6 dígitos"></div></div><button class="btn sec" id="bSinApp">+ Agregar inspector sin app</button></div>' +
      '<div class="card"><h2>Apoyo</h2>' + campo('tPnp', 'Efectivos policiales (0 si no hay)', '<input id="tPnp" type="number" min="0" inputmode="numeric" value="' + (d0.pnp || 0) + '">') +
      '<label>Otras instituciones</label><div id="insts"></div><button class="btn sec" id="bInst">+ Agregar institución</button></div>' +
      vistaPrevia('vp') + '<button class="btn ok" id="bEnviar">Enviar por WhatsApp</button><button class="btn sec" id="bCopiar">Copiar texto</button></main>' + nav('inicio');
    const insts = document.getElementById('insts');
    const filaInst = (n, c) => { const d = document.createElement('div'); d.className = 'dos inst'; d.innerHTML = '<div class="campo"><input class="in" placeholder="Institución" value="' + esc(n || '') + '"></div><div class="campo"><input class="ic" type="number" min="0" inputmode="numeric" placeholder="Personal" value="' + (c == null ? 1 : c) + '"></div><button class="quitar" aria-label="Quitar">×</button>'; d.querySelector('.quitar').onclick = () => { d.remove(); act(); }; insts.appendChild(d); };
    d0.insts.forEach(i => filaInst(i.n, i.c));
    document.getElementById('bInst').onclick = () => { filaInst('', 1); act(); };
    const datos = () => {
      const lista = leer('inspectores') || [];
      const personal = [...document.querySelectorAll('#personal input:checked')].map(c => { const i = lista.find(x => x.su === c.dataset.su); return i ? { su: i.su, nombre: i.nombres + ' ' + i.apellidos, ap: i.apellidos } : c.dataset.sinapp ? { su: c.dataset.su, nombre: c.dataset.n, sinApp: true, ap: c.dataset.n.split(' ').slice(-2).join(' ') } : null; }).filter(Boolean)
        .sort((a, b) => a.ap.localeCompare(b.ap, 'es')).map(x => { const o = { su: x.su, nombre: x.nombre }; if (x.sinApp) o.sinApp = true; return o; });
      return { fecha: t.dia, hIni: val('tIni'), hFin: val('tFin'), pnp: num('tPnp'), personal,
        insts: [...document.querySelectorAll('.inst')].map(r => ({ n: r.querySelector('.in').value.trim(), c: Math.max(0, parseInt(r.querySelector('.ic').value, 10) || 0) })).filter(x => x.n),
        resp: { su: usuario.su, nombre: nombreCompleto(usuario), tel: usuario.telefono } };
    };
    const act = () => { const d = datos(); document.getElementById('vp').innerHTML = wsp(textoInicio(Object.assign({}, d, { hIni: d.hIni || '--:--', hFin: d.hFin || '--:--' }))); };
    app.querySelector('main').addEventListener('input', act);
    pintar(); act();
    document.getElementById('bSinApp').onclick = () => {
      const n = val('sNom').replace(/\s+/g, ' '), su = val('sSU').replace(/\D/g, '');
      if (!n || su.length !== 6) return toast('Escribe el nombre completo y los 6 dígitos del código SU.');
      d0.personal = datos().personal.concat([{ su: 'SU' + su, nombre: n, sinApp: true }]);
      document.getElementById('sNom').value = ''; document.getElementById('sSU').value = ''; pintar(); act();
    };
    if (!(leer('inspectores') || []).length || navigator.onLine) bajarBases().then(() => { if (document.getElementById('personal')) { d0.personal = datos().personal; pintar(); act(); } });    const validar = () => { const d = datos(); campoErr('tIni', d.hIni ? '' : 'Escribe la hora de inicio.'); campoErr('tFin', d.hFin ? '' : 'Escribe la hora de término.'); if (!d.hIni || !d.hFin) throw new Error('Completa las horas.'); return d; };
    document.getElementById('bCopiar').onclick = () => copiarTexto(textoInicio(datos()));
    document.getElementById('bEnviar').onclick = () => {
      try {
        const d = validar(); const tt = turno(); tt.inicio = d;
        const abrirGrupo = d.personal.length > 0 || esResponsable();
        if (abrirGrupo) tt.grupoPendiente = true;
        guardarTurno(tt); enviarWhatsApp('Terminales', 'Reporte de inicio', textoInicio(d));
        if (abrirGrupo) syncGrupo();
      } catch (e) { toast(e.message); }
    };
  };

  // ---------- Vehículos del turno ----------
  V['ter-vehiculos'] = function () {
    const t = turno(), v = vivos(t.vehiculos), miem = esMiembro();
    if (miem && v.some(x => !x.sync) && navigator.onLine) syncGrupo().then(() => { if (location.hash === '#ter-vehiculos' && !vivos(turno().vehiculos).some(x => !x.sync)) V['ter-vehiculos'](); });
    app.innerHTML = top(miem ? 'Mis intervenciones' : 'Vehículos del turno', 'Terminales', 'terminales') + '<main>' +
      (!t.inicio && !miem ? '<div class="aviso pend">Aún no envías el reporte de inicio de este turno.</div>' : '') +
      (miem && v.some(x => !x.sync) ? '<div class="aviso pend">' + v.filter(x => !x.sync).length + ' intervención(es) llegarán a la app del responsable cuando tengas señal.</div>' : '') +
      '<button class="btn" data-ir="ter-vehiculo">' + ico('persona_mas') + 'Registrar nuevo vehículo</button>' +
      (v.length ? v.slice().reverse().map(x => '<a class="card menu" href="#ter-vehiculo/' + esc(x.id) + '"><span class="ico">' + ico('bus', 26) + '</span><span class="txt"><b>' + esc(x.placa) + ' · ' + (x.tipo === 'EMBARQUE' ? 'Embarque' : 'Desembarque') + '</b><span>' + esc(x.razon) + (x.aNombre ? '<br>A nombre de ' + esc(x.aNombre.nombre) : '') + '<br>' + esc(x.hora) + ' horas · ' + esc(x.ruta) + ' · ' + (x.acta === 'control' ? 'Acta de control' : 'Acta conforme') + '</span></span>' +
        '<span class="tag ' + (x.enviado ? 'ok' : 'pend') + '">' + (x.enviado ? 'Reportado' : 'Pendiente') + '</span></a>').join('')
        : '<div class="card" style="text-align:center"><p>Todavía no registras vehículos en este turno.</p></div>') + '</main>' + nav('inicio');
  };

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
    const emp = (leer('empresas') || {})[r.ruc] || {};
    return { acta: r.acta || 'conforme', tipo: r.tipo || '', razon: r.razon || '', ruc: r.ruc || '', placa: r.placa || '',
      hActa: r.horaFin || '', hora: emb ? redondeaMedia(r.horaFin || '') : (r.tipo ? r.horaIni || '' : ''), fecha: r.fecha || dia,
      conductores: r.conductores && r.conductores.length ? r.conductores : [{ n: '', l: '' }], ruta: r.ruta || '', dir: emp.direccion || '',
      pasajeros: r.pasajeros === '' || r.pasajeros == null ? '' : r.pasajeros, codigo: r.codigo || '', obs: [], numActa: r.numero || '', horaIniActa: r.horaIni || '', horaFinActa: r.horaFin || '' };
  }

  V['ter-vehiculo'] = function (id) {
    const t = turno(), remoto = id && id.indexOf('g:') === 0 ? (intervsGrupo().find(x => 'g:' + x.id === id) || null) : null;
    const previo = remoto || (id ? vivos(t.vehiculos).find(x => x.id === id) : null);
    if (id && !previo) return ir(remoto === null && id.indexOf('g:') === 0 ? 'ter-grupo' : 'ter-vehiculos');
    const gr = miGrupo(), conSinApp = gr && gr.soyResponsable ? gr.miembros.filter(m => m.estado === 'sin_app') : [];
    const leida = !id && actaLeida ? actaLeida : null; actaLeida = null;
    const d0 = previo || (leida ? desdeActa(leida, t.dia) : null) || { acta: 'conforme', tipo: '', razon: '', ruc: '', placa: '', hActa: '', hora: '', fecha: t.dia, conductores: [{ n: '', l: '' }], ruta: '', dir: '', pasajeros: '', codigo: '', obs: [] };
    let acta = d0.acta, tipo = d0.tipo, horaManual = !!previo;
    const fechaISO = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
    app.innerHTML = top(previo ? 'Vehículo ' + d0.placa : esMiembro() ? 'Registrar intervención' : 'Registrar vehículo', remoto ? 'Intervención de ' + remoto._nombre : 'Terminales', remoto ? 'ter-grupo' : 'ter-vehiculos') + '<main>' +
      (remoto ? '<div class="aviso info">Registrada por ' + esc(remoto._nombre) + '. Como responsable puedes corregirla o borrarla; los cambios se guardan en el grupo.</div>' : '') +
      (conSinApp.length && !remoto ? '<div class="card"><h2>¿A nombre de quién?</h2>' + campo('vANom', 'Intervención realizada por', '<select id="vANom"><option value="">Yo (' + esc(nombreCompleto(usuario)) + ')</option>' + conSinApp.map(m => '<option value="' + esc(m.su) + '"' + (d0.aNombre && d0.aNombre.su === m.su ? ' selected' : '') + '>' + esc(m.nombre) + ' (sin app)</option>').join('') + '</select>', 'Queda como "registrado por ti a nombre de" esa persona.', true) + '</div>' : '') +
      (previo ? '' : leida ? '<div class="aviso ok">Acta ' + (leida.acta === 'control' ? 'de control' : 'conforme') + (leida.numero ? ' N° ' + esc(leida.numero) : '') + ' leída. Confirma lo marcado con <b>Revisar</b> y completa lo que dice <b>Falta</b> con el botón Editar de cada bloque.</div>' +
        '<button class="btn sec" id="bOtraActa">Leer otra acta</button><input type="file" id="fActa" accept="image/*,application/pdf" hidden>'
        : '<div class="card"><h2>Leer el acta</h2><p>Sube la captura o el PDF del acta y la app llenará los datos. Antes de guardar, tú los revisas.</p>' +
          '<div class="aviso info" style="margin:10px 0 0;font-weight:400">Para que la lectura sea automática, escribe en la observación del acta: EMBARQUE · TUMBES - LIMA · 42 PASAJEROS.</div>' +
          '<button class="btn" id="bLeerActa">' + ico('reporte') + 'Subir captura o PDF del acta</button><input type="file" id="fActa" accept="image/*,application/pdf" hidden>' +
          '<p class="ayuda" style="text-align:center">O escribe los datos a mano aquí abajo.</p></div>') +
      '<div id="bloques"></div><div id="formActa"><div class="card" id="c-tipo"><h2>Tipo</h2><label>Acta</label>' + seg('acta', [['conforme', 'Acta conforme'], ['control', 'Acta de control']], acta) +
      '<label>Operación</label>' + seg('tipo', [['EMBARQUE', 'Embarque'], ['DESEMBARQUE', 'Desembarque']], tipo) +
      '<div id="codBox">' + campo('vCod', 'Código de la infracción', '<input id="vCod" placeholder="Ejemplo: C.4c 42.1.11" value="' + esc(d0.codigo) + '">') + '</div></div>' +
      '<div class="card" id="c-veh"><h2>Vehículo y empresa</h2>' +
      campo('vRuc', 'RUC', '<input id="vRuc" inputmode="numeric" maxlength="11" placeholder="11 dígitos" value="' + esc(d0.ruc) + '">') +
      campo('vRazon', 'Raz. Soc./Nombre (como figura en el acta)', '<input id="vRazon" value="' + esc(d0.razon) + '">') +
      campo('vPlaca', 'Placa', '<input id="vPlaca" style="text-transform:uppercase" maxlength="8" value="' + esc(d0.placa) + '">') +
      campo('vDir', 'Lugar de intervención', '<input id="vDir" placeholder="Dirección del terminal" value="' + esc(d0.dir) + '">', 'Se guarda para este RUC y se llenará sola la próxima vez.') + '</div>' +
      '<div class="card" id="c-viaje"><h2>Viaje y hora</h2><div id="horaBox"></div>' +
      campo('vFecha', '', '<input id="vFecha" type="date" value="' + fechaISO(d0.fecha) + '">') +
      campo('vRuta', 'Ruta', '<select id="vRuta"></select>') +
      campo('vPas', 'N.° de pasajeros', '<input id="vPas" type="number" min="0" inputmode="numeric" value="' + esc(d0.pasajeros) + '">') + '</div>' +
      '<div class="card" id="condBox"><h2>Conductores</h2><div id="conds"></div><button class="btn sec" id="bCond">+ Agregar conductor</button>' +
      campo('vObs', 'Observaciones adicionales (opcional, una por línea)', '<textarea id="vObs" rows="3">' + esc(d0.obs.join('\n')) + '</textarea>', null, true) + '</div></div>' +
      vistaPrevia('vp') + '<button class="btn ok" id="bEnviar">Guardar y enviar por WhatsApp</button><button class="btn sec" id="bGuardar">Guardar sin enviar</button><button class="btn sec" id="bCopiar">Copiar texto</button>' +
      (previo ? '<button class="btn peligro" id="bBorrar">Borrar vehículo</button>' : '') + '</main>' + nav('inicio');

    const conds = document.getElementById('conds');
    const filaCond = c => { const d = document.createElement('div'); d.className = 'cond'; d.innerHTML = '<div class="campo"><input class="cn" placeholder="Nombre del conductor" value="' + esc(c.n) + '"></div><div class="dos"><div class="campo"><input class="cl" placeholder="N.° de licencia" value="' + esc(c.l) + '"></div><button class="quitar" aria-label="Quitar">×</button></div>'; d.querySelector('.quitar').onclick = () => { if (conds.children.length > 1) { d.remove(); act(); } }; conds.appendChild(d); };
    d0.conductores.forEach(filaCond);
    document.getElementById('bCond').onclick = () => { filaCond({ n: '', l: '' }); act(); };

    const pintarTipo = () => {
      const rutaAct = val('vRuta') || d0.ruta;
      const lista = RUTAS.filter(r => tipo === 'EMBARQUE' ? /^Tumbes /.test(r) : tipo === 'DESEMBARQUE' ? / Tumbes$/.test(r) : true);
      document.getElementById('vRuta').innerHTML = '<option value="">Elige la ruta</option>' + lista.map(r => '<option' + (r === rutaAct ? ' selected' : '') + '>' + r + '</option>').join('');
      const emb = tipo === 'EMBARQUE';
      document.querySelector('label[for="vFecha"]').textContent = emb ? 'Fecha de salida' : 'Fecha de llegada';
      document.getElementById('horaBox').innerHTML = !tipo ? '<div class="aviso pend" style="margin:0">Elige embarque o desembarque.</div>' : emb
        ? campo('vHActa', 'Hora de término del acta', '<input id="vHActa" type="time" value="' + esc(d0.hActa) + '">') + campo('vHora', 'Hora del reporte', '<input id="vHora" type="time" value="' + esc(d0.hora) + '">', 'Se redondea a la media hora. Puedes cambiarla.')
        : campo('vHora', 'Hora de inicio del acta', '<input id="vHora" type="time" value="' + esc(d0.hora) + '">');
      document.getElementById('condBox').classList.toggle('oculto', !emb);
      const ha = document.getElementById('vHActa');
      if (ha) ha.oninput = () => { if (!horaManual) { document.getElementById('vHora').value = redondeaMedia(ha.value); act(); } };
      const hr = document.getElementById('vHora'); if (hr && emb) hr.addEventListener('input', () => { horaManual = true; });
      document.getElementById('codBox').classList.toggle('oculto', acta !== 'control');
    };
    const datos = () => {
      const f = val('vFecha'), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f);
      const emb = tipo === 'EMBARQUE';
      return { id: previo ? previo.id : nid(), acta, tipo, ruc: val('vRuc').replace(/\D/g, ''), razon: val('vRazon').replace(/\s+/g, ' '), placa: val('vPlaca').toUpperCase().replace(/\s+/g, ''),
        hActa: emb ? val('vHActa') : '', hora: val('vHora'), fecha: m ? m[3] + '/' + m[2] + '/' + m[1] : t.dia, ruta: val('vRuta'), dir: val('vDir'), pasajeros: val('vPas') === '' ? '' : num('vPas'),
        codigo: acta === 'control' ? val('vCod') : '', conductores: emb ? [...conds.querySelectorAll('.cond')].map(c => ({ n: c.querySelector('.cn').value.trim(), l: c.querySelector('.cl').value.trim() })) : [],
        obs: emb ? val('vObs').split('\n').map(s => s.trim()).filter(Boolean) : [], enviado: previo ? previo.enviado : false,
        numActa: d0.numActa || '', origen: d0.numActa ? 'acta' : (previo && previo.origen) || 'manual',
        aNombre: (() => { const su = val('vANom'); const m = su && conSinApp.find(x => x.su === su); return m ? { su: m.su, nombre: m.nombre } : (previo && previo.aNombre) || null; })() };
    };
    const act = () => { document.getElementById('vp').innerHTML = tipo ? wsp(textoVehiculo(datos())) : '<span class="ayuda">Elige embarque o desembarque para ver el reporte.</span>'; };
    document.getElementById('vRuc').addEventListener('input', e => {
      const r = e.target.value.replace(/\D/g, ''), emp = (leer('empresas') || {})[r];
      if (r.length === 11 && emp) {
        if (!val('vRazon')) document.getElementById('vRazon').value = emp.razon || '';
        if (!val('vDir')) document.getElementById('vDir').value = emp.direccion || '';
        act();
      }
    });
    enlazarSeg(app, (n, v) => { document.querySelector('[data-seg="' + n + '"]').classList.remove('err', 'duda'); if (n === 'acta') acta = v; else { d0.ruta = val('vRuta'); d0.hora = val('vHora'); d0.hActa = val('vHActa'); tipo = v; } pintarTipo(); act(); });
    app.querySelector('main').addEventListener('input', act); app.querySelector('main').addEventListener('change', act);
    pintarTipo(); act();
    if (navigator.onLine) bajarBases();
    const fA = document.getElementById('fActa');
    if (fA) {
      const abrir = () => fA.click();
      const b1 = document.getElementById('bLeerActa') || document.getElementById('bOtraActa'); b1.onclick = abrir;
      fA.onchange = () => { const f = fA.files[0]; if (!f) return; conCarga(b1, async () => { actaLeida = await leerArchivoActa(f); fA.value = ''; render(); }); };
    }
    if (leida) {
      const marca = (idc, cls) => { const e = document.getElementById(idc); const c = e && e.closest('.campo'); if (c) c.classList.add(cls); };
      const mapa = { razon: 'vRazon', ruta: 'vRuta', pasajeros: 'vPas', tipo: null, conductores: null };
      leida.dudoso.forEach(k => { if (mapa[k]) marca(mapa[k], 'duda'); });
      if (leida.dudoso.indexOf('tipo') >= 0) document.querySelector('[data-seg="tipo"]').classList.add('duda');
      if (leida.dudoso.indexOf('conductores') >= 0) conds.querySelectorAll('.campo').forEach(c => c.classList.add('duda'));
      if (tipo === 'EMBARQUE' && d0.hora) marca('vHora', 'duda');
      [['vRuc', d0.ruc], ['vRazon', d0.razon], ['vPlaca', d0.placa], ['vDir', d0.dir], ['vHora', d0.hora], ['vRuta', d0.ruta], ['vPas', d0.pasajeros === '' ? '' : 1]].forEach(([k, v]) => { if (!v) marca(k, 'err'); });
      if (acta === 'control' && !d0.codigo) marca('vCod', 'err');
      if (!tipo) document.querySelector('[data-seg="tipo"]').classList.add('err');
      if (!d0.dir && d0.ruc) campoErr('vDir', 'Primera vez con este RUC: escribe la dirección del terminal. Se recordará.');
      app.querySelector('main').addEventListener('input', e => { const c = e.target.closest('.campo'); if (c) c.classList.remove('duda'); });
      document.getElementById('formActa').classList.add('oculto');
    }

    // ---- Revisión del acta leída: bloques de solo lectura con botón Editar (diseño aprobado) ----
    const editados = new Set();
    function pintarBloques() {
      const caja = document.getElementById('bloques'); if (!caja) return;
      const d = datos(), dud = new Set(leida.dudoso);
      const fila = (etq, v, duda) => '<div><dt>' + etq + '</dt><dd>' + (v === '' || v == null ? '<span class="tag err">Falta</span>' : esc(v) + (duda ? ' <span class="tag pend">Revisar</span>' : '')) + '</dd></div>';
      const bloque = (id, titulo, filas) => '<div class="card bloque" data-b="' + id + '"><div class="u-head"><h2>' + titulo + '</h2><button class="btn-mini" data-editar-b="' + id + '">Editar</button></div>' +
        (editados.has(id) ? '<span class="tag info">Editado a mano</span>' : '') + '<dl class="dl">' + filas + '</dl></div>';
      const ed = k => dud.has(k) && !editadoCampo.has(k);
      const emb = d.tipo === 'EMBARQUE';
      let html = bloque('c-tipo', 'Tipo de acta', fila('Acta', d.acta === 'control' ? 'Acta de control' : 'Acta conforme') + (d.numActa ? fila('N° de acta', d.numActa) : '') +
        fila('Operación', d.tipo ? (emb ? 'Embarque' : 'Desembarque') : '', ed('tipo')) + (d.acta === 'control' ? fila('Código', d.codigo) : ''));
      html += bloque('c-veh', 'Vehículo y empresa', fila('Placa', d.placa) + fila('Raz. Soc./Nombre', d.razon, ed('razon')) + fila('RUC', d.ruc) + fila('Lugar de intervención', d.dir));
      html += bloque('c-viaje', 'Viaje y hora', fila(emb ? 'Fecha de salida' : 'Fecha de llegada', d.fecha) +
        (emb ? fila('Hora fin del acta', d.hActa) + fila('Hora del reporte', d.hora, !editadoCampo.has('hora')) : fila('Hora ini. del acta', d.hora)) +
        fila('Ruta', d.ruta, ed('ruta')) + fila('N.° de pasajeros', d.pasajeros === '' ? '' : String(d.pasajeros), ed('pasajeros')));
      if (emb) html += bloque('condBox', 'Conductores', d.conductores.map((c, i) => fila('Conductor ' + p2(i + 1), c.n, ed('conductores')) + fila('N.° de licencia', c.l)).join('') + (d.obs.length ? fila('Observaciones adicionales', d.obs.join(' · ')) : ''));
      caja.innerHTML = html;
      if (emb && !editadoCampo.has('hora') && d.hora) caja.querySelector('[data-b="c-viaje"] dl').insertAdjacentHTML('afterend', '<div class="aviso pend" style="margin:10px 0 0">La hora fin del acta (' + esc(d.hActa) + ') se redondeó a <b>' + esc(d.hora) + '</b>. <button class="link" id="bAprobarHora">Aprobar</button> o tócala en Editar para cambiarla.</div>');
      const ah = document.getElementById('bAprobarHora'); if (ah) ah.onclick = () => { editadoCampo.add('hora'); pintarBloques(); };
      caja.querySelectorAll('[data-editar-b]').forEach(b => b.onclick = () => editarBloque(b.dataset.editarB));
    }
    const editadoCampo = new Set();
    function editarBloque(id) {
      const card = document.getElementById(id), lugar = card.parentNode, sig = card.nextSibling;
      const velo = document.createElement('div'); velo.className = 'velo';
      velo.innerHTML = '<div class="hoja" role="dialog"><div id="slot"></div><button class="btn" id="bListo">Listo</button></div>';
      document.body.appendChild(velo); velo.querySelector('#slot').appendChild(card);
      const antes = JSON.stringify(datos());
      velo.querySelector('#bListo').onclick = () => {
        lugar.insertBefore(card, sig); velo.remove();
        const despues = datos(), a = JSON.parse(antes);
        if (JSON.stringify(despues) !== antes) {
          editados.add(id);
          ['tipo', 'razon', 'ruta', 'pasajeros', 'hora'].forEach(k => { if (String(a[k]) !== String(despues[k])) editadoCampo.add(k); });
          if (JSON.stringify(a.conductores) !== JSON.stringify(despues.conductores)) editadoCampo.add('conductores');
        }
        // abrir y cerrar un bloque cuenta como revisado
        ({ 'c-tipo': ['tipo'], 'c-veh': ['razon'], 'c-viaje': ['ruta', 'pasajeros', 'hora'], condBox: ['conductores'] }[id] || []).forEach(k => editadoCampo.add(k));
        pintarBloques(); act();
      };
    }

    if (leida) pintarBloques();

    const validar = () => {
      const d = datos(); let ok = true;
      const c = (id, mal, msg) => { campoErr(id, mal ? msg : ''); if (mal) ok = false; };
      if (!d.tipo) { toast('Elige embarque o desembarque.'); throw new Error('Elige embarque o desembarque.'); }
      c('vRuc', !/^\d{11}$/.test(d.ruc), 'El RUC debe tener 11 dígitos.');
      c('vRazon', !d.razon, 'Escribe la razón social.');
      c('vPlaca', !/^[A-Z0-9-]{5,8}$/.test(d.placa), 'Revisa la placa.');
      c('vDir', !d.dir, 'Escribe el lugar de intervención.');
      c('vHora', !d.hora, 'Escribe la hora.');
      c('vRuta', !d.ruta, 'Elige la ruta.');
      c('vPas', d.pasajeros === '', 'Escribe la cantidad de pasajeros.');
      if (d.acta === 'control') c('vCod', !d.codigo, 'Escribe el código de la infracción.');
      if (d.tipo === 'EMBARQUE' && !d.conductores.some(x => x.n)) { ok = false; toast('Escribe al menos un conductor.'); }
      if (!ok && leida) { pintarBloques(); throw new Error('Completa lo que dice "Falta" con el botón Editar.'); }
      if (!ok) throw new Error('Revisa los campos marcados en rojo.');
      return d;
    };
    const guardarV = enviado => {
      const d = validar(); if (enviado) d.enviado = true;
      const tt = turno(), i = tt.vehiculos.findIndex(x => x.id === d.id);
      const delGrupo = intervsGrupo().concat(((miGrupo() || {}).intervenciones || []).map(x => Object.assign({}, x.datos, { id: x.id })));
      if (delGrupo.some(x => x.id !== d.id && x.placa === d.placa && x.hora === d.hora && x.tipo === d.tipo)) toast('Aviso: otro inspector del grupo ya registró esta placa a la misma hora. Revisa que no sea un duplicado.');
      if (remoto) {
        if (!navigator.onLine) throw new Error('Necesitas señal para corregir la intervención de tu personal.');
        d._remoto = true; return d;
      }
      if (esMiembro()) d.sync = false;
      // posible duplicado: misma placa y misma hora en el turno
      if (d.numActa && tt.vehiculos.some(x => x.id !== d.id && x.numActa === d.numActa)) throw new Error('Esta acta (N° ' + d.numActa + ') ya está registrada en el turno.');
      if (tt.vehiculos.some(x => x.id !== d.id && x.placa === d.placa && x.hora === d.hora && x.tipo === d.tipo)) toast('Aviso: ya registraste esta placa a la misma hora.');
      if (i >= 0) tt.vehiculos[i] = d; else tt.vehiculos.push(d);
      guardarTurno(tt);
      const emp = leer('empresas') || {}, e0 = emp[d.ruc];
      if (!e0 || e0.razon !== d.razon || e0.direccion !== d.dir) {
        emp[d.ruc] = { razon: d.razon, direccion: d.dir }; guardar('empresas', emp);
        if (navigator.onLine && CFG.API_URL) api('guardarEmpresa', { token, ruc: d.ruc, razon: d.razon, direccion: d.dir }).catch(() => {});
      }
      return d;
    };
    document.getElementById('bCopiar').onclick = () => { if (!tipo) return toast('Elige embarque o desembarque.'); copiarTexto(textoVehiculo(datos())); };
    const guardarRemoto = async (d, borrar) => {
      const g = miGrupo(), limpio = Object.assign({}, d); delete limpio._remoto;
      await api('intervGuardar', { token, intervenciones: [{ id: remoto.id, grupo: g.id, su: remoto._su, nombre: remoto._nombre, datos: limpio, borrado: !!borrar }] });
      await syncGrupo();
    };
    const despues = () => { if (esMiembro()) syncGrupo(); ir(remoto ? 'ter-grupo' : 'ter-vehiculos'); };
    document.getElementById('bGuardar').onclick = e => { try { const d = guardarV(false); if (d._remoto) return conCarga(e.currentTarget, async () => { await guardarRemoto(d); toast('Intervención corregida.'); ir('ter-grupo'); }); toast(esMiembro() ? 'Guardada. Llegará a la app del responsable.' : 'Vehículo guardado como pendiente.'); despues(); } catch (er) { if (!/Elige/.test(er.message)) toast(er.message); } };
    document.getElementById('bEnviar').onclick = e => { try { const d = guardarV(true); if (d._remoto) { delete d._remoto; return conCarga(e.currentTarget, async () => { await guardarRemoto(d); enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + d.placa, textoVehiculo(d)); ir('ter-grupo'); }); } enviarWhatsApp('Terminales', 'Reporte por vehículo · ' + d.placa, textoVehiculo(d)); despues(); } catch (er) { if (!/Elige/.test(er.message)) toast(er.message); } };
    const bb = document.getElementById('bBorrar');
    if (bb) bb.onclick = () => ventana('<h3>¿Borrar este vehículo?</h3><p class="ayuda">Se quitará del turno y no se sumará en el término. Lo que ya enviaste queda en el historial.</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="bSi">Borrar</button></div>', v => {
      v.querySelector('#bSi').onclick = e => {
        if (remoto) return conCarga(e.currentTarget, async () => { if (!navigator.onLine) throw new Error('Necesitas señal.'); await guardarRemoto(previo, true); v.remove(); toast('Intervención borrada.'); ir('ter-grupo'); });
        const tt = turno();
        if (esMiembro()) { const x = tt.vehiculos.find(y => y.id === previo.id); x.borrado = true; x.sync = false; }
        else tt.vehiculos = tt.vehiculos.filter(x => x.id !== previo.id);
        guardarTurno(tt); v.remove(); toast('Vehículo borrado.'); despues();
      };
    });
  };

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
  V['ter-termino'] = function () {
    if (esMiembro()) return ir('terminales');
    const t = turno(), g = miGrupo(), v = vivos(t.vehiculos).concat(intervsGrupo()), ini = t.inicio;
    if (!ini) {
      app.innerHTML = top('Reporte de término', 'Terminales', 'terminales') + '<main><div class="card" style="text-align:center"><h2>Primero envía el reporte de inicio</h2><p>El término usa las horas y el personal del reporte de inicio.</p><button class="btn" data-ir="ter-inicio">Ir al reporte de inicio</button></div></main>' + nav('inicio');
      return;
    }
    const pend = vivos(t.vehiculos).filter(x => !x.enviado).length, IC = v.filter(x => x.acta !== 'control').length, AC = v.length - IC;
    const faltanG = g && g.soyResponsable ? g.miembros.reduce((s, m) => s + (m.pendientes || 0), 0) : 0;
    const invitados = g && g.soyResponsable ? g.miembros.filter(m => m.estado === 'invitado').length : 0;
    if (g && g.soyResponsable && location.hash === '#ter-termino' && !V['ter-termino']._sync) { V['ter-termino']._sync = true; syncGrupo().then(() => { if (location.hash === '#ter-termino') V['ter-termino'](); V['ter-termino']._sync = false; }); }
    const o0 = t.cierre || { hFin: ini.hFin, instNueva: '', extra: [], todoReg: true, r1: 0, r2: 0, r3: 0, accidente: false, accTxt: '' };
    app.innerHTML = top('Reporte de término', 'Terminales', 'terminales') + '<main>' +
      (pend ? '<div class="aviso pend">Tienes ' + pend + ' vehículo(s) pendiente(s) de enviar. Igual se suman en el término.</div>' : '') +
      (faltanG ? '<div class="aviso pend">Faltan sincronizar ' + faltanG + ' intervención(es) de tu personal. Pídeles que abran la app con señal antes de enviar el término.</div>' : '') +
      (invitados ? '<div class="aviso info">' + invitados + ' inspector(es) aún no aceptan la invitación a tu grupo.</div>' : '') +
      (g && g.soyResponsable ? '<div class="aviso info">El término suma ' + vivos(t.vehiculos).length + ' tuyas y ' + intervsGrupo().length + ' de tu personal.</div>' : '') +
      '<div class="card"><h2>Resumen del turno</h2><dl class="dl"><div><dt>Vehículos</dt><dd>' + v.length + '</dd></div><div><dt>Actas conformes</dt><dd>' + IC + '</dd></div><div><dt>Actas de control</dt><dd>' + AC + '</dd></div></dl>' +
      campo('kFin', 'Hora de término (puedes cambiarla)', '<input id="kFin" type="time" value="' + esc(o0.hFin) + '">') + '</div>' +
      '<div class="card"><h2>Preguntas finales</h2>' +
      campo('kInst', '¿Llegó otra institución durante el operativo? (opcional)', '<input id="kInst" placeholder="Ejemplo: Fiscalía (02)" value="' + esc(o0.instNueva) + '">', null, true) +
      campo('kExtra', 'Otras incidencias (opcional, una por línea)', '<textarea id="kExtra" rows="3">' + esc(o0.extra.join('\n')) + '</textarea>', 'El texto del celular institucional siempre va primero.', true) +
      '<label class="check" style="margin-top:14px"><input type="checkbox" id="kTodo"' + (o0.todoReg ? ' checked' : '') + '> Todas las intervenciones quedaron registradas en Siscott móvil</label>' +
      '<div id="kNo" class="tres"><div>' + campo('kR1', 'IC en App', '<input id="kR1" type="number" min="0" value="' + o0.r1 + '">', null, true) + '</div><div>' + campo('kR2', 'Falla de App', '<input id="kR2" type="number" min="0" value="' + o0.r2 + '">', null, true) + '</div><div>' + campo('kR3', 'Sin celular', '<input id="kR3" type="number" min="0" value="' + o0.r3 + '">', null, true) + '</div></div>' +
      '<label class="check" style="margin-top:14px"><input type="checkbox" id="kAcc"' + (o0.accidente ? ' checked' : '') + '> Hubo accidentes de tránsito</label>' +
      '<div id="kAccBox">' + campo('kAccTxt', 'Describe el accidente', '<textarea id="kAccTxt" rows="3">' + esc(o0.accTxt) + '</textarea>') + '</div></div>' +
      [1, 2, 3].map(i => '<div class="card"><div class="u-head"><h2>Parte ' + i + '</h2>' + estado(t.partes.indexOf(i) >= 0) + '</div><div class="vista" id="vp' + i + '"></div><button class="btn ok" data-parte="' + i + '">Enviar parte ' + i + '</button><button class="btn sec" data-copiar="' + i + '">Copiar texto</button></div>').join('') +
      '<button class="btn peligro" id="bCerrar">Terminar turno y borrar datos</button></main>' + nav('inicio');
    const opciones = () => ({ hFin: val('kFin') || ini.hFin, instNueva: val('kInst'), extra: val('kExtra').split('\n').map(s => s.trim()).filter(Boolean),
      todoReg: document.getElementById('kTodo').checked, r1: num('kR1'), r2: num('kR2'), r3: num('kR3'), accidente: document.getElementById('kAcc').checked, accTxt: val('kAccTxt') });
    const act = () => {
      const o = opciones();
      document.getElementById('kNo').classList.toggle('oculto', o.todoReg);
      document.getElementById('kAccBox').classList.toggle('oculto', !o.accidente);
      const g = textosTermino(ini, v, o); [1, 2, 3].forEach(i => { document.getElementById('vp' + i).innerHTML = wsp(g[i - 1]); });
      const tt = turno(); tt.cierre = o; guardarTurno(tt);
    };
    app.querySelector('main').addEventListener('input', act); app.querySelector('main').addEventListener('change', act); act();
    app.querySelectorAll('[data-copiar]').forEach(b => b.onclick = () => copiarTexto(textosTermino(ini, v, opciones())[b.dataset.copiar - 1]));
    app.querySelectorAll('[data-parte]').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.parte), tt = turno();
      if (tt.partes.indexOf(i) < 0) tt.partes.push(i); guardarTurno(tt);
      enviarWhatsApp('Terminales', 'Reporte de término · parte ' + i, textosTermino(ini, v, opciones())[i - 1]);
      b.closest('.card').querySelector('.tag').outerHTML = estado(true);
    });
    document.getElementById('bCerrar').onclick = () => {
      const faltan = [1, 2, 3].filter(i => turno().partes.indexOf(i) < 0);
      ventana('<h3>¿Terminar el turno?</h3><p class="ayuda">' + (faltan.length ? '<b>Aún no envías la parte ' + faltan.join(' y ') + '.</b> ' : '') + 'Se borrarán los datos del turno de este celular. El historial se conserva.</p><div class="btn-row"><button class="btn sec" data-cerrar>Cancelar</button><button class="btn peligro" id="bSi">Terminar</button></div>', w => {
        w.querySelector('#bSi').onclick = () => {
          if (esResponsable() && navigator.onLine && CFG.API_URL) api('grupoCerrar', { token }).catch(() => {});
          guardar('ter_turno', null); guardar('ter_grupo', null); w.remove(); toast('Turno terminado. El historial se conserva.'); ir('terminales');
        };
      });
    };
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
    window.scrollTo(0, 0);
    V[ruta](param);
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
