/* Lee el cronograma de terminales que envía la UD (captura o PDF) y enlaza cada horario con una empresa ya registrada.
   La tabla se ubica por sus líneas; con capturas, cada columna se manda a leer por separado para no mezclar los textos. */
(function () {
  'use strict';
  const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  const plano = t => String(t || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const unir = t => String(t || '').replace(/[|_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');

  // ---------- Parecido entre nombres de empresas ----------
  const clave = r => plano(r).replace(/[^A-Z0-9]/g, '');
  // Palabras que comparten casi todas las empresas: no sirven para distinguirlas
  const COMUN = /^(EMP|EMPRESAS?|TRANSP\w*|TERRESTRES?|TURIS\w*|TOURS?|INTERNAC\w*|SERVICIOS?|SOCIEDAD|ANONIMA|CERRADA|RESPONSABILIDAD|LIMITADA|EXPRESO|PERU|SAC|SAA?|SRL|SCRL\w*|EIRL|LTDA|ET|DE|DEL|EL|LA|LOS|LAS|Y|E|S|A|C|R|L)$/;
  const propias = r => [...new Set(plano(r).replace(/\./g, '').split(/[^A-Z0-9]+/).map(w => /[A-Z]/.test(w) ? w.replace(/0/g, 'O').replace(/1/g, 'I') : w).filter(w => w && !COMUN.test(w)))];
  function parecido(a, b) {
    if (a === b) return 1; if (!a || !b) return 0;
    let f = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
    return 1 - f[b.length] / Math.max(a.length, b.length);
  }
  function puntaje(a, b) {
    if (!clave(a) || !clave(b)) return 0; if (clave(a) === clave(b)) return 1;
    const x = propias(a), y = propias(b);
    if (!x.length || !y.length) return parecido(clave(a), clave(b)) * (x.length || y.length ? .9 : 1);
    const [c, l] = x.length <= y.length ? [x, y] : [y, x];
    const s = c.reduce((t, w) => t + Math.max(...l.map(z => parecido(w, z))), 0) / c.length;
    return s * (c.length === l.length ? .99 : .97);
  }
  const puntajeMax = (t, empresas) => Math.max(0, ...empresas.map(e => puntaje(t, e.razon)));
  // nivel: 'ok' (la misma empresa), 'duda' (se parece, hay que confirmar) o 'no'
  function buscar(texto, empresas) {
    const l = empresas.map(e => ({ e, s: puntaje(texto, e.razon) })).sort((a, b) => b.s - a.s || (b.e.ruc ? 1 : 0) - (a.e.ruc ? 1 : 0)), m = l[0];
    if (!m || m.s < .7) return { e: null, nivel: 'no' };
    // Si hay una copia sin RUC de la misma empresa, se prefiere la que tiene RUC
    const conRuc = m.e.ruc ? [] : l.filter(x => x.e.ruc && x.s >= m.s - .05); if (conRuc.length === 1) return { e: conRuc[0].e, nivel: m.s >= .95 ? 'ok' : 'duda' };
    if (m.s === 1) return { e: m.e, nivel: 'ok' };
    // Otra empresa con RUC distinto que calza casi igual: no se decide sola
    const rival = l.find(x => x !== m && x.s > m.s - .08 && x.e.ruc && x.e.ruc !== m.e.ruc);
    return { e: m.e, nivel: m.s >= .95 && !rival ? 'ok' : 'duda' };
  }

  // ---------- De texto a horarios ----------
  function rango(t) {
    const s = plano(t).replace(/(\d)\s*[:;.,H]\s*(\d\d)(?!\d)/g, '$1:$2');
    const m = /(?:^|\D)(\d{1,2}):(\d\d)(?!\d)\D{0,14}?(\d{1,2}):(\d\d)(?!\d)/.exec(s) || /^\D*(\d{1,2})[:-]?(\d\d)\s*(?:A|AL|HASTA)\s*(\d{1,2})[:-]?(\d\d)\D*$/.exec(s) || /^\D*(\d{1,2}):?(\d\d)\s*(?:-|–)\s*(\d{1,2}):?(\d\d)\D*$/.exec(s);
    if (!m || +m[1] > 23 || +m[3] > 23 || +m[2] > 59 || +m[4] > 59) return null;
    return { desde: pad(m[1]) + ':' + m[2], hasta: pad(m[3]) + ':' + m[4] };
  }
  function vigencia(texto) {
    const t = plano(texto).replace(/SEPTIEMBRE/g, 'SETIEMBRE'), l = [], hoy = new Date().getFullYear(); let m;
    const num = /\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d\d|\d\d)\b/g; while ((m = num.exec(t))) l.push([+m[1], +m[2], +m[3] < 100 ? 2000 + +m[3] : +m[3]]);
    if (l.length < 2) {
      l.length = 0; const c = new RegExp('\\bDEL?\\s+(\\d{1,2})\\s+(?:AL|HASTA(?: EL)?)\\s+(\\d{1,2})\\s+DE\\s+(' + MESES.join('|') + ')(?:\\s+(?:DEL?\\s+)?(20\\d\\d))?').exec(t);
      if (c) { const y = c[4] ? +c[4] : hoy, k = MESES.indexOf(c[3]) + 1; l.push([+c[1], k, y], [+c[2], k, y]); }
      else { const f = new RegExp('\\b(\\d{1,2})\\s+DE\\s+(' + MESES.join('|') + ')(?:\\s+(?:DEL?\\s+)?(20\\d\\d))?', 'g'); while ((m = f.exec(t))) l.push([+m[1], MESES.indexOf(m[2]) + 1, m[3] ? +m[3] : 0]); }
    }
    if (l.length < 2) return { inicio: '', fin: '' };
    const [a, b] = l; if (!b[2]) b[2] = a[2] ? a[2] + (b[1] < a[1] ? 1 : 0) : hoy; if (!a[2]) a[2] = b[2] - (a[1] > b[1] ? 1 : 0);
    const iso = x => { const d = new Date(x[2], x[1] - 1, x[0]); return d.getMonth() === x[1] - 1 && d.getDate() === x[0] ? x[2] + '-' + pad(x[1]) + '-' + pad(x[0]) : ''; }, i = iso(a), f = iso(b);
    return i && f && i <= f ? { inicio: i, fin: f } : { inicio: '', fin: '' };
  }
  const DIREC = /(^|\W)(AV|AVENIDA|JR|JIRON|CALLE|PSJE|MZA?|CARRETERA|PANAMERICANA)(\W|$)/;
  // tabla: lista de filas, cada una con el texto de sus columnas
  function deTabla(tabla, empresas) {
    const con = tabla.map(f => ({ f, h: f.map(rango).find(Boolean) || rango(f.join(' ')) })).filter(x => x.h); if (!con.length) return [];
    const n = Math.max(...con.map(x => x.f.length)), cols = Array.from({ length: n }, (_, c) => con.map(x => x.f[c] || ''));
    const prom = (c, fn) => cols[c].reduce((s, t) => s + fn(t), 0) / con.length, hora = c => prom(c, t => rango(t) ? 1 : 0) > .5;
    const legal = t => /\b(S\.?\s?A\.?|S\.?\s?A\.?\s?C\.?|S\.?R\.?L\.?|E\.?I\.?R\.?L\.?|LTDA)(\W|$)/.test(plano(t)) ? 1 : 0;
    const pts = cols.map((_, c) => hora(c) ? -1 : prom(c, t => puntajeMax(t, empresas)) + prom(c, legal) * .5 - prom(c, t => /OPERATIVO|HABILITAD/.test(plano(t)) ? 1 : 0) - prom(c, t => DIREC.test(plano(t)) ? .5 : 0));
    const ce = pts.indexOf(Math.max(...pts)), dirs = cols.map((_, c) => c === ce || hora(c) ? 0 : prom(c, t => DIREC.test(plano(t)) ? 1 : 0)), cd = Math.max(...dirs) > .4 ? dirs.indexOf(Math.max(...dirs)) : -1;
    // Una fila con empresa pero sin hora legible no se descarta: queda para completar la hora a mano
    return tabla.map(f => ({ f, h: (con.find(x => x.f === f) || {}).h })).filter(x => x.h || puntajeMax(x.f[ce], empresas) >= .7 || (legal(x.f[ce] || '') && !/OPERATIVO/.test(plano(x.f[ce]))))
      .map(x => Object.assign({ leido: unir(x.f[ce]), dir: cd < 0 ? '' : unir(x.f[cd]) }, x.h || { desde: '', hasta: '' }));
  }
  // Sin líneas de tabla: los horarios y las empresas se toman en el orden del texto
  function deTexto(texto, empresas) {
    const horas = [], nombres = [];
    String(texto).split(/\n+/).forEach(l => {
      const r = rango(l), resto = unir(r ? l.replace(/^.*?\d{1,2}\s*[:;.,hH]\s*\d\d\D{1,14}?\d{1,2}\s*[:;.,hH]\s*\d\d/, '') : l); if (r) horas.push(r);
      const p = plano(resto); if (!/[A-Z]{3}/.test(p) || /OPERATIVO|HABILITAD/.test(p)) return;
      // Dirección y empresa en la misma línea: se busca la parte final que mejor calza con una empresa
      if (DIREC.test(p)) {
        const w = resto.split(' '), f = w.map((_, i) => w.slice(i).join(' ')).map(t => ({ t, s: puntajeMax(t, empresas) })).reduce((a, b) => b.s > a.s ? b : a);
        if (f.s >= .7) nombres.push({ t: f.t, i: horas.length - 1 }); return;
      }
      if (buscar(resto, empresas).e || /\b(S\.?A\.?C|S\.?R\.?L|E\.?I\.?R\.?L|LTDA)\b|S\.\s?A\.\s*$/.test(p)) nombres.push({ t: resto, i: horas.length - 1 });
    });
    if (nombres.length === horas.length) return horas.map((h, i) => Object.assign({ leido: nombres[i].t, dir: '' }, h));
    return horas.map((h, i) => { const n = nombres.filter(x => x.i === i); return Object.assign({ leido: n.length === 1 ? n[0].t : '', dir: '' }, h); });
  }

  // ---------- Líneas de la tabla ----------
  function rejilla(cv) {
    const W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data, g = new Float32Array(W * H);
    for (let i = 0; i < g.length; i++) g[i] = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 3;
    // Un punto es de línea si es más oscuro que lo que tiene a ambos lados (3 puntos), en sentido perpendicular
    const corte = (i, paso, p, max) => { const a = p >= 3 ? g[i - 3 * paso] : 255, b = p < max - 3 ? g[i + 3 * paso] : 255; return g[i] < Math.min(a, b) - 28; };
    const juntar = l => { const r = []; l.forEach(v => { const u = r[r.length - 1]; if (u && v - u[1] <= 3) u[1] = v; else r.push([v, v]); }); return r.map(u => (u[0] + u[1]) / 2); };
    let ys = [], x0 = W, x1 = 0;
    for (let y = 0; y < H; y++) {
      let ini = -1, ult = -9, mejor = 0, a = 0, b = 0, n = 0;
      for (let x = 0; x < W; x++) if (corte(y * W + x, W, y, H)) { if (x - ult > 4) { ini = x; n = 0; } ult = x; n++; if (x - ini > mejor && n > (x - ini) * .8) { mejor = x - ini; a = ini; b = x; } }
      if (mejor > W * .45) { ys.push(y); x0 = Math.min(x0, a); x1 = Math.max(x1, b); }
    }
    if (ys.length < 3) return null;
    // Segunda pasada con el ancho ya conocido: encuentra también las líneas que tocan algún texto
    const borde = (i, y) => g[i] < Math.max(y >= 3 ? g[i - 3 * W] : 255, y < H - 3 ? g[i + 3 * W] : 255) - 28 && g[i] < 190; ys = [];
    for (let y = 0; y < H; y++) { let n = 0; for (let x = x0; x <= x1; x++) if (borde(y * W + x, y)) n++; if (n > (x1 - x0) * .6) ys.push(y); }
    ys = juntar(ys); if (ys.length < 3) return null;
    // La captura puede venir recortada: los bordes cuentan como línea si dejan espacio para una fila o columna
    const paso = ys.slice(1).map((y, i) => y - ys[i]).sort((a, b) => a - b)[Math.floor((ys.length - 1) / 2)];
    if (ys[0] > paso * .6 && ys[0] < paso * 1.6) ys.unshift(0); if (H - ys[ys.length - 1] > paso * .6 && H - ys[ys.length - 1] < paso * 1.6) ys.push(H);
    const ya = Math.ceil(ys[0]) + 3, yb = Math.floor(ys[ys.length - 1]) - 3; let xs = [];
    for (let x = x0; x <= x1; x++) { let n = 0; for (let y = ya; y < yb; y++) if (corte(y * W + x, 1, x, W)) n++; if (n > (yb - ya) * .6) xs.push(x); }
    xs = juntar(xs); const min = Math.max(12, (x1 - x0) * .03); if (!xs.length || xs[0] - x0 > min) xs.unshift(x0); if (x1 - xs[xs.length - 1] > min) xs.push(x1);
    xs = xs.filter((x, i) => !i || x - xs[i - 1] > min); ys = ys.filter((y, i) => !i || y - ys[i - 1] > 8);
    return xs.length >= 3 && ys.length >= 3 ? { xs, ys } : null;
  }
  function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; return [c, g]; }
  const jpeg = c => c.toDataURL('image/jpeg', .92).split(',')[1];
  const TOPE = 14;
  async function deImagen(cv, ocr, empresas) {
    const r = rejilla(cv);
    if (r) {
      const nf = r.ys.length - 1, tabla = Array.from({ length: nf }, () => Array(r.xs.length - 1).fill('')), partes = [];
      // Lee varias casillas de una columna, una debajo de otra y con su número. Si se pierde algún número, repite en dos mitades
      const leerCol = async (c, fs, repite) => {
        const x = r.xs[c] + 2, w = r.xs[c + 1] - r.xs[c] - 4, z = Math.max(1, Math.min(3.5, 1300 / w)), y0 = f => Math.max(0, r.ys[f] - 1), hf = f => r.ys[f + 1] - y0(f), alto = f => hf(f) * z;
        const [k, g] = lienzo(Math.max(520, w * z + 40), fs.reduce((s, f) => s + alto(f) + 66, 20)); let y = 10;
        fs.forEach(f => { g.fillStyle = '#000'; g.font = 'bold 30px Arial, sans-serif'; g.fillText('CASILLA ' + (100 + f), 20, y + 34); g.drawImage(cv, x, y0(f), w, hf(f), 20, y + 48, w * z, alto(f)); y += alto(f) + 66; });
        const vistos = {}; String(await ocr(jpeg(k))).replace(/\S*s[il1]+a\s*(1\d\d)\b/gi, '\u0001$1').split('\u0001').slice(1).forEach(q => { const m = /^(1\d\d)([\s\S]*)/.exec(q), f = m && +m[1] - 100; if (m && fs.includes(f)) vistos[f] = unir(m[2]); });
        if (fs.some(f => vistos[f] == null) && repite && fs.length > 1) { const n = Math.ceil(fs.length / 2); await Promise.all([leerCol(c, fs.slice(0, n)), leerCol(c, fs.slice(n))]); return; }
        fs.forEach(f => { tabla[f][c] = vistos[f] || ''; });
      };
      for (let c = 0; c < r.xs.length - 1 && c < 8; c++) for (let i = 0; i < nf; i += TOPE) partes.push(leerCol(c, Array.from({ length: Math.min(TOPE, nf - i) }, (_, j) => i + j), true));
      // Lo que queda encima de la tabla suele traer las fechas de vigencia
      let cab = Promise.resolve(''); const alto = r.ys[0]; if (alto > 24) { const z = Math.max(1, Math.min(3, 1600 / cv.width)), [k, g] = lienzo(cv.width * z, alto * z); g.drawImage(cv, 0, 0, cv.width, alto, 0, 0, k.width, k.height); cab = ocr(jpeg(k)).catch(() => ''); }
      await Promise.all(partes);
      const filas = deTabla(tabla, empresas); if (filas.length) return { filas, texto: await cab };
    }
    const z = Math.max(1, Math.min(3, 2400 / Math.max(cv.width, cv.height))), [k, g] = lienzo(cv.width * z, cv.height * z); g.drawImage(cv, 0, 0, k.width, k.height);
    const texto = await ocr(jpeg(k)); return { filas: deTexto(texto, empresas), texto };
  }

  let pdfjs = null;
  async function dePDF(file, ocr, empresas) {
    let doc;
    try {
      if (!pdfjs) { pdfjs = await import(new URL('lib/pdf.min.mjs', document.baseURI).href); pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', document.baseURI).href; }
      doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    } catch (e) { throw new Error('No se pudo abrir el PDF.'); }
    const filas = []; let texto = '';
    for (let n = 1; n <= Math.min(doc.numPages, 4); n++) {
      const pag = await doc.getPage(n), v0 = pag.getViewport({ scale: 1 }), v = pag.getViewport({ scale: 2000 / Math.max(v0.width, v0.height) }), [cv, g] = lienzo(v.width, v.height);
      await pag.render({ canvasContext: g, viewport: v }).promise;
      const it = (await pag.getTextContent()).items.filter(x => x.str.trim()).map(x => { const p = v.convertToViewportPoint(x.transform[4], x.transform[5]), q = v.convertToViewportPoint(x.transform[4] + x.width / 2, x.transform[5] + x.height * .35); return { t: x.str, x: p[0], cx: q[0], cy: q[1] }; });
      if (it.length < 8) { const r = await deImagen(cv, ocr, empresas); filas.push(...r.filas); texto += '\n' + r.texto; continue; }
      const orden = l => l.sort((a, b) => Math.abs(a.cy - b.cy) > 6 ? a.cy - b.cy : a.x - b.x), r = rejilla(cv), lineas = []; let ult = null;
      orden(it).forEach(i => { if (ult && Math.abs(ult.cy - i.cy) <= 6) ult.t += ' ' + i.t; else lineas.push(ult = { t: i.t, cy: i.cy }); });
      const todo = lineas.map(l => l.t).join('\n'); texto += '\n' + todo; let f = [];
      if (r) f = deTabla(r.ys.slice(1).map((y1, j) => r.xs.slice(1).map((x1, c) => it.filter(i => i.cy > r.ys[j] && i.cy <= y1 && i.cx > r.xs[c] && i.cx <= x1).map(i => i.t).join(' '))), empresas);
      filas.push(...(f.length ? f : deTexto(todo, empresas)));
    }
    return { filas, texto };
  }
  function aLienzo(file) {
    return new Promise((ok, mal) => {
      const i = new Image(), u = URL.createObjectURL(file);
      i.onload = () => { const k = Math.min(1, 2600 / Math.max(i.width, i.height)), [c, g] = lienzo(i.width * k, i.height * k); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
      i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se pudo abrir la imagen.')); }; i.src = u;
    });
  }
  // ocr(jpegBase64) → texto. Devuelve los horarios con la empresa enlazada y la vigencia (AAAA-MM-DD) si figura.
  async function leer(file, ocr, empresas) {
    const pdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name), r = pdf ? await dePDF(file, ocr, empresas) : await deImagen(await aLienzo(file), ocr, empresas);
    if (!r.filas.length) throw new Error('No se encontraron horarios. Usa una captura recta y completa del cronograma, o sube el PDF.');
    const filas = r.filas.map(f => Object.assign(f, buscar(f.leido, empresas)));
    return Object.assign({ filas }, vigencia(r.texto));
  }
  window.IATerminales = { leer, buscar, rango, vigencia, clave, deTexto };
})();
