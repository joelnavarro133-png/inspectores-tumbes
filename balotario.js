/* InspectApp · Balotario SUTRAN: simulacros, buscador y revisión de claves.
   Las preguntas no van en este archivo: llegan del servidor después del ingreso y se guardan en el celular para usarlas sin señal. */
window.IABalotario = function (H) {
  'use strict';
  const { app, esc, ico, tag, top, nav, pie, aviso, vacio, toast, ventana, api, ir, conCarga, render } = H, $ = id => document.getElementById(id);
  const leer = k => H.leer('bal_' + k), guardar = (k, v) => H.guardar('bal_' + k, v);
  const admin = H.esAdmin, mover = f => { const y = scrollY; f(); scrollTo(0, y); };
  const menu = (r, i, t, s, x) => '<a href="#' + r + '" class="card menu fino"><span class="ci">' + ico(i) + '</span><span class="txt"><b>' + t + '</b> ' + (x || '') + '<span>' + s + '</span></span><span class="flecha">' + ico('flecha') + '</span></a>';

  // ---------- Datos ----------
  // DATOS = { q: preguntas, im: imágenes }. Van en la caché del celular y se borran al cerrar sesión.
  const CAJA = 'balotario', URL_D = './balotario-datos', URL_I = './balotario-imagenes';
  let DATOS = null, PDF = null, version = '', cambios = {}, nuevas = [], POR = {}, TXT = {}, EXTRA = {}, NOHAY = {}, conFotos = false, bajando = false, vistoEn = 0, pidiendo = null, falla = '';
  // PDF: lo que subió el administrador. DATOS: eso más las preguntas que agregó.
  const poner = g => { PDF = g.datos; version = g.version; cambios = g.cambios || {}; nuevas = g.nuevas || []; DATOS = { q: nuevas.map(x => Object.assign({ pg: [], im: [], du: [], nueva: true }, x, alternativas(x.o))).concat(PDF.q), im: Object.assign({}, EXTRA, PDF.im) }; POR = {}; TXT = {}; DATOS.q.forEach(q => POR[q.id] = q); };
  const guardarCaja = async () => { try { const c = await caches.open(CAJA); await c.put(URL_D, new Response(JSON.stringify({ version, cambios, nuevas, datos: PDF }))); } catch (e) { } };
  // Imágenes que agregó el administrador: se bajan aparte, una sola vez, y quedan en el celular para usarlas sin señal
  const guardarFotos = async () => { try { const c = await caches.open(CAJA); await c.put(URL_I, new Response(JSON.stringify(EXTRA))); } catch (e) { } };
  async function bajarFotos() {
    if (bajando || !DATOS || !navigator.onLine) return; bajando = true;
    try {
      const usa = new Set(DATOS.q.flatMap(q => ver(q).im)), falta = [...usa].filter(k => !DATOS.im[k] && !NOHAY[k]), sobra = Object.keys(EXTRA).filter(k => !usa.has(k));
      sobra.forEach(k => delete EXTRA[k]); if (sobra.length) await guardarFotos();
      while (falta.length) {
        const l = falta.splice(0, 5), t = H.token(), r = await api('balotarioImagenes', { token: t, claves: l });
        if (!DATOS || H.token() !== t) return;
        l.forEach(k => { const u = r.im[k]; if (!u) { NOHAY[k] = 1; return; } EXTRA[k] = DATOS.im[k] = u; document.querySelectorAll('[data-falta="' + k + '"]').forEach(e => e.outerHTML = foto(k)); });
        await guardarFotos();
      }
    } catch (e) { } finally { bajando = false; }
  }
  const leerCaja = async () => { try { const r = await (await caches.open(CAJA)).match(URL_D); return r ? await r.json() : null; } catch (e) { return null; } };
  function traer() {
    return pidiendo = pidiendo || (async () => {
      falla = '';
      if (!DATOS) { const g = await leerCaja(); try { const r = await (await caches.open(CAJA)).match(URL_I); EXTRA = r ? await r.json() : {}; } catch (e) { EXTRA = {}; } if (g && g.datos) poner(g); }
      if (!navigator.onLine && DATOS) return;
      if (DATOS && Date.now() - vistoEn < 600000) return;
      try {
        const r = await api('balotario', { token: H.token(), version }); vistoEn = Date.now();
        if (!r.version) { DATOS = null; falla = 'vacio'; return; }
        const antes = JSON.stringify([cambios, nuevas]), nuevo = !!r.datos;
        conFotos = !!r.imagenes; poner({ version: r.version, cambios: r.cambios, nuevas: r.nuevas, datos: r.datos || PDF });
        if (nuevo || antes !== JSON.stringify([cambios, nuevas])) await guardarCaja();
      } catch (e) { if (!DATOS) falla = /Acción desconocida/.test(e.message) ? 'servidor' : e.message; }
    })().finally(() => { pidiendo = null; bajarFotos(); });
  }
  const borrar = () => window.caches ? caches.delete(CAJA).catch(() => { }) : Promise.resolve();
  // Cada pantalla espera las preguntas. Si ya están, se dibuja de una vez y se busca si hay cambios para la próxima.
  const con = f => () => {
    const r = location.hash, aqui = () => location.hash === r;
    if (DATOS) { traer(); return f(); }
    app.innerHTML = top('Balotario', 'Inicio', 'inicio') + '<main><div role="status" aria-label="Cargando">' + '<div class="card esq"><i class="q"></i><div><i></i><i class="c"></i></div></div>'.repeat(4) + '</div></main>' + nav('inicio');
    traer().then(() => { if (!aqui()) return; if (DATOS) return f(); sinDatos(); });
  };
  function sinDatos() {
    const m = app.querySelector('main');
    if (falla === 'vacio') m.innerHTML = admin() ? '<section class="card"><h2>Sube las preguntas</h2><p>Elige el archivo balotario-preguntas.json. Se guarda en tu Google Drive y solo lo reciben los usuarios que ingresan a la app.</p>' + botonSubir() + '</section>' : vacio('tarea', 'Aún no está disponible', 'El administrador todavía no sube las preguntas.');
    else if (falla === 'servidor') m.innerHTML = vacio('tarea', 'Aún no está disponible', admin() ? 'Falta actualizar el Apps Script de tu Google Sheets.' : 'El administrador está preparando este apartado.');
    else m.innerHTML = vacio('sin_red', 'No se pudo cargar', esc(falla), 'ambar', '<button class="btn" id="bOtra">Reintentar</button>');
    if ($('bOtra')) $('bOtra').onclick = render;
    enlazarSubir();
  }
  const botonSubir = suave => '<button class="btn' + (suave ? ' suave' : '') + '" id="bSubir">' + ico('nube', 20) + 'Subir archivo de preguntas</button><input type="file" id="bArch" accept=".json,application/json" hidden>';
  function enlazarSubir() {
    const b = $('bSubir'), a = $('bArch'); if (!b) return; b.onclick = () => a.click();
    a.onchange = () => { const f = a.files[0]; a.value = ''; if (!f) return; conCarga(b, async () => {
      let d; try { d = JSON.parse(await f.text()); } catch (e) { throw new Error('El archivo no tiene el formato del balotario.'); }
      await api('adminBalotarioSubir', { token: H.token(), datos: d }); vistoEn = 0; if (pidiendo) await pidiendo; await traer(); if (!DATOS) throw new Error('No se pudieron leer las preguntas. Intenta de nuevo.'); toast('Preguntas guardadas.'); if (/^#bal/.test(location.hash)) render();
    }); };
  }

  // ---------- Preguntas ----------
  const MATERIAS = ['Transporte', 'Pesos y Medidas', 'Servicios Complementarios', 'Tránsito'], LETRA = 'ABCDEF';
  // La pregunta con la corrección del administrador, si tiene
  const ver = q => { const c = cambios[q.id]; return c && c.k < (c.o || q.o).length ? Object.assign({}, q, c, alternativas(c.o || q.o), { du: [], ok: true }) : q; };
  // Cómo se mezclan las alternativas: las que nombran letras no se mezclan y «todas las anteriores» va al final
  const alternativas = o => { const fin = o.map((x, i) => /(todas|ninguna|ninguno).{0,25}(anteriores|alternativas|opciones)/i.test(x) ? i : -1).filter(i => i >= 0); return { fijo: o.some(x => /^(solo\s+)?\(?[a-e]\b\s*[).]?\s*(,|y|e)\s*\(?[a-e]\b|^(solo\s+)?[a-e]\)\s*es correcta|\ba\)\s*(,|y)\s*b\)/i.test(x)) ? 1 : 0, fin: fin.length ? fin : undefined }; };
  const sinTilde = s => { let r = ''; for (const c of String(s)) { const b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); r += b.length === c.length ? b : c; } return r; };
  const texto = q => TXT[q.id] || (TXT[q.id] = sinTilde([q.id, q.p, q.c, q.o.join(' '), q.t].join(' ')));
  function marcar(s, b) { const q = sinTilde(b.trim()); s = String(s); if (q.length < 2) return esc(s); const n = sinTilde(s); let r = '', i = 0, j; while ((j = n.indexOf(q, i)) >= 0) { r += esc(s.slice(i, j)) + '<mark>' + esc(s.slice(j, j + q.length)) + '</mark>'; i = j + q.length; } return r + esc(s.slice(i)); }
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Si una alternativa nombra a otras por su letra, no se mezclan. «Todas las anteriores» queda siempre al final.
  const orden = q => { const t = q.o.map((_, i) => i); if (q.fijo) return t; const f = q.fin || []; return mezclar(t.filter(i => !f.includes(i))).concat(f); };
  const ordenDe = (x, q) => x[1].length === q.o.length ? x[1] : q.o.map((_, i) => i);
  const fallas = () => leer('fallas') || [];
  function disponibles(c) {
    const f = c.falladas ? fallas() : null, ya = {};
    return mezclar(DATOS.q).map(ver).filter(q => (c.m === 'Todas' || q.m === c.m) && (!c.t || q.t === c.t) && (!f || f.includes(q.id)) && q.k >= 0 && (c.dudosas || !q.du.length))
      .filter(q => { const g = q.g || q.id; if (ya[g]) return false; return ya[g] = true; }); // de las repetidas sale solo una
  }
  const temas = m => [...new Set(DATOS.q.map(ver).filter(q => m === 'Todas' || q.m === m).map(q => q.t))].sort((a, b) => a.localeCompare(b, 'es'));
  const reloj = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const foto = h => DATOS.im[h] ? '<button type="button" class="b-img" data-zoom="' + h + '" aria-label="Ampliar imagen"><img src="' + DATOS.im[h] + '" alt="Imagen de la pregunta"></button>' : '<div class="b-img b-falta" data-falta="' + h + '">' + ico('camara', 20) + 'La imagen se verá cuando tengas señal</div>';
  const fotos = q => q.im.map(foto).join('');
  // Deja la imagen en jpeg, con fondo blanco y de hasta 350 KB, para que el texto se lea y pese poco
  const achicar = file => new Promise((si, no) => {
    const i = new Image(), u = URL.createObjectURL(file), fin = f => { URL.revokeObjectURL(u); f(); };
    i.onerror = () => fin(() => no(new Error('No se pudo abrir la imagen. Prueba con otra.')));
    i.onload = () => fin(() => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); let r = '';
      for (const lado of [1600, 1200, 900]) { const k = Math.min(1, lado / Math.max(i.naturalWidth, i.naturalHeight)); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); for (const q of [.85, .7, .55]) { r = c.toDataURL('image/jpeg', q); if (r.length < 480000) return si(r); } }
      si(r);
    });
    i.src = u;
  });
  const caso = (t, largo) => !t ? '' : '<div class="b-caso' + (!largo && t.length > 300 ? ' corto' : '') + '"><b>Caso</b><div>' + esc(t) + '</div>' + (!largo && t.length > 300 ? '<button type="button" class="b-mas" data-mas>Ver el caso completo</button>' : '') + '</div>';
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mas]'); if (m) { const c = m.parentNode, v = c.classList.toggle('corto'); m.textContent = v ? 'Ver el caso completo' : 'Ver menos'; return; }
    const z = e.target.closest('[data-zoom]'); if (z) { const d = document.createElement('div'); d.className = 'foto-full b-zoom'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Imagen ampliada'); d.cerrar = () => d.remove(); d.innerHTML = '<img src="' + DATOS.im[z.dataset.zoom] + '" alt="Imagen ampliada"><button aria-label="Cerrar">' + ico('cerrar') + '</button>'; d.onclick = () => d.remove(); document.body.appendChild(d); return; }
    const ed = e.target.closest('[data-editar]'); if (ed) editar(ed.dataset.editar); if (e.target.closest('[data-nueva]')) editar(null);
  });

  const V = {}, pinta = r => V[r]();
  V.balotario = () => {
    const h = leer('hist') || [], s = leer('sim'), d = DATOS.q.map(ver).filter(q => q.du.length || q.k < 0).length, mejor = h.length ? Math.max(...h.map(x => x.nota)) : null;
    app.innerHTML = top('Balotario', 'Inicio', 'inicio') + '<main><div class="b-hero"><div class="kpi5"><b>' + DATOS.q.length + '</b><small>Preguntas</small></div><div class="kpi5"><b>' + h.length + '</b><small>Simulacros</small></div><div class="kpi5"><b>' + (mejor == null ? '–' : mejor) + '</b><small>Mejor nota</small></div></div>' +
      (s ? '<section class="card activo-b"><h2>Simulacro en curso</h2><p>' + Object.keys(s.r).length + ' de ' + s.l.length + ' respondidas' + (s.fin ? ' · quedan ' + reloj((s.fin - Date.now()) / 1000) : '') + '</p><button class="btn" data-ir="bal-simulacro">Continuar</button></section>' : '') +
      menu('bal-nuevo', 'empezar', 'Nuevo simulacro', 'Elige materia, cantidad y tiempo') + menu('bal-buscar', 'lupa', 'Buscar preguntas', 'Por palabra, materia o tema') +
      (admin() ? '<h2 class="sec-title">Administrar</h2><button type="button" class="card menu fino b-bt" data-nueva><span class="ci">' + ico('mas') + '</span><span class="txt"><b>Agregar pregunta</b><span>' + (nuevas.length ? nuevas.length + (nuevas.length > 1 ? ' agregadas por ti' : ' agregada por ti') : 'La verán todos los inspectores') + '</span></span><span class="flecha">' + ico('flecha') + '</span></button>' + menu('bal-claves', 'lista_ok', 'Claves por revisar', 'Solo tú ves este apartado', tag('pend', d)) : '') +
      '<section class="card" style="margin-top:14px"><h2>Mis simulacros</h2>' + (h.length ? h.slice(0, 10).map(x => '<div class="b-h"><b class="' + (x.nota >= 13 ? 'c-ok' : 'c-pend') + '">' + x.nota + '</b><span>' + esc(x.m === 'Todas' ? 'Todas las materias' : x.m) + '<small>' + x.ok + ' de ' + x.n + ' correctas · ' + x.f + '</small></span></div>').join('') : '<p>Aquí verás tus notas. Solo se guardan en tu celular.</p>') + '</section></main>' + nav('inicio');
  };

  let cfg = Object.assign({ m: 'Todas', t: '', n: 20, min: 30, modo: 'practica', dudosas: false, falladas: false }, leer('cfg'));
  V['bal-nuevo'] = () => {
    if (cfg.falladas && !fallas().length) cfg.falladas = false;
    const hay = disponibles(cfg).length, n = Math.min(cfg.n || hay, hay), ch = (k, l) => '<div class="b-chips" data-k="' + k + '">' + l.map(x => '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (String(cfg[k]) === String(x[0])) + '" class="' + (String(cfg[k]) === String(x[0]) ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>';
    app.innerHTML = top('Nuevo simulacro', 'Balotario', 'balotario') + '<main class="con-pie"><section class="card"><span class="b-etq">Materia</span>' + ch('m', [['Todas', 'Todas']].concat(MATERIAS.map(m => [m, m]))) +
      '<label class="b-etq" for="cTema">Tema</label><div class="campo"><select id="cTema"><option value="">Todos los temas</option>' + temas(cfg.m).map(t => '<option' + (t === cfg.t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></div></section>' +
      '<section class="card"><span class="b-etq">Preguntas</span>' + ch('n', [[10, 10], [20, 20], [30, 30], [50, 50], [0, 'Todas']]) + '<span class="b-etq">Tiempo</span>' + ch('min', [[0, 'Sin límite'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '60 min']]) +
      '<span class="b-etq">Respuestas</span>' + ch('modo', [['practica', 'Al instante'], ['examen', 'Al final']]) + '</section>' +
      '<section class="card"><label class="b-sw"><span>Solo las que fallé<small>' + fallas().length + ' guardadas. Salen de la lista cuando las aciertas.</small></span><input type="checkbox" id="cFal"' + (cfg.falladas ? ' checked' : '') + (fallas().length ? '' : ' disabled') + '></label><label class="b-sw"><span>Incluir preguntas con dudas<small>Claves en conflicto o textos incompletos del PDF.</small></span><input type="checkbox" id="cDud"' + (cfg.dudosas ? ' checked' : '') + '></label></section></main>' +
      pie('<button class="btn" id="bEmp" style="margin:0"' + (n ? '' : ' disabled') + '>' + (n ? 'Empezar con ' + n + (n > 1 ? ' preguntas' : ' pregunta') : 'No hay preguntas con esos filtros') + '</button>');
    const otra = () => { guardar('cfg', cfg); const y = scrollY; pinta('bal-nuevo'); scrollTo(0, y); };
    app.querySelectorAll('.b-chips button').forEach(b => b.onclick = () => { const k = b.parentNode.dataset.k, v = b.dataset.v; cfg[k] = k === 'n' || k === 'min' ? Number(v) : v; if (k === 'm') cfg.t = ''; otra(); });
    $('cTema').onchange = e => { cfg.t = e.target.value; otra(); }; $('cFal').onchange = e => { cfg.falladas = e.target.checked; otra(); }; $('cDud').onchange = e => { cfg.dudosas = e.target.checked; otra(); };
    $('bEmp').onclick = () => {
      const go = () => empezar(disponibles(cfg).slice(0, n));
      if (leer('sim')) ventana('<h3>¿Empezar otro simulacro?</h3><p>Se perderá el que tienes en curso.</p><button class="btn" id="bSi" data-cerrar>Empezar otro</button><button class="btn sec" data-cerrar>Cancelar</button>', v => v.querySelector('#bSi').onclick = go); else go();
    };
  };
  function empezar(l) { guardar('sim', { m: cfg.m, modo: cfg.modo, l: l.map(q => [q.id, orden(q)]), r: {}, b: {}, i: 0, ini: Date.now(), fin: cfg.min ? Date.now() + cfg.min * 60000 : 0 }); ir('bal-simulacro'); }

  // El tiempo sale de la hora de término, no de una cuenta: sigue corriendo con la pantalla bloqueada o si se recarga la app
  setInterval(() => { if (!/^#bal/.test(location.hash)) return; const s = leer('sim'); if (!s || !s.fin) return; const q = (s.fin - Date.now()) / 1000, e = $('bRel'); if (q <= 0) { if (DATOS && /^#bal/.test(location.hash)) terminar(true); return; } if (e) { e.lastChild.textContent = reloj(q); e.classList.toggle('poco', q <= 60); } }, 1000);

  const opciones = (q, ord, r, muestra, activo) => '<div class="b-ops">' + ord.map((o, j) => { const b = muestra && o === q.k, m = muestra && o === r && !b; return '<button type="button" class="b-op' + (b ? ' bien' : m ? ' mal' : o === r ? ' sel' : '') + '" data-op="' + o + '"' + (activo ? '' : ' disabled') + '><i>' + LETRA[j] + '</i><span>' + (b ? '<em class="b-est" style="font-style:normal">' + (r === o ? 'Tu respuesta es correcta' : 'Correcta') + '</em>' : m ? '<em class="b-est" style="font-style:normal">Tu respuesta</em>' : '') + esc(q.o[o]) + '</span></button>'; }).join('') + '</div>';
  const notaDe = q => q.nota ? '<p style="margin-top:10px"><b>Base legal o nota:</b> ' + esc(q.nota) + '</p>' : '';
  V['bal-simulacro'] = () => {
    let s = leer('sim'); if (s && s.l.some(x => !POR[x[0]])) { guardar('sim', null); s = null; } if (!s) return ir('balotario', 'sube'); if (s.fin && s.fin <= Date.now()) return terminar(true);
    const q = ver(POR[s.l[s.i][0]]), ord = ordenDe(s.l[s.i], q), r = s.r[s.i], pr = s.modo === 'practica', hecho = r != null, ult = s.i === s.l.length - 1;
    app.innerHTML = top('Simulacro', 'Balotario', 'balotario') + '<main class="sin-nav" style="padding-bottom:120px"><div class="b-cab"><b>Pregunta ' + (s.i + 1) + ' de ' + s.l.length + '</b>' + (s.fin ? '<span class="b-reloj" id="bRel">' + ico('reloj', 18) + '<span>' + reloj((s.fin - Date.now()) / 1000) + '</span></span>' : '') + '<button class="btn-mini blanco" id="bFin">Terminar</button></div><div class="b-av"><i style="width:' + Object.keys(s.r).length / s.l.length * 100 + '%"></i></div>' +
      '<section class="card"><div class="b-tags">' + tag('info', esc(q.m)) + tag('off', esc(q.t)) + (q.du.length ? tag('pend', 'Con dudas', 'alerta') : '') + '</div>' + caso(q.c) + '<p class="b-p">' + esc(q.p) + '</p>' + fotos(q) + opciones(q, ord, r, pr && hecho, !(pr && hecho)) + (pr && hecho ? notaDe(q) : '') +
      '<button type="button" class="btn sec chico" id="bMar" aria-pressed="' + !!s.b[s.i] + '">' + ico('bandera', 18) + (s.b[s.i] ? 'Quitar marca' : 'Marcar para revisar') + '</button></section></main>' +
      pie('<div class="b-pie"><button class="btn sec" id="bMapa" aria-label="Ver todas las preguntas">' + ico('lista') + '</button><button class="btn sec" id="bAnt"' + (s.i ? '' : ' disabled') + '>Anterior</button><button class="btn' + (ult ? ' ok' : '') + '" id="bSig">' + (ult ? 'Terminar' : 'Siguiente') + '</button></div>');
    const a = i => { s.i = i; guardar('sim', s); pinta('bal-simulacro'); scrollTo(0, 0); };
    app.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { s.r[s.i] = Number(b.dataset.op); guardar('sim', s); const y = scrollY; pinta('bal-simulacro'); scrollTo(0, y); });
    $('bAnt').onclick = () => a(s.i - 1); $('bSig').onclick = () => ult ? preguntar() : a(s.i + 1); $('bFin').onclick = preguntar;
    $('bMar').onclick = () => { if (s.b[s.i]) delete s.b[s.i]; else s.b[s.i] = 1; guardar('sim', s); const y = scrollY; pinta('bal-simulacro'); scrollTo(0, y); };
    $('bMapa').onclick = () => ventana('<h3>Preguntas</h3><p>El punto ámbar señala las que marcaste.</p><div class="b-mapa">' + s.l.map((x, i) => { const z = s.r[i], c = z == null ? '' : pr ? (z === ver(POR[x[0]]).k ? 'b' : 'm') : 'r'; return '<button class="' + c + (i === s.i ? ' aq' : '') + (s.b[i] ? ' f' : '') + '" data-n="' + i + '" data-cerrar>' + (i + 1) + '</button>'; }).join('') + '</div><button class="btn sec" data-cerrar>Cerrar</button>', v => v.querySelectorAll('[data-n]').forEach(b => b.onclick = () => a(Number(b.dataset.n))));
    function preguntar() { const f = s.l.length - Object.keys(s.r).length; ventana('<h3>¿Terminar el simulacro?</h3><p>' + (f ? 'Te ' + (f > 1 ? 'faltan ' + f + ' preguntas' : 'falta 1 pregunta') + ' por responder. Contarán como incorrectas.' : 'Respondiste todas las preguntas.') + '</p><button class="btn ok" id="bSi" data-cerrar>Terminar y ver mi nota</button><button class="btn sec" data-cerrar>Seguir</button>', v => v.querySelector('#bSi').onclick = () => terminar()); }
  };
  function terminar(tiempo) {
    const s = leer('sim'); if (!s) return; document.querySelectorAll('.velo').forEach(x => x.remove());
    const f = new Set(fallas()); let ok = 0; const pm = {};
    s.l.forEach((x, i) => { const q = ver(POR[x[0]]), b = s.r[i] === q.k, m = pm[q.m] = pm[q.m] || [0, 0]; m[1]++; if (b) { ok++; m[0]++; f.delete(q.id); } else f.add(q.id); });
    const nota = Math.round(ok / s.l.length * 200) / 10, hist = leer('hist') || [], d = new Date(), z = n => String(n).padStart(2, '0');
    const res = { nota, ok, n: s.l.length, m: s.m, f: z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear(), seg: (Math.min(Date.now(), s.fin || Infinity) - s.ini) / 1000 };
    guardar('hist', [res].concat(hist).slice(0, 50)); guardar('fallas', [...f]); guardar('ult', Object.assign({ pm, l: s.l, r: s.r }, res)); guardar('sim', null); if (tiempo) toast('Se acabó el tiempo.'); ir('bal-nota', 'sube');
  }
  let filtro = 'mal';
  V['bal-nota'] = () => {
    const u = leer('ult'); if (!u || u.l.some(x => !POR[x[0]])) return ir('balotario', 'sube'); const malas = u.l.filter((x, i) => u.r[i] !== ver(POR[x[0]]).k).map(x => x[0]); if (!malas.length) filtro = 'todas';
    app.innerHTML = top('Tu resultado', 'Balotario', 'balotario') + '<main><section class="card b-nota"><p>Nota</p><p class="b-n ' + (u.nota >= 13 ? 'c-ok' : 'c-pend') + '">' + u.nota + ' <small>/ 20</small></p><p>' + u.ok + ' de ' + u.n + ' correctas en ' + reloj(u.seg) + ' min</p>' + Object.keys(u.pm).map(m => '<div class="b-fila"><div><span>' + esc(m) + '</span><span>' + u.pm[m].join(' de ') + '</span></div><div class="b-av"><i style="width:' + u.pm[m][0] / u.pm[m][1] * 100 + '%"></i></div></div>').join('') +
      (malas.length ? '<button class="btn" id="bRep">Repetir las ' + malas.length + ' que fallé</button>' : '') + '<button class="btn sec" data-ir="bal-nuevo">Nuevo simulacro</button></section><div class="filtros"><button data-f="mal" class="' + (filtro === 'mal' ? 'on' : '') + '">Falladas</button><button data-f="todas" class="' + (filtro === 'todas' ? 'on' : '') + '">Todas</button></div>' +
      u.l.map((x, i) => { const q = ver(POR[x[0]]); if (filtro === 'mal' && u.r[i] === q.k) return ''; return tarjeta(q, '', ordenDe(x, q), u.r[i], true, i + 1); }).join('') + '</main>' + nav('inicio');
    app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; const y = scrollY; pinta('bal-nota'); scrollTo(0, y); });
    if ($('bRep')) $('bRep').onclick = () => empezar(mezclar(malas.map(i => ver(POR[i]))));
  };
  const tarjeta = (q, b, ord, r, clave, num) => '<section class="card"><div class="b-tags">' + tag('off', num ? 'N.° ' + num : q.id) + tag('info', esc(q.m)) + (num && r == null ? tag('pend', 'Sin responder') : '') + (q.nueva ? admin() ? tag('ok', 'Agregada') : '' : q.ok ? tag('ok', 'Confirmada', 'ok_circulo') : q.du.length ? tag('pend', 'Con dudas', 'alerta') : '') + '</div>' + (b && q.c ? '<div class="b-caso' + (q.c.length > 300 ? '' : '') + '"><b>Caso</b><div>' + marcar(q.c, b) + '</div></div>' : caso(q.c)) + '<p class="b-p">' + marcar(q.p, b) + '</p>' + fotos(q) +
    (b ? '<div class="b-ops">' + q.o.map((o, j) => '<div class="b-op' + (clave && j === q.k ? ' bien' : '') + '"><i>' + LETRA[j] + '</i><span>' + (clave && j === q.k ? '<em class="b-est" style="font-style:normal">Correcta</em>' : '') + marcar(o, b) + '</span></div>').join('') + '</div>' : opciones(q, ord || q.o.map((_, i) => i), r, clave, false)) + notaDe(q) +
    (q.du.length && (admin() || !num) ? '<div class="aviso pend" style="margin:12px 0 0">' + ico('alerta', 20) + '<span>' + q.du.map(d => esc(d)).join('.<br>') + '.</span></div>' : '') + (admin() ? '<button class="btn suave chico" data-editar="' + q.id + '">' + ico('editar', 18) + 'Corregir</button>' : '') + '</section>';

  const bus = { b: '', m: 'Todas', n: 10, clave: true };
  V['bal-buscar'] = () => {
    app.innerHTML = top('Buscar preguntas', 'Balotario', 'balotario') + '<main><div class="campo buscar b">' + ico('lupa', 20) + '<input id="bQ" type="search" placeholder="Ej. T3S3, peso bruto o Q0125" aria-label="Buscar" value="' + esc(bus.b) + '"></div><div class="filtros">' + ['Todas'].concat(MATERIAS).map(m => '<button data-m="' + m + '" class="' + (bus.m === m ? 'on' : '') + '">' + m + '</button>').join('') + '</div><label class="b-sw" style="margin:0 4px 10px"><span>Mostrar la respuesta</span><input type="checkbox" id="bCl"' + (bus.clave ? ' checked' : '') + '></label><div id="bRes"></div></main>' + nav('inicio');
    const lista = () => { const p = sinTilde(bus.b.trim()), l = DATOS.q.map(ver).filter(q => (bus.m === 'Todas' || q.m === bus.m) && (!p || texto(q).includes(p))); $('bRes').innerHTML = '<p class="i-nota" style="margin:0 4px 10px" role="status">' + l.length + (l.length === 1 ? ' pregunta' : ' preguntas') + '</p>' + l.slice(0, bus.n).map(q => tarjeta(q, bus.b, null, null, bus.clave)).join('') + (l.length > bus.n ? '<button class="btn blanco" id="bMas">Ver más</button>' : '') + (l.length ? '' : '<div class="card vacio"><h2>Sin resultados</h2><p>Prueba con otra palabra o cambia la materia.</p></div>'); if ($('bMas')) $('bMas').onclick = () => { bus.n += 10; lista(); }; };
    let t; $('bQ').oninput = e => { clearTimeout(t); t = setTimeout(() => { bus.b = e.target.value; bus.n = 10; lista(); }, 160); };
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { bus.m = b.dataset.m; bus.n = 10; app.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); lista(); }); $('bCl').onchange = e => { bus.clave = e.target.checked; lista(); }; lista();
  };

  let nCl = 10;
  V['bal-claves'] = () => {
    if (!admin()) return ir('balotario', 'sube'); const l = DATOS.q.map(ver).filter(q => q.du.length), h = Object.keys(cambios).length;
    app.innerHTML = top('Claves por revisar', 'Balotario', 'balotario') + '<main><div class="aviso info">' + ico('info', 20) + '<span>Mientras no las confirmes, estas preguntas no salen en los simulacros, salvo que el inspector lo pida.</span></div><p class="i-nota" style="margin:0 4px 10px">' + l.length + ' por revisar · ' + h + ' confirmadas</p>' + l.slice(0, nCl).map(q => tarjeta(q, '', null, null, true)).join('') + (l.length > nCl ? '<button class="btn blanco" id="bMas">Ver más</button>' : '') + '<section class="card"><h2>Cambiar las preguntas</h2><p>Si tienes un balotario nuevo, sube su archivo. Tus claves confirmadas se conservan.</p>' + botonSubir(true) + '</section></main>' + nav('inicio');
    enlazarSubir(); if ($('bMas')) $('bMas').onclick = () => { nCl += 10; const y = scrollY; pinta('bal-claves'); scrollTo(0, y); };
  };
  // Formulario único: corrige una pregunta (id) o agrega una nueva (null)
  function editar(id) {
    if (!admin()) return; const q = id ? ver(POR[id]) : { m: '', t: '', c: '', p: '', o: ['', '', '', ''], k: -1, nota: '', im: [] }, L = q.o.map((t, i) => ({ t, b: i === q.k }));
    const et = (f, t, o) => '<label class="b-etq" for="' + f + '">' + t + (o ? ' <small class="b-op-t">opcional</small>' : '') + '</label>', err = f => '<div class="error-txt oculto" id="' + f + '-err"></div>';
    const v = ventana('<h3>' + (id ? 'Corregir ' + id : 'Agregar pregunta') + '</h3>' + (q.pg && q.pg.length ? '<p>Página del PDF: ' + q.pg.join(', ') + '</p>' : '') +
      et('eM', 'Materia') + '<div class="campo"><select id="eM"><option value="">Elige la materia</option>' + MATERIAS.map(m => '<option' + (m === q.m ? ' selected' : '') + '>' + m + '</option>').join('') + '</select></div>' + err('eM') +
      et('eT', 'Tema') + '<div class="campo"><select id="eT"></select></div>' +
      et('eC', 'Caso', 1) + '<textarea class="b-area" id="eC" rows="3" placeholder="Los hechos que se cuentan antes de la pregunta">' + esc(q.c) + '</textarea>' +
      et('eP', 'Pregunta') + '<textarea class="b-area" id="eP" rows="3" placeholder="Escribe el enunciado">' + esc(q.p) + '</textarea>' + err('eP') + '<div id="eIgual"></div>' +
      '<span class="b-etq">Imagen <small class="b-op-t">opcional</small></span><div id="eF"></div><input type="file" id="eArch" accept="image/*" hidden>' +
      '<span class="b-etq">Alternativas</span><p class="ayuda">Toca la letra de la respuesta correcta.</p><div id="eO"></div>' + err('eO') +
      et('eN', 'Base legal o nota', 1) + '<textarea class="b-area" id="eN" rows="2" placeholder="Ej. Art. 41 del D.S. 017-2009-MTC">' + esc(q.nota || '') + '</textarea>' +
      '<button class="btn" id="eG">' + (id ? 'Guardar corrección' : 'Agregar al balotario') + '</button>' + (q.nueva ? '<button class="btn rojo" id="eB">Eliminar pregunta</button>' : q.ok ? '<button class="btn rojo" id="eR">Volver a la versión del PDF</button>' : '') + '<button class="btn sec" data-cerrar>Cancelar</button>'), g = f => v.querySelector('#' + f);
    const pintaT = t => { const m = g('eM').value; g('eT').innerHTML = m ? [...new Set(temas(m).concat('General', t || 'General'))].map(x => '<option' + (x === (t || 'General') ? ' selected' : '') + '>' + esc(x) + '</option>').join('') : '<option>Elige primero la materia</option>'; g('eT').disabled = !m; };
    const aviso = (f, t) => { const e = g(f + '-err'); e.textContent = t; e.classList.toggle('oculto', !t); return !!t; };
    const pintaO = foco => {
      g('eO').innerHTML = L.map((x, i) => '<div class="b-ed' + (x.b ? ' ok' : '') + '"><button type="button" class="b-le" data-b="' + i + '" aria-pressed="' + x.b + '" aria-label="Marcar ' + LETRA[i] + ' como correcta">' + (x.b ? ico('ok', 20) : LETRA[i]) + '</button><textarea class="b-area" rows="1" data-o="' + i + '" aria-label="Alternativa ' + LETRA[i] + '" placeholder="Alternativa ' + LETRA[i] + '">' + esc(x.t) + '</textarea>' + (L.length > 2 ? '<button type="button" class="b-qu" data-q="' + i + '" aria-label="Quitar alternativa ' + LETRA[i] + '">' + ico('cerrar', 20) + '</button>' : '') + '</div>').join('') + (L.length < 6 ? '<button type="button" class="btn borde chico" id="eMas">' + ico('mas', 18) + 'Agregar alternativa</button>' : '');
      const alto = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
      v.querySelectorAll('[data-o]').forEach(t => { alto(t); t.oninput = () => { L[t.dataset.o].t = t.value; alto(t); aviso('eO', ''); }; });
      v.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { L.forEach((x, i) => x.b = i === Number(b.dataset.b)); aviso('eO', ''); pintaO(); });
      v.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { L.splice(Number(b.dataset.q), 1); pintaO(); });
      if (g('eMas')) g('eMas').onclick = () => { L.push({ t: '', b: false }); pintaO(L.length - 1); };
      if (foco != null) v.querySelector('[data-o="' + foco + '"]').focus();
    };
    // Imágenes: { k } ya guardada, { u } recién elegida
    const F = q.im.map(k => ({ k })), TOPE = 3;
    const pintaF = () => {
      g('eF').innerHTML = F.map((x, i) => { const u = x.u || DATOS.im[x.k]; return '<div class="b-foto">' + (u ? '<img src="' + u + '" alt="Imagen ' + (i + 1) + '">' : '<span>Imagen aún sin descargar</span>') + '<button type="button" class="b-qu" data-qf="' + i + '" aria-label="Quitar imagen ' + (i + 1) + '">' + ico('cerrar', 20) + '</button></div>'; }).join('') + (F.length < TOPE ? '<button type="button" class="btn borde chico" id="eFoto">' + ico('camara', 18) + (F.length ? 'Agregar otra imagen' : 'Agregar imagen') + '</button>' : '');
      v.querySelectorAll('[data-qf]').forEach(b => b.onclick = () => { F.splice(Number(b.dataset.qf), 1); pintaF(); });
      if (g('eFoto')) g('eFoto').onclick = () => conFotos ? g('eArch').click() : toast(navigator.onLine ? 'Para agregar imágenes falta actualizar el Apps Script de tu Google Sheets.' : 'Sin señal. Intenta cuando tengas internet.');
    };
    const sumar = async f => { if (!f || F.length >= TOPE) return; try { const u = await achicar(f); if (F.length < TOPE && !F.some(x => x.u === u)) F.push({ u }); pintaF(); } catch (e) { toast(e.message); } };
    g('eArch').onchange = e => { const f = e.target.files[0]; e.target.value = ''; sumar(f); };
    // En la computadora también se puede pegar una captura
    v.addEventListener('paste', e => { const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(x => /^image\//.test(x.type)); if (!f || !conFotos) return; e.preventDefault(); sumar(f); });
    pintaF(); pintaT(q.t); pintaO(); g('eM').onchange = () => { pintaT(); aviso('eM', ''); };
    // Aviso si ya hay una pregunta casi igual
    const pal = t => new Set(sinTilde(t).split(/[^a-z0-9]+/).filter(x => x.length > 3));
    let espera; g('eP').oninput = () => { aviso('eP', ''); clearTimeout(espera); if (id) return; espera = setTimeout(() => { const a = pal(g('eP').value); let m = null, n = 0; if (a.size > 3) DATOS.q.map(ver).forEach(x => { const b = pal(x.p); let c = 0; a.forEach(w => { if (b.has(w)) c++; }); const s = c / Math.max(a.size, b.size); if (s > n) { n = s; m = x; } }); g('eIgual').innerHTML = n >= .7 ? '<div class="aviso pend" style="margin:10px 0 0">' + ico('alerta', 20) + '<span><b>Se parece a ' + m.id + ':</b> ' + esc(m.p) + '</span></div>' : ''; }, 250); };
    const enviar = (b, accion, d, t) => conCarga(b, async () => {
      let r; try { r = await api(accion, Object.assign({ token: H.token(), id }, d)); } catch (e) { throw /Acción desconocida/.test(e.message) ? new Error('Falta actualizar el Apps Script de tu Google Sheets.') : e; }
      poner({ version, cambios: r.cambios, nuevas: r.nuevas, datos: PDF }); guardarCaja(); bajarFotos(); v.remove(); const f = V[location.hash.slice(1)]; if (f) mover(f); toast(t);
    });
    g('eG').onclick = () => {
      const o = L.map(x => x.t.replace(/\s+/g, ' ').trim()), k = L.findIndex(x => x.b), p = g('eP').value.trim(), m = g('eM').value, iguales = new Set(o.map(sinTilde)).size < o.length;
      const mal = [aviso('eM', m ? '' : 'Elige la materia.'), aviso('eP', p ? '' : 'Escribe la pregunta.'), aviso('eO', o.some(x => !x) ? 'Completa o quita las alternativas vacías.' : iguales ? 'Hay dos alternativas iguales.' : k < 0 ? 'Marca la respuesta correcta.' : '')];
      if (mal.some(Boolean)) return v.querySelector('.error-txt:not(.oculto)').scrollIntoView({ block: 'center' });
      const d = { m, t: g('eT').value, c: g('eC').value.trim(), p, o, k, nota: g('eN').value.trim(), im: F.map(x => x.u ? { b: x.u.split(',')[1] } : { k: x.k }) };
      enviar(g('eG'), 'adminBalotarioGuardar', { datos: d }, id ? 'Corrección guardada.' : 'Pregunta agregada.');
    };
    if (g('eR')) g('eR').onclick = () => enviar(g('eR'), 'adminBalotarioClave', { borrar: true }, 'Se restauró la versión del PDF.');
    if (g('eB')) g('eB').onclick = () => { if (g('eB').dataset.si) return enviar(g('eB'), 'adminBalotarioClave', { borrar: true }, 'Pregunta eliminada.'); g('eB').dataset.si = 1; g('eB').textContent = 'Toca otra vez para eliminar'; };
  }
  return { rutas: Object.fromEntries(Object.keys(V).map(r => [r, con(V[r])])), enCurso: () => !!leer('sim'), borrar };
};
