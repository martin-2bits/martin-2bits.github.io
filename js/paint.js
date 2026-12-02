// =====================================================================
// paint.js — paint simple de la ventana "Paint"
// Usa <canvas>: un rectángulo en el que se dibuja con JavaScript
// a través de su "contexto 2D" (ctx).
// =====================================================================

const lienzo = document.getElementById('paint-lienzo');
const ctx = lienzo.getContext('2d');
const selectorTamano = document.getElementById('paint-tamano');
const selectorColor = document.getElementById('paint-color');

let herramienta = 'lapiz';
let color = '#000000';
let dibujando = false;
const historial = [];   // fotos del lienzo para poder deshacer

// Pintamos el fondo blanco (si no, el PNG guardado quedaría transparente)
function limpiar() {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
}
limpiar();

// El canvas mide 560x340 por dentro, pero en pantalla puede verse más chico.
// Esta función convierte la posición del mouse a coordenadas del canvas.
function posicion(e) {
  const r = lienzo.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (lienzo.width / r.width),
    y: (e.clientY - r.top) * (lienzo.height / r.height),
  };
}

function guardarEnHistorial() {
  historial.push(ctx.getImageData(0, 0, lienzo.width, lienzo.height));
  if (historial.length > 20) historial.shift();   // máximo 20 pasos
}

lienzo.addEventListener('pointerdown', function (e) {
  guardarEnHistorial();
  dibujando = true;
  lienzo.setPointerCapture(e.pointerId);
  const p = posicion(e);
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
});

lienzo.addEventListener('pointermove', function (e) {
  if (!dibujando) return;
  const p = posicion(e);
  ctx.lineWidth = selectorTamano.value;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = herramienta === 'goma' ? '#ffffff' : color;  // la goma pinta blanco
  ctx.lineTo(p.x, p.y);
  ctx.stroke();
});

lienzo.addEventListener('pointerup', function () { dibujando = false; });


// Botones de herramientas (lápiz / goma)
document.querySelectorAll('.paint-herr').forEach(function (boton) {
  boton.addEventListener('click', function () {
    herramienta = boton.dataset.herramienta;
    document.querySelectorAll('.paint-herr').forEach(function (b) {
      b.classList.toggle('activa', b === boton);
    });
  });
});

// Paleta de colores
document.querySelectorAll('.paint-paleta button').forEach(function (boton) {
  boton.addEventListener('click', function () {
    color = boton.dataset.color;
    selectorColor.value = color;
  });
});
selectorColor.addEventListener('input', function () { color = selectorColor.value; });


// Deshacer, limpiar y guardar
document.getElementById('paint-deshacer').addEventListener('click', function () {
  const anterior = historial.pop();
  if (anterior) ctx.putImageData(anterior, 0, 0);
});

document.getElementById('paint-limpiar').addEventListener('click', function () {
  guardarEnHistorial();
  limpiar();
});

document.getElementById('paint-guardar').addEventListener('click', function () {
  // Creamos un link invisible con la imagen y lo "apretamos" para descargarla
  const link = document.createElement('a');
  link.download = 'mi-dibujo.png';
  link.href = lienzo.toDataURL('image/png');
  link.click();
});
