// Versión FIJA (3.16.3): ver nota en js/chat.js
import { init } from 'https://unpkg.com/@waline/client@3.16.3/dist/waline.js';
import { nombreEnBlanco } from './nombre-en-blanco.js';
import { avataresMagos } from './avatares-magos.js';

nombreEnBlanco();   // la casilla de nombre parte vacía (sin "Anónimo")
avataresMagos('#waline');   // fotos de los comentarios = magos pixel art

init({
  el: '#waline',
  serverURL: 'https://martin-comments.vercel.app',
  lang: 'es',
  login: 'enable',
  meta: ['nick'],
  requiredMeta: [],
  pageview: true,
  reaction: false,
  emoji: false,
  // locale: reemplaza textos del widget (nick = la etiqueta de la casilla de nombre)
  locale: { nick: 'Nombre de usuario:' },
});