// =====================================================================
// reproductor.js — reproductor de música de la ventana "Reproductor"
// Para agregar canciones: pon el .mp3 en la carpeta mp3/ (y la portada
// en img/portadas/) y agrega un objeto { ... } a la lista de abajo.
// La PRIMERA de la lista es la que suena al entrar desde la portada.
// =====================================================================

// Los nombres son genéricos a propósito (no revelamos canción ni autor).
const canciones = [
  { titulo: 'SEÑAL_01', archivo: 'mp3/track1.mp3', portada: 'img/portada1.jpg' },
  { titulo: 'SEÑAL_02', archivo: 'mp3/track2.mp3', portada: 'img/portada2.png' },
];

const audio      = document.getElementById('rep-audio');
const botonPlay  = document.getElementById('rep-play');
const progreso   = document.getElementById('rep-progreso');
const titulo     = document.getElementById('rep-titulo');
const contador   = document.getElementById('rep-contador');
const portada    = document.getElementById('rep-portada');
const sinPortada = document.getElementById('rep-sin-portada');

let actual = 0;   // número de la canción que está cargada (empieza en 0)

function cargarCancion(numero) {
  actual = numero;
  const cancion = canciones[actual];
  audio.src = cancion.archivo;
  titulo.textContent = cancion.titulo;
  // Ej: "señal 1 de 2" (sumamos 1 porque la lista empieza en 0)
  contador.textContent = 'señal ' + (actual + 1) + ' de ' + canciones.length;

  // Si hay portada, se muestra la imagen; si no, el recuadro "sin portada"
  portada.hidden = !cancion.portada;
  sinPortada.hidden = !!cancion.portada;
  if (cancion.portada) portada.src = cancion.portada;

  progreso.value = 0;
}

function siguiente() {
  // El % (resto) hace que después de la última vuelva a la primera
  cargarCancion((actual + 1) % canciones.length);
  audio.play();
}

function anterior() {
  cargarCancion((actual - 1 + canciones.length) % canciones.length);
  audio.play();
}

botonPlay.addEventListener('click', function () {
  if (audio.paused) audio.play(); else audio.pause();
});
document.getElementById('rep-siguiente').addEventListener('click', siguiente);
document.getElementById('rep-anterior').addEventListener('click', anterior);

// El ícono del botón cambia según el audio esté sonando o no:
// se cambia la imagen (src), su texto alternativo (alt) y el globito (title)
const iconoPlay = document.getElementById('rep-play-icono');
function mostrarIcono(sonando) {
  iconoPlay.src = sonando ? 'img/pausa.png' : 'img/play.png';
  iconoPlay.alt = sonando ? 'pausar' : 'reproducir';
  botonPlay.title = sonando ? 'Pausar' : 'Reproducir';
}
audio.addEventListener('play',  function () { mostrarIcono(true); });
audio.addEventListener('pause', function () { mostrarIcono(false); });

// Cuando termina una canción, pasa a la siguiente
audio.addEventListener('ended', siguiente);

// La barrita avanza mientras suena...
audio.addEventListener('timeupdate', function () {
  if (audio.duration) progreso.value = (audio.currentTime / audio.duration) * 100;
});
// ...y si la mueves tú, salta a ese punto de la canción
progreso.addEventListener('input', function () {
  if (audio.duration) audio.currentTime = (progreso.value / 100) * audio.duration;
});

// Si el archivo no existe, lo avisamos en vez de fallar en silencio
audio.addEventListener('error', function () {
  titulo.textContent = '(no encontré ' + canciones[actual].archivo + ')';
  mostrarIcono(false);
});

cargarCancion(0);


// ---------- Música al entrar ----------
// Si llegamos desde la portada, la dirección es escritorio.html?autoplay=1.
// URLSearchParams lee lo que viene después del "?".
const aviso = document.getElementById('rep-aviso');
audio.addEventListener('play', function () { aviso.hidden = true; });

if (new URLSearchParams(location.search).get('autoplay') === '1') {
  abrirVentana('v-reproductor');   // función de main.js (se carga antes que este archivo)

  // play() devuelve una "promesa": .catch() se ejecuta si el navegador
  // bloquea el sonido automático. En ese caso, sonará con el primer clic.
  audio.play().catch(function () {
    aviso.hidden = false;
    document.addEventListener('pointerdown', function (e) {
      // Si el clic fue en el botón ▶, ese botón ya se encarga de reproducir
      if (!e.target.closest('#rep-play')) audio.play();
    }, { once: true });   // once: el listener se borra solo después de usarse una vez
  });
}
