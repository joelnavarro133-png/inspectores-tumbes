// Textos del primer ingreso: términos y condiciones y aviso de privacidad.
// Los días, las fechas, las funciones de cada modo y los datos del responsable salen de lo que configura el administrador.
// Si cambias estos textos, sube TERMINOS_VERSION en el servidor para que la app vuelva a pedir la aceptación.
window.IA_ACCESO = (function () {
  const NOMBRES = { foto: 'la lectura de actas en foto o PDF', veh: 'el reporte por vehículo', form: 'el formulario de Google ya lleno', hora: 'los reportes por hora', horas: 'las horas programadas', charla: 'la charla diaria', crono: 'el cronograma de terminales' };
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
        ['Responsabilidad del usuario', 'El usuario revisa cada reporte antes de enviarlo, porque la lectura de actas puede tener errores. Su cuenta es personal y no debe compartirla.'],
        ['Sugerencias y consultas', 'El usuario puede enviar consultas, ideas y mejoras al administrador. Son voluntarias y se agradecen. No generan pago, participación en la app ni otro reconocimiento, tampoco durante la prueba. El administrador puede usarlas para mejorar la app.'],
        ['Datos personales', 'Se tratan según el aviso de privacidad.'],
        ['Aceptación', 'El usuario acepta estos términos en su primer ingreso. La app guarda la fecha y la versión aceptada. Si cambian, se vuelve a pedir la aceptación.']
      ];
    },
    privacidad(a, esc) {
      return [
        ['Responsable', esc(a.responsable) + ', con domicilio en ' + esc(a.domicilio) + '. Contacto: ' + esc(a.contacto) + '.'],
        ['Datos del usuario', 'Nombres, apellidos, código SU, teléfono, cargo, sede, foto de perfil opcional, reportes enviados y datos para las notificaciones. La ubicación se lee cuando el usuario toca el botón para usarla y, si activa el clima de su ubicación, también al abrir Inicio. Para el clima se usa redondeada, con cerca de 1 km de margen, y no se guarda en su cuenta ni en los reportes.'],
        ['Horario y motivos', 'El horario que publica el administrador: fecha, lugar y horas de cada turno. Si el usuario indica por qué no tuvo turno o por qué su semana fue menor a 48 horas, se guarda ese motivo, que puede ser un descanso médico, una licencia o una capacitación. No se pide diagnóstico ni documentos. Indicarlo es voluntario.'],
        ['Datos de las intervenciones', 'Empresa, RUC, placa, ruta y pasajeros, además de los nombres y licencias de los conductores que figuran en las actas.'],
        ['Para qué se usan', 'Solo para crear cuentas, preparar reportes, coordinar grupos, mostrar a cada usuario su horario y sus horas, enviar avisos y dar soporte. El paso automático al modo limitado depende solo de la fecha de ingreso y el administrador puede cambiarlo.'],
        ['No se venden ni se ceden', 'Los datos no se venden, no se usan para publicidad ni se entregan a terceros para sus propios fines, salvo obligación legal.'],
        ['Quién puede verlos', 'El administrador ve las cuentas, los reportes, los horarios y los motivos registrados. En la app, cada usuario ve solo su propio horario. Los usuarios habilitados ven el nombre, código SU, teléfono y foto de sus compañeros. El responsable de un grupo ve las intervenciones de su equipo.'],
        ['Servicios que intervienen', 'Los datos se guardan en Google Sheets. Las fotos de actas y la imagen del horario se leen con Google Drive y la copia temporal se elimina al terminar. Las notificaciones usan Firebase, de Google. Para mostrar el clima, el punto redondeado se consulta en el SENAMHI y en Google Maps, sin datos del usuario. Estos servidores pueden estar fuera del Perú.'],
        ['Envíos que hace el usuario', 'Cuando el usuario envía un reporte por WhatsApp o abre y envía el formulario de Google, los datos llegan a esos servicios y a quienes él elija o administren el formulario.'],
        ['Conservación', 'Los datos se guardan mientras la cuenta esté activa. Si se cancela, la app borra la cuenta, la foto, los reportes, los horarios y los motivos a los ' + a.plazo + ' meses. No se borran los reportes de compañeros que mencionan al usuario, lo que ya se envió por WhatsApp o por el formulario, ni lo guardado en su propio celular.'],
        ['Si no se entregan los datos', 'Los datos de la cuenta son necesarios para usar la app. La foto y la ubicación son opcionales.'],
        ['Derechos', 'El usuario y los conductores pueden pedir información, acceso, corrección, eliminación u oposición escribiendo a ' + esc(a.contacto) + '. Los plazos de respuesta son 8 días hábiles para información, 20 para acceso y 10 para corrección, eliminación u oposición. También pueden acudir a la Autoridad Nacional de Protección de Datos Personales.']
      ];
    }
  };
})();
