/**
 * InspectApp · servidor (Google Apps Script)
 * Guarda usuarios y sesiones en la hoja de cálculo donde se instala este script.
 *
 * Antes de publicar, completa CONFIG (estos valores quedan solo en tu Apps Script,
 * no en el repositorio público) y ejecuta una vez la función "configurar".
 */
const CONFIG = {
  ADMIN_EMAIL: 'PON_AQUI_EL_CORREO_DEL_ADMINISTRADOR',
  ADMIN_SU: 'PON_AQUI_TU_CODIGO_SU',
  APP_URL: 'https://joelnavarro133-png.github.io/inspectores-tumbes/'
};

const HOJA_USUARIOS = 'Usuarios';
const HOJA_SESIONES = 'Sesiones';
const COL_U = ['su', 'nombres', 'apellidos', 'telefono', 'cargo', 'sede', 'correo', 'metodo', 'hash', 'salt', 'estado', 'rol', 'creado', 'actualizado', 'sinAcceso'];
const COL_S = ['token', 'su', 'creado', 'ultimoUso'];
const HOJA_EMPRESAS = 'Empresas';
const COL_E = ['ruc', 'razon', 'direccion', 'actualizado', 'por', 'zona'];
const HOJA_HISTORIAL = 'Historial';
const COL_H = ['id', 'su', 'inspector', 'fecha', 'hora', 'apartado', 'tipo', 'texto', 'guardado'];
const HOJA_GRUPOS = 'Grupos';
const COL_G = ['id', 'fecha', 'responsable', 'nombreResponsable', 'estado', 'verGrupo', 'creado', 'actualizado', 'apartado', 'corte', 'crono', 'marcas', 'horasResp', 'frec'];
const HOJA_MIEMBROS = 'Miembros';
const COL_M = ['grupo', 'su', 'nombre', 'estado', 'pendientes', 'actualizado', 'recordar'];
const HOJA_INTERV = 'Intervenciones';
// Cantidades por hora que cada inspector del grupo de CEBAF envía al responsable
const HOJA_CORTES = 'CortesCebaf';
const COL_K = ['grupo', 'su', 'nombre', 'desde', 'hasta', 'datos', 'actualizado'];
const CEB_CLAVES = ['ttmC', 'ttp', 'mat', 'ttmV', 'ttpV', 'matV', 'acTtp', 'acTtm'];
const CAN_CLAVES = ['acNac', 'acReg', 'acTur', 'acMat', 'acTra', 'acTtmI', 'acTtpI', 'acOtr', 'ncTtpInf', 'ncTtmInf', 'ncTtmNac', 'ncTtmInt', 'ncTtpReg', 'ncTtpTur', 'ncTtpTra'];
const HOJA_CATALOGO = 'Catalogo';
// Avisos push programados (Firebase Cloud Messaging). La clave de la cuenta de servicio va en las
// Propiedades del script con el nombre FCM_CUENTA: nunca en este archivo ni en el repositorio.
const HOJA_AVISOS = 'Avisos';
const COL_AV = ['id', 'su', 'fcm', 'cuando', 'titulo', 'cuerpo', 'estado', 'enviado', 'recibido', 'detalle'];
// Cronograma de terminales que envía la UD: horario y terminal. La dirección y la zona salen de Empresas.
const HOJA_CRONO = 'Cronograma';
const COL_R = ['desde', 'hasta', 'razon', 'actualizado', 'por'];
const CRONO_INICIAL = {
  inicio: '14/12/2026', fin: '04/01/2027',
  filas: [['06:40', '08:40', 'EL DORADO S.A.C.'], ['08:40', '09:40', 'EMPRESA DE TRANSPORTES FLORES HERMANOS S.C.R.LTDA.'], ['09:40', '10:15', 'TRANSPORTES CHICLAYO'],
    ['10:15', '11:30', 'EL DORADO S.A.C.'], ['11:30', '12:15', 'TURISMO CIVA S.A.C.'], ['12:15', '13:15', 'ETTISSA'], ['13:15', '14:30', 'EXPRESO RONCO PERU S.A.C.'],
    ['14:30', '15:30', 'TRANSPORTE TURISTICO OLANO S.A.'], ['15:30', '16:30', 'TURISMO CIVA S.A.C.'], ['16:30', '17:40', 'EL DORADO S.A.C.'],
    ['17:40', '19:30', 'INTERNACIONAL DE TRANSPORTE TURISTICO Y SERVICIOS SRL'], ['19:30', '20:00', 'AVE FENIX S.A.C.'], ['20:00', '22:00', 'TRANSPORTES CHICLAYO']]
};
const COL_C = ['tipo', 'nombre', 'actualizado', 'por'];
// Lista inicial de rutas (la aprobada); el administrador puede cambiarla desde el panel
const RUTAS_INICIALES = ['Tumbes - Piura', 'Piura - Tumbes', 'Tumbes - Lima', 'Lima - Tumbes', 'Tumbes - Chiclayo', 'Chiclayo - Tumbes', 'Tumbes - Trujillo', 'Trujillo - Tumbes', 'Tumbes - Ancash', 'Ancash - Tumbes'];
const COL_I = ['id', 'grupo', 'su', 'nombre', 'registradoPor', 'datos', 'borrado', 'actualizado'];
// Fotos de perfil: una miniatura para las listas y la foto grande, que solo se entrega al tocarla.
// Van como texto en la hoja (una celda admite 50 000 caracteres, por eso la grande se parte en varias).
// Charlas de 5 minutos: una fila por mes; los temas van en orden, uno por día
const HOJA_CHARLAS = 'Charlas';
const COL_CH = ['mes', 'temas', 'actualizado', 'por'];
const HOJA_FOTOS = 'Fotos';
const COL_F = ['su', 'version', 'actualizado', 'mini', 'g1', 'g2', 'g3', 'g4'];
const FOTO_PARTES = 4, FOTO_TROZO = 45000, FOTO_MINI_MAX = 16000;
const CARGOS = ['Inspector', 'Jefe de grupo'];
const SEDES = ['Tumbes', 'Piura', 'Lima', 'Tacna'];
// Apartados que el administrador puede quitar a un inspector (por defecto, todos habilitados)
const FUNCIONES = ['transporte', 'internacional', 'pesos', 'complementarias'];
const ITERACIONES = 500;

/** Ejecútala una vez desde el editor: crea las pestañas y pide los permisos. */
function configurar() {
  const ss = SpreadsheetApp.getActive();
  [[HOJA_USUARIOS, COL_U], [HOJA_SESIONES, COL_S], [HOJA_EMPRESAS, COL_E], [HOJA_HISTORIAL, COL_H], [HOJA_GRUPOS, COL_G], [HOJA_MIEMBROS, COL_M], [HOJA_INTERV, COL_I], [HOJA_CATALOGO, COL_C], [HOJA_CRONO, COL_R], [HOJA_CORTES, COL_K], [HOJA_FOTOS, COL_F], [HOJA_CHARLAS, COL_CH]].forEach(function (par) {
    asegurarHoja(par[0], par[1]);
  });
  const h0 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (h0 && ss.getSheets().length > 2 && h0.getLastRow() === 0) ss.deleteSheet(h0);
  MailApp.getRemainingDailyQuota();
  return 'Listo';
}

// Lee el texto de una imagen con Google Drive (OCR). La copia temporal se borra enseguida.
function textoDeImagen(blob) {
  let f = null;
  try {
    f = Drive.Files.create({ name: 'InspectApp acta temporal', mimeType: 'application/vnd.google-apps.document' }, blob, { ocrLanguage: 'es', fields: 'id' });
    return DocumentApp.openById(f.id).getBody().getText();
  } finally {
    if (f && f.id) { try { Drive.Files.remove(f.id); } catch (e) { console.error(e); } }
  }
}

/** Ejecútala desde el editor para probar la lectura de capturas y autorizar Drive y Documentos. */
function probarLectura() {
  if (typeof Drive === 'undefined') { console.log('FALTA: añade el servicio Drive API en "Servicios +".'); return; }
  const png = Utilities.base64Decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
  try { textoDeImagen(Utilities.newBlob(png, 'image/png', 'prueba')); console.log('LISTO: la lectura de capturas funciona.'); }
  catch (e) { console.log('ERROR: ' + (e && e.message ? e.message : e)); }
}

function doGet() {
  return salida({ ok: true, app: 'InspectApp' });
}

function doPost(e) {
  let r;
  try {
    const p = JSON.parse(e.postData.contents || '{}');
    const f = ACCIONES[p.accion];
    if (!f) throw err('Acción desconocida');
    r = f(p);
    r.ok = true;
  } catch (x) {
    r = { ok: false, error: x.publico ? x.message : 'Error del servidor. Intenta de nuevo.' };
    if (!x.publico) console.error(x);
  }
  return salida(r);
}

