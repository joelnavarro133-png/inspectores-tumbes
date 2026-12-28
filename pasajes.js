/* Pasajes de Terminales: S/ 8 cada vez que se llega a la zona lejana (al empezar el turno o viniendo de un terminal cercano).
   Las actas se ordenan por la hora de inicio del acta, no por el momento en que se registran. */
(function () {
  'use strict';
  const MONTO = 8;
  const horaDe = x => x.horaIniActa || x.hora || '';
  // zonaDe(acta) → 'lejano', 'cercano' o ''
  function calcular(actas, zonaDe) {
    const l = actas.map((x, i) => ({ x, i, h: horaDe(x), z: zonaDe(x) })).sort((a, b) => a.h.localeCompare(b.h) || a.i - b.i);
    const tramos = [], sinZona = [];
    l.forEach(a => {
      if (a.z !== 'lejano' && a.z !== 'cercano') { sinZona.push(a.x); return; }
      const u = tramos[tramos.length - 1];
      if (u && u.zona === a.z) u.actas.push(a.x);
      else tramos.push({ zona: a.z, hora: a.h, actas: [a.x], suma: a.z === 'lejano' ? MONTO : 0 });
    });
    return { total: tramos.reduce((s, t) => s + t.suma, 0), tramos, sinZona };
  }
  // Grupo designado a lejanos: un solo pago por todo el grupo, desde la primera acta en un terminal lejano
  function deGrupoLejanos(actas, zonaDe) {
    const r = calcular(actas, zonaDe); let ya = false;
    r.tramos.forEach(t => { t.suma = t.zona === 'lejano' && !ya ? MONTO : 0; if (t.suma) ya = true; });
    r.total = ya ? MONTO : 0; return r;
  }
  const api = { MONTO, horaDe, calcular, deGrupoLejanos };
  if (typeof module !== 'undefined') module.exports = api; else window.IAPasajes = api;
})();
