/* Lee el cronograma mensual de charlas (PDF o captura) y devuelve el tema de cada casilla del calendario.
   Una casilla se identifica por su posición: semana × 7 + día de la semana (lunes = 0). Con el mes se sabe a qué fecha corresponde. */
(function () {
  'use strict';
  const DIAS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO'];
  const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
  const plano = t => String(t || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pad = n => String(n).padStart(2, '0');
  const huecos = mes => (new Date(+mes.slice(0, 4), +mes.slice(5) - 1, 1).getDay() + 6) % 7;
  const largo = mes => new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate();

  // Mes y año del encabezado. Si falta el año, se toma el más cercano en que ese mes calza con el calendario leído.
  function mesDe(texto, celdas) {
    const t = plano(texto).replace(/SEPTIEMBRE/g, 'SETIEMBRE'), a = /\b20\d\d\b/.exec(t), m = MESES.findIndex(x => new RegExp('\\b' + x + '\\b').test(t));
    if (m < 0) return ''; if (a) return a[0] + '-' + pad(m + 1); if (!celdas) return '';
    const hoy = new Date().getFullYear(), y = [hoy, hoy + 1, hoy - 1].find(x => coincide(celdas, x + '-' + pad(m + 1))); return y ? y + '-' + pad(m + 1) : '';
  }
  const coincide = (celdas, mes) => { const k = Object.keys(celdas).map(Number), h = huecos(mes); return k.length > 0 && Math.min(...k) === h && Math.max(...k) < h + largo(mes); };
  // El cronograma viene en mayúsculas: queda como frase, sin perder siglas ni nombres propios
  function frase(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return '';
    if (t.replace(/[^A-ZÁÉÍÓÚÜÑ]/g, '').length > t.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '').length * .7) t = t.toLocaleLowerCase('es').replace(/\b(sctr|epp|sst|rcp|iperc|sutran|vih|covid|dni|uv|mtc)\b/g, x => x.toUpperCase()).replace(/\b(heimlich|perú|tumbes)\b/g, x => x.charAt(0).toUpperCase() + x.slice(1)).replace(/( [-–] ?)([il1]{1,3}|iv|vi{0,3})$/, (x, a, b) => a + b.replace(/[l1]/g, 'i').toUpperCase());
    return t.replace(/[a-záéíóúüñ]/i, x => x.toLocaleUpperCase('es'));
  }
  // Temas del mes, uno por día. «calza» es falso si el calendario leído no coincide con ese mes.
  function temasDe(celdas, mes) {
    const h = huecos(mes), n = largo(mes), temas = Array(n).fill(''); let calza = true;
    Object.keys(celdas).forEach(k => { const d = +k - h + 1; if (d >= 1 && d <= n) temas[d - 1] = celdas[k]; else calza = false; });
    return { temas, calza };
  }

  let pdfjs = null;
  async function abrirPDF(datos) {
    if (!pdfjs) { pdfjs = await import(new URL('lib/pdf.min.mjs', document.baseURI).href); pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', document.baseURI).href; }
    return (await pdfjs.getDocument({ data: datos }).promise).getPage(1);
  }
  function deTexto(items) {
    const it = items.filter(x => x.str.trim()).map(x => ({ t: x.str.replace(/\s+/g, ' ').trim(), x: x.transform[4] + x.width / 2, y: x.transform[5] }));
    const cab = DIAS.map(d => it.find(i => plano(i.t) === d)); if (cab.some(x => !x)) return null;
    const col = x => cab.reduce((m, c, i) => Math.abs(c.x - x) < Math.abs(cab[m].x - x) ? i : m, 0), techo = Math.min(...cab.map(c => c.y));
    const nums = it.filter(i => /^\d{1,2}$/.test(i.t) && +i.t >= 1 && +i.t <= 31 && i.y < techo).sort((a, b) => b.y - a.y);
    const filas = []; nums.forEach(n => { const f = filas.find(g => Math.abs(g.y - n.y) < 4); if (f) f.n.push(n); else filas.push({ y: n.y, n: [n] }); });
    const semanas = filas.filter(f => f.n.length > 1 || f === filas[0] || f === filas[filas.length - 1]); if (semanas.length < 4) return null;
    const alto = (semanas[0].y - semanas[semanas.length - 1].y) / (semanas.length - 1), pie = it.find(i => plano(i.t) === 'OBJETIVO');
    const celdas = {}; let mal = 0; const mes = mesDe(it.map(i => i.t).join(' '));
    semanas.forEach((f, s) => {
      const fin = s + 1 < semanas.length ? semanas[s + 1].y : Math.max(f.y - alto, pie ? pie.y : -1e9);
      f.n.forEach(n => {
        const c = col(n.x), k = s * 7 + c; if (mes && k - huecos(mes) + 1 !== +n.t) mal++;
        const t = it.filter(i => i.y < f.y - 2 && i.y > fin + 2 && col(i.x) === c && !semanas.some(z => z.n.includes(i))).sort((a, b) => Math.abs(a.y - b.y) > 2 ? b.y - a.y : a.x - b.x).map(i => i.t).join(' ');
        celdas[k] = frase(t);
      });
    });
    return { celdas, mes, dudoso: !mes || mal > 0 };
  }

  // ---- Captura: se ubica la cuadrícula y se mandan las casillas una debajo de otra, con su número, para no mezclar columnas ----
  function cuadricula(cv) {
    const W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data;
    const celeste = i => px[i + 2] - px[i] > 35 && px[i] + px[i + 1] + px[i + 2] > 430 && px[i + 1] > px[i];
    const oscuro = i => px[i] + px[i + 1] + px[i + 2] < 360;
    // Franjas celestes con los números de los días
    const franjas = []; let ini = -1;
    for (let y = 0; y <= H; y++) {
      let n = 0; if (y < H) for (let x = 0; x < W; x += 2) if (celeste((y * W + x) * 4)) n += 2;
      const si = n > W * .2; if (si && ini < 0) ini = y; if (!si && ini >= 0) { if (y - ini >= Math.max(5, H * .006)) franjas.push([ini, y]); ini = -1; }
    }
    if (franjas.length < 4 || franjas.length > 6) return null;
    const [a, b] = franjas[1]; let x0 = W, x1 = 0; for (let y = a; y < b; y++) for (let x = 0; x < W; x++) if (celeste((y * W + x) * 4)) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
    // Líneas verticales entre columnas, vistas en las semanas completas
    const cuenta = []; let total = 0;
    for (let s = 1; s < franjas.length - 1; s++) for (let y = franjas[s][1] + 3; y < franjas[s + 1][0] - 3; y++) { total++; for (let x = x0; x <= x1; x++) if (px[(y * W + x) * 4] + px[(y * W + x) * 4 + 1] + px[(y * W + x) * 4 + 2] < 600) cuenta[x] = (cuenta[x] || 0) + 1; }
    const lin = [x0]; for (let x = x0 + 8; x < x1 - 8; x++) if ((cuenta[x] || 0) > total * .6 && x - lin[lin.length - 1] > (x1 - x0) / 14) lin.push(x); lin.push(x1);
    const cols = lin.length === 8 ? lin : Array.from({ length: 8 }, (_, i) => x0 + (x1 - x0) * i / 7);
    const alto = (franjas[franjas.length - 1][0] - franjas[0][0]) / (franjas.length - 1), casillas = [];
    franjas.forEach((f, s) => {
      const fin = s + 1 < franjas.length ? franjas[s + 1][0] : Math.min(H, f[0] + alto);
      for (let c = 0; c < 7; c++) {
        const r = { k: s * 7 + c, x: cols[c] + 3, y: f[1] + 2, w: cols[c + 1] - cols[c] - 6, h: fin - f[1] - 4 }; let tinta = 0;
        for (let y = Math.ceil(r.y) + 2; y < r.y + r.h - 2; y++) for (let x = Math.ceil(r.x) + 2; x < r.x + r.w - 2; x++) if (oscuro((y * W + x) * 4)) tinta++;
        if (tinta > r.w * r.h * .008) casillas.push(r);
      }
    });
    return { casillas, cab: { x: x0, y: Math.max(0, franjas[0][0] - alto * 1.9), w: x1 - x0, h: Math.min(franjas[0][0], alto * 1.9) } };
  }
  function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; return [c, g]; }
  async function deImagen(cv, ocr) {
    const q = cuadricula(cv); if (!q || q.casillas.length < 15) throw new Error('No se encontró el calendario en la imagen. Usa una captura recta y completa, o sube el PDF.');
    const esc = Math.max(1, Math.min(4, 520 / q.casillas[0].w)), partes = [], tam = 13;
    const [c0, g0] = lienzo(q.cab.w, q.cab.h); g0.drawImage(cv, q.cab.x, q.cab.y, q.cab.w, q.cab.h, 0, 0, c0.width, c0.height); partes.push(c0);
    for (let i = 0; i < q.casillas.length; i += tam) {
      const g = q.casillas.slice(i, i + tam), altos = g.map(r => r.h * esc + 62), [c, x] = lienzo(680, altos.reduce((a, b) => a + b, 20)); let y = 10;
      g.forEach((r, j) => { x.fillStyle = '#000'; x.font = 'bold 30px Arial, sans-serif'; x.fillText('CASILLA ' + (100 + r.k), 20, y + 34); x.drawImage(cv, r.x, r.y, r.w, r.h, 20, y + 46, r.w * esc, r.h * esc); y += altos[j]; });
      partes.push(c);
    }
    const textos = await Promise.all(partes.map(c => ocr(c.toDataURL('image/jpeg', .92).split(',')[1])));
    const celdas = {}; q.casillas.forEach(r => { celdas[r.k] = ''; });
    textos.slice(1).join('\n').replace(/\S*s[il1]+a\s*(1\d\d)\b/gi, '\u0001$1').split('\u0001').slice(1).forEach(t => { const m = /^(1\d\d)([\s\S]*)/.exec(t); if (m && (+m[1] - 100) in celdas) celdas[+m[1] - 100] = frase(m[2].replace(/[|_]+/g, ' ').replace(/^\s*\S{1,2}\s+(?=¿)/, '')); });
    if (Object.values(celdas).filter(Boolean).length < 10) throw new Error('No se pudieron leer los temas de la captura. Prueba con una imagen más nítida o con el PDF.');
    const mes = mesDe(textos[0], celdas); return { celdas, mes, dudoso: !mes || !temasDe(celdas, mes).calza };
  }
  function aLienzo(file) {
    return new Promise((ok, mal) => {
      const i = new Image(), u = URL.createObjectURL(file);
      i.onload = () => { const k = Math.min(3, 2400 / Math.max(i.width, i.height)), [c, g] = lienzo(i.width * k, i.height * k); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
      i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se pudo abrir la imagen.')); }; i.src = u;
    });
  }
  // ocr(jpegBase64) → texto. Solo se usa con capturas y con PDF escaneados.
  async function leer(file, ocr) {
    if (!/pdf$/i.test(file.type) && !/\.pdf$/i.test(file.name)) return deImagen(await aLienzo(file), ocr);
    let pag; try { pag = await abrirPDF(new Uint8Array(await file.arrayBuffer())); } catch (e) { throw new Error('No se pudo abrir el PDF.'); }
    const items = (await pag.getTextContent()).items, r = deTexto(items); if (r) return r;
    if (items.filter(x => x.str.trim()).length > 40) throw new Error('No se encontró el calendario de charlas en este PDF.');
    const v0 = pag.getViewport({ scale: 1 }), v = pag.getViewport({ scale: 2200 / Math.max(v0.width, v0.height) }), [c, g] = lienzo(v.width, v.height);
    await pag.render({ canvasContext: g, viewport: v }).promise; return deImagen(c, ocr);
  }
  window.IACharlas = { leer, temasDe, coincide, huecos, largo };
})();
