/* Cronogramas de InspectApp. Para agregar un mes de charlas, copia el bloque del mes y cambia los temas (uno por día, en orden).
   Un tema vacío ('') significa que ese día no figura en el cronograma. */
window.IA_CRONO = {
  // Feriados nacionales (Decreto Legislativo 713 y sus cambios). En diciembre de 2026 había un proyecto de ley para pasar
  // algunos feriados de 2027 al lunes: si se aprueba, cambia aquí esas fechas.
  feriados: {
    '2026-12-08': 'Inmaculada Concepción', '2026-12-09': 'Batalla de Ayacucho', '2026-12-25': 'Navidad',
    '2027-01-01': 'Año Nuevo', '2027-03-25': 'Jueves Santo', '2027-03-26': 'Viernes Santo', '2027-05-01': 'Día del Trabajo',
    '2027-06-07': 'Batalla de Arica y Día de la Bandera', '2027-06-29': 'San Pedro y San Pablo', '2027-07-23': 'Día de la Fuerza Aérea',
    '2027-07-28': 'Fiestas Patrias', '2027-07-29': 'Fiestas Patrias', '2027-08-06': 'Batalla de Junín', '2027-08-30': 'Santa Rosa de Lima',
    '2027-10-08': 'Combate de Angamos', '2027-11-01': 'Todos los Santos', '2027-12-08': 'Inmaculada Concepción', '2027-12-09': 'Batalla de Ayacucho', '2027-12-25': 'Navidad'
  },
  // Anexo N.° 01: pago de remuneraciones, año fiscal 2027
  pagos: ['2027-01-20', '2027-02-17', '2027-03-17', '2027-04-19', '2027-05-19', '2027-06-18', '2027-07-19', '2027-08-19', '2027-09-17', '2027-10-20', '2027-11-18', '2027-12-15'],
  charlas: {
    '2026-12': [
      'Política de seguridad y salud en el trabajo',
      'Reglamento interno de seguridad y salud en el trabajo, art. 18-20',
      'Protección solar',
      'Seguridad en época de lluvias',
      '¿Qué es el dengue?',
      'La maniobra de Heimlich',
      'El estrés por calor',
      'Recomendaciones en caso de sismo',
      'Las lesiones leves también deben reportarse',
      'Prevención y actuación ante una situación de agresión',
      'La visión, el mejor tesoro',
      'Qué pasos seguir frente a un accidente de trabajo - SCTR',
      'Formato solicitud de atención médica por accidente de trabajo',
      'Reporte de accidentes',
      'Bebidas energizantes y el trabajo',
      'Riesgos por el uso excesivo del celular',
      'Luxaciones y esguinces',
      'Recomendaciones de seguridad en operativos',
      'Mochila de emergencia',
      '¿Cómo está tu salud laboral?',
      'Es imposible eliminar todos los riesgos, pero sí podemos controlar',
      'Señalización de seguridad',
      'Trabajo en equipo',
      'Cinco componentes de la buena salud',
      'Vigila tus pasos',
      'Trabajar con seguridad es responsabilidad de todos',
      'Evitemos accidentes practicando hábitos seguros - I',
      'Evitemos accidentes practicando hábitos seguros - II',
      'Uso adecuado del casco de seguridad',
      'Exposición - quemaduras de sol',
      ''
    ]
  }
};
