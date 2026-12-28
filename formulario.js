/* InspectApp · formulario de Google "Operativos desarrollados en las unidades desconcentradas".
   Convierte un vehículo de Terminales, o el turno completo de CEBAF o Cancas, en los valores del formulario y arma el enlace prellenado.
   El inspector siempre lo revisa y lo envía desde Google: la app nunca lo envía sola. */
(function () {
  'use strict';
  const TIPOS = ['Megaoperativo En Materia De Transporte Terrestre', 'Operativos al servicio de TT de Personas (en terminales habilitados)', 'Operativos al servicio de TT de Mercancias', 'Operativos al servicio de TT de Matpel',
    'Operativos al servicio de TT Internacional', 'Operativos al servicio de TT Mixto (en vías)', 'Operativos al servicio de TT Turístico “full day”', 'Operativos al servicio No Autorizado (en vías)', 'Operativos al servicio No Autorizado (cocheras)',
    'Operativos al servicio No Autorizado (en paraderos)', 'Operativos al servicio No Autorizado (en exteriores del terminal habilitado)', 'Fiscalización de terminales terrestre habilitados', 'Fiscalización de servicios complementarios',
    'Fiscalización de avisos publicitarios', 'Fiscalización de pesos y medidas', 'Operativos contra la trata de personas', 'Operativos de gases contaminantes', 'Control en materia de transporte en tramos críticos (control de horas de conducción)',
    'Operativos de velocidades máximas mediante cinemómetros', 'Apoyo en el control a la restricción de tránsito'];
  // Los textos de las listas deben ser idénticos a los del formulario; si no, Google deja la pregunta vacía
  const SI_NO = ['SI', 'NO'], SI_NO_MEGA = ['SI', 'No'];
  const DISTRITOS = {
    TUMBES: ['TUMBES', 'CORRALES', 'LA CRUZ', 'PAMPAS DE HOSPITAL', 'SAN JACINTO', 'SAN JUAN DE LA VIRGEN'],
    'CONTRALMIRANTE VILLAR': ['ZORRITOS', 'CASITAS', 'CANOAS DE PUNTA SAL'],
    ZARUMILLA: ['ZARUMILLA', 'AGUAS VERDES', 'MATAPALO', 'PAPAYAL']
  };
  // Entidades con casilla propia y cómo pueden venir escritas en el reporte inicial
  const ENTIDADES = [['fiscalia', 'Fiscalía', '1177416098', /FISCALIA|MINISTERIO PUBLICO/], ['gore', 'Gobierno Regional', '1785735039', /GOBIERNO REGIONAL|\bGORE\b|\bDRTC|DIRECCION REGIONAL/],
    ['muniProv', 'Municipalidad provincial', '425326759', /MUNI.*PROV|\bMP[TZ]\b/], ['muniDist', 'Municipalidad distrital', '749357737', /MUNI.*DIST/], ['migraciones', 'MIGRACIONES', '937234884', /MIGRACION/],
    ['sunafil', 'SUNAFIL', '1291678164', /SUNAFIL/], ['sunat', 'SUNAT', '594443236', /SUNAT|ADUANA/], ['sucamec', 'SUCAMEC', '1842886643', /SUCAMEC/], ['osinergmin', 'OSINERGMIN', '1692666949', /OSINER/],
    ['senasa', 'SENASA', '1879646052', /SENASA/], ['atu', 'ATU', '88900719', /^ATU$/], ['serfor', 'SERFOR', '32013398', /SERFOR/]];
  const PNP = /\bPNP\b|POLICIA/;
  const ENTRADAS = Object.assign({ unidad: '171498398', tipo: '1997635835', lugar: '1489173799', region: '1002639538', provincia: '308727354', distrito: '620887625', coord: '510500424', fecha: '571658659', hIni: '776294083', hFin: '962553741', jefe: '8625722',
    total: '717692109', conforme: '1628821861', noConforme: '1959540144', constatacion: '2015693245', informe: '1804934434', resp: '1229924079', sutran: '97523215', nombres: '959717674', pnp: '1011516479' },
  ENTIDADES.reduce((o, e) => { o[e[0]] = e[2]; return o; }, {}), { otros: '869671549', ocurrencias: '1605206923', mega: '747044780' });
  const NUMEROS = ['total', 'conforme', 'noConforme', 'constatacion', 'informe', 'sutran', 'pnp'].concat(ENTIDADES.map(e => e[0]));
  // Datos del operativo: si el inspector los cambia en un vehículo, valen para los demás del turno
  const COMUNES = ['tipo', 'jefe', 'resp', 'sutran', 'nombres', 'pnp', 'otros', 'mega'].concat(ENTIDADES.map(e => e[0]));

  const plano = s => String(s || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const p2 = n => String(n).padStart(2, '0');
  const aISO = f => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
  const provinciaDe = dist => Object.keys(DISTRITOS).find(p => DISTRITOS[p].indexOf(dist) >= 0) || '';
  // La dirección termina en "... DISTRITO-PROVINCIA": se busca el distrito solo al final de cada tramo, no en el nombre de la calle
  function distritoDe(dir) {
    const hallados = [], calle = /^(AV|AVENIDA|JR|JIRON|CALLE|CA|PSJE|PASAJE)\.?$/;
    plano(dir).replace(/\s*\bKM\b.*$/, '').split(/\s*[-–,/]\s*/).forEach(t => Object.values(DISTRITOS).flat().forEach(x => {
      if (x !== 'TUMBES' && (t === x || (t.endsWith(' ' + x) && !calle.test(t.slice(0, -x.length).trim())))) hallados.push(x);
    }));
    // "AGUAS VERDES-ZARUMILLA": Zarumilla también es provincia, así que se prefiere el otro distrito
    return hallados.find(x => x !== 'ZARUMILLA') || hallados[0] || 'TUMBES';
  }
  // Coordenadas dentro del Perú, con todos sus decimales y el formato del formulario: "latitud , longitud".
  // En una captura se puede perder el signo menos, así que se repone. Con menos de 5 decimales se consideran incompletas.
  function coordenadas(txt) {
    // En una captura también puede quedar un espacio junto al punto decimal ("-3. 5580037")
    const m = /(?:^|[^\d.,])(\d{1,2}[.,]\d{5,})(?!\d)[^\d]{1,25}(\d{2}[.,]\d{5,})/.exec(String(txt || '').replace(/(\d)\s?([.,])\s?(?=\d{5})/g, '$1$2')); if (!m) return '';
    const la = '-' + m[1].replace(',', '.'), lo = '-' + m[2].replace(',', '.');
    return +la > -19 && +la < 0 && +lo > -82 && +lo < -68 ? la + ' , ' + lo : '';
  }
  const sinCasilla = insts => (insts || []).filter(i => { const n = plano(i.n); return n && Number(i.c) > 0 && !PNP.test(n) && !ENTIDADES.some(e => e[3].test(n)); }).map(i => i.n.trim() + ' (' + p2(Number(i.c)) + ')');
  // Campo "Otros": todas las instituciones que participan con su personal, o "ninguno". `extras` son las que no tienen casilla propia.
  function listaInstituciones(v, extras) {
    const l = [['pnp', 'PNP']].concat(ENTIDADES).filter(e => Number(v[e[0]]) > 0).map(e => e[1] + ' (' + p2(Number(v[e[0]])) + ')').concat(extras || []);
    return l.length ? l.join(' - ') : 'ninguno';
  }

  // "EMPRESA DE TRANSPORTES EL DORADO S.A.C." → "E.T. EL DORADO S.A.C.": E.T. reemplaza a esas palabras y nunca se repite
  function conET(razon) {
    const r = String(razon || '').replace(/\s+/g, ' ').trim(), n = r.replace(/^(E\.\s?T\.?|ET|(EMPRESA|EMP\.?)( DE)? (TRANSPORTES?|TRANSP\.?)( TERRESTRES?)?)\s+(?=\S)/i, '');
    return r && 'E.T. ' + n;
  }

  /* d: vehículo · o: { resp, personal: ['APELLIDOS NOMBRES'], pnp, insts: [{ n, c }], coord } */
  function valores(d, o) {
    const emb = d.tipo === 'EMBARQUE', control = d.acta === 'control', dist = distritoDe(d.lugarActa || d.dir);
    // Embarque: empieza a la hora de salida aprobada en la app y termina a la hora del acta. Desembarque: las dos horas del acta.
    const finActa = (emb && d.hActa) || d.horaFinActa || '', iniActa = d.horaIniActa || (emb ? '' : d.hora) || '';
    // Si la salida aprobada es posterior al fin del acta, el inicio quedaría después del fin: se usa el inicio del acta
    const hIni = emb && d.hora && !(finActa && d.hora > finActa) ? d.hora : iniActa, hFin = finActa;
    // Lugar: el nombre del terminal, que es la razón social del acta con "E.T." delante (no la dirección)
    const v = { unidad: 'TUMBES', tipo: TIPOS[1], lugar: conET(d.razon) || String(d.dir || '').trim(), region: 'TUMBES', provincia: provinciaDe(dist), distrito: dist, coord: coordenadas(d.coord) || o.coord || '',
      fecha: aISO(d.fecha), hIni, hFin, jefe: 'NO',
      total: 1, conforme: control ? 0 : 1, noConforme: control ? 1 : 0, constatacion: 0, informe: 0,
      resp: o.resp || '', sutran: o.personal.length, nombres: o.personal.join(' - '), pnp: Number(o.pnp) || 0, otros: '', mega: 'No' };
    ponerInstituciones(v, o.insts);
    v.ocurrencias = [d.tipo, d.razon, 'PLACA ' + (d.placa || ''), 'RUTA ' + (d.ruta || ''), (d.pasajeros === '' || d.pasajeros == null ? 0 : d.pasajeros) + ' PASAJEROS'].concat(control ? ['ACTA DE CONTROL ' + (d.codigo || '')] : [], d.obs || []).filter(Boolean).map(x => String(x).trim()).join(', ').toUpperCase();
    return v;
  }
  function ponerInstituciones(v, insts) {
    ENTIDADES.forEach(e => { v[e[0]] = 0; });
    (insts || []).forEach(i => {
      const n = plano(i.n), c = Number(i.c) || 0; if (!n || !c) return;
      const e = ENTIDADES.find(x => x[3].test(n));
      if (e) v[e[0]] += c; else if (PNP.test(n)) v.pnp += c;
    });
    v.otros = listaInstituciones(v, sinCasilla(insts));
  }
  // Turno completo de CEBAF o Cancas: un solo formulario con todas las intervenciones sumadas.
  // Si el turno pasa la medianoche va la fecha de inicio, porque el formulario solo tiene una.
  // Puntos fijos de control, con el tipo de operativo y las coordenadas que confirmó la unidad
  const SITIOS = { cebaf: { tipo: TIPOS[4], distrito: 'AGUAS VERDES', coord: '-3.511113 , -80.251037' }, cancas: { tipo: TIPOS[5], distrito: 'CANOAS DE PUNTA SAL', coord: '-3.932680 , -80.917405' } };
  /* t: { lugar, fecha, hIni, hFin, conforme, noConforme, detalle: [[nombre, cantidad]], codigos, incidencias } */
  function valoresTurno(sitio, t, o) {
    const S = SITIOS[sitio];
    const v = { unidad: 'TUMBES', tipo: S.tipo, lugar: t.lugar, region: 'TUMBES', provincia: provinciaDe(S.distrito), distrito: S.distrito, coord: S.coord,
      fecha: aISO(t.fecha), hIni: t.hIni || '', hFin: t.hFin || '', jefe: 'NO',
      total: t.conforme + t.noConforme, conforme: t.conforme, noConforme: t.noConforme, constatacion: 0, informe: 0,
      resp: o.resp || '', sutran: o.personal.length, nombres: o.personal.join(' - '), pnp: 0, otros: '', mega: 'No' };
    ponerInstituciones(v, o.insts);
    v.ocurrencias = [(t.conforme + t.noConforme) + ' VEHÍCULOS INTERVENIDOS'].concat(t.detalle.filter(x => x[1] > 0).map(x => x[0] + ': ' + p2(x[1])), t.codigos || [], t.incidencias || []).map(x => String(x).trim()).filter(Boolean).join(', ').toUpperCase();
    return v;
  }
  // Campos que el formulario rechazaría, con el motivo
  function errores(v) {
    const e = {};
    Object.keys(ENTRADAS).forEach(k => { if (k !== 'otros' && String(v[k] == null ? '' : v[k]).trim() === '') e[k] = 'Falta este dato.'; });
    NUMEROS.forEach(k => { if (!e[k] && !/^\d+$/.test(String(v[k]))) e[k] = 'Escribe un número entero.'; });
    if (!e.sutran && Number(v.sutran) < 1) e.sutran = 'Debe haber al menos 1.';
    if (!e.coord && !coordenadas(v.coord)) e.coord = 'Escribe latitud y longitud, con todos sus decimales, por ejemplo -3.5596802 , -80.4527699';
    return e;
  }
  function enlace(base, v) {
    const pares = Object.keys(ENTRADAS).map(k => {
      const x = NUMEROS.indexOf(k) >= 0 ? String(Number(v[k])) : k === 'coord' ? coordenadas(v[k]) : (k === 'hIni' || k === 'hFin') && v[k] ? v[k].slice(0, 5) + ':00' : String(v[k] == null ? '' : v[k]).trim();
      return x === '' ? '' : 'entry.' + ENTRADAS[k] + '=' + encodeURIComponent(x);
    }).filter(Boolean);
    return base.split(/[?#]/)[0] + '?usp=pp_url&' + pares.join('&');
  }
  window.IAFormulario = { TIPOS, SI_NO, SI_NO_MEGA, DISTRITOS, ENTIDADES, ENTRADAS, COMUNES, sinCasilla, listaInstituciones, valores, valoresTurno, errores, enlace, coordenadas, provinciaDe, distritoDe };
})();
