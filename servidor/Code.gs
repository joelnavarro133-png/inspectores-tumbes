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
const COL_U = ['su', 'nombres', 'apellidos', 'telefono', 'cargo', 'sede', 'correo', 'metodo', 'hash', 'salt', 'estado', 'rol', 'creado', 'actualizado'];
const COL_S = ['token', 'su', 'creado', 'ultimoUso'];
const HOJA_EMPRESAS = 'Empresas';
const COL_E = ['ruc', 'razon', 'direccion', 'actualizado', 'por'];
const HOJA_HISTORIAL = 'Historial';
const COL_H = ['id', 'su', 'inspector', 'fecha', 'hora', 'apartado', 'tipo', 'texto', 'guardado'];
const CARGOS = ['Inspector', 'Jefe de grupo'];
const SEDES = ['Tumbes', 'Piura', 'Lima', 'Tacna'];
const ITERACIONES = 500;

/** Ejecútala una vez desde el editor: crea las pestañas y pide los permisos. */
function configurar() {
  const ss = SpreadsheetApp.getActive();
  [[HOJA_USUARIOS, COL_U], [HOJA_SESIONES, COL_S], [HOJA_EMPRESAS, COL_E], [HOJA_HISTORIAL, COL_H]].forEach(function (par) {
    asegurarHoja(par[0], par[1]);
  });
  const h0 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (h0 && ss.getSheets().length > 2 && h0.getLastRow() === 0) ss.deleteSheet(h0);
  MailApp.getRemainingDailyQuota();
  return 'Listo';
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
    const nombres = limpio(d.nombres), apellidos = limpio(d.apellidos);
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
    return { usuario: publico(sesion(p.token).u) };
  },

  salir: function (p) {
    const s = buscar(HOJA_SESIONES, 'token', p.token);
    if (s) hoja(HOJA_SESIONES).deleteRow(s._fila);
    return {};
  },

  actualizarPerfil: function (p) {
    const u = sesion(p.token).u;
    const nombres = limpio(p.nombres), apellidos = limpio(p.apellidos);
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

  listarUsuarios: function (p) {
    administrador(p.token);
    return { usuarios: todos(HOJA_USUARIOS).map(publico) };
  },

  // ---------- Reportes ----------
  datosTurno: function (p) {
    habilitado(p.token);
    const ins = todos(HOJA_USUARIOS).filter(function (u) { return u.estado === 'habilitado'; }).map(function (u) {
      return { su: u.su, nombres: u.nombres, apellidos: u.apellidos, telefono: u.telefono };
    });
    asegurarHoja(HOJA_EMPRESAS, COL_E);
    const emp = todos(HOJA_EMPRESAS).map(function (e) {
      return { ruc: e.ruc, razon: e.razon, direccion: e.direccion };
    });
    return { inspectores: ins, empresas: emp };
  },

  guardarEmpresa: function (p) {
    const u = habilitado(p.token);
    const ruc = String(p.ruc || '').replace(/\D/g, '');
    if (!/^\d{11}$/.test(ruc)) throw err('El RUC debe tener 11 dígitos.');
    const h = asegurarHoja(HOJA_EMPRESAS, COL_E);
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      const e = buscar(HOJA_EMPRESAS, 'ruc', ruc);
      const fila = ["'" + ruc, limpio(p.razon), limpio(p.direccion), new Date(), "'" + u.su];
      if (e) h.getRange(e._fila, 1, 1, fila.length).setValues([fila]); else h.appendRow(fila);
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

  misReportes: function (p) {
    const u = habilitado(p.token);
    asegurarHoja(HOJA_HISTORIAL, COL_H);
    const lista = todos(HOJA_HISTORIAL).filter(function (r) { return r.su === u.su; }).slice(-300).reverse().map(function (r) {
      return { id: r.id, fecha: r.fecha, hora: r.hora, apartado: r.apartado, tipo: r.tipo, texto: r.texto };
    });
    return { reportes: lista };
  },

  editarUsuario: function (p) {
    const adm = administrador(p.token);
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
    if (p.nuevoSU) {
      const n = normalizaSU(p.nuevoSU);
      if (!/^SU\d{6}$/.test(n)) throw err('El código SU debe tener 6 dígitos.');
      if (n !== u.su && buscar(HOJA_USUARIOS, 'su', n)) throw err('Ese código SU ya está registrado.');
      c.su = "'" + n;
      todos(HOJA_SESIONES).filter(function (s) { return s.su === u.su; }).forEach(function (s) {
        hoja(HOJA_SESIONES).getRange(s._fila, COL_S.indexOf('su') + 1).setValue("'" + n);
      });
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
  return { su: u.su, nombres: u.nombres, apellidos: u.apellidos, telefono: u.telefono, cargo: u.cargo, sede: u.sede,
    correo: u.correo, metodo: u.metodo, estado: u.estado, rol: u.rol, tieneClave: !!u.hash,
    creado: u.creado instanceof Date ? u.creado.toISOString() : u.creado };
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
