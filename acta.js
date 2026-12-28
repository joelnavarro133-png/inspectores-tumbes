/* InspectApp · lectura de actas (PDF del sistema y texto leído de capturas) */
(function () {
  'use strict';
  const quitarTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // ---------- PDF: se lee en el teléfono, sin enviar nada ----------
  let pdfjs = null;
  async function cargarPdfjs() {
    if (!pdfjs) {
      pdfjs = await import('./lib/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', location.href).href;
    }
    return pdfjs;
  }
  // Rearma el PDF como líneas "Etiqueta: valor", uniendo los valores que ocupan varias líneas.
  async function textoDePDF(datos) {
    const lib = await cargarPdfjs();
    const doc = await lib.getDocument({ data: datos }).promise;
    const salida = [];
    for (let n = 1; n <= Math.min(doc.numPages, 4); n++) {
      const pg = await doc.getPage(n), c = await pg.getTextContent();
      const items = c.items.filter(i => i.str && i.str.trim()).map(i => ({ x: i.transform[4], y: i.transform[5], t: i.str.trim() }));
      salida.push(rearmar(items));
    }
    return salida.join('\n');
  }
  function rearmar(items) {
    if (!items.length) return '';
    // columna de valores: la x más repetida a la derecha de las etiquetas
    const etqs = items.filter(i => /:\s*$/.test(i.t));
    const minX = etqs.length ? Math.min.apply(null, etqs.map(i => i.x)) : 0;
    const cuenta = {};
    items.forEach(i => { if (i.x > minX + 40) { const k = Math.round(i.x / 4) * 4; cuenta[k] = (cuenta[k] || 0) + 1; } });
    const colX = Number((Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || [9999])[0]) - 6;
    const izq = [], der = [], libres = [];
    items.forEach(i => { if (i.x >= colX) der.push(i); else if (i.x <= minX + 40) izq.push(i); else libres.push(i); });
    // etiquetas: une las que van en dos líneas ("Modalidad de" / "Servicio:")
    izq.sort((a, b) => b.y - a.y);
    const labels = [];
    izq.forEach(i => {
      const prev = labels[labels.length - 1];
      if (prev && !/:\s*$/.test(prev.t) && prev.y - i.y < 18) { prev.t += ' ' + i.t; prev.y = (prev.y + i.y) / 2; }
      else labels.push({ t: i.t, y: i.y });
    });
    // valores: bloques de líneas seguidas (separación menor a 16)
    der.sort((a, b) => b.y - a.y);
    const bloques = [];
    der.forEach(i => {
      const b = bloques[bloques.length - 1];
      if (b && b.yMin - i.y < 16 && b.yMin - i.y > 0.5) { b.l.push(i.t); b.yMin = i.y; }
      else if (b && Math.abs(b.yMin - i.y) <= 0.5) { b.l[b.l.length - 1] += ' ' + i.t; }
      else bloques.push({ yMax: i.y, yMin: i.y, l: [i.t] });
    });
    const usados = new Set();
    // Un valor con una línea en blanco en medio queda en varios bloques. La etiqueta va a la mitad de su valor:
    // se juntan los bloques seguidos cuyo centro coincide con ella, sin pasar por encima de otra etiqueta.
    labels.forEach((L, n) => {
      const techo = n ? labels[n - 1].y : 1e9, piso = n + 1 < labels.length ? labels[n + 1].y : -1e9;
      for (let i = 0; i < bloques.length; i++) for (let j = i + 1; j < bloques.length; j++) {
        const a = bloques[i], b = bloques[j];
        if (a.yMax >= techo || b.yMin <= piso || a.yMax <= L.y || b.yMin >= L.y || Math.abs((a.yMax + b.yMin) / 2 - L.y) > 3) continue;
        bloques.splice(i, j - i + 1, { yMax: a.yMax, yMin: b.yMin, l: [].concat(...bloques.slice(i, j + 1).map(x => x.l)) }); return;
      }
    });
    const lineas = labels.map(L => {
      let mejor = null, d = 1e9;
      bloques.forEach((b, k) => {
        if (usados.has(k)) return;
        const dentro = L.y <= b.yMax + 3 && L.y >= b.yMin - 3;
        const dist = dentro ? 0 : Math.min(Math.abs(L.y - b.yMax), Math.abs(L.y - b.yMin));
        if (dist < d) { d = dist; mejor = k; }
      });
      if (mejor != null && d < 12) { usados.add(mejor); return { y: L.y, t: L.t + ' ' + bloques[mejor].l.join(' ') }; }
      return { y: L.y, t: L.t };
    });
    bloques.forEach((b, k) => { if (!usados.has(k)) lineas.push({ y: b.yMax, t: b.l.join(' ') }); });
    libres.forEach(i => lineas.push({ y: i.y, t: i.t }));
    return lineas.sort((a, b) => b.y - a.y).map(l => l.t).join('\n');
  }

  // ---------- Análisis del texto (sirve para el PDF y para la captura) ----------
  const CIUDADES = ['Lima', 'Piura', 'Chiclayo', 'Trujillo', 'Ancash', 'Chimbote', 'Huaraz', 'Sullana', 'Talara', 'Zorritos', 'Mancora', 'Tumbes'];
  const A_LISTA = { Chimbote: 'Ancash', Huaraz: 'Ancash', Sullana: 'Piura', Talara: 'Piura' };
  function analizar(texto) {
    const t = String(texto || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ');
    const T = quitarTildes(t);
    const r = { dudoso: [] };
    r.acta = /ACTA\s+DE\s+CONTROL/i.test(T) ? 'control' : /ACTA\s+CONFORME/i.test(T) ? 'conforme' : '';
    const num = /ACTA\s+(?:CONFORME|DE\s+CONTROL)\s*N?\s*[°º.o]?\s*\n?\s*(\d{8,14})/i.exec(T); r.numero = num ? num[1] : '';
    // fechas y horas: la primera es el inicio y la segunda el término
    const fh = [...T.matchAll(/(\d{2}\/\d{2}\/\d{4})\s+(\d{1,2}:\d{2})(?::\d{2})?/g)];
    const ini = /hora\s*ini[^\d\n]*(\d{2}\/\d{2}\/\d{4})\s+(\d{1,2}:\d{2})/i.exec(T) || fh[0];
    const fin = /hora\s*fin[^\d\n]*(\d{2}\/\d{2}\/\d{4})\s+(\d{1,2}:\d{2})/i.exec(T) || fh[1];
    if (ini) { r.fecha = ini[1]; r.horaIni = ini[2].padStart(5, '0'); }
    if (fin) r.horaFin = fin[2].padStart(5, '0');
    // placa (la primera; en un acta con tracto y semirremolque se toma la del vehículo principal)
    const pl = /Placa\s*:?\s*\n?\s*([A-Z0-9]{3}-?\d{3})\b/i.exec(T) || /\b((?=[A-Z0-9]{0,2}[A-Z])[A-Z0-9]{3}-?\d{3})\b/.exec(T.replace(/SU\d{6}/g, ''));
    r.placa = pl ? pl[1].replace('-', '').toUpperCase() : '';
    const ruc = /RUC\s*\/?\s*DNI\s*:?\s*\n?\s*(\d{11}|\d{8})\b/i.exec(T) || /\b((?:10|15|17|20)\d{9})\b/.exec(T);
    r.ruc = ruc ? ruc[1] : '';
    // La razón social puede ocupar varias líneas. En una captura, su etiqueta queda a media altura y el nombre
    // empieza en la línea de arriba: se junta lo de arriba, lo de la etiqueta y lo de abajo.
    const FORMA = /\b(?:S\.?\s?A\.?\s?C|S\.?\s?R\.?\s?L|E\.?\s?I\.?\s?R\.?\s?L|S\.?\s?A)\.?$/i;
    const lin = t.split('\n').map(x => x.trim()).filter(Boolean), ETIQ = /Raz\.?\s*Soc\.?\s*\/?\s*Nom(?:bre)?\.?\s*:?\s*/i;
    const k = lin.findIndex(x => ETIQ.test(x)), esNombre = x => !!x && !/:|^\d+$|RUC/i.test(x);
    r.razon = '';
    if (k >= 0) {
      const p = [lin[k].replace(ETIQ, '')].filter(esNombre);
      for (let q = k + 1; q <= k + 3 && esNombre(lin[q]) && !FORMA.test(p.join(' ')); q++) p.push(lin[q]);
      const arriba = (lin[k - 1] || '').replace(/^[^A-ZÁÉÍÓÚÑ]+/, '');
      if (p.length && /^[A-ZÁÉÍÓÚÑ&][A-ZÁÉÍÓÚÑ&.,'"\-]*(?: [A-ZÁÉÍÓÚÑ&.,'"\-]+)+$/.test(arriba) && !FORMA.test(arriba)) p.unshift(arriba);
      r.razon = p.join(' ').replace(/\s+/g, ' ').trim();
    }
    if (!r.razon) { const s = /^([^\n:]{3,}\b(?:S\.?A\.?C\.?|S\.?R\.?L\.?|E\.?I\.?R\.?L\.?|S\.?A\.?))\s*$/m.exec(t); if (s) {
      const antes = (/([^\n]*)\n\s*$/.exec(t.slice(0, s.index)) || [])[1] || '';
      r.razon = ((/^\s*(EMPRESA|TRANSPORTES?|TURISMO)\b[^:\d]*$/i.test(antes) ? antes + ' ' : '') + s[1]).replace(/\s+/g, ' ').trim(); r.dudoso.push('razon');
    } }
    // lugar de intervención (puede ocupar varias líneas)
    const lu = /Lugar\s*de\s*Interv[a-z]*\.?\s*:?\s*([\s\S]*?)(?=\n[^\n]*(?:Fecha\s*y\s*hora|Raz\.?\s*Soc|Placa\s*:|RUC))/i.exec(t);
    r.lugar = lu ? lu[1].replace(/\s*\n\s*/g, ' ').replace(/-\s+/g, '-').replace(/\s+/g, ' ').replace(/\s*Coordenadas[\s\S]*$/i, '').replace(/:$/, '').trim() : '';
    // Lo mismo con el lugar: "TUMBES-TUMBES-TUMBES KM. 249 +" puede quedar arriba de su etiqueta, o lejos de ella
    const km = /^[^\n:]*[A-ZÑ]-[^\n:]*\bKM\b[^\n:]*$/im.exec(t);
    if (km && !/\bKM\b/i.test(r.lugar)) {
      const resto = /^\d{1,3}$/.test(r.lugar) ? r.lugar : (/^\n\s*(\d{1,3})\s*(?:\n|$)/.exec(t.slice(km.index + km[0].length)) || [])[1] || '';
      r.lugar = (km[0].trim() + (/\+$/.test(km[0].trim()) && resto ? ' ' + resto : '')).replace(/-\s+/g, '-');
    }
    if (r.lugar.length < 4 || r.lugar.length > 160) r.lugar = '';
    if (r.lugar) r.dudoso.push('dir');
    // coordenadas del lugar de intervención (para el formulario de Google)
    // En una captura los valores pueden quedar lejos de su etiqueta: si no están junto a ella, se buscan en toda el acta
    const cerca = (/Coordenadas([\s\S]{0,120})/i.exec(T) || [])[1], leerC = window.IAFormulario ? window.IAFormulario.coordenadas : () => '';
    r.coord = leerC(cerca) || leerC(T);
    // conductores con su licencia, en orden
    r.conductores = [];
    // En una captura la etiqueta puede quedar entre las dos líneas del nombre, o todas las etiquetas primero y los
    // valores después. Por eso se parte de cada licencia y se sube línea por línea mientras lo que haya sea nombre.
    const sinEtiq = x => x.replace(/Conductor\s*[0OI]?\d*\s*:?/i, '').replace(/(?:N\s*\S{0,2}\s*)?Licencia\s*:?/i, '').trim();
    lin.forEach((x, i) => {
      const m = /^(.*?)\b([A-Z]\d{7,9})$/.exec(sinEtiq(x)); if (!m || /\d|:/.test(m[1])) return;
      const p = m[1].trim() ? [m[1].trim()] : [];
      for (let q = i - 1; q >= 0 && p.length < 4; q--) {
        const y = sinEtiq(lin[q]); if (!y) continue;
        if (!/^[A-ZÁÉÍÓÚÜÑ][A-ZÁÉÍÓÚÜÑ .'’-]*$/.test(y) || FORMA.test(y)) break;
        p.unshift(y);
      }
      r.conductores.push({ n: p.join(' ').replace(/\s+/g, ' ').trim(), l: m[2] });
    });
    const leidos = r.conductores; r.conductores = [];
    // Cada licencia cierra un conductor: su nombre son las líneas en mayúsculas que hay entre la licencia
    // anterior (o la etiqueta "Conductor 01") y esta. Así se lee aunque el nombre ocupe dos líneas y la
    // etiqueta "Conductor 02:" quede entre ellas.
    const p0 = t.search(/Conductor\s*0?1?\s*:/i);
    if (p0 >= 0) {
      const reL = /N\s*[°º.o]?\s*Licencia\s*:?\s*\n?\s*([A-Z]\d{7,9})/gi; reL.lastIndex = p0;
      let m, desde = p0;
      // si el nombre del conductor 01 empieza en la línea de arriba de su etiqueta, se incluye
      const antes = t.slice(0, p0).replace(/\n$/, ''), ul = antes.lastIndexOf('\n');
      if (/^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .'-]{2,}$/.test(antes.slice(ul + 1).trim())) desde = ul + 1;
      while ((m = reL.exec(t))) {
        const n = t.slice(desde, m.index).replace(/Conductor\s*0?\d*\s*:?/gi, '\n').split('\n').map(x => x.trim())
          .filter(x => /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .'-]*$/.test(x) && x.length > 1).join(' ').replace(/\s+/g, ' ').trim();
        if (n.length >= 5) r.conductores.push({ n, l: m[1].toUpperCase() });
        desde = reL.lastIndex;
      }
    }
    if (!r.conductores.length) {
      const lic = [...t.matchAll(/\b([A-Z]\d{8})\b/g)].map(x => x[1]);
      const lineas = t.split('\n').map(x => x.trim());
      lic.forEach(l => {
        const i = lineas.findIndex(x => x.indexOf(l) >= 0), prev = i > 0 ? lineas[i - 1] : '';
        r.conductores.push({ n: /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .'-]{4,}$/.test(prev) && !/S\.?A\.?C|S\.?R\.?L|E\.?I\.?R\.?L/.test(prev) ? prev : '', l });
      });
      if (lic.length) r.dudoso.push('conductores');
    }
    if (leidos.length && leidos.every(c => c.n.length >= 5) && leidos.length >= r.conductores.length) { r.conductores = leidos; r.dudoso = r.dudoso.filter(x => x !== 'conductores'); if (leidos.some(c => c.n.split(' ').length < 3)) r.dudoso.push('conductores'); }
    // código de la falta (acta de control): el que va en el encabezado, p. ej. S.2.a o C.4c
    if (r.acta === 'control') {
      const enc = T.split(/Agente|Placa\s*:/i)[0];
      const c = /\b([A-Z]\.\s?\d{1,2}\s?\.?\s?[a-z](?:\.?\d{1,2})?)\b/.exec(enc.replace(/D\.S\.?\s*\d+[-\d]*MTC/gi, ''));
      r.codigo = c ? c[1].replace(/\s+/g, '') : '';
      // parte numérica del código completo, p. ej. "C.4c 42.1.11"
      const n = /\b(\d{1,3}\.\d{1,3}(?:\.\d{1,3})+)\b/.exec(enc.replace(/D\.S\.?\s*\d+[-\d]*MTC/gi, '').replace(/\d{2}\/\d{2}\/\d{4}/g, ''));
      if (r.codigo && n) r.codigo += ' ' + n[1];
    }
    // texto donde el inspector escribe embarque, ruta y pasajeros
    let obs;
    if (r.acta === 'control') {
      const d = /Desc\.?\s*hechos?\s*:?([\s\S]*?)(?:Medios\s+Probatorios|Calificaci)/i.exec(T);
      const oi = /Observaci[oó]n\s+(?:del\s+)?Inspector\s*:?([\s\S]*?)(?:La medida preventiva|Firma|$)/i.exec(T);
      obs = ((d ? d[1] : '') + '\n' + (oi ? oi[1] : '')).trim();
      if (!obs) obs = T.split(/Inspector\s*:/i).slice(1).join(' ');
    } else {
      const o = /Observaci[oó]n\s*:?([\s\S]*?)(?:Descarga tu acta|$)/i.exec(T);
      obs = o ? o[1] : '';
      // En una captura la etiqueta puede salir a mitad del texto: se toma también lo que quedó antes, después del fiscalizador
      const f = /Nombre\s*Fisc[^\n]*\n([\s\S]*?)\n?[^\n]*Observaci[oó]n\s*:/i.exec(T), previo = f ? f[1] : '';
      if (/EMBARQUE|PASAJ|RUTA/i.test(previo)) obs = previo.slice(previo.search(/(?:DES)?EMBARQUE|RUTA|CANTIDAD|N\S*\s*(?:DE\s*)?PASAJ|\d+\s*PASAJ/i)) + '\n' + obs;
    }
    obs = obs.replace(/\s+/g, ' ').trim();
    r.observacion = obs;
    const O = obs.toUpperCase();
    r.tipo = /DESEMBAR(?:QUE|CAN|CARON|CO)/.test(O) ? 'DESEMBARQUE' : /\bEMBAR(?:QUE|CAN|CARON|CO)/.test(O) ? 'EMBARQUE' : '';
    // pasajeros: número junto a "pasajeros", "embarque/embarcan" o "desembarque"; nunca números de asiento
    const PAX = '(?:PASAJEROS?|PASAJ\\.?|PAS\\.?|PAX|PSJS?\\.?|PJS\\.?|PSJ)';
    const pas = new RegExp('(\\d{1,3})\\s*' + PAX + '(?![A-Z])').exec(O) || new RegExp('(?:' + PAX + '|EMBARCAN|EMBARQUE|DESEMBARCAN|DESEMBARQUE)\\s*(?:DE|:|-|=)?\\s*(\\d{1,3})\\b(?!\\s*(?:HORAS|:))').exec(O);
    r.pasajeros = pas ? Number(pas[1]) : '';
    // ruta: la otra ciudad que aparece junto a Tumbes
    const otras = [];
    const reCiu = new RegExp('\\b(' + CIUDADES.join('|') + ')\\b', 'gi');
    let c2; while ((c2 = reCiu.exec(quitarTildes(obs)))) otras.push({ c: c2[1][0].toUpperCase() + c2[1].slice(1).toLowerCase(), i: c2.index });
    const sinTumbes = otras.filter(x => x.c !== 'Tumbes');
    if (sinTumbes.length) {
      const otra = A_LISTA[sinTumbes[0].c] || sinTumbes[0].c;
      const tum = otras.find(x => x.c === 'Tumbes');
      if (!r.tipo && tum) { r.tipo = tum.i < sinTumbes[0].i ? 'EMBARQUE' : 'DESEMBARQUE'; r.dudoso.push('tipo'); }
      if (/DESDE\s+TUMBES|ORIGEN\s*:?\s*TUMBES|TUMBES\s*[-–]\s*[A-Z]/.test(quitarTildes(O)) && !r.tipo) r.tipo = 'EMBARQUE';
      if (r.tipo) r.ruta = r.tipo === 'EMBARQUE' ? 'Tumbes - ' + otra : otra + ' - Tumbes';
      r.dudoso.push('ruta');
    }
    if (!r.ruta) {
      const rf = /\bRuta\s*:?\s*([\s\S]*?)(?=\n[^\n]*(?:Modalidad|CITV|Conductor|Fecha\s*Venc|SOAT)|$)/i.exec(T);
      // En una captura, la ruta también puede empezar en la línea de arriba de su etiqueta
      const kr = lin.findIndex(x => /^Ruta\s*:/i.test(x)), ar = quitarTildes(lin[kr - 1] || '');
      const txt = rf ? ((/^[^:]*[A-Z]-[^:]*$/i.test(ar) && !/\bKM\b/i.test(ar) ? ar + ' ' : '') + rf[1]).toUpperCase().split(/\bY\s*VIC|\(E\.?C|\bY\s*VV/)[0] : '';
      const ciu = []; let c3; const re3 = new RegExp('\\b(' + CIUDADES.join('|') + ')\\b', 'gi');
      while ((c3 = re3.exec(txt))) ciu.push(c3[1][0].toUpperCase() + c3[1].slice(1).toLowerCase());
      const fuera = ciu.filter(x => x !== 'Tumbes'), dest = fuera[fuera.length - 1];
      if (dest && ciu.indexOf('Tumbes') >= 0) {
        const otra = A_LISTA[dest] || dest;
        if (!r.tipo) { r.tipo = ciu[0] === 'Tumbes' ? 'EMBARQUE' : 'DESEMBARQUE'; r.dudoso.push('tipo'); }
        r.ruta = r.tipo === 'EMBARQUE' ? 'Tumbes - ' + otra : otra + ' - Tumbes';
        r.dudoso.push('ruta');
      }
    }
    if (r.tipo === 'EMBARQUE' && r.acta === 'control') r.dudoso.push('tipo');
    if (r.pasajeros !== '') r.dudoso.push('pasajeros');
    return r;
  }

  window.IALector = { textoDePDF, analizar, rearmar };
})();
