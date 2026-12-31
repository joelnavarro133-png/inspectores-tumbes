/* Motor de horas programadas de UNA persona, tomado sin cambios del Sistema de Gestión de Personal (v12).
   No lee hojas ni usa la pantalla: recibe un paquete con los turnos y calcula horas, feriados y alertas.
   Si cambian los criterios en ese sistema, reemplaza lo que está entre las dos marcas. */
(function () {
/*@@MOTOR_INICIO@@*/
function crearMotorAutocontrol(paquete) {
  'use strict';

  /* ---------- 1. REGLAS (valores que usa hoy el sistema; cámbialos solo aquí) ---------- */
  const REGLAS = {
    TOPE_SEMANA_H: 48,             // horas máximas por semana
    MIN_DESCANSO_H: 8,             // horas mínimas entre un turno y el siguiente
    DIAS_LIBRES_SEMANA: 2,         // régimen general
    H_POR_DIA_LIBRE: 24,           // cada día libre debe dar 24 h continuas
    DIAS_COMPENSAR_FERIADO: 30,    // plazo para compensar un feriado trabajado hasta 2026
    DIAS_COMPENSAR_2027: 60,       // plazo de la UD para compensar desde el 01/01/2027
    H_POR_DIA: 8,                  // equivalencia de un día en horas
    MAX_DIAS_8X6: 8,               // régimen 8x6: días seguidos de trabajo
    MIN_DESCANSO_8X6: 6,           // régimen 8x6: días seguidos de descanso
    RETORNO_CANCAS_H: 1.5,         // retorno estimado si falta la hora
    TRASLADO_CANCAS_H: 3,          // ida + retorno si falta recojo o retorno
    HORAS_ATIPICAS: 16,            // un turno más largo se marca para revisar
    VACACIONES_ANUALES: 30
  };
  // Puntos de control con reglas propias. Los demás usan inicio, fin y refrigerio.
  const PUNTO_CANCAS = 'PP CANCAS', PUNTO_CEBAF = 'PP. CEBAF', PUNTO_OFICINA = 'OFICINA';

  // Siglas de novedades. LS = licencia sin goce, F = falta: el turno vale 0 h.
  const SIGLAS_SIN_GOCE = ['LS', 'F'];
  // LM / LP: cuentan 8 h por día, como las vacaciones.
  const SIGLAS_DIA_8H = ['LM', 'LP'];
  const TIPOS_COMP_HORAS = ['FERIADO', 'HORAS_EXTRAS', 'INFORME'];

  /* ---------- 2. UTILIDADES DE TEXTO, FECHA Y HORA ---------- */

  /** Redondea a 2 decimales. */
  function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  /** Quita tildes y espacios repetidos y pasa a mayúsculas, para comparar textos. */
  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
  }

  /** 'HH:MM' → minutos desde las 00:00. Devuelve null si está vacío o mal escrito. */
  function minutos(hhmm) {
    const m = String(hhmm || '').trim().match(/^(\d{1,2}):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  /** Fecha + minutos → milisegundos. Se usa UTC para que no influya la zona horaria del equipo. */
  function instante(iso, min) {
    const p = iso.split('-').map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2], 0, min || 0);
  }

  /** Milisegundos → 'HH:MM'. */
  function horaDe(ts) { return new Date(ts).toISOString().slice(11, 16); }

  /** Suma (o resta) días a una fecha. */
  function sumarDias(iso, n) { return new Date(instante(iso, 0) + n * 86400000).toISOString().slice(0, 10); }

  /** Días entre dos fechas: a − b. */
  function difDias(a, b) { return Math.round((instante(a, 0) - instante(b, 0)) / 86400000); }

  /** Lunes de la semana a la que pertenece la fecha. */
  function lunesDe(iso) {
    const dow = new Date(instante(iso, 0)).getUTCDay();
    return sumarDias(iso, dow === 0 ? -6 : 1 - dow);
  }

  /** Último día del mes. '2026-12' → '2026-12-31'. */
  function finDeMes(ym) {
    const p = ym.split('-').map(Number);
    return new Date(Date.UTC(p[0], p[1], 0)).toISOString().slice(0, 10);
  }

  /** '2026-12-31' → '31/12/2026' (solo para mostrar). */
  function dmy(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }

  /** Horas entre dos horas del día. Si el fin es menor o igual, el turno cruza la medianoche. */
  function duracionH(iniMin, finMin) {
    let d = finMin - iniMin;
    if (d <= 0) d += 1440;
    return r2(d / 60);
  }

  const estaEntre = function (iso, desde, hasta) { return (!desde || iso >= desde) && (!hasta || iso <= hasta); };
  const seCruza = function (ini, fin, desde, hasta) { return (!hasta || ini <= hasta) && (!desde || fin >= desde); };

  /* ---------- 3. DATOS DE LA PERSONA ---------- */
  const P = paquete || {};
  if (!P.trabajador) throw new Error('El paquete no trae los datos del trabajador.');
  const HOY = P.hoyISO || new Date().toISOString().slice(0, 10);
  const UMBRAL_FERIADO = Number(P.umbralFeriadoDias) || 10;
  const FERIADOS = P.feriados || {};
  const VACACIONES = P.vacaciones || [];
  const COMPENSACIONES = P.compensaciones || [];
  const INFORMES = P.informes || [];
  const USOS_INFORMES = P.usosInformes || [];
  const PUBLICADOS = {};
  (P.diasPublicados || []).forEach(function (d) { PUBLICADOS[d] = true; });

  const REGLAS_TRAB = (P.reglas || []).map(function (r) {
    return {
      regimen: norm(r.regimen), punto: norm(r.punto || 'TODOS'), horasFijas: Number(r.horasFijas) || null,
      sinTraslado: Boolean(r.sinTraslado), descuentaRefrigerio: Boolean(r.descuentaRefrigerio),
      desde: r.desde || '2000-01-01', hasta: r.hasta || '2099-12-31'
    };
  });

  // Fecha desde la que la persona está en régimen 8x6 ('' = régimen general).
  const INICIO_8X6 = REGLAS_TRAB.filter(function (r) { return r.regimen === 'REGIMEN_8X6'; })
    .map(function (r) { return r.desde; }).sort()[0] || '';

  /** Regla especial que aplica a un punto y una fecha, o null. */
  function reglaDe(punto, iso) {
    return REGLAS_TRAB.find(function (r) {
      return (r.punto === 'TODOS' || r.punto === norm(punto)) && iso >= r.desde && iso <= r.hasta;
    }) || null;
  }

  /* ---------- 4. NOVEDADES: VACACIONES, LICENCIAS Y COMPENSACIONES ---------- */

  /** Sigla de una compensación o licencia. Se toma del corchete inicial del detalle: '[DM] ...' → 'DM'. */
  function siglaDe(c) {
    const m = String(c.detalle || '').trim().match(/^\[([A-Za-z0-9*]+)\]/);
    if (m) return (m[1] === 'C' && c.tipo === 'CAPACITACION') ? 'CAP' : m[1];
    const porTipo = { DESCANSO_MEDICO: 'DM', CAPACITACION: 'CAP', FERIADO: 'CPSS', HORAS_EXTRAS: 'CPSS', PERMISO: 'PS*' };
    return porTipo[c.tipo] || 'LCSC';
  }

  /** Convierte la cantidad registrada a horas (1 día = 8 h). */
  function enHoras(c) {
    const n = Number(c.cantidad) || 0;
    return String(c.unidad || '').toLowerCase().indexOf('d') === 0 ? n * REGLAS.H_POR_DIA : n;
  }

  /** ¿Libera el día completo (true) o solo algunas horas (false)? */
  function esDiaCompleto(c) {
    const m = norm(c.modalidad);
    if (c.tipo === 'FERIADO' && (m === 'DIA_COMPLETO' || m === 'HORAS')) return m === 'DIA_COMPLETO';
    if (c.tipo === 'PERMISO') return false;
    if (['PS*', 'PSGR*', 'T'].indexOf(siglaDe(c)) !== -1) return false;
    if (['DESCANSO_MEDICO', 'CAPACITACION', 'LICENCIA'].indexOf(c.tipo) !== -1) return true;
    if (String(c.unidad || '').toLowerCase().indexOf('d') === 0) return true;
    if (c.fechaInicio && c.fechaFin && c.fechaFin > c.fechaInicio) return true;
    return (Number(c.cantidad) || 0) >= REGLAS.H_POR_DIA;
  }

  /** Vacación aprobada que cubre el día, o null. */
  function vacacionDelDia(iso) {
    return VACACIONES.find(function (v) {
      return v.estado === 'APROBADO' && v.fechaInicio && v.fechaFin && v.fechaInicio <= iso && v.fechaFin >= iso;
    }) || null;
  }

  /** Compensaciones y licencias aprobadas que cubren el día. */
  function compsDelDia(iso) {
    return COMPENSACIONES.filter(function (c) {
      return c.estado === 'APROBADO' && c.fechaInicio && c.fechaInicio <= iso && (c.fechaFin || c.fechaInicio) >= iso;
    });
  }

  /**
   * Novedad del día.
   * Salida: { sigla, tipo, permiso }. sigla = 'V', 'DM', 'CPSS'… si no trabajó el día;
   *         permiso = sigla de un permiso por horas (el turno se mantiene).
   */
  function novedadDia(iso) {
    if (vacacionDelDia(iso)) return { sigla: 'V', tipo: 'VACACIONES', permiso: '' };
    let permiso = '';
    const comps = compsDelDia(iso);
    for (let i = 0; i < comps.length; i++) {
      if (esDiaCompleto(comps[i])) return { sigla: siglaDe(comps[i]) || 'C', tipo: comps[i].tipo, permiso: '' };
      if (!permiso) permiso = siglaDe(comps[i]);
    }
    return { sigla: '', tipo: '', permiso: permiso };
  }

  /* ---------- 5. HORAS DE UN TURNO ---------- */

  /**
   * Piezas del total de un turno. Devuelve null si falta alguna hora.
   * Ejemplo: 05:30 / 07:00–19:00 / 20:30 con 1 h de refrigerio
   *          → turno 12 + traslado 3 − refrigerio 1 = 14 h.
   */
  function desglosarTurno(t) {
    const ini = minutos(t.inicio), fin = minutos(t.fin), rec = minutos(t.recojo), ret = minutos(t.retorno);
    if (ini === null || fin === null || rec === null || ret === null) return null;
    const dif = function (a, b) { return ((b - a) % 1440 + 1440) % 1440; };
    const turno = r2((dif(ini, fin) || 1440) / 60);
    const traslado = r2((dif(rec, ini) + dif(fin, ret)) / 60);
    const refrigerio = Number(t.descRef) || 0;
    return { turno: turno, traslado: traslado, refrigerio: refrigerio, total: Math.max(0, r2(turno + traslado - refrigerio)) };
  }

  /**
   * Horas de un turno a partir de sus horarios. Sirve para un turno que todavía no tiene
   * horas calculadas en la hoja (por ejemplo, para simular un cambio de turno).
   * Entrada: { fecha, punto, inicio, fin, recojo, retorno, descRef }.  Salida: número de horas.
   */
  function calcularHorasTurno(t) {
    const punto = norm(t.punto), regla = reglaDe(punto, t.fecha);
    const ini = minutos(t.inicio), fin = minutos(t.fin), hay = ini !== null && fin !== null, ref = Number(t.descRef) || 0;
    if (regla && regla.horasFijas) return regla.horasFijas;
    if (regla && hay) return Math.max(0, duracionH(ini, fin) - (punto === PUNTO_CANCAS && regla.descuentaRefrigerio ? 1 : 0));
    const d = desglosarTurno(t);
    if (d) return d.total;
    if (punto === PUNTO_CANCAS) return Math.max(0, (hay ? duracionH(ini, fin) + REGLAS.TRASLADO_CANCAS_H : 15) - ref);
    if (punto === PUNTO_CEBAF) return 13;
    if (punto === PUNTO_OFICINA) return hay ? duracionH(ini, fin) : 6;
    return hay ? Math.max(0, duracionH(ini, fin) - ref) : 0;
  }

  /* ---------- 6. PREPARACIÓN DE LOS TURNOS (se ejecuta una vez) ---------- */
  const PROBLEMAS_DATOS = []; // filas con errores de registro: { fecha, tipo, detalle }

  /**
   * Convierte cada fila en un turno calculado:
   *   horas        horas que cuentan (0 si hubo licencia sin goce o falta)
   *   salida/llegada  hora en que sale de casa y vuelve, con traslado
   *   _ini/_fin    instantes con traslado;  _pIni/_pFin  instantes en el punto
   */
  function prepararTurno(t) {
    const punto = norm(t.punto), regla = reglaDe(punto, t.fecha), sinTraslado = Boolean(regla && regla.sinTraslado);
    const rec = minutos(t.recojo), ini = minutos(t.inicio), fin = minutos(t.fin), ret = minutos(t.retorno);
    const hay = ini !== null && fin !== null;
    let refrigerio = Number(t.descRef) || 0;
    // horasHoja: valor de la columna L de «Registro Diario». Si el otro sistema no la tiene
    // (undefined o null), se calcula aquí a partir de los horarios.
    let horas = (t.horasHoja === undefined || t.horasHoja === null) ? calcularHorasTurno(t) : Math.max(0, Number(t.horasHoja) || 0);

    if (regla && regla.horasFijas) {
      horas = regla.horasFijas;
      refrigerio = regla.descuentaRefrigerio ? 1 : 0;
    } else if (regla && hay) {
      refrigerio = (punto === PUNTO_CANCAS && regla.descuentaRefrigerio) ? 1 : 0;
      horas = Math.max(0, duracionH(ini, fin) - refrigerio);
    } else {
      if (punto === PUNTO_CANCAS && refrigerio === 0) refrigerio = 1;
      if (horas === 0 && hay) horas = Math.max(0, duracionH(ini, fin) - refrigerio);
    }

    // Inicio y fin reales: con recojo y retorno, salvo que la regla diga «sin traslado».
    const primero = function (a, b) { return a !== null ? a : b; };
    const baseIni = sinTraslado ? primero(ini, rec) : primero(rec, ini);
    let baseFin = sinTraslado ? primero(fin, ret) : primero(ret, fin);
    if (!sinTraslado && punto === PUNTO_CANCAS && ret === null && fin !== null) baseFin = (fin + REGLAS.RETORNO_CANCAS_H * 60) % 1440;
    const tIni = instante(t.fecha, baseIni || 0);
    let tFin = instante(t.fecha, baseFin || 0);
    if (baseIni !== null && baseFin !== null) { if (tFin <= tIni) tFin += 86400000; }
    else tFin = tIni + Math.round(horas * 3600000);
    const pI = primero(ini, baseIni), pF = primero(fin, baseFin), pIni = instante(t.fecha, pI || 0);
    let pFin = instante(t.fecha, pF || 0);
    if (pI !== null && pF !== null) { if (pFin <= pIni) pFin += 86400000; } else pFin = tFin;

    if (ini === null || (fin === null && punto !== PUNTO_OFICINA)) PROBLEMAS_DATOS.push({ fecha: t.fecha, tipo: 'HORARIO_EN_BLANCO', detalle: 'Falta la hora de inicio o de fin.' });
    if (horas <= 0 || (horas > REGLAS.HORAS_ATIPICAS && norm(t.obs).indexOf('DOBLE') === -1)) PROBLEMAS_DATOS.push({ fecha: t.fecha, tipo: 'DURACION_ATIPICA', detalle: 'El turno figura con ' + r2(horas) + ' h.' });

    return {
      fecha: t.fecha, punto: punto, detalle: t.detalle || t.punto, turno: t.turno || 'Diurno',
      inicio: t.inicio || '', fin: t.fin || '', recojo: t.recojo || '', retorno: t.retorno || '', descRef: Number(t.descRef) || 0,
      refrigerio: r2(refrigerio), horas: r2(horas), sinTraslado: sinTraslado,
      horasFijas: Boolean(regla && regla.horasFijas), dobleContinuo: false, sinGoce: '',
      esFeriado: norm(t.esFeriado) === 'SI' || t.esFeriado === true || Boolean(FERIADOS[t.fecha]),
      nombreFeriado: t.nombreFeriado || FERIADOS[t.fecha] || '', obs: t.obs || '',
      _ini: tIni, _fin: tFin, _pIni: pIni, _pFin: pFin
    };
  }

  const TURNOS = (function () {
    const vistos = {}, lista = [];
    (P.turnos || []).forEach(function (t) {
      if (!t.fecha || !t.punto) { PROBLEMAS_DATOS.push({ fecha: t.fecha || '', tipo: 'FILA_INCOMPLETA', detalle: 'Falta la fecha o el punto.' }); return; }
      const clave = t.fecha + '|' + norm(t.punto) + '|' + norm(t.turno);
      if (vistos[clave]) PROBLEMAS_DATOS.push({ fecha: t.fecha, tipo: 'TURNO_DUPLICADO', detalle: 'El mismo turno está registrado dos veces; sus horas se suman dos veces.' });
      vistos[clave] = true;
      lista.push(prepararTurno(t));
    });
    lista.sort(function (a, b) { return (a._pIni - b._pIni) || (a._ini - b._ini); });

    // Doble turno continuo en el mismo punto: no hubo traslado intermedio, así que se descuenta.
    for (let i = 1; i < lista.length; i++) {
      const a = lista[i - 1], b = lista[i];
      if (a.punto !== b.punto || a.punto === PUNTO_OFICINA || Math.abs(b._pIni - a._pFin) > 30 * 60000) continue;
      const finA = a._fin, iniB = b._ini;
      a._fin = a._pFin; b._ini = b._pIni;
      a._sigueDoble = true; b._vieneDoble = true; a.dobleContinuo = b.dobleContinuo = true;
      if (!a.sinTraslado && finA > a._pFin) a.horas = r2(Math.max(Math.max(0, (a._pFin - a._ini) / 3600000 - a.refrigerio), a.horas - (finA - a._pFin) / 3600000));
      if (!b.sinTraslado && b._pIni > iniB) b.horas = r2(Math.max(Math.max(0, (b._fin - b._pIni) / 3600000 - b.refrigerio), b.horas - (b._pIni - iniB) / 3600000));
    }

    // Licencia sin goce o falta aprobada: el turno vale 0 h y no se audita.
    lista.forEach(function (t) {
      const c = compsDelDia(t.fecha).find(function (x) { return SIGLAS_SIN_GOCE.indexOf(siglaDe(x)) !== -1; });
      if (c) { t.sinGoce = siglaDe(c); t.horas = 0; }
      t.salida = horaDe(t._ini); t.llegada = horaDe(t._fin);
      t.explicacion = explicarHoras(t);
    });
    return lista;
  })();

  const TURNOS_VALIDOS = TURNOS.filter(function (t) { return !t.sinGoce; });

  /** Frase que explica de dónde salen las horas del turno. */
  function explicarHoras(t) {
    if (t.sinGoce) return 'Novedad ' + t.sinGoce + ' aprobada: el turno cuenta 0 h.';
    if (t.horasFijas) return 'Horas fijas por tu régimen: ' + t.horas + ' h.';
    if (t.dobleContinuo) return 'Doble turno continuo, sin traslado intermedio: ' + t.horas + ' h.';
    const d = desglosarTurno(Object.assign({}, t, { descRef: t.refrigerio }));
    if (d && !t.sinTraslado && d.total === t.horas) {
      return 'Turno ' + d.turno + ' h' + (d.traslado ? ' + traslado ' + d.traslado + ' h' : '') + (d.refrigerio ? ' − refrigerio ' + d.refrigerio + ' h' : '') + ' = ' + t.horas + ' h.';
    }
    return 'Horas del registro oficial: ' + t.horas + ' h.';
  }

  /** Copia de un turno sin los campos internos (los que empiezan con _). */
  function turnoPublico(t) {
    const o = {};
    Object.keys(t).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = t[k]; });
    return o;
  }

  /* ---------- 7. FERIADOS TRABAJADOS ---------- */

  /** Feriado al que se refiere una compensación: la columna «Fecha Feriado» o una fecha escrita en el detalle. */
  function feriadoReferido(c) {
    if (c.fechaFeriado) return c.fechaFeriado;
    const txt = String(c.detalle || '') + ' ' + String(c.obs || '');
    let m = txt.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
    m = txt.match(/(\d{1,2})\/(\d{1,2})(?![\/\d])/);
    if (!m || !c.fechaInicio) return '';
    const anio = Number(c.fechaInicio.slice(0, 4)), md = '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
    return anio + md > c.fechaInicio ? (anio - 1) + md : anio + md;
  }

  /**
   * Reparte las compensaciones de feriado entre los feriados trabajados.
   * Primero se usan las APROBADAS; las PENDIENTES solo reservan lo que quede.
   * Salida: { lista: [...], sobrante } — sobrante = horas aprobadas que no calzan con ningún feriado.
   */
  function calcularFeriados() {
    const porFecha = {};
    TURNOS_VALIDOS.forEach(function (t) {
      if (!t.esFeriado) return;
      const f = porFecha[t.fecha] || (porFecha[t.fecha] = { fecha: t.fecha, nombre: t.nombreFeriado || 'Feriado', horas: 0, puntos: [], usos: [] });
      f.horas = r2(f.horas + t.horas);
      if (f.puntos.indexOf(t.punto) === -1) f.puntos.push(t.punto);
    });
    const lista = Object.keys(porFecha).sort().map(function (k) { const f = porFecha[k]; f._falta = f.horas; return f; });
    let sobrante = 0;
    ['APROBADO', 'PENDIENTE'].forEach(function (estado) {
      const comps = COMPENSACIONES.filter(function (c) { return c.tipo === 'FERIADO' && c.estado === estado; })
        .map(function (c) { return { c: c, ref: feriadoReferido(c), resto: enHoras(c) }; })
        .sort(function (a, b) { return String(a.c.fechaInicio || '').localeCompare(String(b.c.fechaInicio || '')); });
      lista.forEach(function (f) {
        const tomar = function (x) {
          const h = r2(Math.min(x.resto, f._falta));
          if (h <= 0) return;
          x.resto = r2(x.resto - h); f._falta = r2(f._falta - h);
          f.usos.push({ id: x.c.id, fecha: x.c.fechaInicio, horas: h, estado: estado });
        };
        comps.filter(function (x) { return x.ref === f.fecha; }).forEach(tomar);
        comps.filter(function (x) { return !x.ref && x.c.fechaInicio && x.c.fechaInicio >= f.fecha; }).forEach(tomar);
      });
      if (estado === 'APROBADO') sobrante = r2(comps.reduce(function (s, x) { return s + x.resto; }, 0));
    });
    lista.forEach(function (f) {
      const suma = function (e) { return r2(f.usos.filter(function (u) { return u.estado === e; }).reduce(function (s, u) { return s + u.horas; }, 0)); };
      f.compensadas = suma('APROBADO');
      f.reservadas = suma('PENDIENTE');
      f.porCompensar = r2(Math.max(0, f.horas - f.compensadas));
      f.saldo = r2(Math.max(0, f.porCompensar - f.reservadas));
      f.fechaLimite = sumarDias(f.fecha, f.fecha >= '2027-01-01' ? REGLAS.DIAS_COMPENSAR_2027 : REGLAS.DIAS_COMPENSAR_FERIADO);
      f.diasRestantes = difDias(f.fechaLimite, HOY);
      f.aunNoOcurre = f.fecha > HOY;
      if (f.porCompensar === 0) f.estado = 'COMPENSADO';
      else if (f.diasRestantes < 0) f.estado = f.compensadas > 0 ? 'PARCIAL_VENCIDO' : 'VENCIDO';
      else if (f.diasRestantes <= UMBRAL_FERIADO) f.estado = 'POR_VENCER';
      else f.estado = f.compensadas > 0 ? 'PARCIAL' : 'PENDIENTE';
      delete f._falta;
    });
    return { lista: lista, sobrante: sobrante };
  }
  const FER = calcularFeriados();

  /**
   * Comprueba si se puede pedir una compensación de feriado. No guarda nada.
   * Entrada: { fechaFeriado, fechaCompensacion, modalidad: 'DIA_COMPLETO'|'HORAS', horas }
   * Salida:  { ok, errores: [], avisos: [], saldoAntes, saldoDespues }
   */
  function validarCompensacionFeriado(s) {
    const errores = [], avisos = [], f = FER.lista.find(function (x) { return x.fecha === s.fechaFeriado; }), h = Number(s.horas) || 0;
    if (!f) errores.push('No tienes un turno registrado en ese feriado.');
    if (s.modalidad !== 'DIA_COMPLETO' && s.modalidad !== 'HORAS') errores.push('Indica la modalidad: día completo u horas.');
    if (!(h > 0)) errores.push('Ingresa las horas a compensar.');
    if (!s.fechaCompensacion) errores.push('Indica la fecha de compensación.');
    else if (s.fechaCompensacion <= s.fechaFeriado) errores.push('La compensación debe ser posterior al feriado.');
    if (f) {
      if (!f.usos.length && s.modalidad === 'HORAS') errores.push('La primera compensación de un feriado es de día completo.');
      if (h > f.saldo + 0.01) errores.push('Solo quedan ' + f.saldo + ' h por compensar de ese feriado.');
      if (s.fechaCompensacion > f.fechaLimite) avisos.push('La fecha pasa el plazo, que vence el ' + dmy(f.fechaLimite) + '.');
    }
    const antes = f ? f.saldo : 0;
    return { ok: !errores.length, errores: errores, avisos: avisos, saldoAntes: antes, saldoDespues: errores.length ? antes : r2(antes - h) };
  }

  /* ---------- 8. REGLA DE LA SEMANA (48 h y descansos) ---------- */

  /**
   * Evalúa una semana.
   *   - Turnos: sus horas. Vacaciones y licencias LM/LP: 8 h por día, menos un día libre.
   *   - Compensación aprobada de día completo: solo las horas registradas.
   *   - Feriado compensado por horas (pendiente o aprobado): baja el tope de esa semana.
   * Salida: { lunes, domingo, horas, tope, exceso, descansos, dias: [...] }
   */
  function evaluarSemana(lunes) {
    const domingo = sumarDias(lunes, 6), dias = [];
    let hTurnos = 0, hComp = 0, nVac = 0, libres = 0;
    for (let k = 0; k < 7; k++) {
      const iso = sumarDias(lunes, k);
      const h = r2(TURNOS_VALIDOS.filter(function (t) { return t.fecha === iso; }).reduce(function (s, t) { return s + t.horas; }, 0));
      let vac = Boolean(vacacionDelDia(iso)), sinGoce = false, comp = null, otra = false, cuenta = 0;
      compsDelDia(iso).forEach(function (c) {
        const s = siglaDe(c);
        if (SIGLAS_SIN_GOCE.indexOf(s) !== -1) sinGoce = true;
        else if (SIGLAS_DIA_8H.indexOf(s) !== -1) vac = true;
        else if (TIPOS_COMP_HORAS.indexOf(c.tipo) !== -1 && esDiaCompleto(c)) comp = comp || c;
        else if (esDiaCompleto(c)) otra = true;
      });
      if (vac) nVac++;
      else if (h > 0 && !sinGoce) { hTurnos += h; cuenta = h; if (otra) libres++; }
      else {
        libres++;
        if (!sinGoce && comp && comp.fechaInicio === iso && String(comp.unidad || '').toLowerCase().indexOf('d') !== 0) { cuenta = Number(comp.cantidad) || 0; hComp += cuenta; }
      }
      dias.push({ fecha: iso, horas: r2(cuenta), novedad: novedadDia(iso).sigla });
    }
    const hVac = REGLAS.H_POR_DIA * Math.max(0, nVac - 1);
    const rebaja = COMPENSACIONES.filter(function (c) {
      return c.tipo === 'FERIADO' && norm(c.modalidad) === 'HORAS' && (c.estado === 'APROBADO' || c.estado === 'PENDIENTE') && c.fechaInicio >= lunes && c.fechaInicio <= domingo;
    }).reduce(function (s, c) { return s + (Number(c.cantidad) || 0); }, 0);
    const horas = r2(hTurnos + hVac + hComp), tope = r2(REGLAS.TOPE_SEMANA_H - rebaja);
    return {
      lunes: lunes, domingo: domingo, horas: horas, horasTurnos: r2(hTurnos), horasVacaciones: hVac, horasCompensacion: r2(hComp),
      tope: tope, exceso: r2(Math.max(0, horas - tope)), descansos: libres + (nVac > 0 ? 1 : 0), dias: dias
    };
  }

  // Semanas con al menos un turno, ya evaluadas y en orden.
  const SEMANAS = Object.keys(TURNOS_VALIDOS.reduce(function (m, t) { m[lunesDe(t.fecha)] = true; return m; }, {})).sort().map(evaluarSemana);

  /* ---------- 9. INFORMES, HORAS EXTRAS Y SALDOS ---------- */

  /** Informes de una categoría con su saldo y las fechas en que se usaron. */
  function listarInformes(categoria) {
    return INFORMES.filter(function (i) { return (i.categoria || 'INFORME') === categoria; }).map(function (i) {
      const ganadas = r2(i.horasTotales), usadas = r2(i.horasCompensadas), saldo = r2(Math.max(0, ganadas - usadas)), usos = [];
      USOS_INFORMES.forEach(function (u) {
        (u.items || []).forEach(function (x) { if (x.id === i.id) usos.push({ id: u.id, fecha: u.fecha, horas: Number(x.horas) || 0, posicion: u.posicion || '' }); });
      });
      return { id: i.id, referencia: i.referencia, tipo: i.tipo, fecha: i.fecha, ganadas: ganadas, usadas: usadas, saldo: saldo,
        estado: saldo <= 0.001 ? 'COMPENSADO' : (usadas > 0.001 ? 'PARCIAL' : 'PENDIENTE'), usos: usos };
    });
  }

  const sumar = function (arr, campo) { return r2(arr.reduce(function (s, x) { return s + (Number(x[campo]) || 0); }, 0)); };

  /**
   * Informes registrados solo en «Compensaciones» (tipo INFORME, aprobado).
   * El sistema actual los suma como horas ganadas. Si el mismo número ya está en
   * «Informes Bolsa» no se repite.
   */
  function informesSoloEnCompensaciones() {
    const enBolsa = INFORMES.map(function (i) { return norm(i.referencia); });
    return COMPENSACIONES.filter(function (c) { return c.tipo === 'INFORME' && c.estado === 'APROBADO' && enBolsa.indexOf(norm(c.nroCargo)) === -1; });
  }

  /**
   * Saldos a favor del trabajador, en horas. SIEMPRE usa todo el historial: si se
   * calculara por mes, se restarían horas usadas que pertenecen a otros meses.
   * Entrada: hastaISO (opcional) = ignora feriados y semanas posteriores a esa fecha.
   */
  function saldos(hastaISO) {
    const fer = FER.lista.filter(function (f) { return !hastaISO || f.fecha <= hastaISO; });
    const sem = SEMANAS.filter(function (s) { return !hastaISO || s.domingo <= hastaISO; });
    const compHE = function (estado) { return r2(COMPENSACIONES.filter(function (c) { return c.tipo === 'HORAS_EXTRAS' && c.estado === estado; }).reduce(function (s, c) { return s + enHoras(c); }, 0)); };

    // Horas extras: exceso semanal calculado + horas registradas a mano en la bolsa.
    // Los registros «Exceso semanal…» de la bolsa ya están en el cálculo: no se suman otra vez.
    const bolsaHE = listarInformes('HORAS_EXTRAS');
    const exceso = sumar(sem, 'exceso');
    const manual = sumar(bolsaHE.filter(function (b) { return norm(b.tipo).indexOf('EXCESO SEMANAL') !== 0; }), 'ganadas');
    const usadasHE = r2(compHE('APROBADO') + sumar(bolsaHE, 'usadas')), reservadasHE = compHE('PENDIENTE');
    const he = { excesoSemanal: exceso, registradasAMano: manual, usadas: usadasHE, reservadas: reservadasHE, saldo: r2(Math.max(0, exceso + manual - usadasHE - reservadasHE)) };

    const inf = listarInformes('INFORME'), sueltos = r2(informesSoloEnCompensaciones().reduce(function (s, c) { return s + enHoras(c); }, 0));
    const informes = { ganadas: r2(sumar(inf, 'ganadas') + sueltos), usadas: sumar(inf, 'usadas'), saldo: r2(sumar(inf, 'saldo') + sueltos), soloEnCompensaciones: sueltos };
    const cap = listarInformes('CAPACITACION');
    const capacitaciones = { ganadas: sumar(cap, 'ganadas'), usadas: sumar(cap, 'usadas'), saldo: sumar(cap, 'saldo') };
    const feriados = { trabajadas: sumar(fer, 'horas'), compensadas: sumar(fer, 'compensadas'), reservadas: sumar(fer, 'reservadas'), saldo: sumar(fer, 'saldo'), sobrante: FER.sobrante };

    const total = r2(Math.max(0, he.saldo + informes.saldo + capacitaciones.saldo + feriados.saldo - FER.sobrante));
    // Mismo cálculo que «Pend. Comp.» de Auditoría en el sistema actual (sin la bolsa). Sirve para comparar ambos.
    const infComp = r2(COMPENSACIONES.filter(function (c) { return c.tipo === 'INFORME' && c.estado === 'APROBADO'; }).reduce(function (s, c) { return s + (Number(c.cantidad) || 0); }, 0));
    return {
      hasta: hastaISO || '', horasExtras: he, feriados: feriados, informes: informes, capacitaciones: capacitaciones,
      total: total, totalEnDias: Math.round(total / REGLAS.H_POR_DIA * 10) / 10,
      comoSistemaActual: r2(Math.max(0, exceso + sumar(fer, 'porCompensar') + infComp - FER.sobrante - compHE('APROBADO')))
    };
  }

  /* ---------- 10. VACACIONES ---------- */

  /**
   * Saldo por periodo laboral. Entrada: '2025-2026'. Salida: { periodo, ganados, aprobados, pendientes, saldo }.
   * En el periodo en curso, los días ganados son proporcionales al tiempo trabajado.
   */
  function vacacionesDePeriodo(periodo) {
    const suma = function (e) { return VACACIONES.filter(function (v) { return String(v.periodo || '').trim() === periodo && v.estado === e; }).reduce(function (s, v) { return s + (Number(v.dias) || 0); }, 0); };
    const ingreso = P.trabajador.fechaIngresoISO, m = String(periodo).match(/^(\d{4})\s*[-–/]\s*(\d{4})$/), aprobados = suma('APROBADO'), pendientes = suma('PENDIENTE');
    let ganados = REGLAS.VACACIONES_ANUALES;
    if (ingreso && m) {
      const ref = P.trabajador.fechaBajaISO && P.trabajador.fechaBajaISO < HOY ? P.trabajador.fechaBajaISO : HOY;
      const ini = m[1] + ingreso.slice(4), fin = m[2] + ingreso.slice(4);
      if (Number(m[1]) < Number(ingreso.slice(0, 4)) || ref <= ini) ganados = 0;
      else if (ref < fin) ganados = Math.round(Math.min(30, difDias(ref, ini) / 365 * 30) * 10) / 10;
    }
    return { periodo: periodo, ganados: ganados, aprobados: aprobados, pendientes: pendientes, saldo: Math.round(Math.max(0, ganados - aprobados - pendientes) * 10) / 10 };
  }

  /** Todos los periodos con registros, más el periodo en curso. */
  function vacaciones() {
    const periodos = {};
    VACACIONES.forEach(function (v) { if (v.periodo) periodos[String(v.periodo).trim()] = true; });
    const ing = P.trabajador.fechaIngresoISO;
    if (ing && ing <= HOY) { const y = Number(HOY.slice(0, 4)) - (HOY.slice(5) < ing.slice(5) ? 1 : 0); periodos[y + '-' + (y + 1)] = true; }
    return { periodos: Object.keys(periodos).sort().reverse().map(vacacionesDePeriodo), registros: VACACIONES };
  }

  /* ---------- 11. CALENDARIO DEL MES ---------- */

  /**
   * Un objeto por día del mes. Entrada: 'AAAA-MM'.
   * dia.estado:
   *   TURNO · NOVEDAD (ver dia.sigla: V, DM, CPSS, LS…) · FERIADO_LIBRE · DESCANSO ·
   *   SIN_PUBLICAR (aún no hay horario oficial) · FUERA (antes del ingreso o desde la baja)
   */
  function mes(ym) {
    const dias = [], fin = finDeMes(ym), ing = P.trabajador.fechaIngresoISO, baja = P.trabajador.fechaBajaISO;
    for (let d = ym + '-01'; d <= fin; d = sumarDias(d, 1)) {
      const ts = TURNOS.filter(function (t) { return t.fecha === d; }), nov = novedadDia(d);
      let estado = 'SIN_PUBLICAR';
      if ((ing && d < ing) || (baja && d >= baja)) estado = 'FUERA';
      else if (nov.sigla) estado = 'NOVEDAD';
      else if (ts.length) estado = 'TURNO';
      else if (FERIADOS[d]) estado = 'FERIADO_LIBRE';
      else if (PUBLICADOS[d]) estado = 'DESCANSO';
      dias.push({ fecha: d, estado: estado, sigla: nov.sigla, permiso: nov.permiso, feriado: FERIADOS[d] || '', horas: r2(ts.reduce(function (s, t) { return s + t.horas; }, 0)), turnos: ts.map(turnoPublico) });
    }
    const delMes = TURNOS_VALIDOS.filter(function (t) { return t.fecha.slice(0, 7) === ym; }), cuenta = function (e) { return dias.filter(function (d) { return d.estado === e; }).length; };
    return {
      mes: ym, dias: dias,
      semanas: SEMANAS.filter(function (s) { return seCruza(s.lunes, s.domingo, ym + '-01', fin); }),
      totales: { turnos: delMes.length, horasProgramadas: sumar(delMes, 'horas'), diasConTurno: cuenta('TURNO'), descansos: cuenta('DESCANSO'), feriadosLibres: cuenta('FERIADO_LIBRE'), novedades: cuenta('NOVEDAD'), sinPublicar: cuenta('SIN_PUBLICAR') }
    };
  }

  /* ---------- 12. AUTOAUDITORÍA ---------- */

  /**
   * Revisa un rango de fechas y devuelve alertas listas para mostrar.
   * Entrada: { mes: 'AAAA-MM' } o { desde, hasta }. Sin datos revisa todo.
   * Salida:  { estado: 'CUMPLE'|'ALERTA'|'INCUMPLE', alertas: [...] }
   * Cada alerta: { codigo, nivel: 'ALTA'|'MEDIA', desde, hasta, titulo, esperado, real, explicacion }
   *
   * Códigos: EXCESO_SEMANAL · CRUCE_TURNOS · DOBLE_TURNO_CONTINUO · DESCANSO_CORTO ·
   *   DIA_LIBRE_INCOMPLETO · SIN_DESCANSO_SEMANAL · POCOS_DIAS_LIBRES · RACHA_8X6 ·
   *   DESCANSO_8X6 · FERIADO_VENCIDO · FERIADO_POR_VENCER · DATO_POR_REVISAR
   */
  function auditar(filtro) {
    const f = filtro || {}, desde = f.mes ? f.mes + '-01' : (f.desde || ''), hasta = f.mes ? finDeMes(f.mes) : (f.hasta || ''), alertas = [];
    const alerta = function (codigo, nivel, ini, fin, titulo, esperado, real, explicacion) { alertas.push({ codigo: codigo, nivel: nivel, desde: ini, hasta: fin, titulo: titulo, esperado: esperado, real: real, explicacion: explicacion }); };
    const es8x6En = function (iso) { return Boolean(INICIO_8X6) && iso >= INICIO_8X6; };

    // a) Semana: tope de horas y días libres
    SEMANAS.filter(function (s) { return seCruza(s.lunes, s.domingo, desde, hasta); }).forEach(function (s) {
      const rango = 'Semana del ' + dmy(s.lunes) + ' al ' + dmy(s.domingo);
      if (s.exceso > 0) alerta('EXCESO_SEMANAL', 'ALTA', s.lunes, s.domingo, 'Superaste el tope semanal', '≤ ' + s.tope + ' h', s.horas + ' h', rango + ': ' + s.exceso + ' h por encima del tope.');
      if (!es8x6En(s.domingo) && s.descansos < REGLAS.DIAS_LIBRES_SEMANA) {
        alerta(s.descansos === 0 ? 'SIN_DESCANSO_SEMANAL' : 'POCOS_DIAS_LIBRES', 'ALTA', s.lunes, s.domingo, s.descansos === 0 ? 'Semana sin día de descanso' : 'Menos de 2 días libres', '≥ ' + REGLAS.DIAS_LIBRES_SEMANA + ' días libres', s.descansos + ' día(s) libre(s)', rango + '.');
      }
    });

    // b) Descanso entre turnos (se omiten los días en que no asistió por una novedad)
    const asistidos = TURNOS_VALIDOS.filter(function (t) { return !novedadDia(t.fecha).sigla; });
    for (let i = 1; i < asistidos.length; i++) {
      const a = asistidos[i - 1], b = asistidos[i];
      if (!estaEntre(a.fecha, desde, hasta) && !estaEntre(b.fecha, desde, hasta)) continue;
      const brecha = r2((b._ini - a._fin) / 3600000), libres = difDias(b.fecha, a.fecha) - 1;
      const txt = 'Del ' + dmy(a.fecha) + ' ' + a.punto + ' (llegada ' + a.llegada + ') al ' + dmy(b.fecha) + ' ' + b.punto + ' (salida ' + b.salida + ').';
      if (brecha < REGLAS.MIN_DESCANSO_H) {
        const doble = a._sigueDoble && b._vieneDoble;
        alerta(doble ? 'DOBLE_TURNO_CONTINUO' : (brecha <= 0 ? 'CRUCE_TURNOS' : 'DESCANSO_CORTO'), 'ALTA', a.fecha, b.fecha,
          doble ? 'Doble turno continuo en el mismo punto' : (brecha <= 0 ? 'Turnos que se cruzan' : 'Descanso menor de 8 horas'), '≥ ' + REGLAS.MIN_DESCANSO_H + ' h', brecha + ' h', txt);
      }
      if (!es8x6En(b.fecha) && libres >= 1 && brecha < libres * REGLAS.H_POR_DIA_LIBRE) {
        alerta('DIA_LIBRE_INCOMPLETO', 'ALTA', a.fecha, b.fecha, 'Día libre con menos de 24 horas', '≥ ' + libres * REGLAS.H_POR_DIA_LIBRE + ' h', brecha + ' h', txt);
      }
    }

    // c) Régimen 8x6: racha de trabajo y descanso posterior
    if (INICIO_8X6) {
      const d8 = Object.keys(asistidos.reduce(function (m, t) { if (t.fecha >= INICIO_8X6) m[t.fecha] = true; return m; }, {})).sort();
      let ini = 0;
      for (let i = 1; i <= d8.length; i++) {
        if (i < d8.length && difDias(d8[i], d8[i - 1]) === 1) continue;
        const a = d8[ini], b = d8[i - 1], largo = i - ini;
        if (largo > REGLAS.MAX_DIAS_8X6 && seCruza(a, b, desde, hasta)) alerta('RACHA_8X6', 'ALTA', a, b, 'Más de 8 días seguidos', '≤ ' + REGLAS.MAX_DIAS_8X6 + ' días', largo + ' días', 'Del ' + dmy(a) + ' al ' + dmy(b) + '.');
        if (i < d8.length) {
          const dI = sumarDias(b, 1), dF = sumarDias(d8[i], -1), n = difDias(d8[i], b) - 1;
          if (largo >= 5 && n < REGLAS.MIN_DESCANSO_8X6 && seCruza(dI, dF, desde, hasta)) alerta('DESCANSO_8X6', 'ALTA', dI, dF, 'Menos de 6 días de descanso', '≥ ' + REGLAS.MIN_DESCANSO_8X6 + ' días', n + ' días', 'Después de ' + largo + ' días seguidos de trabajo.');
        }
        ini = i;
      }
    }

    // d) Feriados: los del rango y, además, cualquiera que esté por vencer
    FER.lista.forEach(function (x) {
      const venc = x.estado === 'VENCIDO' || x.estado === 'PARCIAL_VENCIDO';
      if (!(venc && estaEntre(x.fecha, desde, hasta)) && x.estado !== 'POR_VENCER') return;
      const reserva = x.reservadas > 0 ? ' Tienes ' + x.reservadas + ' h en una solicitud pendiente.' : '';
      alerta(venc ? 'FERIADO_VENCIDO' : 'FERIADO_POR_VENCER', venc ? 'ALTA' : 'MEDIA', x.fecha, x.fechaLimite, venc ? 'Feriado sin compensar y con plazo vencido' : 'Feriado por vencer', 'Compensar hasta el ' + dmy(x.fechaLimite), x.porCompensar + ' h por compensar', x.nombre + ' (' + dmy(x.fecha) + ').' + reserva);
    });

    // e) Errores de registro
    PROBLEMAS_DATOS.filter(function (q) { return !q.fecha || estaEntre(q.fecha, desde, hasta); }).forEach(function (q) {
      alerta('DATO_POR_REVISAR', 'MEDIA', q.fecha, q.fecha, 'Dato por revisar en tu registro', 'Registro completo', q.tipo, (q.fecha ? dmy(q.fecha) + ': ' : '') + q.detalle);
    });

    alertas.sort(function (a, b) { return (a.nivel === b.nivel ? 0 : (a.nivel === 'ALTA' ? -1 : 1)) || a.desde.localeCompare(b.desde); });
    const parcial = FER.lista.some(function (x) { return x.porCompensar > 0 && estaEntre(x.fecha, desde, hasta); });
    return { desde: desde, hasta: hasta, estado: alertas.some(function (a) { return a.nivel === 'ALTA'; }) ? 'INCUMPLE' : (alertas.length || parcial ? 'ALERTA' : 'CUMPLE'), alertas: alertas };
  }

  /* ---------- 13. LO QUE SE PUEDE USAR DESDE FUERA ---------- */
  return {
    REGLAS: REGLAS,
    calcularHorasTurno: calcularHorasTurno,
    desglosarTurno: desglosarTurno,
    mes: mes,
    feriados: function () { return FER.lista; },
    validarCompensacionFeriado: validarCompensacionFeriado,
    informes: function (categoria) { return listarInformes(categoria || 'INFORME'); },
    saldos: saldos,
    vacaciones: vacaciones,
    auditar: auditar,
    /** Todo junto para pintar la pantalla de un mes. */
    resumen: function (ym) {
      const m = ym || HOY.slice(0, 7);
      return {
        hoy: HOY, trabajador: P.trabajador, mes: mes(m), auditoria: auditar({ mes: m }),
        saldos: saldos(), saldosHastaHoy: saldos(HOY), feriados: FER.lista,
        informes: listarInformes('INFORME'), horasExtrasRegistradas: listarInformes('HORAS_EXTRAS'), capacitaciones: listarInformes('CAPACITACION'),
        vacaciones: vacaciones()
      };
    }
  };
}
/*@@MOTOR_FIN@@*/
if (typeof module !== 'undefined') module.exports = crearMotorAutocontrol; else window.IAMotor = crearMotorAutocontrol;
})();
