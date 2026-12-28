// =====================================================================
// avatares-magos.js — cambia la foto de cada comentario de Waline por uno
// de los magos pixel art de img/comentarios/ (mago1.png ... mago24.png).
// Lo importan chat.js y comments.js (igual que nombre-en-blanco.js).
//
// REGLA (por orden de llegada, contando el chat y las reflexiones juntos):
//   - Con nombre: el primer nombre nuevo recibe el mago 1, el segundo el 2...
//     hasta el 24, y vuelve al 1. El mismo nombre conserva siempre su mago.
//   - Anónimos: cada comentario recibe el siguiente mago, pero al revés:
//     24, 23, 22... hasta el 1, y vuelve al 24.
//   - Si alguien usó "escoger avatar" (escoger-mago.js), se respeta su mago y
//     no gasta turno. Con nombre, ese pasa a ser su mago desde ahí en adelante.
//   - El administrador (con sesión iniciada) tiene siempre mago-admin.gif, que
//     nadie más puede usar, y no gasta turno. Quién es admin lo dice el
//     servidor de Waline, no el nombre: escribir "Martín" no basta.
//   - Los 6 comentarios que existían antes de esta regla tienen su mago
//     anotado a mano (FIJOS_...) y no gastan turno.
// Ojo: si borras un comentario, los turnos que venían después se corren.
// Para agregar magos: crea mago25.png... y sube CANTIDAD (eso también
// cambia el reparto a partir de la primera vuelta).
// =====================================================================

export const CANTIDAD = 24;
export const SERVIDOR = 'https://martin-comments.vercel.app';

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
export function rutaMago(numero) {
  const archivo = numero === 'admin' ? 'mago-admin.gif' : 'mago' + numero + '.png';
  return new URL('../img/comentarios/' + archivo, import.meta.url).href;
}

// Saca el mago elegido del campo "link" (termina en #mago7 → 7). 0 = no eligió.
function magoElegido(link) {
  const encontrado = /#mago(\d+)$/.exec(link || '');
  const numero = encontrado ? Number(encontrado[1]) : 0;
  return numero >= 1 && numero <= CANTIDAD ? numero : 0;
}

// Recibe todos los comentarios ({ id, nombre, elegido, admin }) y devuelve un Map: id → mago.
// % es el resto de la división: hace que la cuenta vuelva a empezar (loop).
export function repartirMagos(comentarios) {
  const magos = new Map();
  const porNombre = new Map(FIJOS_NOMBRE);   // nombre → mago (parte con los fijos)
  let turnoNombre = 0;
  let turnoAnonimo = 0;

  // Waline numera los comentarios en orden: id más chico = más antiguo.
  const enOrden = [...comentarios].sort(function (a, b) { return a.id - b.id; });

  for (const { id, nombre, elegido, admin } of enOrden) {
    if (admin) {
      magos.set(id, 'admin');
    } else if (nombre && nombre !== 'Anónimo') {
      if (elegido) {
        porNombre.set(nombre, elegido);
      } else if (!porNombre.has(nombre)) {
        porNombre.set(nombre, (turnoNombre % CANTIDAD) + 1);          // 1, 2, 3...
        turnoNombre++;
      }
      magos.set(id, porNombre.get(nombre));
    } else if (elegido) {
      magos.set(id, elegido);
    } else if (FIJOS_ANONIMO.has(id)) {
      magos.set(id, FIJOS_ANONIMO.get(id));
    } else {
      magos.set(id, CANTIDAD - (turnoAnonimo % CANTIDAD));            // 24, 23, 22...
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
        lista.push({
          id: Number(uno.objectId),
          nombre: (uno.nick || '').trim(),
          elegido: magoElegido(uno.link),
          admin: uno.type === 'administrator',   // lo pone el servidor según la cuenta
        });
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
  // El link #magoN es solo un dato nuestro: que el nombre no se pueda "clickear".
  contenedor.querySelectorAll('a.wl-nick[href*="#mago"]').forEach(function (a) { a.removeAttribute('href'); });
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