const ACCIONES = {
  ingresoSU: function (p) {
    const su = normalizaSU(p.su);
    const u = buscar(HOJA_USUARIOS, 'su', su);
    if (!u || !u.hash || hashClave(p.clave || '', u.salt) !== u.hash) throw err('Código SU o contraseña incorrectos.');
    return { token: nuevaSesion(u.su), usuario: publico(u) };
  },

  registrar: function (p) {
    const d = p.datos || {};
    const su = normalizaSU(d.su);
    if (!/^SU\d{6}$/.test(su)) throw err('El código SU debe tener 6 dígitos.');
    const nombres = nombrePropio(d.nombres), apellidos = nombrePropio(d.apellidos);
    if (!nombres || !apellidos) throw err('Completa nombres y apellidos.');
    const tel = String(d.telefono || '').replace(/\D/g, '');
    if (!/^9\d{8}$/.test(tel)) throw err('El teléfono debe tener 9 dígitos y empezar con 9.');
    if (CARGOS.indexOf(d.cargo) < 0) throw err('Elige un cargo válido.');
    const sede = SEDES.indexOf(d.sede) >= 0 ? d.sede : 'Tumbes';
    if (String(p.clave || '').length < 6) throw err('La contraseña debe tener al menos 6 caracteres.');
    const correo = '', metodo = 'su', salt = Utilities.getUuid(), hash = hashClave(p.clave, salt);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (buscar(HOJA_USUARIOS, 'su', su)) throw err('Ese código SU ya está registrado.');
      const esAdmin = su === normalizaSU(CONFIG.ADMIN_SU);
      const ahora = new Date();
      const u = { su: su, nombres: nombres, apellidos: apellidos, telefono: tel, cargo: d.cargo, sede: sede, correo: correo, metodo: metodo,
        hash: hash, salt: salt, estado: esAdmin ? 'habilitado' : 'pendiente', rol: esAdmin ? 'administrador' : 'inspector', creado: ahora, actualizado: ahora };
      hoja(HOJA_USUARIOS).appendRow(COL_U.map(function (c) { return c === 'telefono' || c === 'su' ? "'" + u[c] : u[c]; }));
      if (!esAdmin) avisarAdministrador(u);
      return { token: nuevaSesion(su), usuario: publico(u) };
    } finally { lock.releaseLock(); }
  },

  yo: function (p) {
    const u = publico(sesion(p.token).u);
    return u.estado === 'habilitado' ? { usuario: u, charlas: charlas() } : { usuario: u };
  },

  salir: function (p) {
    const s = buscar(HOJA_SESIONES, 'token', p.token);
    if (s) hoja(HOJA_SESIONES).deleteRow(s._fila);
    return {};
  },

  actualizarPerfil: function (p) {
    const u = sesion(p.token).u;
    const nombres = nombrePropio(p.nombres), apellidos = nombrePropio(p.apellidos);
    const tel = String(p.telefono || '').replace(/\D/g, '');
    if (!nombres || !apellidos) throw err('Completa nombres y apellidos.');
    if (!/^9\d{8}$/.test(tel)) throw err('El teléfono debe tener 9 dígitos y empezar con 9.');
    escribir(u._fila, { nombres: nombres, apellidos: apellidos, telefono: "'" + tel, actualizado: new Date() });
    u.nombres = nombres; u.apellidos = apellidos; u.telefono = tel;
    return { usuario: publico(u) };
  },

  cambiarClave: function (p) {
    const u = sesion(p.token).u;
    if (String(p.nueva || '').length < 6) throw err('La nueva contraseña debe tener al menos 6 caracteres.');
    if (u.hash && hashClave(p.actual || '', u.salt) !== u.hash) throw err('La contraseña actual no es correcta.');
    const salt = Utilities.getUuid();
    escribir(u._fila, { hash: hashClave(p.nueva, salt), salt: salt, actualizado: new Date() });
    return {};
  },

  // ---------- Foto de perfil ----------
  guardarFoto: function (p) {
    const u = habilitado(p.token);
    const mini = fotoValida(p.mini, FOTO_MINI_MAX), grande = fotoValida(p.grande, FOTO_PARTES * FOTO_TROZO);
    const h = asegurarHoja(HOJA_FOTOS, COL_F), version = 'v' + Date.now();
    // La letra F inicial evita que la hoja interprete el texto como fórmula o número
    const fila = ["'" + u.su, version, new Date(), 'F' + mini];
    for (let i = 0; i < FOTO_PARTES; i++) { const t = grande.substr(i * FOTO_TROZO, FOTO_TROZO); fila.push(t ? 'F' + t : ''); }
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const n = filaFoto(u.su);
      if (n) h.getRange(n, 1, 1, fila.length).setValues([fila]); else h.appendRow(fila);
    } finally { lock.releaseLock(); }
    return { v: version };
  },

  // Cada uno quita la suya; el administrador puede quitar la de cualquiera
  quitarFoto: function (p) {
    const yo = habilitado(p.token), su = p.su ? normalizaSU(p.su) : yo.su;
    if (su !== yo.su && yo.rol !== 'administrador') throw err('Solo el administrador puede quitar la foto de otro usuario.');
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { const n = filaFoto(su); if (n) hoja(HOJA_FOTOS).deleteRow(n); } finally { lock.releaseLock(); }
    return {};
  },

  // Miniaturas de los códigos pedidos. Si el celular ya tiene la versión actual, no se vuelve a enviar.
  fotos: function (p) {
    const yo = habilitado(p.token), h = asegurarHoja(HOJA_FOTOS, COL_F), n = h.getLastRow() - 1;
    const filas = {}, visibles = {}, res = {};
    if (n > 0) h.getRange(2, 1, n, 2).getValues().forEach(function (f, i) { filas[String(f[0])] = { fila: i + 2, v: String(f[1]) }; });
    todos(HOJA_USUARIOS).forEach(function (u) { if (u.estado === 'habilitado' || yo.rol === 'administrador') visibles[u.su] = true; });
    (Array.isArray(p.pedidos) ? p.pedidos : []).slice(0, 60).forEach(function (x) {
      const su = normalizaSU(x && x.su), f = visibles[su] ? filas[su] : null;
      if (!f) { res[su] = { v: '' }; return; }
      res[su] = { v: f.v };
      if (f.v !== String(x.v || '')) res[su].mini = String(h.getRange(f.fila, 4).getValue()).slice(1);
    });
    return { fotos: res };
  },

  fotoGrande: function (p) {
    const yo = habilitado(p.token), su = normalizaSU(p.su), u = buscar(HOJA_USUARIOS, 'su', su);
    asegurarHoja(HOJA_FOTOS, COL_F);
    const n = u && (u.estado === 'habilitado' || yo.rol === 'administrador') ? filaFoto(su) : 0;
    if (!n) throw err('Este usuario ya no tiene foto.');
    const f = hoja(HOJA_FOTOS).getRange(n, 1, 1, COL_F.length).getValues()[0];
    return { v: String(f[1]), grande: f.slice(4).map(function (t) { return String(t).slice(1); }).join('') };
  },

  listarUsuarios: function (p) {
    administrador(p.token);
    return { usuarios: todos(HOJA_USUARIOS).map(publico) };
  },

  // ---------- Reportes ----------
  datosTurno: function (p) {
    habilitado(p.token);
    const ins = todos(HOJA_USUARIOS).filter(function (u) { return u.estado === 'habilitado'; }).map(function (u) {
      return { su: u.su, nombres: nombrePropio(u.nombres), apellidos: nombrePropio(u.apellidos), telefono: u.telefono };
    });
    asegurarHoja(HOJA_EMPRESAS, COL_E);
    sembrarTerminales();
    const emp = todos(HOJA_EMPRESAS).map(function (e) {
      return { ruc: e.ruc, razon: e.razon, direccion: e.direccion, zona: e.zona || '' };
    });
    const cat = catalogo();
    return { inspectores: ins, empresas: emp, cronograma: cronograma(), charlas: charlas(), rutas: cat.filter(function (c) { return c.tipo === 'ruta'; }).map(function (c) { return c.nombre; }),
      instituciones: cat.filter(function (c) { return c.tipo === 'institucion'; }).map(function (c) { return c.nombre; }) };
  },

  guardarEmpresa: function (p) {
    const u = habilitado(p.token);
    const ruc = String(p.ruc || '').replace(/\D/g, '');
    if (!/^\d{11}$/.test(ruc)) throw err('El RUC debe tener 11 dígitos.');
    const h = asegurarHoja(HOJA_EMPRESAS, COL_E);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      // Si la empresa ya estaba registrada sin RUC, se completa esa fila en vez de crear otra
      const e = buscar(HOJA_EMPRESAS, 'ruc', ruc) || unica(todos(HOJA_EMPRESAS).filter(function (x) { return !x.ruc && mismaEmpresa(x.razon, p.razon); }));
      const fila = ["'" + ruc, limpio(p.razon), limpio(p.direccion), new Date(), "'" + u.su];
      if (e) { h.getRange(e._fila, 1, 1, fila.length).setValues([fila]); renombrarEnCronograma(e.razon, limpio(p.razon)); } else h.appendRow(fila);
    } finally { lock.releaseLock(); }
    return {};
  },

  guardarReportes: function (p) {
    const u = habilitado(p.token);
    const h = asegurarHoja(HOJA_HISTORIAL, COL_H);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    const guardados = [];
    try {
      const ya = {};
      todos(HOJA_HISTORIAL).forEach(function (r) { ya[r.id] = true; });
      (p.reportes || []).slice(0, 50).forEach(function (r) {
        const id = String(r.id || '');
        if (!id) return;
        if (!ya[id]) {
          h.appendRow([id, "'" + u.su, u.nombres + ' ' + u.apellidos, "'" + String(r.fecha || ''), "'" + String(r.hora || ''),
            String(r.apartado || ''), String(r.tipo || ''), String(r.texto || '').slice(0, 45000), new Date()]);
          ya[id] = true;
        }
        guardados.push(id);
      });
    } finally { lock.releaseLock(); }
    return { guardados: guardados };
  },

  // Lee la captura de un acta con Google Drive de tu cuenta (gratis). La copia temporal se borra enseguida.
  leerActa: function (p) {
    habilitado(p.token);
    if (typeof Drive === 'undefined') throw err('Falta activar el servicio Drive API en el Apps Script. Revisa la guía de configuración.');
    const datos = String(p.imagen || '');
    if (!datos || datos.length > 8000000) throw err('La imagen no es válida o es muy grande.');
    const blob = Utilities.newBlob(Utilities.base64Decode(datos), p.tipo === 'image/png' ? 'image/png' : 'image/jpeg', 'acta');
    try { return { texto: textoDeImagen(blob) }; }
    catch (e) { console.error(e); throw err('No se pudo leer la captura: ' + (e && e.message ? e.message : e)); }
  },

  // ---------- Grupo operativo (solo Terminales) ----------
  // El responsable abre el grupo con su personal. Cada miembro acepta o rechaza la invitación,
  // y sus intervenciones llegan a la app del responsable. El grupo se cierra con el término o al cambiar el día.
  grupoAbrir: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const hoy = hoyLima();
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const ap = apPedido(p);
      let g = grupoDe(u.su, hoy, ap);
      if (g && g.responsable !== u.su) throw err('Ya perteneces al grupo de ' + g.nombreResponsable + '. Sal de ese grupo antes de abrir el tuyo.');
      if (!g) {
        g = { id: Utilities.getUuid(), fecha: hoy, responsable: u.su, nombreResponsable: nombrePropio(u.nombres + ' ' + u.apellidos), estado: 'abierto', verGrupo: 'no', creado: new Date(), actualizado: new Date(), apartado: ap === 'ter' ? '' : ap, corte: '' };
        tocarGrupos(); hoja(HOJA_GRUPOS).appendRow(COL_G.map(function (c) { return c === 'responsable' ? "'" + g[c] : c === 'fecha' ? "'" + g[c] : g[c]; }));
      }
      if (p.crono != null) { const c = ['cercanos', 'lejanos', 'todos'].indexOf(p.crono) >= 0 ? p.crono : ''; escribirEn(HOJA_GRUPOS, COL_G, buscar(HOJA_GRUPOS, 'id', g.id)._fila, { crono: c }); g.crono = c; }
      const res = ajustarMiembros(g, p.miembros || [], hoy);
      return { grupo: vistaGrupo(g, u.su), avisos: res };
    } finally { lock.releaseLock(); }
  },

  grupoEstado: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const hoy = hoyLima();
    const ap = apPedido(p);
    const m = miembroDe(u.su, hoy, ap);
    if (m && p.pendientes != null) {
      const cambios = { pendientes: Number(p.pendientes) || 0, actualizado: new Date() };
      if (!cambios.pendientes && p.porEnviar != null && !Number(p.porEnviar)) cambios.recordar = '';
      // Solo se escribe si algo cambió, para no despertar a las demás apps en cada consulta
      if (cambios.pendientes !== (Number(m.pendientes) || 0) || (cambios.recordar === '' && m.recordar)) escribirEn(HOJA_MIEMBROS, COL_M, m._fila, cambios);
    }
    const g = grupoDe(u.su, hoy, ap);
    // El responsable comparte la empresa y la hora de sus vehículos para el cronograma del grupo
    if (g && g.responsable === u.su && Array.isArray(p.horas)) {
      const hs = JSON.stringify(p.horas.slice(0, 300).map(function (x) { return { razon: limpio(x.razon).slice(0, 120), hora: String(x.hora || '').slice(0, 5) }; }));
      if (hs !== String(g.horasResp || '')) { escribirEn(HOJA_GRUPOS, COL_G, g._fila, { horasResp: hs }); g.horasResp = hs; }
    }
    return { grupo: g ? vistaGrupo(g, u.su) : null };
  },

  // El responsable pide a un inspector que envíe sus intervenciones pendientes
  grupoRecordar: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const hoy = hoyLima(), g = grupoDe(u.su, hoy, apPedido(p));
    if (!g || g.responsable !== u.su) throw err('Solo el responsable del grupo puede enviar recordatorios.');
    const su = normalizaSU(p.su);
    const m = todos(HOJA_MIEMBROS).filter(function (x) { return x.grupo === g.id && x.su === su && x.estado !== 'quitado'; })[0];
    if (!m) throw err('Ese inspector no está en tu grupo.');
    escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { recordar: "'" + Utilities.formatDate(new Date(), 'America/Lima', 'HH:mm') });
    return { ok: true };
  },

  grupoResponder: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const hoy = hoyLima(), m = miembroDe(u.su, hoy, apPedido(p));
    if (!m || m.grupo !== p.grupo) throw err('La invitación ya no está vigente.');
    if (p.acepta) { const NOM = { ter: 'Terminales', cebaf: 'CEBAF', cancas: 'Cancas' }; ['ter', 'cebaf', 'cancas'].filter(function (a) { return a !== apPedido(p); }).forEach(function (a) { if (operativoActivo(u.su, hoy, a)) throw err('Primero termina tu operativo de ' + NOM[a] + '.'); }); }
    escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { estado: p.acepta ? 'en_grupo' : 'rechazo', actualizado: new Date() });
    const g = buscar(HOJA_GRUPOS, 'id', p.grupo);
    return { grupo: p.acepta && g ? vistaGrupo(g, u.su) : null };
  },

  // El inspector sale del grupo por su cuenta (por ejemplo, si aceptó por error). El responsable lo ve.
  grupoSalir: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const m = miembroDe(u.su, hoyLima(), apPedido(p));
    if (!m) throw err('Ya no estás en el grupo.');
    escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { estado: 'salio', actualizado: new Date() });
    return { ok: true };
  },

  // ---------- Prueba de avisos push ----------
  avisoProbar: function (p) {
    const u = habilitado(p.token);
    const fcm = String(p.fcm || '').trim();
    if (fcm.length < 20 || fcm.length > 4000) throw err('Primero activa los avisos en este celular.');
    const min = Math.max(1, Math.min(60, Number(p.minutos) || 5));
    const h = asegurarHoja(HOJA_AVISOS, COL_AV);
    const pend = todos(HOJA_AVISOS).filter(function (a) { return a.su === u.su && a.estado === 'pendiente'; }).length;
    if (pend >= 5) throw err('Ya tienes 5 avisos de prueba pendientes. Espera a que lleguen.');
    const cuando = Date.now() + min * 60000, id = Utilities.getUuid();
    const hora = Utilities.formatDate(new Date(cuando), 'America/Lima', 'HH:mm');
    h.appendRow([id, "'" + u.su, fcm, cuando, 'Prueba de avisos', 'Aviso programado para las ' + hora + ' horas (' + min + ' min).', 'pendiente', '', '', '']);
    proximoAviso();
    return { id: id, cuando: cuando };
  },
  avisoRecibido: function (p) {
    asegurarHoja(HOJA_AVISOS, COL_AV);
    const a = buscar(HOJA_AVISOS, 'id', String(p.id || ''));
    if (a && !a.recibido) escribirEn(HOJA_AVISOS, COL_AV, a._fila, { recibido: Number(p.hora) || Date.now() });
    return {};
  },
  avisoEstado: function (p) {
    const u = habilitado(p.token);
    asegurarHoja(HOJA_AVISOS, COL_AV);
    return { avisos: todos(HOJA_AVISOS).filter(function (a) { return a.su === u.su; }).slice(-15).reverse().map(function (a) {
      return { id: a.id, cuando: Number(a.cuando), estado: a.estado, enviado: Number(a.enviado) || 0, recibido: Number(a.recibido) || 0, detalle: a.detalle };
    }) };
  },

  // Consulta ligera: no lee la hoja ni la sesión, solo la marca de cambios en caché
  gruposVersion: function () {
    const c = CacheService.getScriptCache();
    let v = c.get('grupos_ver');
    if (!v) { v = String(Date.now()); c.put('grupos_ver', v, 21600); }
    return { v: v };
  },

  grupoMiembros: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const g = grupoPropio(u.su, apPedido(p));
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { const avisos = ajustarMiembros(g, p.miembros || [], hoyLima()); return { grupo: vistaGrupo(g, u.su), avisos: avisos }; }
    finally { lock.releaseLock(); }
  },

  grupoVer: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const g = grupoPropio(u.su, apPedido(p));
    escribirEn(HOJA_GRUPOS, COL_G, g._fila, { verGrupo: p.ver ? 'si' : 'no', actualizado: new Date() });
    g.verGrupo = p.ver ? 'si' : 'no';
    return { grupo: vistaGrupo(g, u.su) };
  },

  grupoCerrar: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const g = grupoPropio(u.su, apPedido(p));
    escribirEn(HOJA_GRUPOS, COL_G, g._fila, { estado: 'cerrado', actualizado: new Date() });
    return {};
  },

  // CEBAF: el responsable fija el rango del corte que su personal debe llenar
  cebRango: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const g = grupoPropio(u.su, apCortes(p));
    if (!/^\d{2}:\d{2}$/.test(p.desde || '') || !/^\d{2}:\d{2}$/.test(p.hasta || '')) throw err('Rango no válido.');
    const cambios = { corte: "'" + p.desde + '-' + p.hasta, actualizado: new Date() };
    if ([30, 60, 120, 180, 240].indexOf(Number(p.frec)) >= 0) { cambios.frec = Number(p.frec); g.frec = cambios.frec; }
    escribirEn(HOJA_GRUPOS, COL_G, g._fila, cambios);
    g.corte = p.desde + '-' + p.hasta;
    return { grupo: vistaGrupo(g, u.su) };
  },

  // Cancas usa las mismas acciones de cortes que CEBAF
  canRango: function (p) { return ACCIONES.cebRango(Object.assign({}, p, { apartado: 'cancas' })); },
  canAporte: function (p) { return ACCIONES.cebAporte(Object.assign({}, p, { apartado: 'cancas' })); },

  // CEBAF: un inspector del grupo envía sus cantidades de uno o más cortes
  cebAporte: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const m = miembroDe(u.su, hoyLima(), apCortes(p));
    if (!m || m.estado !== 'en_grupo') throw err('Ya no estás en el grupo operativo de ' + (apCortes(p) === 'cancas' ? 'Cancas' : 'CEBAF') + '.');
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const actuales = todos(HOJA_CORTES);
      (p.aportes || []).slice(0, 48).forEach(function (a) {
        if (!/^\d{2}:\d{2}$/.test(a.desde || '') || !/^\d{2}:\d{2}$/.test(a.hasta || '')) return;
        const q = {}; (apCortes(p) === 'cancas' ? CAN_CLAVES : CEB_CLAVES).forEach(function (k) { q[k] = Math.max(0, Math.min(9999, parseInt((a.q || {})[k], 10) || 0)); });
        const fila = [m.grupo, "'" + u.su, u.nombres + ' ' + u.apellidos, "'" + a.desde, "'" + a.hasta, JSON.stringify(q), new Date()];
        const previa = actuales.filter(function (x) { return x.grupo === m.grupo && x.su === u.su && x.desde === a.desde && x.hasta === a.hasta; })[0];
        if (previa) hoja(HOJA_CORTES).getRange(previa._fila, 1, 1, fila.length).setValues([fila]); else hoja(HOJA_CORTES).appendRow(fila);
        tocarGrupos();
      });
      escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { recordar: '', pendientes: 0, actualizado: new Date() });
    } finally { lock.releaseLock(); }
    const g = buscar(HOJA_GRUPOS, 'id', m.grupo);
    return { grupo: g ? vistaGrupo(g, u.su) : null };
  },

  intervGuardar: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const lista = (p.intervenciones || []).slice(0, 40), guardadas = [];
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      lista.forEach(function (it) {
        const g = buscar(HOJA_GRUPOS, 'id', it.grupo);
        if (!g || g.estado !== 'abierto' || g.fecha !== hoyLima() || apDe(g) !== 'ter') return;
        const aNombre = normalizaSU(it.su || u.su);
        const esResp = g.responsable === u.su;
        if (!esResp) {
          const m = todos(HOJA_MIEMBROS).filter(function (x) { return x.grupo === g.id && x.su === u.su && x.estado === 'en_grupo'; })[0];
          if (!m || aNombre !== u.su) return;
        } else if (aNombre !== u.su && !todos(HOJA_MIEMBROS).some(function (x) { return x.grupo === g.id && x.su === aNombre; })) return;
        const previa = buscar(HOJA_INTERV, 'id', it.id);
        if (previa && previa.registradoPor !== u.su && !esResp) return;
        const fila = [String(it.id), g.id, "'" + aNombre, String(it.nombre || ''), "'" + (previa ? previa.registradoPor : u.su), JSON.stringify(it.datos || {}).slice(0, 40000), it.borrado ? 'si' : 'no', new Date()];
        if (previa) hoja(HOJA_INTERV).getRange(previa._fila, 1, 1, fila.length).setValues([fila]); else hoja(HOJA_INTERV).appendRow(fila);
        tocarGrupos();
        guardadas.push(String(it.id));
      });
    } finally { lock.releaseLock(); }
    return { guardadas: guardadas };
  },

  misReportes: function (p) {
    const u = habilitado(p.token);
    asegurarHoja(HOJA_HISTORIAL, COL_H);
    const lista = todos(HOJA_HISTORIAL).filter(function (r) { return r.su === u.su; }).slice(-300).reverse().map(function (r) {
      return { id: r.id, fecha: r.fecha, hora: r.hora, apartado: r.apartado, tipo: r.tipo, texto: r.texto };
    });
    return { reportes: lista };
  },

  // ---------- Panel de administrador ----------
  adminDatos: function (p) {
    administrador(p.token);
    asegurarHoja(HOJA_USUARIOS, COL_U); asegurarHoja(HOJA_EMPRESAS, COL_E); asegurarHoja(HOJA_HISTORIAL, COL_H);
    sembrarTerminales();
    const hoy = hoyLima();
    const hist = todos(HOJA_HISTORIAL);
    return {
      usuarios: todos(HOJA_USUARIOS).map(publico),
      empresas: todos(HOJA_EMPRESAS).map(function (e) { return { id: e._fila, ruc: e.ruc, razon: e.razon, direccion: e.direccion, zona: e.zona || '' }; }),
      cronograma: cronograma(),
      subeCronograma: true,
      charlas: charlas(),
      catalogo: catalogo().map(function (c) { return { id: c.id, tipo: c.tipo, nombre: c.nombre }; }),
      reportesHoy: hist.filter(function (r) { return r.fecha === hoy; }).length,
      historial: hist.slice(-400).reverse().map(function (r) { return { id: r.id, su: r.su, inspector: r.inspector, fecha: r.fecha, hora: r.hora, apartado: r.apartado, tipo: r.tipo, texto: r.texto }; })
    };
  },

  adminEmpresa: function (p) {
    const adm = administrador(p.token);
    const h = asegurarHoja(HOJA_EMPRESAS, COL_E);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const fila = Number(p.id) || 0;
      if (fila && (fila < 2 || fila > h.getLastRow())) throw err('La empresa ya no existe. Actualiza el panel.');
      // Si las filas se movieron desde que se abrió el panel, no se toca otra empresa por error
      if (fila && p.antes != null && limpio(h.getRange(fila, COL_E.indexOf('razon') + 1).getValue()) !== limpio(p.antes)) throw err('La lista de empresas cambió. Actualiza el panel e intenta de nuevo.');
      if (p.borrar) { if (!fila) throw err('Falta la empresa.'); h.deleteRow(fila); return {}; }
      const ruc = String(p.ruc || '').replace(/\D/g, ''), razon = limpio(p.razon), dir = limpio(p.direccion);
      if (ruc && !/^\d{11}$/.test(ruc)) throw err('El RUC debe tener 11 dígitos.');
      if (!razon || !dir) throw err('Completa la razón social y la dirección.');
      if (ruc) { const otra = buscar(HOJA_EMPRESAS, 'ruc', ruc); if (otra && otra._fila !== fila) throw err('Ese RUC ya está registrado.'); }
      const zona = p.zona === 'cercano' ? 'cercano' : p.zona === 'lejano' ? 'lejano' : '';
      const valores = [ruc ? "'" + ruc : '', razon, dir, new Date(), "'" + adm.su, zona];
      if (fila) {
        const antes = h.getRange(fila, COL_E.indexOf('razon') + 1).getValue();
        h.getRange(fila, 1, 1, valores.length).setValues([valores]); renombrarEnCronograma(antes, razon);
      } else h.appendRow(valores);
    } finally { lock.releaseLock(); }
    return {};
  },

  // Cronograma de terminales: filas (hora y terminal) y fechas de vigencia
  adminCronograma: function (p) {
    const adm = administrador(p.token);
    asegurarHoja(HOJA_EMPRESAS, COL_E); cronograma();
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (p.vigencia) {
        const f = /^\d{2}\/\d{2}\/\d{4}$/;
        if (!f.test(p.inicio || '') || !f.test(p.fin || '')) throw err('Escribe las fechas de inicio y fin.');
        const iso = function (x) { return x.split('/').reverse().join(''); };
        if (iso(p.fin) < iso(p.inicio)) throw err('La fecha de fin no puede ser antes del inicio.');
        const v = catalogo().filter(function (c) { return c.tipo === 'vigencia'; })[0];
        const valores = ['vigencia', p.inicio + '|' + p.fin, new Date(), "'" + adm.su];
        if (v) hoja(HOJA_CATALOGO).getRange(v.id, 1, 1, 4).setValues([valores]); else hoja(HOJA_CATALOGO).appendRow(valores);
        return { cronograma: cronograma() };
      }
      const h = hoja(HOJA_CRONO), fila = Number(p.id) || 0;
      if (fila && (fila < 2 || fila > h.getLastRow())) throw err('Esa fila ya no existe. Actualiza el panel.');
      if (p.borrar) { if (!fila) throw err('Falta la fila.'); h.deleteRow(fila); return { cronograma: cronograma() }; }
      if (!/^\d{2}:\d{2}$/.test(p.desde || '') || !/^\d{2}:\d{2}$/.test(p.hasta || '')) throw err('Escribe las horas de inicio y fin.');
      if (p.hasta <= p.desde) throw err('La hora de fin debe ser después de la hora de inicio.');
      const razon = limpio(p.razon);
      if (!empresaDelCronograma(todos(HOJA_EMPRESAS), razon)) throw err('Elige un terminal de la lista de empresas.');
      const valores = ["'" + p.desde, "'" + p.hasta, razon, new Date(), "'" + adm.su];
      if (fila) h.getRange(fila, 1, 1, valores.length).setValues([valores]); else h.appendRow(valores);
    } finally { lock.releaseLock(); }
    return { cronograma: cronograma() };
  },

  // Cronograma leído de una imagen o PDF: reemplaza todos los horarios y la vigencia.
  // Cada fila llega enlazada a una empresa registrada, o con los datos de una empresa nueva que el administrador confirmó.
  adminCronogramaSubir: function (p) {
    const adm = administrador(p.token), f = /^\d{2}\/\d{2}\/\d{4}$/, hm = /^([01]\d|2[0-3]):[0-5]\d$/;
    const iso = function (x) { return x.split('/').reverse().join(''); };
    if (!f.test(p.inicio || '') || !f.test(p.fin || '')) throw err('Escribe las fechas de inicio y fin.');
    if (iso(p.fin) < iso(p.inicio)) throw err('La fecha de fin no puede ser antes del inicio.');
    if (!Array.isArray(p.filas) || !p.filas.length || p.filas.length > 60) throw err('El cronograma no tiene horarios válidos.');
    asegurarHoja(HOJA_EMPRESAS, COL_E); cronograma();
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const he = hoja(HOJA_EMPRESAS), emp = todos(HOJA_EMPRESAS), nuevas = [];
      // Primero se revisa todo; recién después se escribe
      const filas = p.filas.map(function (x) {
        if (!hm.test(x.desde || '') || !hm.test(x.hasta || '')) throw err('Revisa las horas del cronograma.');
        if (x.hasta <= x.desde) throw err('La hora de fin debe ser después de la hora de inicio (' + x.desde + ').');
        const razon = limpio(x.razon), ruc = String(x.ruc || '').replace(/\D/g, '');
        if (!razon) throw err('Falta elegir la empresa de las ' + x.desde + '.');
        if (x.nueva) {
          const ya = emp.concat(nuevas).filter(function (e) { return claveRazon(e.razon) === claveRazon(razon); })[0];
          if (ya) return { x: x, e: ya };
          const dir = limpio(x.direccion);
          if (!dir) throw err('Falta la dirección de ' + razon + '.');
          const n = { ruc: '', razon: razon, direccion: dir, zona: x.zona === 'cercano' ? 'cercano' : 'lejano' };
          nuevas.push(n); return { x: x, e: n };
        }
        const e = emp.filter(function (y) { return ruc ? y.ruc === ruc : !y.ruc && claveRazon(y.razon) === claveRazon(razon); })[0];
        if (!e) throw err('La empresa ' + razon + ' ya no está en la lista. Actualiza el panel.');
        return { x: x, e: e };
      });
      nuevas.forEach(function (n) { he.appendRow(['', n.razon, n.direccion, new Date(), "'" + adm.su, n.zona]); });
      const h = hoja(HOJA_CRONO), antes = h.getLastRow() - 1;
      const valores = filas.map(function (y) { return ["'" + y.x.desde, "'" + y.x.hasta, y.e.razon, new Date(), "'" + adm.su]; });
      h.getRange(2, 1, valores.length, COL_R.length).setValues(valores);
      if (antes > valores.length) h.getRange(2 + valores.length, 1, antes - valores.length, COL_R.length).clearContent();
      const v = catalogo().filter(function (c) { return c.tipo === 'vigencia'; })[0], vig = ['vigencia', p.inicio + '|' + p.fin, new Date(), "'" + adm.su];
      if (v) hoja(HOJA_CATALOGO).getRange(v.id, 1, 1, 4).setValues([vig]); else hoja(HOJA_CATALOGO).appendRow(vig);
    } finally { lock.releaseLock(); }
    return { cronograma: cronograma() };
  },

  // Charlas del mes: reemplaza los temas de ese mes
  adminCharlas: function (p) {
    const adm = administrador(p.token), mes = String(p.mes || '');
    if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(mes)) throw err('Elige el mes del cronograma.');
    const dias = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0).getDate();
    if (!Array.isArray(p.temas) || p.temas.length !== dias) throw err('La lista de temas no corresponde a ese mes.');
    const temas = p.temas.map(function (t) { return limpio(t).slice(0, 200); });
    if (!temas.some(Boolean)) throw err('Escribe al menos un tema.');
    const h = asegurarHoja(HOJA_CHARLAS, COL_CH);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const fila = ["'" + mes, JSON.stringify(temas), new Date(), "'" + adm.su], ya = buscar(HOJA_CHARLAS, 'mes', mes);
      if (ya) h.getRange(ya._fila, 1, 1, fila.length).setValues([fila]); else h.appendRow(fila);
    } finally { lock.releaseLock(); }
    return { charlas: charlas() };
  },

  // Terminal del cronograma sin vehículos: lo marca cualquiera del grupo, con su motivo
  cronoMarcar: function (p) {
    const u = habilitado(p.token);
    prepararGrupos();
    const hoy = hoyLima(), g = grupoDe(u.su, hoy, 'ter');
    if (!g) throw err('No estás en un grupo operativo hoy.');
    if (g.responsable !== u.su) { const m = miembroDe(u.su, hoy, 'ter'); if (!m || m.estado !== 'en_grupo') throw err('No estás en un grupo operativo hoy.'); }
    if (!/^\d{2}:\d{2}$/.test(p.clave || '')) throw err('Horario no válido.');
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const g2 = buscar(HOJA_GRUPOS, 'id', g.id); let marcas = {};
      try { marcas = JSON.parse(g2.marcas || '{}'); } catch (e) { }
      if (p.borrar) delete marcas[p.clave];
      else { const motivo = limpio(p.motivo).slice(0, 300); if (!motivo) throw err('Escribe el motivo.'); marcas[p.clave] = { motivo: motivo, por: u.nombres + ' ' + u.apellidos, hora: Utilities.formatDate(new Date(), 'America/Lima', 'HH:mm') }; }
      escribirEn(HOJA_GRUPOS, COL_G, g2._fila, { marcas: JSON.stringify(marcas), actualizado: new Date() });
      g2.marcas = JSON.stringify(marcas);
      return { grupo: vistaGrupo(g2, u.su) };
    } finally { lock.releaseLock(); }
  },

  adminCatalogo: function (p) {
    const adm = administrador(p.token);
    catalogo();
    const h = hoja(HOJA_CATALOGO);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const fila = Number(p.id) || 0;
      if (fila && (fila < 2 || fila > h.getLastRow())) throw err('Ese dato ya no existe. Actualiza el panel.');
      if (p.borrar) { if (!fila) throw err('Falta el dato.'); h.deleteRow(fila); return {}; }
      const tipo = p.tipo === 'institucion' ? 'institucion' : 'ruta';
      let nombre = limpio(p.nombre);
      if (tipo === 'ruta') {
        const m = /^(.+?)\s*-\s*(.+)$/.exec(nombre);
        if (!m) throw err('Escribe la ruta como Origen - Destino. Ejemplo: Tumbes - Lima');
        const cap = function (x) { return x.toLowerCase().replace(/(^|\s)\S/g, function (l) { return l.toUpperCase(); }); };
        nombre = cap(m[1]) + ' - ' + cap(m[2]);
        if (!/^Tumbes$/.test(cap(m[1])) && !/^Tumbes$/.test(cap(m[2]))) throw err('La ruta debe salir de Tumbes o llegar a Tumbes.');
      }
      if (!nombre) throw err('Escribe el nombre.');
      if (catalogo().some(function (c) { return c.tipo === tipo && c.nombre.toLowerCase() === nombre.toLowerCase() && c.id !== fila; })) throw err('Ya existe en la lista.');
      const valores = [tipo, nombre, new Date(), "'" + adm.su];
      if (fila) h.getRange(fila, 1, 1, valores.length).setValues([valores]); else h.appendRow(valores);
    } finally { lock.releaseLock(); }
    return {};
  },

  editarUsuario: function (p) {
    const adm = administrador(p.token);
    asegurarHoja(HOJA_USUARIOS, COL_U);
    const u = buscar(HOJA_USUARIOS, 'su', normalizaSU(p.su));
    if (!u) throw err('No se encontró el usuario.');
    const c = {};
    if (p.estado) {
      if (['habilitado', 'deshabilitado', 'pendiente'].indexOf(p.estado) < 0) throw err('Estado no válido.');
      if (u.su === adm.su && p.estado !== 'habilitado') throw err('No puedes deshabilitar tu propia cuenta.');
      c.estado = p.estado;
    }
    if (p.rol) {
      if (['inspector', 'administrador'].indexOf(p.rol) < 0) throw err('Rol no válido.');
      if (u.su === adm.su && p.rol !== 'administrador') throw err('No puedes quitarte el rol de administrador.');
      c.rol = p.rol;
    }
    if (p.cargo) { if (CARGOS.indexOf(p.cargo) < 0) throw err('Cargo no válido.'); c.cargo = p.cargo; }
    if (p.sede) { if (SEDES.indexOf(p.sede) < 0) throw err('Sede no válida.'); c.sede = p.sede; }
    if (p.nombres != null || p.apellidos != null) {
      const no = nombrePropio(p.nombres), ap = nombrePropio(p.apellidos);
      if (!no || !ap) throw err('Escribe los nombres y los apellidos.');
      c.nombres = no; c.apellidos = ap;
    }
    if (p.sinAcceso != null) {
      if (!Array.isArray(p.sinAcceso)) throw err('Funciones no válidas.');
      c.sinAcceso = p.sinAcceso.filter(function (x) { return FUNCIONES.indexOf(x) >= 0; }).join(',');
    }
    if (p.telefono != null) {
      const t = String(p.telefono).replace(/\D/g, '').replace(/^51(?=\d{9}$)/, '');
      if (!/^9\d{8}$/.test(t)) throw err('El celular debe tener 9 dígitos y empezar con 9.');
      c.telefono = "'" + t;
    }
    if (p.nuevoSU) {
      const n = normalizaSU(p.nuevoSU);
      if (!/^SU\d{6}$/.test(n)) throw err('El código SU debe tener 6 dígitos.');
      if (n !== u.su && buscar(HOJA_USUARIOS, 'su', n)) throw err('Ese código SU ya está registrado.');
      c.su = "'" + n;
      todos(HOJA_SESIONES).filter(function (s) { return s.su === u.su; }).forEach(function (s) {
        hoja(HOJA_SESIONES).getRange(s._fila, COL_S.indexOf('su') + 1).setValue("'" + n);
      });
      asegurarHoja(HOJA_FOTOS, COL_F);
      const ff = filaFoto(u.su); if (ff) hoja(HOJA_FOTOS).getRange(ff, 1).setValue("'" + n);
    }
    if (p.claveTemporal) {
      if (String(p.claveTemporal).length < 6) throw err('La contraseña temporal debe tener al menos 6 caracteres.');
      c.salt = Utilities.getUuid(); c.hash = hashClave(p.claveTemporal, c.salt);
    }
    c.actualizado = new Date();
    escribir(u._fila, c);
    return { usuario: publico(buscar(HOJA_USUARIOS, 'su', p.nuevoSU ? normalizaSU(p.nuevoSU) : u.su)) };
  }
};

