/* InspectApp · formulario de Google "Operativos desarrollados en las unidades desconcentradas".
   Convierte un vehículo de Terminales en los valores del formulario y arma el enlace prellenado.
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
    ['muniProv', 'Municipalidad provincial', '425326759', /MUNI.*PROV|\bMPT\b/], ['muniDist', 'Municipalidad distrital', '749357737', /MUNI.*DIST/], ['migraciones', 'MIGRACIONES', '937234884', /MIGRACION/],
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
    plano(dir).split(/\s*[-–,/]\s*/).forEach(t => Object.values(DISTRITOS).flat().forEach(x => {
      if (x !== 'TUMBES' && (t === x || (t.endsWith(' ' + x) && !calle.test(t.slice(0, -x.length).trim())))) hallados.push(x);
    }));
    // "AGUAS VERDES-ZARUMILLA": Zarumilla también es provincia, así que se prefiere el otro distrito
    return hallados.find(x => x !== 'ZARUMILLA') || hallados[0] || 'TUMBES';
  }
  // Coordenadas dentro del Perú, con el formato que pide el formulario: "latitud , longitud"
  function coordenadas(txt) {
    const m = /(-\d{1,2}[.,]\d{2,})[^\d-]{1,25}(-\d{2}[.,]\d{2,})/.exec(String(txt || '')); if (!m) return '';
    const la = m[1].replace(',', '.'), lo = m[2].replace(',', '.');
    return +la > -19 && +la < 0 && +lo > -82 && +lo < -68 ? la + ' , ' + lo : '';
  }

  /* d: vehículo · o: { resp, personal: ['APELLIDOS NOMBRES'], pnp, insts: [{ n, c }], coord } */
  function valores(d, o) {
    const emb = d.tipo === 'EMBARQUE', control = d.acta === 'control', dist = distritoDe(d.dir);
    const v = { unidad: 'TUMBES', tipo: TIPOS[1], lugar: d.dir || '', region: 'TUMBES', provincia: provinciaDe(dist), distrito: dist, coord: coordenadas(d.coord) || o.coord || '',
      fecha: aISO(d.fecha), hIni: d.horaIniActa || (emb ? '' : d.hora) || '', hFin: (emb && d.hActa) || d.horaFinActa || '', jefe: 'NO',
      total: 1, conforme: control ? 0 : 1, noConforme: control ? 1 : 0, constatacion: 0, informe: 0,
      resp: o.resp || '', sutran: o.personal.length, nombres: o.personal.join(' - '), pnp: Number(o.pnp) || 0, otros: '', mega: 'No' };
    ENTIDADES.forEach(e => { v[e[0]] = 0; });
    const otros = [];
    (o.insts || []).forEach(i => {
      const n = plano(i.n), c = Number(i.c) || 0; if (!n || !c) return;
      const e = ENTIDADES.find(x => x[3].test(n));
      if (e) v[e[0]] += c; else if (PNP.test(n)) v.pnp += c; else otros.push(i.n.trim() + ' (' + p2(c) + ')');
    });
    v.otros = otros.join(' - ');
    v.ocurrencias = [d.tipo, d.razon, 'PLACA ' + (d.placa || ''), 'RUTA ' + (d.ruta || ''), (d.pasajeros === '' || d.pasajeros == null ? 0 : d.pasajeros) + ' PASAJEROS'].concat(control ? ['ACTA DE CONTROL ' + (d.codigo || '')] : [], d.obs || []).filter(Boolean).map(x => String(x).trim()).join(', ').toUpperCase();
    return v;
  }
  // Campos que el formulario rechazaría, con el motivo
  function errores(v) {
    const e = {};
    Object.keys(ENTRADAS).forEach(k => { if (k !== 'otros' && String(v[k] == null ? '' : v[k]).trim() === '') e[k] = 'Falta este dato.'; });
    NUMEROS.forEach(k => { if (!e[k] && !/^\d+$/.test(String(v[k]))) e[k] = 'Escribe un número entero.'; });
    if (!e.sutran && Number(v.sutran) < 1) e.sutran = 'Debe haber al menos 1.';
    if (!e.coord && !coordenadas(v.coord)) e.coord = 'Escribe latitud y longitud, por ejemplo -3.5669 , -80.4515';
    return e;
  }
  function enlace(base, v) {
    const pares = Object.keys(ENTRADAS).map(k => {
      const x = NUMEROS.indexOf(k) >= 0 ? String(Number(v[k])) : k === 'coord' ? coordenadas(v[k]) : String(v[k] == null ? '' : v[k]).trim();
      return x === '' ? '' : 'entry.' + ENTRADAS[k] + '=' + encodeURIComponent(x);
    }).filter(Boolean);
    return base.split(/[?#]/)[0] + '?usp=pp_url&' + pares.join('&');
  }
  window.IAFormulario = { TIPOS, SI_NO, SI_NO_MEGA, DISTRITOS, ENTIDADES, ENTRADAS, COMUNES, valores, errores, enlace, coordenadas, provinciaDe, distritoDe };
})();
