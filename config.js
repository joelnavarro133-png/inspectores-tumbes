// Configuración pública de InspectApp (no poner aquí correos ni contraseñas).
window.IA_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbxgv7DbB6c1WOzNHvxHVQvExxh9c2dFwfcT9mwD3TjGu5-x5cCWT00rVAdLuhgIvPu8ww/exec',  // Dirección de la app web de Apps Script (termina en /exec)
  // Formulario de Google: uno por cada vehículo de Terminales y uno por turno de CEBAF y de Cancas
  FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLSflYg7mXoEu4lTqb1j95CDIaDs0m_yObp-2z-3GPRr2E98Bsg/viewform',
  // Borra de todos los celulares los reportes ya subidos anteriores a este momento, hora de Perú: '2026-01-31T18:00'. Vacío: no borra nada.
  HISTORIAL_DESDE: '2026-12-28T16:14'
};