// ---------- Ayudantes ----------
function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function err(m) { const e = new Error(m); e.publico = true; return e; }
function limpio(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
// Formato único de nombres de inspectores: "María de la Cruz Pérez" (cada palabra con mayúscula inicial;
// de, del, la, las, los, y, e en minúscula salvo al inicio)
function nombrePropio(s) {
  const chicas = ['de', 'del', 'la', 'las', 'los', 'y', 'e'];
  return limpio(s).toLocaleLowerCase('es').split(' ').map(function (w, i) {
    if (i > 0 && chicas.indexOf(w) >= 0) return w;
    return w.replace(/(^|[-'’.])([a-záéíóúüñ])/g, function (m, a, b) { return a + b.toLocaleUpperCase('es'); });
  }).join(' ');
}
// Ejecutar una sola vez desde el editor: deja en formato único los nombres ya registrados
function normalizarNombres() {
  const h = hoja(HOJA_USUARIOS); let n = 0;
  todos(HOJA_USUARIOS).forEach(function (u) {
    const no = nombrePropio(u.nombres), ap = nombrePropio(u.apellidos);
    if (no !== u.nombres || ap !== u.apellidos) { h.getRange(u._fila, COL_U.indexOf('nombres') + 1).setValue(no); h.getRange(u._fila, COL_U.indexOf('apellidos') + 1).setValue(ap); n++; }
  });
  Logger.log('Nombres corregidos: ' + n);
}
function normalizaSU(s) { const d = String(s || '').toUpperCase().replace(/^SU/, '').replace(/\D/g, ''); return 'SU' + d; }
function hoja(n) { const h = SpreadsheetApp.getActive().getSheetByName(n); if (!h) throw err('Falta ejecutar "configurar" en el servidor.'); return h; }

function todos(n) {
  const h = hoja(n), v = h.getDataRange().getValues(), cab = v[0];
  return v.slice(1).map(function (fila, i) {
    const o = { _fila: i + 2 };
    cab.forEach(function (c, j) { o[c] = fila[j] instanceof Date ? fila[j] : String(fila[j]); });
    return o;
  });
}
function buscar(n, campo, valor) {
  const v = String(valor).toLowerCase();
  return todos(n).filter(function (o) { return String(o[campo]).toLowerCase() === v && v !== ''; })[0] || null;
}
function escribir(fila, cambios) {
  const h = hoja(HOJA_USUARIOS);
  Object.keys(cambios).forEach(function (k) { h.getRange(fila, COL_U.indexOf(k) + 1).setValue(cambios[k]); });
}
function publico(u) {
  return { su: u.su, nombres: nombrePropio(u.nombres), apellidos: nombrePropio(u.apellidos), telefono: u.telefono, cargo: u.cargo, sede: u.sede,
    correo: u.correo, metodo: u.metodo, estado: u.estado, rol: u.rol, tieneClave: !!u.hash,
    creado: u.creado instanceof Date ? u.creado.toISOString() : u.creado,
    sinAcceso: String(u.sinAcceso || '').split(',').filter(function (x) { return FUNCIONES.indexOf(x) >= 0; }) };
}
// Fila de la foto de un usuario (0 si no tiene). Lee solo la columna del código, no las imágenes.
function filaFoto(su) {
  const h = asegurarHoja(HOJA_FOTOS, COL_F), n = h.getLastRow() - 1;
  if (n < 1) return 0;
  const i = h.getRange(2, 1, n, 1).getValues().map(function (f) { return String(f[0]); }).indexOf(su);
  return i < 0 ? 0 : i + 2;
}
// Solo se aceptan imágenes JPEG en base64 y dentro del tamaño permitido
function fotoValida(t, max) {
  const x = String(t || '');
  if (x.length > max) throw err('La foto pesa demasiado. Prueba con otra.');
  if (!/^\/9j\/[A-Za-z0-9+\/]+={0,2}$/.test(x)) throw err('La foto no es válida. Prueba con otra.');
  return x;
}
function hashClave(clave, salt) {
  let b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + clave, Utilities.Charset.UTF_8);
  for (let i = 0; i < ITERACIONES; i++) b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b.concat(Utilities.newBlob(salt).getBytes()));
  return Utilities.base64Encode(b);
}
function nuevaSesion(su) {
  const t = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  const ahora = new Date();
  hoja(HOJA_SESIONES).appendRow([t, "'" + su, ahora, ahora]);
  return t;
}
function sesion(token) {
  if (!token) throw err('Sesión no válida. Vuelve a ingresar.');
  const s = buscar(HOJA_SESIONES, 'token', token);
  if (!s) throw err('Sesión no válida. Vuelve a ingresar.');
  const u = buscar(HOJA_USUARIOS, 'su', s.su);
  if (!u) throw err('Sesión no válida. Vuelve a ingresar.');
  hoja(HOJA_SESIONES).getRange(s._fila, 4).setValue(new Date());
  return { s: s, u: u };
}
// ---------- Ayudantes del grupo operativo ----------
function prepararGrupos() { asegurarHoja(HOJA_GRUPOS, COL_G); asegurarHoja(HOJA_MIEMBROS, COL_M); asegurarHoja(HOJA_INTERV, COL_I); asegurarHoja(HOJA_CORTES, COL_K); }
// Terminales ('ter'), CEBAF ('cebaf') o Cancas ('cancas'). Los grupos antiguos, sin apartado, son de Terminales.
function apDe(g) { return g.apartado === 'cebaf' || g.apartado === 'cancas' ? g.apartado : 'ter'; }
function apPedido(p) { return p.apartado === 'cebaf' || p.apartado === 'cancas' ? p.apartado : 'ter'; }
// CEBAF y Cancas trabajan por cortes de hora; sus acciones de cortes usan 'cebaf' si no dicen otra cosa
function apCortes(p) { return p.apartado === 'cancas' ? 'cancas' : 'cebaf'; }
// Terminales vive solo el día; CEBAF puede pasar la medianoche, hasta 30 horas desde que se abrió
function vigente(g, hoy, ap) {
  if (g.estado !== 'abierto' || apDe(g) !== ap) return false;
  if (ap !== 'ter') return Date.now() - new Date(g.creado).getTime() < 30 * 3600000;
  return g.fecha === hoy;
}
function hoyLima() { return Utilities.formatDate(new Date(), 'America/Lima', 'dd/MM/yyyy'); }
function escribirEn(n, cols, fila, cambios) {
  const h = hoja(n);
  Object.keys(cambios).forEach(function (k) { h.getRange(fila, cols.indexOf(k) + 1).setValue(cambios[k]); });
  if (n === HOJA_GRUPOS || n === HOJA_MIEMBROS || n === HOJA_INTERV || n === HOJA_CORTES) tocarGrupos();
}
// Marca de cambios de los grupos (en caché, sin leer la hoja). Las apps la consultan cada 15 segundos
// y solo piden los datos completos cuando cambia.
function tocarGrupos() { CacheService.getScriptCache().put('grupos_ver', String(Date.now()), 21600); }
// Grupo abierto de hoy donde el usuario es responsable o miembro (invitado o dentro)
function grupoDe(su, hoy, ap) {
  ap = ap || 'ter';
  const g = todos(HOJA_GRUPOS).filter(function (x) { return vigente(x, hoy, ap) && x.responsable === su; })[0];
  if (g) return g;
  const m = miembroDe(su, hoy, ap);
  return m ? buscar(HOJA_GRUPOS, 'id', m.grupo) : null;
}
function miembroDe(su, hoy, ap) {
  ap = ap || 'ter';
  const abiertos = {};
  todos(HOJA_GRUPOS).forEach(function (x) { if (vigente(x, hoy, ap)) abiertos[x.id] = true; });
  return todos(HOJA_MIEMBROS).filter(function (m) { return abiertos[m.grupo] && m.su === su && (m.estado === 'invitado' || m.estado === 'en_grupo' || m.estado === 'sin_app'); })[0] || null;
}
// ¿Está en un operativo de ese apartado, como responsable o aceptado en un grupo?
function operativoActivo(su, hoy, ap) {
  if (todos(HOJA_GRUPOS).some(function (x) { return vigente(x, hoy, ap) && x.responsable === su; })) return true;
  const m = miembroDe(su, hoy, ap);
  return !!(m && m.estado === 'en_grupo');
}
function grupoPropio(su, ap) {
  ap = ap || 'ter';
  const hoy = hoyLima();
  const g = todos(HOJA_GRUPOS).filter(function (x) { return vigente(x, hoy, ap) && x.responsable === su; })[0];
  if (!g) throw err('No tienes un grupo operativo abierto hoy.');
  return g;
}
// Deja en el grupo exactamente a los miembros indicados. Devuelve avisos para el responsable.
function ajustarMiembros(g, lista, hoy) {
  const avisos = [], actuales = todos(HOJA_MIEMBROS).filter(function (m) { return m.grupo === g.id; });
  const quiero = {};
  lista.forEach(function (x) { const su = normalizaSU(x.su); if (/^SU\d{6}$/.test(su) && su !== g.responsable) quiero[su] = x; });
  actuales.forEach(function (m) {
    if (!quiero[m.su] && m.estado !== 'quitado') escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { estado: 'quitado', actualizado: new Date() });
  });
  Object.keys(quiero).forEach(function (su) {
    const ya = actuales.filter(function (m) { return m.su === su; })[0];
    const otro = miembroDe(su, hoy, apDe(g));
    if (otro && otro.grupo !== g.id) { avisos.push(quiero[su].nombre + ' ya está en otro grupo operativo hoy.'); return; }
    const resp = todos(HOJA_GRUPOS).filter(function (x) { return vigente(x, hoy, apDe(g)) && x.responsable === su && x.id !== g.id; })[0];
    if (resp) { avisos.push(quiero[su].nombre + ' es responsable de su propio grupo hoy.'); return; }
    const u = buscar(HOJA_USUARIOS, 'su', su);
    const conApp = u && u.estado === 'habilitado';
    if (ya) {
      if (ya.estado === 'quitado') escribirEn(HOJA_MIEMBROS, COL_M, ya._fila, { estado: conApp ? 'invitado' : 'sin_app', actualizado: new Date() });
      else if (ya.estado === 'sin_app' && conApp) escribirEn(HOJA_MIEMBROS, COL_M, ya._fila, { estado: 'invitado', actualizado: new Date() });
    } else {
      const nombre = nombrePropio(u ? u.nombres + ' ' + u.apellidos : quiero[su].nombre);
      hoja(HOJA_MIEMBROS).appendRow([g.id, "'" + su, nombre, conApp ? 'invitado' : 'sin_app', 0, new Date()]); tocarGrupos();
    }
  });
  return avisos;
}
// Direcciones de terminales conocidas por razón social (sin RUC). Cuando un acta
// trae una de estas empresas, la app usa esta dirección y luego la guarda con su RUC.
const TERMINALES_TUMBES = [
  ['AVE FENIX S.A.C.', 'AV. TUMBES NORTE 968', 'lejano'],
  ['TRANSPORTE TURISTICO OLANO S.A.', 'AV. TUMBES NORTE 936-940', 'lejano'],
  ['EXPRESO RONCO PERU S.A.C.', 'AV. TUMBES NORTE 1010', 'lejano'],
  ['INTERNACIONAL DE TRANSPORTE TURISTICO Y SERVICIOS SRL', 'AV. TUMBES (EX CARRETERA PANAMERICANA NORTE KM. 1321-430)', 'lejano'],
  ['TURISMO CIVA S.A.C.', 'AV. TUMBES NORTE 518', 'cercano'],
  ['EL DORADO S.A.C.', 'AV. TACNA 351', 'cercano'],
  ['EMPRESA DE TRANSPORTES FLORES HERMANOS S.C.R.LTDA.', 'AV. TUMBES NORTE 980', 'lejano'],
  ['TRANSPORTES CHICLAYO', 'AV. TUMBES NORTE', 'lejano'],
  ['ETTISSA', 'AV. TUMBES N° 3', 'cercano']
];
function claveRazon(r) { return String(r || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z0-9]/g, ''); }
// "EMPRESA DE TRANSPORTES EL DORADO S.A.C." y "EL DORADO S.A.C." son la misma empresa: una razón termina con la otra
function mismaRazon(a, b) {
  const x = claveRazon(a), y = claveRazon(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const corta = x.length < y.length ? x : y, larga = corta === x ? y : x;
  return corta.length >= 8 && larga.slice(-corta.length) === corta;
}
// Palabras propias del nombre, sin las que comparten casi todas: "EMPRESA DE TRANSPORTES CHICLAYO S.A." queda en CHICLAYO
function palabrasPropias(r) {
  const vistas = {};
  return String(r || '').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\./g, '').split(/[^A-Z0-9]+/).filter(function (w) {
    if (!w || vistas[w] || /^(EMP|EMPRESAS?|TRANSP\w*|TERRESTRES?|TURIS\w*|TOURS?|INTERNAC\w*|SERVICIOS?|SOCIEDAD|ANONIMA|CERRADA|RESPONSABILIDAD|LIMITADA|EXPRESO|PERU|SAC|SAA?|SRL|SCRL\w*|EIRL|LTDA|ET|DE|DEL|EL|LA|LOS|LAS|Y|E|S|A|C|R|L)$/.test(w)) return false;
    vistas[w] = true; return true;
  }).sort();
}
function mismaEmpresa(a, b) {
  if (mismaRazon(a, b)) return true;
  const x = palabrasPropias(a).join(' '); return !!x && x === palabrasPropias(b).join(' ');
}
function unica(l) { return l.length === 1 ? l[0] : null; }
// Empresa de una fila del cronograma: por nombre exacto o, si solo una empresa calza, por nombre parecido.
function empresaDelCronograma(emp, razon) {
  const k = claveRazon(razon), conRuc = function (l) { const c = l.filter(function (e) { return e.ruc; }); return unica(c.length ? c : l); };
  const exactas = emp.filter(function (e) { return claveRazon(e.razon) === k; });
  if (exactas.length) return exactas.filter(function (e) { return e.ruc; })[0] || exactas[0];
  const mias = palabrasPropias(razon), contiene = function (a, b) { return a.length > 0 && a.every(function (w) { return b.indexOf(w) >= 0; }); };
  return conRuc(emp.filter(function (e) { return mismaRazon(e.razon, razon); }))
    || conRuc(emp.filter(function (e) { const s = palabrasPropias(e.razon); return contiene(s, mias) || contiene(mias, s); }));
}
// Si una empresa cambia de nombre, sus horarios del cronograma cambian con ella
function renombrarEnCronograma(antes, ahora) {
  const k = claveRazon(antes); if (!k || k === claveRazon(ahora)) return;
  asegurarHoja(HOJA_CRONO, COL_R);
  todos(HOJA_CRONO).forEach(function (f) { if (claveRazon(f.razon) === k) escribirEn(HOJA_CRONO, COL_R, f._fila, { razon: ahora }); });
}
// Rutas e instituciones que maneja el administrador. La primera vez se carga la lista aprobada de rutas.
function charlas() {
  asegurarHoja(HOJA_CHARLAS, COL_CH);
  const r = {};
  todos(HOJA_CHARLAS).forEach(function (f) { try { if (f.mes) r[f.mes] = JSON.parse(f.temas); } catch (e) { console.error('Charlas: fila ' + f._fila + ' con datos no válidos'); } });
  return r;
}
function catalogo() {
  const h = asegurarHoja(HOJA_CATALOGO, COL_C);
  if (h.getLastRow() < 2) RUTAS_INICIALES.forEach(function (r) { h.appendRow(['ruta', r, new Date(), 'carga inicial']); });
  return todos(HOJA_CATALOGO).filter(function (c) { return c.nombre; }).map(function (c) { return { id: c._fila, tipo: c.tipo, nombre: c.nombre }; });
}
// Los terminales iniciales se cargan una sola vez, en una hoja vacía. Antes se revisaban en cada consulta
// y volvía a aparecer toda empresa que el administrador borraba o renombraba.
function sembrarTerminales() {
  const cargados = function () { return catalogo().some(function (c) { return c.tipo === 'config' && c.nombre === 'terminales_cargados'; }); };
  if (cargados()) return;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (cargados()) return;
    const h = hoja(HOJA_EMPRESAS);
    if (h.getLastRow() < 2) TERMINALES_TUMBES.forEach(function (t) { h.appendRow(['', t[0], t[1], new Date(), 'carga inicial', t[2]]); });
    hoja(HOJA_CATALOGO).appendRow(['config', 'terminales_cargados', new Date(), 'carga inicial']);
  } finally { lock.releaseLock(); }
}
// Cronograma vigente: filas con la dirección y la zona de su empresa. La primera vez se carga el de la UD.
function cronograma() {
  const h = asegurarHoja(HOJA_CRONO, COL_R);
  const cat = catalogo();
  if (!cat.some(function (c) { return c.tipo === 'config' && c.nombre === 'cronograma_cargado'; })) {
    if (h.getLastRow() < 2) CRONO_INICIAL.filas.forEach(function (f) { h.appendRow(["'" + f[0], "'" + f[1], f[2], new Date(), 'carga inicial']); });
    const hc = hoja(HOJA_CATALOGO);
    hc.appendRow(['config', 'cronograma_cargado', new Date(), 'carga inicial']);
    hc.appendRow(['vigencia', CRONO_INICIAL.inicio + '|' + CRONO_INICIAL.fin, new Date(), 'carga inicial']);
  }
  const vig = (catalogo().filter(function (c) { return c.tipo === 'vigencia'; })[0] || { nombre: '|' }).nombre.split('|');
  const emp = todos(HOJA_EMPRESAS);
  const filas = todos(HOJA_CRONO).filter(function (f) { return f.desde && f.razon; }).map(function (f) {
    const e = empresaDelCronograma(emp, f.razon) || {};
    return { id: f._fila, desde: hhmm(f.desde), hasta: hhmm(f.hasta), razon: e.razon || f.razon, direccion: e.direccion || '', zona: e.zona === 'cercano' ? 'cercano' : 'lejano' };
  }).sort(function (a, b) { return a.desde.localeCompare(b.desde); });
  return { inicio: vig[0] || '', fin: vig[1] || '', filas: filas };
}
// Las horas pueden volver de la hoja como fecha: se dejan como HH:MM
function hhmm(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'America/Lima', 'HH:mm');
  const m = /(\d{1,2}):(\d{2})/.exec(String(v || ''));
  return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : '';
}
function vistaGrupo(g, su) {
  const esResp = g.responsable === su;
  const miembros = todos(HOJA_MIEMBROS).filter(function (m) { return m.grupo === g.id && m.estado !== 'quitado'; }).map(function (m) {
    // un inspector "sin app" que ya fue habilitado pasa a invitado
    if (m.estado === 'sin_app') { const u = buscar(HOJA_USUARIOS, 'su', m.su); if (u && u.estado === 'habilitado') { escribirEn(HOJA_MIEMBROS, COL_M, m._fila, { estado: 'invitado' }); m.estado = 'invitado'; } }
    return { su: m.su, nombre: nombrePropio(m.nombre), estado: m.estado, pendientes: Number(m.pendientes) || 0, recordar: m.recordar ? String(m.recordar) : '' };
  });
  const yo = miembros.filter(function (m) { return m.su === su; })[0];
  const ver = esResp || (g.verGrupo === 'si' && yo && yo.estado === 'en_grupo');
  const intervs = todos(HOJA_INTERV).filter(function (i) { return i.grupo === g.id && i.borrado !== 'si' && (ver || i.su === su); }).map(function (i) {
    let d = {}; try { d = JSON.parse(i.datos); } catch (e) { }
    return { id: i.id, su: i.su, nombre: nombrePropio(i.nombre), registradoPor: i.registradoPor, datos: d };
  });
  const base = { id: g.id, fecha: g.fecha, apartado: apDe(g), responsable: g.responsable, nombreResponsable: nombrePropio(g.nombreResponsable), verGrupo: g.verGrupo === 'si',
    soyResponsable: esResp, miEstado: esResp ? 'responsable' : (yo ? yo.estado : ''), miembros: esResp || ver ? miembros : (yo ? [yo] : []), intervenciones: intervs };
  base.crono = g.crono || '';
  // Para el cronograma: empresa y hora de todas las intervenciones del grupo (sin más datos)
  base.horasEmp = todos(HOJA_INTERV).filter(function (i) { return i.grupo === g.id && i.borrado !== 'si'; }).map(function (i) {
    let d = {}; try { d = JSON.parse(i.datos); } catch (e) { }
    return { razon: d.razon || '', hora: d.hora || '' };
  });
  try { base.horasEmp = base.horasEmp.concat(JSON.parse(g.horasResp || '[]')); } catch (e) { }
  try { base.marcas = JSON.parse(g.marcas || '{}'); } catch (e) { base.marcas = {}; }
  if (apDe(g) !== 'ter') {
    const c = String(g.corte || '').split('-');
    base.corte = c.length === 2 ? { desde: c[0], hasta: c[1] } : null;
    base.frec = Number(g.frec) || 60;
    base.aportes = todos(HOJA_CORTES).filter(function (k) { return k.grupo === g.id && (esResp || k.su === su); }).map(function (k) {
      let q = {}; try { q = JSON.parse(k.datos); } catch (e) { }
      return { su: k.su, nombre: nombrePropio(k.nombre), desde: k.desde, hasta: k.hasta, q: q };
    });
  }
  return base;
}
function habilitado(token) {
  const u = sesion(token).u;
  if (u.estado !== 'habilitado') throw err('Tu cuenta no está habilitada.');
  return u;
}
function asegurarHoja(n, cols) {
  const ss = SpreadsheetApp.getActive();
  let h = ss.getSheetByName(n);
  if (!h) {
    h = ss.insertSheet(n);
    h.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    h.setFrozenRows(1);
  } else if (h.getLastColumn() < cols.length) {
    // hoja creada con una versión anterior: se agregan las columnas nuevas
    h.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
  }
  return h;
}
function administrador(token) {
  const u = sesion(token).u;
  if (u.estado !== 'habilitado' || u.rol !== 'administrador') throw err('Solo el administrador puede hacer esto.');
  return u;
}
function avisarAdministrador(u) {
  const link = CONFIG.APP_URL + '#admin/' + u.su;
  const fecha = Utilities.formatDate(new Date(), 'America/Lima', 'dd/MM/yyyy');
  const hora = Utilities.formatDate(new Date(), 'America/Lima', 'HH:mm');
  const nombre = u.nombres + ' ' + u.apellidos;
  const fila = function (k, v) { return '<tr><td style="padding:8px 0;color:#4B5563">' + k + '</td><td style="padding:8px 0;text-align:right;font-weight:600">' + esc(v) + '</td></tr>'; };
  const html = '<div style="font-family:Arial,sans-serif;max-width:420px;color:#111827">' +
    '<div style="background:#1E3A5F;color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;font-weight:600">InspectApp</div>' +
    '<div style="border:1px solid #E0E2EB;border-top:0;padding:16px;border-radius:0 0 12px 12px">' +
    '<h2 style="margin:0 0 6px;font-size:20px">Nuevo usuario por habilitar: ' + esc(nombre) + ' (' + u.su + ')</h2>' +
    '<p style="color:#4B5563;font-size:13px;margin:0 0 12px">' + fecha + ' · ' + hora + ' horas</p>' +
    '<table style="width:100%;font-size:14px;border-collapse:collapse">' + fila('Nombre completo', nombre) + fila('Código SU', u.su) +
    fila('Cargo', u.cargo) + fila('Teléfono', '+51 ' + u.telefono) + fila('Sede', u.sede) + fila('Fecha de registro', fecha) + '</table>' +
    '<p style="margin:18px 0"><a href="' + link + '" style="display:block;text-align:center;background:#1E3A5F;color:#fff;text-decoration:none;padding:14px;border-radius:12px;font-weight:600">Revisar y habilitar</a></p>' +
    '<p style="color:#4B5563;font-size:12px;text-align:center;margin:0">Este enlace solo funciona con tu sesión de administrador.</p></div></div>';
  MailApp.sendEmail({ to: CONFIG.ADMIN_EMAIL, subject: 'Nuevo usuario por habilitar: ' + nombre + ' (' + u.su + ')', htmlBody: html, name: 'InspectApp' });
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }


