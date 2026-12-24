// =====================================================================
// chat.js — "chat" / libro de visitas del escritorio (ventana #v-chat).
// Es el mismo Waline de las reflexiones, pero con una dirección inventada
// ("path") para que sus mensajes no se mezclen con los de ninguna página.
// Los mensajes se moderan igual: en https://martin-comments.vercel.app/ui
// =====================================================================

// Versión FIJA (3.16.3): así una actualización de Waline no rompe el chat sin aviso.
// Si algún día quieres actualizar, cambia el número aquí, en comments.js y en los
// <link> de waline.css (escritorio.html y reflexiones/*.html).
import { init } from 'https://unpkg.com/@waline/client@3.16.3/dist/waline.js';
import { nombreEnBlanco } from './nombre-en-blanco.js';
import { avataresMagos } from './avatares-magos.js';
import { escogerMago } from './escoger-mago.js';

nombreEnBlanco();   // la casilla de nombre parte vacía (sin "Anónimo")
avataresMagos('#waline-chat');   // fotos de los comentarios = magos pixel art
escogerMago('#waline-chat');   // botón "escoger avatar" en el formulario

init({
  el: '#waline-chat',
  serverURL: 'https://martin-comments.vercel.app',
  path: '/libro-de-visitas',   // ¡no cambiar! si cambia, los mensajes viejos dejan de verse
  lang: 'es',
  login: 'enable',
  meta: ['nick'],
  requiredMeta: [],
  pageview: false,
  reaction: false,
  emoji: false,
  pageSize: 10,
  // locale: reemplaza textos del widget (nick = la etiqueta de la casilla de nombre)
  locale: { placeholder: 'escribe algo random...', nick: 'Nombre de usuario:' },
});

// Cuadro de texto que crece al escribir: en Chrome/Edge lo hace el CSS
// (field-sizing). CSS.supports pregunta si el navegador entiende esa regla;
// si no (Firefox), lo hacemos aquí: cada vez que escribes, el alto se ajusta
// a lo que mide el texto (scrollHeight). El tope lo pone el max-height del CSS.
if (!CSS.supports('field-sizing', 'content')) {
  document.getElementById('waline-chat').addEventListener('input', function (e) {
    if (!e.target.matches('.wl-editor')) return;
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  });
}
