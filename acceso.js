// Textos del primer ingreso: términos y condiciones y aviso de privacidad.
// Los días, las fechas, las funciones de cada modo y los datos del responsable salen de lo que configura el administrador.
// Si cambias estos textos, sube TERMINOS_VERSION en el servidor para que la app vuelva a pedir la aceptación.
window.IA_ACCESO = (function () {
  const PASAJES = false; // true solo cuando la función de pasajes esté publicada
  const NOMBRES = { foto: 'la lectura de actas en foto o PDF', veh: 'el reporte por vehículo', form: 'el formulario de Google ya lleno', hora: 'los reportes por hora', horas: 'las horas programadas', charla: 'la charla diaria', crono: 'el cronograma de terminales' };
  if (PASAJES) NOMBRES.pasajes = 'el cálculo de pasajes de Terminales';
  const unir = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l.join('');
  return {
    terminos(a, esc) {
      const extra = (a.funciones || []).map(k => NOMBRES[k]).filter(Boolean);
      return [
        ['Servicio', 'InspectApp es una herramienta particular que ayuda a preparar reportes de operativos. No es una aplicación oficial de ninguna entidad.'],
        ['Prueba de ' + a.dias + ' días', 'El usuario tiene el modo completo durante ' + a.dias + ' días calendario, desde su primer ingreso' + (a.inicio ? ' (' + esc(a.inicio) + ') hasta el ' + esc(a.fin) : '') + '. Hay una sola prueba por código SU.'],
        ['Al terminar el plazo', 'El administrador decide si el usuario continúa en modo completo, pasa a modo limitado o deja de tener acceso. Si al vencer el plazo aún no ha decidido, la cuenta pasa de manera automática al modo limitado. El administrador puede cambiarla después.'],
        ['Modo completo', 'Incluye el horario propio, los reportes de Terminales, CEBAF y Cancas, el grupo operativo con invitaciones, ' + unir(Object.values(NOMBRES)) + ', y la consulta de reportes anteriores.'],
        ['Modo limitado', 'Incluye el horario propio, los reportes de inicio y de término de Terminales, CEBAF y Cancas con datos ingresados a mano, el envío o copia del texto y la consulta de reportes anteriores' + (extra.length ? '. También incluye ' + unir(extra) : '') + '. No incluye grupo operativo, invitaciones ni las demás funciones del modo completo.'],
        ['Funciones nuevas', 'El administrador define si cada función nueva corresponde al modo completo o a ambos modos.'],
        ['Responsabilidad del usuario', 'El usuario revisa cada reporte antes de enviarlo, porque la lectura de actas puede tener errores. Su cuenta es personal y no debe compartirla. Los motivos, informes, capacitaciones y horas que registra se aceptan sin revisión previa, y el usuario responde por que sean correctos. No debe escribir en ellos datos de salud ni datos de otras personas.'],
        ['Horario y horas', 'El horario y el régimen de trabajo los registra el administrador a partir de la programación de turnos que reciben los inspectores. Los totales se calculan con esos datos y con lo que registra el usuario. Son una ayuda para su control personal y no reemplazan el horario ni el registro oficial de la institución. Si hay una diferencia, vale el oficial y el usuario avisa al administrador.'],
        ['Sugerencias y consultas', 'El usuario puede enviar consultas, ideas y mejoras al administrador. Son voluntarias y se agradecen. No generan pago, participación en la app ni otro reconocimiento, tampoco durante la prueba. El administrador puede usarlas para mejorar la app.'],
        ['Datos personales', 'Se tratan según el aviso de privacidad.'],
        ['Aceptación', 'El usuario acepta estos términos en su primer ingreso. La app guarda la fecha y la versión aceptada. Si cambian, se vuelve a pedir la aceptación.']
      ];
    },
    privacidad(a, esc) {
      return [
        ['Responsable', esc(a.responsable) + ', con domicilio en ' + esc(a.domicilio) + '. Contacto: ' + esc(a.contacto) + '.'],
        ['Datos del usuario', 'Nombres, apellidos, código SU, teléfono, cargo, sede, foto de perfil opcional, reportes enviados' + (PASAJES ? ', total de pasajes de cada turno' : '') + ' y datos para las notificaciones. La ubicación se lee cuando el usuario toca el botón para usarla y, si activa el clima de su ubicación, también al abrir Inicio. Para el clima se usa redondeada, con cerca de 1 km de margen, y no se guarda en su cuenta ni en los reportes.'],
        ['Horario y motivos', 'Se guardan la fecha, el lugar y las horas de cada turno, y el régimen de trabajo con su fecha de inicio. Provienen de la programación de turnos que reciben los inspectores. Si el usuario lo indica, también se guarda por qué no tuvo turno o por qué su semana fue menor a 48 horas. Indicarlo es voluntario. No se piden diagnósticos ni documentos, ni se pregunta si el descanso fue médico.'],
        ['Datos de las intervenciones', 'Empresa, RUC, placa, ruta y pasajeros, además de los nombres y licencias de los conductores que figuran en las actas.'],
        ['Para qué se usan', 'Solo para crear cuentas, preparar reportes, coordinar grupos, mostrar a cada usuario su horario, calcular sus horas' + (PASAJES ? ' y pasajes' : '') + ', enviar avisos y dar soporte. El paso automático al modo limitado depende solo de la fecha de ingreso y el administrador puede cambiarlo.'],
        ['Entrega a terceros', 'Los datos no se venden ni se usan para publicidad. Toda petición debe hacerse por escrito y se entrega solo lo necesario. Cada usuario puede pedir sus propios datos. A un sindicato, a otro usuario o a cualquier otra persona solo se entregan los datos de quienes lo autorizaron antes por escrito, sabiendo qué se entrega, a quién y para qué. A una autoridad se entregan cuando la ley lo permite o lo exige.'],
        ['Quién puede verlos', 'El administrador ve las cuentas, los reportes, los horarios, el régimen y los motivos registrados. En la app, cada usuario ve solo su propio horario. Los usuarios habilitados ven el nombre, código SU, teléfono y foto de sus compañeros. El responsable de un grupo ve las intervenciones de su equipo.'],
        ['Servicios que intervienen', 'Los datos se guardan en Google Sheets. Las fotos de actas y la imagen del horario se leen con Google Drive y la copia temporal se elimina al terminar. Las notificaciones usan Firebase, de Google. Para mostrar el clima, el punto redondeado se consulta en el SENAMHI y en Google Maps, sin datos del usuario. Estos servidores pueden estar fuera del Perú.'],
        ['Envíos que hace el usuario', 'Cuando el usuario envía un reporte por WhatsApp o abre y envía el formulario de Google, los datos llegan a esos servicios y a quienes él elija o administren el formulario.'],
        ['Si hay una filtración', 'Si un incidente de seguridad afecta los derechos del usuario, el administrador le avisa dentro de las 48 horas de conocerlo, le explica qué pasó y qué medidas tomó. También avisa a la Autoridad cuando corresponde.'],
        ['Conservación', 'Los datos se guardan mientras la cuenta esté activa. Si se cancela, la app borra la cuenta, la foto, los reportes' + (PASAJES ? ', los pasajes' : '') + ', los horarios, el régimen y los motivos a los ' + a.plazo + ' meses. No se borran los reportes de compañeros que mencionan al usuario, lo que ya se envió por WhatsApp o por el formulario, ni lo guardado en su propio celular.'],
        ['Si no se entregan los datos', 'Los datos de la cuenta son necesarios para usar la app. La foto y la ubicación son opcionales.'],
        ['Derechos', 'El usuario y los conductores pueden pedir información, acceso, corrección, eliminación u oposición escribiendo a ' + esc(a.contacto) + '. Los plazos de respuesta son 8 días hábiles para información, 20 para acceso y 10 para corrección, eliminación u oposición. También pueden acudir a la Autoridad Nacional de Protección de Datos Personales.']
      ];
    }
  };
})();
