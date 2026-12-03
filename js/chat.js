// =====================================================================
// chat.js — "chat" / libro de visitas del escritorio (ventana #v-chat).
// Es el mismo Waline de las reflexiones, pero con una dirección inventada
// ("path") para que sus mensajes no se mezclen con los de ninguna página.
// Los mensajes se moderan igual: en https://martin-comments.vercel.app/ui
// =====================================================================

import { init } from 'https://unpkg.com/@waline/client@v3/dist/waline.js';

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
  locale: { placeholder: 'escribe algo random...' },
});
