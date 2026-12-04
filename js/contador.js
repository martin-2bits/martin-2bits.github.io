// =====================================================================
// contador.js — contador de visitas retro del escritorio (estilo odómetro).
// El número lo guarda Waline (el mismo servidor de los comentarios), con
// su función pageviewCount: cada vez que alguien abre el escritorio, suma 1.
// Aquí solo lo mostramos con imágenes de dígitos (img/contador/0.png...9.png).
// =====================================================================

// Versión FIJA (3.16.3), la misma que usan chat.js y comments.js
import { pageviewCount } from 'https://unpkg.com/@waline/client@3.16.3/dist/waline.js';

const DIGITOS = 7;   // cuántos rodillos tiene el odómetro (0000123)

const numero = document.getElementById('contador-numero');   // aquí Waline escribe el número
const rodillos = document.getElementById('contador-digitos'); // aquí ponemos las imágenes

function mostrarDigitos() {
  const texto = numero.textContent.trim();
  if (!/^\d+$/.test(texto)) return;            // todavía no llega el número
  // padStart rellena con ceros a la izquierda: "123" -> "0000123"
  const relleno = texto.padStart(DIGITOS, '0');
  rodillos.innerHTML = '';
  for (const d of relleno) {
    const img = document.createElement('img');
    img.src = 'img/contador/' + d + '.png';
    img.alt = d;
    rodillos.append(img);
  }
  rodillos.title = texto + ' visitas';
}

// Waline escribe el número en #contador-numero cuando le responde el servidor.
// El MutationObserver avisa en cuanto ese texto cambia, y ahí dibujamos.
new MutationObserver(mostrarDigitos).observe(numero, { childList: true, characterData: true, subtree: true });
mostrarDigitos();   // muestra los ceros mientras carga

pageviewCount({
  serverURL: 'https://martin-comments.vercel.app',
  path: '/escritorio',            // nombre fijo: así cuenta igual con o sin ".html"
  selector: '#contador-numero',
  // update: si suma 1 o solo muestra el número. Solo sumamos en la página
  // publicada; en Live Server (127.0.0.1) solo se muestra, así tus pruebas
  // y recargas no inflan el contador.
  update: location.hostname === 'martin-2bits.github.io',
});
