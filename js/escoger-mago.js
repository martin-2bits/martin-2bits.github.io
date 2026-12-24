// =====================================================================
// escoger-mago.js — botón "escoger avatar" en el formulario de Waline
// (chat y reflexiones). Lo activan chat.js y comments.js.
//
// Waline no trae esta opción, así que usamos un campo suyo que aquí está
// libre: "link" (la página web de quien comenta). Al enviar, guardamos ahí
// una dirección terminada en #mago7 (por ejemplo), y avatares-magos.js la lee.
// Si no se escoge nada, "link" va vacío y se sigue la regla automática.
//
// Con sesión iniciada no aparece: Waline usa el link de la cuenta, no este.
// =====================================================================

import { CANTIDAD, SERVIDOR, rutaMago } from './avatares-magos.js';

const NOMBRES = [
  'gris con pipa', 'azul con estrellas', 'rojo con fuego', 'verde con cristal',
  'negro de ojos rojos', 'morado con bola de cristal', 'hielo', 'hongo', 'sol', 'bruja',
  'esqueleto', 'corazones', 'rayo', 'mar', 'gato', 'encapuchado',
  'noche', 'elfa', 'abuela', 'gótica', 'flores', 'robot', 'rana', 'fantasma',
];

let elegido = 0;   // 0 = automático; 1 a CANTIDAD = ese mago

// Un botón de la cuadrícula. numero 0 = "automático".
function crearOpcion(numero) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'mago-opcion';
  boton.dataset.mago = numero;
  boton.title = numero ? (NOMBRES[numero - 1] || 'mago ' + numero) : 'automático';
  boton.setAttribute('aria-label', boton.title);
  if (numero) {
    const img = document.createElement('img');
    img.src = rutaMago(numero);
    img.alt = '';
    boton.append(img);
  } else {
    boton.textContent = '?';
  }
  return boton;
}

// <details> es la caja plegable de HTML: se abre y cierra sola al tocar <summary>.
function crearSelector() {
  const caja = document.createElement('details');
  caja.className = 'escoger-mago';
  caja.innerHTML = '<summary>escoger avatar: <span class="mago-actual"></span></summary><div class="mago-lista"></div>';
  const lista = caja.querySelector('.mago-lista');
  for (let n = 0; n <= CANTIDAD; n++) lista.append(crearOpcion(n));

  lista.addEventListener('click', function (e) {
    const boton = e.target.closest('.mago-opcion');
    if (!boton) return;
    elegido = Number(boton.dataset.mago);
    caja.open = false;
    mostrarElegido();
  });
  return caja;
}

// Muestra el mago elegido en todos los formularios (el principal y el de responder).
function mostrarElegido() {
  document.querySelectorAll('.escoger-mago').forEach(function (caja) {
    const actual = caja.querySelector('.mago-actual');
    actual.textContent = elegido ? '' : 'automático';
    if (elegido) {
      const img = document.createElement('img');
      img.src = rutaMago(elegido);
      img.alt = NOMBRES[elegido - 1] || 'mago ' + elegido;
      actual.append(img);
    }
    caja.querySelectorAll('.mago-opcion').forEach(function (boton) {
      boton.setAttribute('aria-pressed', Number(boton.dataset.mago) === elegido);
    });
  });
}

// Waline crea sus formularios después (y otro más al apretar "responder").
// .wl-header es la fila del nombre: con sesión iniciada no existe.
function ponerSelectores(contenedor) {
  let nuevos = false;
  contenedor.querySelectorAll('.wl-panel').forEach(function (panel) {
    const cabecera = panel.querySelector('.wl-header');
    const caja = panel.querySelector('.escoger-mago');
    if (cabecera && !caja) {
      cabecera.after(crearSelector());
      nuevos = true;
    } else if (!cabecera && caja) {
      caja.remove();
    }
  });
  if (nuevos) mostrarElegido();
}

// Waline envía el comentario con fetch(). Lo envolvemos con nuestra propia
// función: si es un comentario nuevo, le agregamos el mago; todo lo demás
// pasa sin tocarse.
function agregarMagoAlEnviar() {
  const fetchOriginal = window.fetch;
  window.fetch = async function (url, opciones) {
    const esComentario = elegido && opciones && opciones.method === 'POST'
      && String(url).startsWith(SERVIDOR + '/api/comment?');
    if (!esComentario) return fetchOriginal.call(window, url, opciones);

    const datos = JSON.parse(opciones.body);
    datos.link = 'https://martin-2bits.github.io/#mago' + elegido;
    const respuesta = await fetchOriginal.call(window, url, { ...opciones, body: JSON.stringify(datos) });

    // Si se publicó bien (errno 0), el selector vuelve a "automático".
    // clone(): una respuesta se lee una sola vez, y Waline también la necesita.
    const resultado = await respuesta.clone().json().catch(function () { return { errno: 1 }; });
    if (respuesta.ok && !resultado.errno) {
      elegido = 0;
      mostrarElegido();
    }
    return respuesta;
  };
}

export function escogerMago(selector) {
  const contenedor = document.querySelector(selector);
  if (!contenedor) return;
  agregarMagoAlEnviar();
  ponerSelectores(contenedor);
  new MutationObserver(function () { ponerSelectores(contenedor); })
    .observe(contenedor, { childList: true, subtree: true });
}
