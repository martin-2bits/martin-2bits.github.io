// =====================================================================
// avatares-magos.js — cambia la foto de cada comentario de Waline por uno
// de los magos pixel art de img/comentarios/ (mago1.png ... mago16.png).
// Lo importan chat.js y comments.js (igual que nombre-en-blanco.js).
//
// REGLA (por orden de llegada, contando el chat y las reflexiones juntos):
//   - Con nombre: el primer nombre nuevo recibe el mago 1, el segundo el 2...
//     hasta el 16, y vuelve al 1. El mismo nombre conserva siempre su mago.
//   - Anónimos: cada comentario recibe el siguiente mago, pero al revés:
//     16, 15, 14... hasta el 1, y vuelve al 16.
//   - Los 6 comentarios que existían antes de esta regla tienen su mago
//     anotado a mano (FIJOS_...) y no gastan turno.
// Ojo: si borras un comentario, los turnos que venían después se corren.
// Para agregar magos: crea mago17.png... y sube CANTIDAD (eso también
// cambia el reparto a partir de la primera vuelta).
// =====================================================================

const CANTIDAD = 16;
const SERVIDOR = 'https://martin-comments.vercel.app';

// Todas las páginas con comentarios. Al crear un ensayo, agrega su dirección.
const PAGINAS = [
  '/libro-de-visitas',                 // el chat del escritorio
  '/reflexiones/primer-ensayo.html',
];

// Magos de los 6 comentarios iniciales. Map = lista de parejas clave → valor.
const FIJOS_NOMBRE = new Map([['vergaro', 6], ['eternal crisis', 2]]);
const FIJOS_ANONIMO = new Map([[2, 6], [3, 1], [6, 4], [8, 6]]);   // número del comentario → mago

// import.meta.url = la dirección de ESTE archivo (js/avatares-magos.js).
// Así la ruta a las imágenes sirve igual desde escritorio.html y desde
// reflexiones/*.html (que están en carpetas distintas).
function rutaMago(numero) {
  return new URL('../img/comentarios/mago' + numero + '.png', import.meta.url).href;
}

// Recibe todos los comentarios ({ id, nombre }) y devuelve un Map: id → mago.
// % es el resto de la división: hace que la cuenta vuelva a empezar (loop).
export function repartirMagos(comentarios) {
  const magos = new Map();
  const porNombre = new Map(FIJOS_NOMBRE);   // nombre → mago (parte con los fijos)
  let turnoNombre = 0;
  let turnoAnonimo = 0;

  // Waline numera los comentarios en orden: id más chico = más antiguo.
  const enOrden = [...comentarios].sort(function (a, b) { return a.id - b.id; });

  for (const { id, nombre } of enOrden) {
    if (nombre && nombre !== 'Anónimo') {
      if (!porNombre.has(nombre)) {
        porNombre.set(nombre, (turnoNombre % CANTIDAD) + 1);          // 1, 2, 3...
        turnoNombre++;
      }
      magos.set(id, porNombre.get(nombre));
    } else if (FIJOS_ANONIMO.has(id)) {
      magos.set(id, FIJOS_ANONIMO.get(id));
    } else {
      magos.set(id, CANTIDAD - (turnoAnonimo % CANTIDAD));            // 16, 15, 14...
      turnoAnonimo++;
    }
  }
  return magos;
}

// Pide al servidor TODOS los comentarios de una página (vienen de a 100).
// Las respuestas a un comentario vienen dentro de él, en "children".
async function leerPagina(path) {
  const lista = [];
  let pagina = 1;
  let total = 1;
  while (pagina <= total) {
    const datos = new URLSearchParams({ path: path, page: pagina, pageSize: 100, lang: 'es', sortBy: 'insertedAt_asc' });
    const respuesta = await fetch(SERVIDOR + '/api/comment?' + datos);
    if (!respuesta.ok) throw new Error('Waline respondió ' + respuesta.status);
    const { data } = await respuesta.json();
    for (const c of data.data) {
      for (const uno of [c, ...(c.children || [])]) {
        lista.push({ id: Number(uno.objectId), nombre: (uno.nick || '').trim() });
      }
    }
    total = data.totalPages;
    pagina++;
  }
  return lista;
}

let magos = new Map();   // id del comentario → número de mago (ya calculados)
let cargando = false;

// Vuelve a pedir los comentarios cuando hay en pantalla alguno sin mago
// (al abrir la página, o cuando alguien acaba de publicar).
async function buscarMagos(contenedor, faltan) {
  if (cargando) return;
  cargando = true;
  try {
    const listas = await Promise.all(PAGINAS.map(leerPagina));
    magos = repartirMagos(listas.flat());
  } catch (error) {
    console.warn('No se pudo calcular el orden de los magos:', error);
  }
  // Plan B: si el servidor falló o la página no está en PAGINAS, se usa el
  // número del comentario, para que nadie quede sin mago.
  for (const id of faltan) {
    if (!magos.has(id)) magos.set(id, FIJOS_ANONIMO.get(id) || CANTIDAD - (id % CANTIDAD));
  }
  cargando = false;
  ponerMagos(contenedor);
}

function ponerMagos(contenedor) {
  const faltan = [];
  // Cada comentario es un .wl-card-item con su número en el id, y su foto
  // es el img.wl-user-avatar. Las respuestas van DENTRO de otro comentario.
  contenedor.querySelectorAll('.wl-card-item img.wl-user-avatar').forEach(function (img) {
    const id = Number(img.closest('.wl-card-item').id);
    if (!magos.has(id)) {
      faltan.push(id);
      return;
    }
    const src = rutaMago(magos.get(id));
    if (img.src !== src) {
      img.src = src;
      img.alt = 'mago';
    }
  });
  if (faltan.length > 0) buscarMagos(contenedor, faltan);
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
