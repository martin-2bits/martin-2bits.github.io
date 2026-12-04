// =====================================================================
// nombre-en-blanco.js — que la casilla "Nombre de usuario" de Waline
// aparezca SIEMPRE vacía (en el chat y en las reflexiones).
//
// Por qué hace falta: si alguien comenta sin nombre, Waline le pone
// "Anónimo" y además lo GUARDA en la memoria del navegador (localStorage,
// bajo la clave WALINE_USER_META). La próxima vez la casilla sale rellena.
// Los comentarios sin nombre se siguen mostrando como "Anónimo" en la lista.
// =====================================================================

export function nombreEnBlanco() {
  // 1) Al abrir la página: olvidar el nombre guardado (antes de init()).
  try { localStorage.removeItem('WALINE_USER_META'); } catch (error) { /* modo privado */ }

  // 2) Después de enviar: Waline vuelve a escribir "Anónimo" en la casilla.
  //    Cada segundo revisamos y, si está, la vaciamos. El evento 'input'
  //    avisa a Waline del cambio (si no, seguiría usando el valor viejo).
  setInterval(function () {
    document.querySelectorAll('input[name="nick"]').forEach(function (casilla) {
      if (casilla.value === 'Anónimo' && document.activeElement !== casilla) {
        casilla.value = '';
        casilla.dispatchEvent(new Event('input'));
      }
    });
  }, 1000);
}
