import { init } from 'https://unpkg.com/@waline/client@v3/dist/waline.js';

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
});