// ======================================================================
// ---------- Avisos push con Firebase Cloud Messaging ----------
// ======================================================================
/** Ejecútala una vez desde el editor: crea la revisión de avisos de cada minuto. */
function activarAvisos() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'revisarAvisos') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('revisarAvisos').timeBased().everyMinutes(1).create();
  asegurarHoja(HOJA_AVISOS, COL_AV);
  if (!PropertiesService.getScriptProperties().getProperty('FCM_CUENTA')) throw new Error('Falta la propiedad FCM_CUENTA con la clave de la cuenta de servicio.');
  tokenFcm();
  Logger.log('Avisos activados.');
}
// Guarda en una propiedad la hora del próximo aviso, para que la revisión de cada minuto termine al instante si no hay nada
function proximoAviso() {
  const pend = todos(HOJA_AVISOS).filter(function (a) { return a.estado === 'pendiente'; }).map(function (a) { return Number(a.cuando); });
  PropertiesService.getScriptProperties().setProperty('AVISO_PROX', pend.length ? String(Math.min.apply(null, pend)) : '0');
}
function revisarAvisos() {
  const prox = Number(PropertiesService.getScriptProperties().getProperty('AVISO_PROX') || 0);
  if (!prox || Date.now() < prox - 30000) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    const ahora = Date.now();
    todos(HOJA_AVISOS).filter(function (a) { return a.estado === 'pendiente' && Number(a.cuando) <= ahora + 30000; }).forEach(function (a) {
      const r = enviarFcm(a.fcm, { id: String(a.id), titulo: String(a.titulo), cuerpo: String(a.cuerpo), programado: String(a.cuando) });
      escribirEn(HOJA_AVISOS, COL_AV, a._fila, { estado: r.ok ? 'enviado' : 'error', enviado: Date.now(), detalle: r.ok ? '' : r.detalle });
    });
    proximoAviso();
  } finally { lock.releaseLock(); }
}
function enviarFcm(destino, datos) {
  try {
    const cuenta = JSON.parse(PropertiesService.getScriptProperties().getProperty('FCM_CUENTA'));
    const r = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + cuenta.project_id + '/messages:send', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tokenFcm() },
      payload: JSON.stringify({ message: { token: destino, data: datos, webpush: { headers: { Urgency: 'high', TTL: '300' } } } })
    });
    const c = r.getResponseCode();
    return c === 200 ? { ok: true } : { ok: false, detalle: c + ' ' + r.getContentText().slice(0, 300) };
  } catch (e) { return { ok: false, detalle: String(e).slice(0, 300) }; }
}
// Token de acceso de la cuenta de servicio (dura 1 hora; se guarda 50 minutos)
function tokenFcm() {
  const cache = CacheService.getScriptCache(), guardado = cache.get('FCM_TOKEN');
  if (guardado) return guardado;
  const cuenta = JSON.parse(PropertiesService.getScriptProperties().getProperty('FCM_CUENTA'));
  const b64 = function (x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); };
  const ahora = Math.floor(Date.now() / 1000);
  const cab = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const cuerpo = b64(JSON.stringify({ iss: cuenta.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600 }));
  const firma = b64(Utilities.computeRsaSha256Signature(cab + '.' + cuerpo, cuenta.private_key));
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', muteHttpExceptions: true,
    payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: cab + '.' + cuerpo + '.' + firma } });
  const j = JSON.parse(r.getContentText());
  if (!j.access_token) throw new Error('No se pudo obtener el permiso de Firebase: ' + r.getContentText().slice(0, 200));
  cache.put('FCM_TOKEN', j.access_token, 3000);
  return j.access_token;
}
