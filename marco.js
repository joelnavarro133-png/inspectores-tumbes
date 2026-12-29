// Si otra web muestra la app dentro de la suya, no se carga: solo queda un enlace para abrirla en su propia ventana.
// GitHub Pages no permite impedirlo con una cabecera del servidor.
if (window.top !== window.self) {
  window.stop();
  document.body.textContent = '';
  const a = document.createElement('a');
  a.href = location.href.split('#')[0]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir InspectApp';
  a.style.cssText = 'display:block;padding:48px 24px;text-align:center;font:600 18px sans-serif';
  document.body.append(a);
}
