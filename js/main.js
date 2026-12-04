// =====================================================================
// main.js — lógica del escritorio (escritorio.html)
//  - abrir, cerrar y minimizar ventanas
//  - traer al frente la ventana en la que haces clic
//  - arrastrar ventanas desde la barra de título
//  - barra de tareas, menú Inicio y reloj
// =====================================================================

const listaTareas = document.querySelector('.tareas');
const menuInicio = document.querySelector('.menu-inicio');
const reloj = document.getElementById('reloj');

// z-index: la ventana con el número más alto se dibuja encima de las demás
let zSiguiente = 10;


// ---------- Funciones de ventanas ----------

function botonDeTarea(ventana) {
  return listaTareas.querySelector('[data-para="' + ventana.id + '"]');
}

function traerAlFrente(ventana) {
  zSiguiente = zSiguiente + 1;
  ventana.style.zIndex = zSiguiente;

  // Solo una ventana está "activa" (barra de título de color)
  document.querySelectorAll('.ventana').forEach(function (v) {
    v.classList.toggle('activa', v === ventana);
  });
  document.querySelectorAll('.tarea').forEach(function (b) {
    b.classList.toggle('activa', b.dataset.para === ventana.id);
  });
}

function abrirVentana(id) {
  const ventana = document.getElementById(id);
  if (!ventana) return;

  ventana.hidden = false;

  // Si todavía no tiene botón en la barra de tareas, lo creamos
  if (!botonDeTarea(ventana)) {
    const boton = document.createElement('button');
    boton.className = 'tarea';
    boton.dataset.para = id;
    boton.textContent = ventana.querySelector('.ventana-titulo').textContent;
    listaTareas.appendChild(boton);
  }

  traerAlFrente(ventana);
}

function minimizarVentana(ventana) {
  // Se oculta, pero su botón sigue en la barra de tareas
  ventana.hidden = true;
  ventana.classList.remove('activa');
  const boton = botonDeTarea(ventana);
  if (boton) boton.classList.remove('activa');
}

function cerrarVentana(ventana) {
  ventana.hidden = true;
  const boton = botonDeTarea(ventana);
  if (boton) boton.remove();

  // Si la ventana tenía música sonando, se detiene
  ventana.querySelectorAll('audio').forEach(function (a) { a.pause(); });
}


// ---------- Clics ----------
// "Delegación de eventos": en vez de poner un listener en cada botón,
// ponemos UNO en todo el documento y preguntamos dónde se hizo clic.
document.addEventListener('click', function (e) {
  // ¿Algo con data-ventana? (íconos, menú Inicio, links dentro de ventanas)
  const abridor = e.target.closest('[data-ventana]');
  if (abridor) {
    abrirVentana(abridor.dataset.ventana);
    menuInicio.hidden = true;
    return;
  }

  const ventana = e.target.closest('.ventana');

  if (e.target.closest('.btn-cerrar')) { cerrarVentana(ventana); return; }
  if (e.target.closest('.btn-min'))    { minimizarVentana(ventana); return; }

  // Botón de la barra de tareas: muestra la ventana o la minimiza
  const tarea = e.target.closest('.tarea');
  if (tarea) {
    const v = document.getElementById(tarea.dataset.para);
    if (v.hidden || !v.classList.contains('activa')) {
      abrirVentana(v.id);
    } else {
      minimizarVentana(v);
    }
    return;
  }

  // Botón Inicio: abre/cierra el menú
  if (e.target.closest('.boton-inicio')) {
    menuInicio.hidden = !menuInicio.hidden;
    return;
  }

  // Clic en cualquier otro lugar: se cierra el menú Inicio
  if (!e.target.closest('.menu-inicio')) menuInicio.hidden = true;
});

// Al apretar en cualquier parte de una ventana, pasa al frente
document.addEventListener('pointerdown', function (e) {
  const ventana = e.target.closest('.ventana');
  if (ventana) traerAlFrente(ventana);
});


// ---------- Arrastrar ventanas ----------
// matchMedia permite preguntar desde JS lo mismo que un @media de CSS
const pantallaChica = window.matchMedia('(max-width: 700px)');

document.querySelectorAll('.ventana-barra').forEach(function (barra) {
  barra.addEventListener('pointerdown', function (e) {
    // En celular no se arrastra, y no arrastramos si apretaste _ o X
    if (pantallaChica.matches || e.target.closest('button')) return;

    const ventana = barra.closest('.ventana');
    // Distancia entre el puntero y la esquina de la ventana
    const desfaseX = e.clientX - ventana.offsetLeft;
    const desfaseY = e.clientY - ventana.offsetTop;

    // "Capturar" el puntero: seguimos recibiendo eventos aunque salga de la barra
    barra.setPointerCapture(e.pointerId);

    function mover(ev) {
      ventana.style.left = Math.max(0, ev.clientX - desfaseX) + 'px';
      ventana.style.top = Math.max(0, ev.clientY - desfaseY) + 'px';
    }
    function soltar() {
      barra.removeEventListener('pointermove', mover);
      barra.removeEventListener('pointerup', soltar);
    }

    barra.addEventListener('pointermove', mover);
    barra.addEventListener('pointerup', soltar);
  });
});


// ---------- Reloj ----------
function actualizarReloj() {
  reloj.textContent = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}
actualizarReloj();
setInterval(actualizarReloj, 10000);   // cada 10 segundos


// ---------- Al cargar la página ----------
// Si la dirección termina en #v-algo (ej. escritorio.html#v-redes), abre esa ventana.
// Si no, abre el chat y la bienvenida (la bienvenida al final, para que quede al frente).
if (location.hash && document.getElementById(location.hash.slice(1))) {
  abrirVentana(location.hash.slice(1));
} else {
  abrirVentana('v-chat');
  abrirVentana('v-bienvenida');
}


// ---------- Aviso para celulares ----------
// DOMContentLoaded = cuando ya corrieron TODOS los scripts de la página.
// Así la advertencia se abre después del reproductor y queda encima de todo.
// sessionStorage es como localStorage, pero se borra al cerrar la pestaña:
// el aviso sale una vez por visita, no cada vez que recargan.
document.addEventListener('DOMContentLoaded', function () {
  let yaSeMostro = false;
  try { yaSeMostro = sessionStorage.getItem('aviso-celular') === 'visto'; } catch (e) { /* modo privado */ }
  if (!pantallaChica.matches || yaSeMostro) return;

  abrirVentana('v-advertencia');
  try { sessionStorage.setItem('aviso-celular', 'visto'); } catch (e) { /* nada */ }

  // "Continuar igual" cierra el aviso. Ese toque además cuenta como interacción,
  // así que si el celular había bloqueado la música, empieza a sonar (reproductor.js).
  document.getElementById('adv-continuar').addEventListener('click', function () {
    cerrarVentana(document.getElementById('v-advertencia'));
  });
});
