// =====================================================================
// avatares-magos.js — cambia la foto de cada comentario de Waline por uno
// de los magos pixel art de img/comentarios/ (mago1.png ... mago6.png).
// Lo importan chat.js y comments.js (igual que nombre-en-blanco.js).
//
// No es al azar en cada visita: el mago se elige con el NOMBRE de quien
// comenta (así la misma persona siempre tiene el mismo mago). Los que no
// ponen nombre ("Anónimo") reciben uno según el número del comentario.
// Para agregar magos: crea mago7.png, mago8.png... y sube CANTIDAD.
// =====================================================================

const CANTIDAD = 6;

// import.meta.url = la dirección de ESTE archivo (js/avatares-magos.js).
// Así la ruta a las imágenes sirve igual desde escritorio.html y desde
// reflexiones/*.html (que están en carpetas distintas).
function rutaMago(numero) {
  return new URL('../img/comentarios/mago' + numero + '.png', import.meta.url).href;
}

// Convierte un texto en un número de 1 a CANTIDAD, siempre el mismo para
// el mismo texto ("hash" simple: va mezclando los códigos de cada letra).
function elegirMago(texto) {
  let suma = 0;
  for (const letra of texto) {
    suma = (suma * 31 + letra.codePointAt(0)) % 100000;
  }
  return (suma % CANTIDAD) + 1;
}

function ponerMagos(contenedor) {
  // Cada comentario es un .wl-card-item con su número en el id, y su foto
  // es el img.wl-user-avatar. Las respuestas van DENTRO de otro comentario.
  contenedor.querySelectorAll('.wl-card-item img.wl-user-avatar').forEach(function (img) {
    const tarjeta = img.closest('.wl-card-item');
    const nick = tarjeta.querySelector('.wl-nick');
    const nombre = nick ? nick.textContent.trim() : '';
    const clave = (nombre && nombre !== 'Anónimo') ? 'nombre:' + nombre : 'id:' + tarjeta.id;
    const src = rutaMago(elegirMago(clave));
    if (img.src !== src) {
      img.src = src;
      img.alt = 'mago';
    }
  });
}

// Waline dibuja los comentarios DESPUÉS de cargar la página (y de nuevo al
// publicar o al apretar "cargar más"). MutationObserver "vigila" el
// contenedor y avisa cada vez que cambia algo dentro, para volver a poner
// los magos.
export function avataresMagos(selector) {
  const contenedor = document.querySelector(selector);
  if (!contenedor) return;
  ponerMagos(contenedor);
  new MutationObserver(function () { ponerMagos(contenedor); })
    .observe(contenedor, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}
