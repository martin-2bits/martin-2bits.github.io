// =====================================================================
// galeria.js — pestañas del Paint, publicar dibujos y galería con estrellas.
// Habla con el servidor "martin-galeria" (carpeta servidor-galeria/, en Vercel)
// usando fetch(): pedir datos a otra dirección sin recargar la página.
// Usa variables de paint.js (lienzo, historial): por eso se carga después.
// =====================================================================

// Dirección del servidor. Si Vercel te da otra URL, cámbiala SOLO aquí
// (y en js/admin-galeria.js).
const API = 'https://martin-galeria.vercel.app/api';


// ---------- 1. Pestañas (Dibujar / Galería) ----------
document.querySelectorAll('.pestana').forEach(function (pestana) {
  pestana.addEventListener('click', function () {
    document.querySelectorAll('.pestana').forEach(function (p) {
      p.classList.toggle('activa', p === pestana);
    });
    document.querySelectorAll('.panel-pestana').forEach(function (panel) {
      panel.hidden = panel.id !== pestana.dataset.panel;
    });
    if (pestana.dataset.panel === 'panel-galeria') cargarGaleria();
  });
});


// ---------- 2. Publicar el dibujo ----------
const botonPublicar = document.getElementById('paint-publicar');
const mensajePaint = document.getElementById('paint-mensaje');

botonPublicar.addEventListener('click', async function () {
  // "historial" (de paint.js) está vacío si todavía no se ha dibujado nada
  if (historial.length === 0) {
    mensajePaint.textContent = 'Dibuja algo primero :)';
    return;
  }

  botonPublicar.disabled = true;
  mensajePaint.textContent = 'Enviando...';

  try {
    const respuesta = await fetch(API + '/dibujos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        autor: document.getElementById('paint-autor').value,
        imagen: lienzo.toDataURL('image/png'),   // el dibujo convertido en texto
      }),
    });
    const datos = await respuesta.json();
    mensajePaint.textContent = respuesta.ok
      ? '¡Enviado! Aparecerá en la galería cuando Martín lo apruebe ✦'
      : (datos.error || 'No se pudo enviar.');
  } catch (error) {
    mensajePaint.textContent = 'No hay conexión con el servidor de la galería.';
  }
  botonPublicar.disabled = false;
});


// ---------- 3. Galería: lista de miniaturas ----------
const vistaLista = document.getElementById('galeria-vista-lista');
const estadoGaleria = document.getElementById('galeria-estado');
const listaGaleria = document.getElementById('galeria-lista');
const vistaDetalle = document.getElementById('galeria-detalle');

async function cargarGaleria() {
  estadoGaleria.textContent = 'Cargando dibujos...';
  estadoGaleria.hidden = false;
  try {
    const respuesta = await fetch(API + '/dibujos');
    const dibujos = await respuesta.json();
    if (!respuesta.ok) throw new Error(dibujos.error);
    mostrarLista(dibujos);
  } catch (error) {
    estadoGaleria.textContent = 'No se pudo cargar la galería.';
  }
}

function mostrarLista(dibujos) {
  listaGaleria.replaceChildren();   // vacía la lista
  if (dibujos.length === 0) {
    estadoGaleria.textContent = 'Todavía no hay dibujos. ¡Sé el primero!';
    return;
  }
  estadoGaleria.hidden = true;

  dibujos.forEach(function (dibujo) {
    // Creamos los elementos con createElement + textContent (y no con innerHTML)
    // para que un nombre como "<script>" se muestre como texto y no se ejecute.
    const item = document.createElement('li');
    const boton = document.createElement('button');
    const img = document.createElement('img');
    const pie = document.createElement('span');

    img.src = API + '/imagen?id=' + dibujo.id;
    img.alt = 'dibujo de ' + (dibujo.autor || 'anónimo');
    img.loading = 'lazy';   // solo se descarga cuando aparece en pantalla
    pie.textContent = (dibujo.autor || 'anónimo') + ' · ★ ' +
      Number(dibujo.promedio).toFixed(1) + ' (' + dibujo.votos + ')';

    boton.append(img, pie);
    boton.addEventListener('click', function () { abrirDetalle(dibujo); });
    item.append(boton);
    listaGaleria.append(item);
  });
}


// ---------- 4. Galería: un dibujo en grande + estrellas ----------
const estrellas = document.getElementById('galeria-estrellas');
const relleno = document.getElementById('galeria-relleno');
const tuNota = document.getElementById('galeria-tu-nota');
const textoPromedio = document.getElementById('galeria-promedio');
let dibujoActual = null;

function abrirDetalle(dibujo) {
  dibujoActual = dibujo;
  document.getElementById('galeria-imagen').src = API + '/imagen?id=' + dibujo.id;
  document.getElementById('galeria-autor').textContent = 'por ' + (dibujo.autor || 'anónimo');
  mostrarPromedio(dibujo.promedio, dibujo.votos);
  pintarEstrellas(miVoto(dibujo.id));
  vistaLista.hidden = true;
  vistaDetalle.hidden = false;
}

document.getElementById('galeria-volver').addEventListener('click', function () {
  vistaDetalle.hidden = true;
  vistaLista.hidden = false;
  cargarGaleria();   // recarga para ver los promedios nuevos
});

function mostrarPromedio(promedio, votos) {
  textoPromedio.textContent = votos > 0
    ? 'Promedio: ★ ' + Number(promedio).toFixed(1) + ' de 5 (' + votos + (votos === 1 ? ' voto)' : ' votos)')
    : 'Sin votos todavía.';
}

// Pinta las estrellas amarillas hasta "nota" (0 a 5): 2.5 → 50% de ancho
function pintarEstrellas(nota) {
  relleno.style.width = (nota / 5 * 100) + '%';
  tuNota.textContent = nota ? 'tu nota: ' + nota : '';
}

// Convierte la posición del mouse sobre las estrellas en una nota de 0.5 a 5.
// Ej.: al 43% del ancho → 0.43 * 10 = 4.3 → redondeo hacia arriba = 5 → 5/2 = 2.5
function notaSegunMouse(e) {
  const r = estrellas.getBoundingClientRect();
  const fraccion = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
  return Math.max(Math.ceil(fraccion * 10) / 2, 0.5);
}

// Al pasar el mouse: vista previa. Al salir: vuelve a tu voto guardado.
estrellas.addEventListener('pointermove', function (e) { pintarEstrellas(notaSegunMouse(e)); });
estrellas.addEventListener('pointerleave', function () {
  if (dibujoActual) pintarEstrellas(miVoto(dibujoActual.id));
});

// Al hacer clic: se envía el voto
estrellas.addEventListener('click', async function (e) {
  if (!dibujoActual) return;
  const nota = notaSegunMouse(e);
  pintarEstrellas(nota);
  try {
    const respuesta = await fetch(API + '/votar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: dibujoActual.id, valor: nota }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error);
    guardarMiVoto(dibujoActual.id, nota);
    mostrarPromedio(datos.promedio, datos.votos);
  } catch (error) {
    tuNota.textContent = 'no se pudo votar';
  }
});

// localStorage: una pequeña memoria del navegador que queda guardada
// aunque cierres la página. Aquí recordamos qué nota le diste a cada dibujo.
// (try/catch: algunos navegadores en modo privado no la permiten)
function miVoto(id) {
  try { return Number(localStorage.getItem('voto-dibujo-' + id)) || 0; }
  catch (error) { return 0; }
}
function guardarMiVoto(id, nota) {
  try { localStorage.setItem('voto-dibujo-' + id, nota); } catch (error) { /* nada */ }
}
