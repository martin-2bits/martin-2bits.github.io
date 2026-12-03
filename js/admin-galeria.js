// =====================================================================
// admin-galeria.js — panel para aprobar o borrar dibujos (admin-galeria.html).
// La contraseña se guarda solo en una variable mientras la página está
// abierta (no en localStorage): al recargar hay que escribirla de nuevo.
// =====================================================================

const API = 'https://martin-galeria.vercel.app/api';   // misma URL que en js/galeria.js

let clave = '';
const estado = document.getElementById('admin-estado');
const lista = document.getElementById('admin-lista');

// Pide algo al servidor con la contraseña en el encabezado Authorization
async function pedirAdmin(opciones) {
  const respuesta = await fetch(API + '/admin', {
    ...opciones,   // "..." copia method/body si vienen
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + clave },
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error || 'Error');
  return datos;
}

document.getElementById('admin-login').addEventListener('submit', function (e) {
  e.preventDefault();   // que el formulario no recargue la página
  clave = document.getElementById('admin-clave').value;
  cargar();
});

async function cargar() {
  estado.textContent = 'Cargando...';
  try {
    const dibujos = await pedirAdmin({ method: 'GET' });
    const pendientes = dibujos.filter(function (d) { return d.estado === 'pendiente'; }).length;
    estado.textContent = dibujos.length + ' dibujos · ' + pendientes + ' pendientes';
    mostrar(dibujos);
  } catch (error) {
    estado.textContent = error.message;
    lista.replaceChildren();
  }
}

function mostrar(dibujos) {
  lista.replaceChildren();
  dibujos.forEach(function (d) {
    const item = document.createElement('li');
    item.className = 'admin-item ' + d.estado;

    const img = document.createElement('img');
    img.src = d.imagen;   // aquí la imagen viene completa (data URL)
    img.alt = '';

    const info = document.createElement('p');
    info.textContent = '#' + d.id + ' · ' + (d.autor || 'anónimo') + ' · ' +
      new Date(d.creado).toLocaleString('es') + ' · ' + d.estado.toUpperCase() +
      (d.votos > 0 ? ' · ★ ' + d.promedio + ' (' + d.votos + ')' : '');

    const botones = document.createElement('div');
    if (d.estado === 'pendiente') {
      botones.append(crearBoton('✔ Aprobar', 'aprobar', d.id));
    }
    botones.append(crearBoton('✖ Borrar', 'borrar', d.id));

    item.append(img, info, botones);
    lista.append(item);
  });
}

function crearBoton(texto, accion, id) {
  const boton = document.createElement('button');
  boton.textContent = texto;
  boton.addEventListener('click', async function () {
    if (accion === 'borrar' && !confirm('¿Borrar el dibujo #' + id + ' para siempre?')) return;
    try {
      await pedirAdmin({ method: 'POST', body: JSON.stringify({ accion: accion, id: id }) });
      cargar();
    } catch (error) {
      alert(error.message);
    }
  });
  return boton;
}
