/* Lectura del horario diario desde una imagen: tabla de tres columnas (LUGAR, PERSONAL y HORARIO) con casillas combinadas.
   La app ubica las líneas de la tabla, junta las casillas con texto en una lista numerada y el servidor la lee con Google Drive. */
(function () {
  'use strict';
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const unir = t => String(t || '').replace(/\s+/g, ' ').trim();
  const mins = h => +h.slice(0, 2) * 60 + +h.slice(3), hm = m => { m = (m + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const dura = (a, b) => ((mins(b) - mins(a) + 1440) % 1440 || 1440) / 60;

  // ---------- Texto ----------
  // «17:30/ 19:00 A 07:00/ 08:30» → recojo, inicio, fin y retorno
  function horas(txt) {
    const t = String(txt || '').replace(/[oO](?=\d|[:.])|(?<=\d|[:.])[oO]/g, '0').replace(/[lI|](?=\d|:)|(?<=\d|:)[lI|]/g, '1');
    const partes = t.split(/\s+[aA]\s+|\s*[-–]\s*/), de = p => { const r = []; String(p || '').replace(/(\d{1,2})\s*[:.;,]\s*(\d{2})(?!\d)/g, (m, h, n) => { if (+h < 24 && +n < 60) r.push(h.padStart(2, '0') + ':' + n); }); return r; };
    const a = de(partes[0]), b = de(partes.slice(1).join(' ')), raro = a.length > 2 || b.length > 2 || (/\d/.test(t) && !a.length);
    return { recojo: a.length > 1 ? a[0] : '', inicio: a.length > 1 ? a[1] : a[0] || '', fin: b[0] || '', retorno: b[1] || '', raro };
  }
  // Los tres puntos con regla propia usan el nombre exacto que espera el motor
  function lugar(txt) {
    const n = norm(txt); if (!n) return '';
    if (/CANCAS/.test(n)) return 'PP CANCAS'; if (/CEBAF/.test(n)) return 'PP. CEBAF'; if (/^OFICINA/.test(n)) return 'OFICINA';
    if (/TTH|TERMINAL|ESTACION/.test(n)) return /LEJAN/.test(n) ? 'TERMINALES LEJANOS' : /CERCAN/.test(n) ? 'TERMINALES CERCANOS' : 'TERMINALES';
    return unir(txt).toUpperCase().slice(0, 60);
  }
  // Oficina dura 6 h si la hoja solo trae la entrada; en Cancas el retorno es 1 h 30 min después si no figura
  function completar(g) {
    const x = Object.assign({}, g); x.completado = '';
    if (x.lugar === 'OFICINA' && x.inicio && !x.fin) { x.fin = hm(mins(x.inicio) + 360); x.completado = 'La imagen solo dice ' + x.inicio + '. Se completa hasta las ' + x.fin + ' (6 h de oficina).'; }
    if (x.lugar === 'PP CANCAS' && x.recojo && x.fin && !x.retorno) x.retorno = hm(mins(x.fin) + 90);
    return x;
  }
  // Motivo por el que un grupo necesita revisión, o '' si está claro
  function dudaGrupo(g) {
    if (!g.lugar && !g.inicio && !g.fin && !g.raro) return '';
    if (!g.lugar) return 'Falta el lugar.';
    if (g.raro || !g.inicio || !g.fin) return 'Revisa las horas.';
    const h = dura(g.inicio, g.fin); if (h > 13 || h < 4) return 'El turno dura ' + h + ' h. Revisa las horas.';
    if ((g.recojo && dura(g.recojo, g.inicio) > 3) || (g.retorno && dura(g.fin, g.retorno) > 3)) return 'Revisa el recojo y el retorno.';
    return g.completado || '';
  }
  function distancia(a, b) {
    let f = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
    return f[b.length];
  }
  const palabras = t => norm(String(t).replace(/0/g, 'O')).split(' ').filter(p => p.length > 1 && !/^(DE|DEL|LA|LAS|LOS)$/.test(p));
  // La hoja escribe apellidos y nombres. «ok» exige los dos apellidos y un nombre, y que nadie más calce igual.
  function persona(txt, lista) {
    const leidas = palabras(txt), exacta = (p, l) => l.includes(p), casi = (p, l) => l.some(q => q === p || (Math.min(p.length, q.length) > 3 && distancia(p, q) <= (p.length > 7 ? 2 : 1)));
    const res = lista.map(u => {
      const ap = palabras(u.apellidos), no = palabras(u.nombres), todas = ap.concat(no); if (!todas.length || !leidas.length) return null;
      return { u, claro: ap.length > 1 && ap.every(p => exacta(p, leidas)) && no.length && no.every(p => exacta(p, leidas)), puntos: todas.filter(p => casi(p, leidas)).length / Math.min(todas.length, leidas.length), ap: ap.some(p => casi(p, leidas)), n: todas.filter(p => casi(p, leidas)).length };
    }).filter(Boolean);
    const claros = res.filter(r => r.claro); if (claros.length === 1) return { u: claros[0].u, nivel: 'ok' };
    const c = res.filter(r => r.ap && r.n > 1 && r.puntos >= .6).sort((a, b) => b.puntos - a.puntos || b.n - a.n)[0];
    return c ? { u: c.u, nivel: 'duda' } : { u: null, nivel: 'sin' };
  }
  function separarNota(txt) { const m = /[([]([^)\]]*)[)\]]?/.exec(txt); return { nombre: unir(String(txt).replace(/[([][^)\]]*[)\]]?/g, ' ')).replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+|[^A-Za-zÁÉÍÓÚÑáéíóúñ]+$/g, '').replace(/^[A-Za-z]\s+(?=\S+\s\S+\s)/, '').toUpperCase(), nota: m ? unir(m[1]).toUpperCase().slice(0, 80) : '' }; }
  function fechaDe(txt) { const m = /(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(20\d\d)/.exec(String(txt || '').replace(/[oO]/g, '0')); return m && +m[2] > 0 && +m[2] < 13 && +m[1] > 0 && +m[1] < 32 ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : ''; }

  // ---------- Imagen ----------
  function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; return [c, g]; }
  function aLienzo(file) {
    return new Promise((ok, mal) => {
      const i = new Image(), u = URL.createObjectURL(file);
      i.onload = () => { const k = Math.min(1, 2600 / Math.max(i.width, i.height)), [c, g] = lienzo(i.width * k, i.height * k); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
      i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se pudo abrir la imagen.')); }; i.src = u;
    });
  }
  const juntar = l => { const r = []; l.forEach(v => { const u = r[r.length - 1]; if (u && v - u[1] <= 3) u[1] = v; else r.push([v, v]); }); return r; };
  // Columnas de la tabla y casillas de cada una. Las líneas se buscan columna por columna porque hay casillas combinadas.
  function casillas(cv) {
    const W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data, g = new Float32Array(W * H);
    for (let i = 0; i < g.length; i++) g[i] = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3;
    const linea = (i, paso, p, max) => g[i] < 215 && g[i] < Math.max(p >= 4 ? g[i - 4 * paso] : 255, p < max - 4 ? g[i + 4 * paso] : 255) - 28;
    // Líneas verticales: las que forman un tramo seguido casi tan largo como el mayor. Así no importa si sobra espacio alrededor.
    const tramos = []; let largo = 0;
    for (let x = 0; x < W; x++) { let ini = -1, ult = -9, m = [0, 0, 0]; for (let y = 0; y < H; y++) if (linea(y * W + x, 1, x, W)) { if (y - ult > 5) ini = y; ult = y; if (y - ini > m[0]) m = [y - ini, ini, y]; } tramos.push(m); largo = Math.max(largo, m[0]); }
    if (largo < 60) return null;
    let xs = [], arriba = H, abajo = 0; tramos.forEach((m, x) => { if (m[0] > largo * .7) { xs.push(x); arriba = Math.min(arriba, m[1]); abajo = Math.max(abajo, m[2]); } });
    xs = juntar(xs);
    const bordes = xs.map(u => u.slice()); if (!bordes.length || bordes[0][0] > W * .08) bordes.unshift([-1, -1]); if (W - bordes[bordes.length - 1][1] > W * .08) bordes.push([W, W]);
    let cols = bordes.slice(1).map((b, i) => [bordes[i][1] + 1, b[0] - 1]).filter(c => c[1] - c[0] > W * .08);
    // Un margen en blanco a los lados no es una columna: no tiene líneas de fila
    const filasDe = c => { const ys = []; for (let y = 0; y < H; y++) { let n = 0; for (let x = c[0] + 2; x < c[1] - 1; x++) if (linea(y * W + x, W, y, H)) n++; if (n > (c[1] - c[0]) * .8) ys.push(y); } return juntar(ys); };
    cols = cols.map(c => { c.ys = filasDe(c); return c; }).filter(c => c.ys.length > 2);
    if (cols.length > 3) throw new Error('La imagen trae más de un día o más columnas. Recórtala para que quede solo LUGAR, PERSONAL y HORARIO de un día.');
    if (cols.length < 3) return null;
    const tinta = (x0, x1, y0, y1) => { let n = 0; for (let y = Math.ceil(y0) + 3; y < y1 - 3; y++) for (let x = x0 + 3; x < x1 - 3; x++) if (g[y * W + x] < 130) n++; return n > 14; };
    const tabla = cols.map(c => {
      const ys = c.ys; if (ys[0][0] > 8) ys.unshift([-1, -1]); if (H - ys[ys.length - 1][1] > 8) ys.push([H, H]);
      return ys.slice(1).map((b, i) => ({ y0: ys[i][1] + 1, y1: b[0] - 1 })).filter(f => f.y1 - f.y0 > 7).map(f => Object.assign(f, { x0: c[0], x1: c[1], lleno: tinta(c[0], c[1], f.y0, f.y1) }));
    });
    // La fila de la fecha ocupa las tres columnas: allí no están las líneas que las separan
    const sep = cols[0][1] + 2, corre = f => { let n = 0; for (let y = f.y0 + 1; y < f.y1; y++) { let hay = false; for (let x = sep - 3; x <= cols[1][0] + 1; x++) if (linea(y * W + x, 1, x, W)) hay = true; if (hay) n++; } return n > (f.y1 - f.y0) * .6; };
    // Encima de la fecha puede verse la fila de letras de la hoja: se descarta todo lo que está antes
    let cab = null; tabla[1].slice(0, 4).forEach(f => { if (f.lleno && !corre(f)) cab = f; });
    const tope = cab ? cab.y1 : 0;
    return { tabla: tabla.map(t => t.filter(f => (f.y0 + f.y1) / 2 > tope && f.y1 > arriba && f.y0 < abajo)), x0: Math.max(0, cols[0][0]), x1: cols[2][1], cab };
  }
  const jpeg = c => c.toDataURL('image/jpeg', .92).split(',')[1], TOPE = 14;
  // Lee varias casillas, una debajo de otra y con su número. Si se pierde algún número, repite esa parte en dos mitades.
  async function leerCasillas(cv, l, ocr) {
    const z = f => Math.max(1, Math.min(3, 1200 / (f.x1 - f.x0), 260 / (f.y1 - f.y0))), alto = f => Math.max(40, (f.y1 - f.y0) * z(f));
    const [k, g] = lienzo(Math.max(520, ...l.map(f => (f.x1 - f.x0) * z(f) + 40)), l.reduce((s, f) => s + alto(f) + 66, 20)); let y = 10;
    l.forEach(f => { g.fillStyle = '#000'; g.font = 'bold 30px Arial, sans-serif'; g.fillText('CASILLA ' + f.n, 20, y + 34); g.drawImage(cv, f.x0 + 1, f.y0, f.x1 - f.x0 - 2, f.y1 - f.y0, 20, y + 48, (f.x1 - f.x0 - 2) * z(f), (f.y1 - f.y0) * z(f)); y += alto(f) + 66; });
    const vistos = {}, txt = String(await ocr(jpeg(k)));
    txt.replace(/\S*s[il1]+a\s*(1\d\d)\b/gi, '\u0001$1').split('\u0001').slice(1).forEach(q => { vistos[+q.slice(0, 3)] = unir(q.slice(3)); });
    if (l.length === 1) { l[0].txt = vistos[l[0].n] || (/\n/.test(txt.trim()) ? unir(txt.trim().replace(/^.*\n/, '')) : ''); return; }
    if (l.some(f => !vistos[f.n])) { const m = Math.ceil(l.length / 2); await Promise.all([leerCasillas(cv, l.slice(0, m), ocr), leerCasillas(cv, l.slice(m), ocr)]); return; }
    l.forEach(f => { f.txt = vistos[f.n]; });
  }
  // ocr(jpegBase64) → texto. Devuelve { fecha, grupos: [{ lugar, leido, recojo, inicio, fin, retorno, gente: [{ leido, nombre, nota, u, nivel }] }] }
  async function leer(file, ocr, lista) {
    const cv = await aLienzo(file), r = casillas(cv);
    if (!r) throw new Error('No se encontró la tabla. Usa una captura recta donde se vean LUGAR, PERSONAL y HORARIO.');
    const llenas = []; r.tabla.forEach(t => t.forEach(f => { if (f.lleno) { f.n = 101 + llenas.length; llenas.push(f); } }));
    const partes = []; for (let i = 0; i < llenas.length; i += TOPE) partes.push(leerCasillas(cv, llenas.slice(i, i + TOPE), ocr));
    let cab = Promise.resolve('');
    if (r.cab) { const h = r.cab.y1 - r.cab.y0, z = Math.min(3, 1600 / (r.x1 - r.x0)), [k, g] = lienzo((r.x1 - r.x0) * z, h * z + 40); g.drawImage(cv, r.x0, r.cab.y0, r.x1 - r.x0, h, 0, 20, k.width, h * z); cab = ocr(jpeg(k)).catch(() => ''); }
    await Promise.all(partes);
    const f = armar(r.tabla, lista); if (!f.length) throw new Error('No se encontraron nombres en la imagen. Prueba con una captura más nítida.');
    // Recorte de la imagen de cada lugar, para comparar al revisar
    f.forEach(g => { g.recorte = 'data:image/jpeg;base64,' + jpeg(recorte(cv, r.tabla.filter(c => c.length).map(c => [c[0].x0, c[0].x1]), g.tiras)); });
    return { fecha: fechaDe(await cab) || r.tabla[1].map(x => fechaDe(x.txt)).find(Boolean) || '', grupos: f };
  }
  // Une las filas de un lugar y quita el espacio en blanco a los lados de cada columna, para que se lea en el celular
  function recorte(cv, cols, tiras) {
    const g = cv.getContext('2d'), alto = tiras.reduce((s, u) => s + u[1] - u[0] + 6, 0), C = cols.map(c => {
      const w = Math.floor(c[1] - c[0] - 6), n = new Array(w).fill(0); tiras.forEach(u => { const h = Math.floor(u[1] - u[0] + 1), d = g.getImageData(Math.ceil(c[0]) + 3, Math.ceil(u[0]), w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 1] < 130) n[x]++; });
      const base = Math.min(...n), a = n.findIndex(v => v > base), b = w - 1 - n.slice().reverse().findIndex(v => v > base); return a < 0 ? null : [Math.max(c[0], c[0] + 3 + a - 8), Math.min(c[1], c[0] + 3 + b + 8)];
    }).filter(Boolean), ancho = C.reduce((s, c) => s + c[1] - c[0] + 2, 0) || 1, z = Math.min(3, 1000 / ancho), [k, q] = lienzo(ancho * z, alto * z); let x = 0;
    C.forEach(c => { let y = 0; const w = c[1] - c[0]; tiras.forEach(u => { const h = u[1] - u[0] + 6; q.drawImage(cv, c[0], u[0] - 3, w, h, x * z, y * z, w * z, h * z); y += h; }); x += w; q.fillStyle = '#475569'; q.fillRect(x * z, 0, z, k.height); x += 2; });
    return k;
  }
  function armar(tabla, lista) {
    const [L, N, T] = tabla, en = (t, y) => t.findIndex(f => y >= f.y0 - 2 && y <= f.y1 + 2), grupos = [], por = {};
    N.forEach(f => {
      if (!f.lleno) return; const y = (f.y0 + f.y1) / 2, a = en(L, y), b = en(T, y), tl = a < 0 ? '' : L[a].txt || '', tt = b < 0 ? '' : T[b].txt || '';
      if (fechaDe(f.txt)) return; if (/^PERSONAL$/.test(norm(f.txt)) || norm(f.txt).length === 1 || /^LUGAR$/.test(norm(tl))) return;
      const p = separarNota(f.txt || ''), vacio = !tl && !tt, k = vacio ? 'sin' : a + '|' + b;
      if (!por[k]) { const h = horas(tt); por[k] = completar(Object.assign({ lugar: lugar(tl), leido: unir(tl + ' ' + tt) }, h)); if (!tt && b >= 0 && T[b].lleno) por[k].raro = true; por[k].gente = []; por[k].tiras = vacio ? [] : [b >= 0 ? [T[b].y0, T[b].y1] : [f.y0, f.y1]]; grupos.push(por[k]); }
      const u = por[k].tiras[por[k].tiras.length - 1]; if (u && (!vacio || f.y0 - u[1] < 8)) { u[0] = Math.min(u[0], f.y0); u[1] = Math.max(u[1], f.y1); } else por[k].tiras.push([f.y0, f.y1]);
      por[k].gente.push(p.nombre ? Object.assign(p, { leido: f.txt }, persona(p.nombre, lista)) : { leido: '', nombre: '', nota: '', u: null, nivel: 'vacio' });
    });
    return grupos;
  }
  const api = { leer, horas, lugar, completar, dudaGrupo, persona, separarNota, fechaDe, casillas, armar };
  if (typeof module !== 'undefined') module.exports = api; else window.IAHorario = api;
})();
