# martin-2bits.github.io

Página web personal de Martín, estudiante de Ingeniería Eléctrica, hecha por ocio y para
aprender. Imita la estética de las páginas antiguas de internet (GeoCities / Neocities):
GIFs, bordes neón, ventanas tipo Windows clásico, fuentes pixeladas y mucho caos visual.

🌐 **Sitio publicado:** https://martin-2bits.github.io

Este README explica **cómo está construido el sitio y cómo replicarlo paso a paso**,
incluyendo los servicios externos que usa (GitHub Pages, Vercel, Neon y Waline).

---

## Índice

1. [Qué tiene el sitio](#1-qué-tiene-el-sitio)
2. [Cómo funciona por dentro (mapa general)](#2-cómo-funciona-por-dentro-mapa-general)
3. [Herramientas usadas](#3-herramientas-usadas)
4. [Estructura de archivos](#4-estructura-de-archivos)
5. [Tutorial paso a paso](#5-tutorial-paso-a-paso)
   - [5.1 Preparar el entorno](#51-preparar-el-entorno)
   - [5.2 La pantalla de entrada](#52-la-pantalla-de-entrada)
   - [5.3 El escritorio virtual y sus ventanas](#53-el-escritorio-virtual-y-sus-ventanas)
   - [5.4 Estilos: variables, cajas y fuentes propias](#54-estilos-variables-cajas-y-fuentes-propias)
   - [5.5 El reproductor de música](#55-el-reproductor-de-música)
   - [5.6 El Paint](#56-el-paint)
   - [5.7 Publicar el sitio en GitHub Pages](#57-publicar-el-sitio-en-github-pages)
   - [5.8 Comentarios en las reflexiones con Waline (Vercel + Neon)](#58-comentarios-en-las-reflexiones-con-waline-vercel--neon)
   - [5.9 El chat del escritorio](#59-el-chat-del-escritorio)
   - [5.10 La galería del Paint (servidor propio en Vercel + Neon)](#510-la-galería-del-paint-servidor-propio-en-vercel--neon)
6. [Mantenimiento del día a día](#6-mantenimiento-del-día-a-día)
7. [Seguridad y privacidad](#7-seguridad-y-privacidad)
8. [Problemas conocidos y soluciones](#8-problemas-conocidos-y-soluciones)
9. [Créditos e inspiración](#9-créditos-e-inspiración)

---

## 1. Qué tiene el sitio

| Parte | Archivo | Qué hace |
|---|---|---|
| **Pantalla de entrada** | `index.html` | "WELCOME" animado, calavera gigante, GIFs en las esquinas y el botón `[ click here to enter ]`. |
| **Escritorio virtual** | `escritorio.html` | Fondo animado, íconos pixel art, ventanas que se abren, arrastran, minimizan y cierran; barra de tareas con botón Inicio y reloj. |
| **Bienvenida** | ventana `#v-bienvenida` | Título estilo "sticker", saludo en japonés, navegación, últimas reflexiones y el *álbum de la semana*. |
| **Sobre mí / Mis redes** | ventanas `#v-sobre-mi`, `#v-redes` | Intereses, estado y enlaces a Letterboxd, AOTY, Last.fm, Goodreads, MyAnimeList y GitHub. |
| **Reproductor** | ventana `#v-reproductor` | Música que empieza a sonar al entrar al escritorio. Las pistas son anónimas ("SEÑAL_01", "SEÑAL_02"…). |
| **Paint** | ventana `#v-paint` | Dibujo con lápiz, goma, colores y deshacer; publicación en una **galería pública moderada** con calificación de **0.5 a 5 estrellas**. |
| **Chat** | ventana `#v-chat` | Libro de visitas: los visitantes dejan mensajes (anónimos o con nombre), que se publican tras moderación. |
| **Reflexiones** | carpeta `reflexiones/` | Ensayos de Martín, cada uno con comentarios y contador de visitas. |
| **Panel de moderación** | `admin-galeria.html` | Página protegida con contraseña para aprobar o borrar dibujos. |

---

## 2. Cómo funciona por dentro (mapa general)

El sitio en sí es **estático**: solo archivos HTML, CSS y JavaScript que GitHub Pages
entrega tal cual. Las partes que necesitan *guardar* cosas (comentarios, mensajes,
dibujos, votos) hablan con dos pequeños servidores en Vercel, que a su vez guardan todo
en una misma base de datos Postgres en Neon.

```
         Navegador del visitante
                  │
                  ▼
  ┌───────────────────────────────────┐
  │  GitHub Pages                     │   HTML + CSS + JS (sin build)
  │  martin-2bits.github.io           │
  └───────────────────────────────────┘
          │                      │
  comentarios y chat        dibujos y votos
          ▼                      ▼
  ┌──────────────────┐   ┌──────────────────┐
  │ Vercel           │   │ Vercel           │
  │ martin-comments  │   │ martin-galeria   │
  │ (servidor Waline)│   │ (servidor-galeria│
  └──────────────────┘   │  de este repo)   │
          │              └──────────────────┘
          │                      │
          ▼                      ▼
  ┌───────────────────────────────────┐
  │  Neon (Postgres)                  │
  │  tablas wl_*      tablas galeria_*│
  └───────────────────────────────────┘
```

---

## 3. Herramientas usadas

| Herramienta | Para qué | Costo |
|---|---|---|
| **HTML + CSS + JavaScript puro** | Todo el sitio. Sin frameworks, sin librerías, sin paso de compilación. | — |
| **VS Code** + extensión **Live Server** | Editar y ver los cambios al instante en `http://127.0.0.1:5500`. | Gratis |
| **Git + GitHub** | Guardar versiones del código y alojarlo. | Gratis |
| **GitHub Pages** | Publicar el sitio en `https://<usuario>.github.io`. | Gratis |
| **Vercel** (plan Hobby) | Ejecutar los dos mini servidores (Waline y la galería) como *funciones serverless*. | Gratis |
| **Neon** | Base de datos Postgres en la nube donde se guarda todo. | Gratis (0.5 GB) |
| **Waline** | Sistema de comentarios open source (cliente + servidor). | Gratis |
| **unpkg** | CDN desde donde se carga el cliente de Waline (`@waline/client@v3`). | Gratis |
| **Google Fonts** | De ahí se *descargaron* las fuentes Share Tech Mono y DotGothic16 (se sirven desde el propio repo). | Gratis (licencia OFL) |
| **Node.js** (opcional) | Solo para revisar la sintaxis de los `.js` con `node --check`. | Gratis |

---

## 4. Estructura de archivos

```
martin-2bits.github.io/
├── .nojekyll              ← archivo vacío: GitHub Pages no procesa el sitio con Jekyll
├── index.html             ← pantalla de entrada
├── escritorio.html        ← escritorio virtual: íconos + todas las ventanas
├── admin-galeria.html     ← panel de moderación de dibujos
├── css/
│   └── style.css          ← TODOS los estilos, en secciones numeradas
├── js/
│   ├── main.js            ← ventanas: abrir, cerrar, minimizar, arrastrar; barra de tareas; reloj
│   ├── reproductor.js     ← reproductor de música (lista de canciones al inicio)
│   ├── paint.js           ← dibujo con <canvas>
│   ├── galeria.js         ← pestañas del Paint, publicar dibujos, galería y estrellas
│   ├── admin-galeria.js   ← lógica del panel de moderación
│   ├── comments.js        ← comentarios (Waline) en las reflexiones
│   └── chat.js            ← chat / libro de visitas (Waline) del escritorio
├── servidor-galeria/      ← servidor de la galería (se publica APARTE, en Vercel)
│   ├── package.json
│   ├── tablas.sql
│   ├── LEEME.md           ← guía detallada de configuración del servidor
│   └── api/               ← cada archivo = una dirección /api/...
├── reflexiones/
│   ├── index.html         ← lista de ensayos
│   └── primer-ensayo.html ← un ensayo (plantilla para los siguientes)
├── fonts/                 ← fuentes .ttf + sus licencias OFL
├── img/                   ← GIFs, fondos, íconos y portadas
├── mp3/                   ← audios del reproductor (track1.mp3, track2.mp3…)
└── referencias/           ← capturas de las páginas que inspiraron el diseño
```

---

## 5. Tutorial paso a paso

### 5.1 Preparar el entorno

1. **Instalar VS Code** y, dentro de él, la extensión **Live Server** (pestaña Extensiones → buscar "Live Server" → Install).
2. **Crear una cuenta en GitHub** y un repositorio público llamado exactamente
   `<usuario>.github.io` (en este caso, `martin-2bits.github.io`). Ese nombre especial es
   lo que hace que GitHub Pages lo publique en la dirección principal del usuario.
3. **Clonar el repositorio** en el computador (con GitHub Desktop o con `git clone`) y abrir
   la carpeta en VS Code.
4. Crear un archivo vacío llamado **`.nojekyll`** en la raíz. Sin él, GitHub Pages intenta
   procesar el sitio con Jekyll y puede ignorar carpetas o archivos que empiezan con `_`.
5. Para previsualizar: clic derecho sobre un `.html` → **Open with Live Server**. Cada vez
   que se guarda un archivo, la página se recarga sola.

> **Regla de nombres de archivo:** solo letras, números, `-` y `_`. Los espacios y los
> apóstrofes rompen las direcciones web. Además, GitHub Pages distingue mayúsculas:
> `Clouds.png` y `clouds.png` son archivos distintos.

### 5.2 La pantalla de entrada

`index.html` es una página centrada con:

- El título `welcome.gif`, una calavera grande (`skull.gif`) con una onomatopeya al lado y
  un GIF de sangre bajo el botón.
- Dos GIFs **fijos** en las esquinas inferiores, con `position: fixed` (se quedan en su
  lugar aunque la página haga scroll).
- El botón `[ click here to enter ]`, que en realidad es un enlace a
  `escritorio.html?autoplay=1`. Ese `?autoplay=1` es un **parámetro de la dirección** que el
  reproductor lee después para saber que debe empezar a sonar (ver 5.5).

Truco usado para poner un GIF "pegado" a la derecha de otro: el contenedor lleva
`position: relative` y el GIF secundario `position: absolute; left: 100%`, así se ubica
justo donde termina el primero.

### 5.3 El escritorio virtual y sus ventanas

**HTML.** Cada ventana sigue siempre la misma forma:

```html
<section class="ventana" id="v-redes" hidden>
  <header class="ventana-barra">
    <span class="ventana-titulo">redes.exe</span>
    <span class="ventana-botones">
      <button class="btn-min">_</button>
      <button class="btn-cerrar">X</button>
    </span>
  </header>
  <div class="ventana-cuerpo"> …contenido… </div>
</section>
```

- El atributo `hidden` hace que empiece cerrada.
- Cualquier elemento con `data-ventana="v-redes"` (un ícono, una opción del menú Inicio, un
  enlace dentro de otra ventana) la abre.

**CSS.** La posición y el ancho inicial de cada ventana se definen con **variables CSS**:

```css
.ventana   { position: absolute; left: var(--x); top: var(--y); width: var(--ancho); }
#v-redes   { --x: 320px; --y: 100px; --ancho: 420px; }
```

Así, para mover una ventana basta cambiar tres números en una línea.

**JavaScript (`js/main.js`).**

- **Delegación de eventos:** en vez de poner un "escuchador" en cada botón, hay uno solo en
  todo el documento que revisa si el clic fue sobre algo con `data-ventana`. Eso permite
  agregar ventanas nuevas sin tocar el JavaScript.
- **Traer al frente:** al tocar una ventana se le sube el `z-index`.
- **Arrastrar:** con *pointer events* (`pointerdown`, `pointermove`, `pointerup`), que
  funcionan igual con mouse y con dedo. Se desactiva en celular.
- **Barra de tareas:** por cada ventana abierta se crea un botón; al minimizar, la ventana
  se oculta pero su botón queda.
- **Reloj:** `setInterval` actualiza la hora cada 10 segundos.
- **Al cargar:** si la dirección termina en `#v-algo` (por ejemplo `escritorio.html#v-redes`)
  se abre esa ventana; si no, se abren el chat y la bienvenida.

**Fondo y decoraciones.** El fondo es un GIF animado; encima van imágenes con la clase
`.decoracion`, posicionadas con `position: absolute` y medidas desde la derecha (`right`)
para que no tapen los íconos. En pantallas chicas (`@media (max-width: 700px)`) se esconden
casi todas, las ventanas pasan a ocupar todo el ancho y los íconos se ordenan en filas.

### 5.4 Estilos: variables, cajas y fuentes propias

`css/style.css` está dividido en secciones numeradas (variables, base, entrada, escritorio,
cajas, reproductor, paint, reflexiones, celular).

- **Colores en variables** dentro de `:root` (`--acento` rojo, `--acento-2` celeste,
  `--acento-3` verde, etc.). Cambiar un color en un solo lugar cambia todo el sitio.
- **"Cromo" de Windows clásico:** bordes de dos colores (claro arriba-izquierda, oscuro
  abajo-derecha) que dan efecto de relieve.
- **Cajas reutilizables** inspiradas en midnightarcade.net: `.marco`, `.caja`, `.tarjeta`,
  `.cita`, `.ticker`, `.divisor`, `.terminal`…
- **Título "sticker":** borde blanco, `box-shadow: 8px 8px 0 rojo` (sombra sólida desplazada)
  y `text-shadow` negro.

**Fuentes propias con `@font-face`.** En vez de enlazar Google Fonts (que es un servicio
externo), las fuentes se descargaron y se guardaron en `fonts/`:

```css
@font-face {
  font-family: "Share Tech Mono";
  src: url("../fonts/ShareTechMono-Regular.ttf");
}
@font-face {
  font-family: "DotGothic16";
  src: url("../fonts/DotGothic16-Regular.ttf");
  unicode-range: U+3000-30FF, U+4E00-9FFF, U+FF00-FFEF;   /* solo caracteres japoneses */
}
```

`unicode-range` hace que DotGothic16 se use **solo** para caracteres japoneses (como
`ようこそ！`) y el resto del texto siga con la fuente normal. Ambas fuentes tienen licencia
**SIL Open Font License**, que exige incluir el texto de la licencia junto a la fuente
(los archivos `OFL-*.txt`).

### 5.5 El reproductor de música

`js/reproductor.js` empieza con una lista editable:

```js
const canciones = [
  { titulo: 'SEÑAL_01', archivo: 'mp3/track1.mp3', portada: 'img/portada1.jpg' },
  { titulo: 'SEÑAL_02', archivo: 'mp3/track2.mp3', portada: 'img/portada2.png' },
];
```

Usa un elemento `<audio>` y sus eventos (`timeupdate` para la barra de progreso, `ended`
para pasar a la siguiente).

**Autoplay al entrar.** Al final del archivo se lee el parámetro de la dirección:

```js
if (new URLSearchParams(location.search).get('autoplay') === '1') { … audio.play() … }
```

Los navegadores **bloquean el sonido automático** si la persona no ha interactuado con la
página. Por eso `audio.play()` devuelve una *promesa*: si falla, se muestra un aviso y la
música empieza con el primer clic en cualquier parte.

> **Derechos de autor:** el sitio no muestra nombres de canciones ni artistas, y los archivos
> tienen nombres genéricos. Aun así, subir música con copyright a un sitio público tiene
> riesgo; lo más seguro es usar fragmentos cortos o música con licencia libre.

### 5.6 El Paint

`js/paint.js` dibuja sobre un `<canvas>` de 560×340 usando su **contexto 2D**:

- En `pointerdown` empieza un trazo (`beginPath` + `moveTo`); en `pointermove` lo continúa
  (`lineTo` + `stroke`).
- Como el canvas puede verse más chico en pantalla que su tamaño interno, la posición del
  mouse se convierte con una regla de tres usando `getBoundingClientRect()`.
- La **goma** es simplemente un lápiz blanco.
- **Deshacer:** antes de cada trazo se guarda una "foto" del lienzo (`getImageData`) en un
  arreglo de hasta 20 pasos; deshacer la restaura con `putImageData`.
- **Descargar PNG:** `canvas.toDataURL('image/png')` convierte el dibujo en texto y se
  descarga con un enlace invisible.

La parte de **publicar** los dibujos en una galería está en la sección 5.10.

### 5.7 Publicar el sitio en GitHub Pages

1. Hacer *commit* y *push* de los archivos a la rama `main`.
2. En GitHub: repositorio → **Settings → Pages**.
3. En **Source** elegir **Deploy from a branch**, rama **`main`**, carpeta **`/ (root)`** → Save.
4. Esperar 1–2 minutos y abrir `https://<usuario>.github.io`.

Desde ahí, **cada push actualiza el sitio** automáticamente.

### 5.8 Comentarios en las reflexiones con Waline (Vercel + Neon)

[Waline](https://waline.js.org) es un sistema de comentarios con dos partes: un **cliente**
(el cuadro de comentarios que se ve en la página) y un **servidor** (que recibe, guarda y
entrega los comentarios). GitHub Pages no puede ejecutar servidores, así que el servidor
vive en Vercel y los datos en Neon.

**a) Crear el servidor en Vercel**

1. Crear una cuenta en [vercel.com](https://vercel.com) iniciando sesión con GitHub.
2. Seguir la guía oficial de Waline para Vercel
   ([waline.js.org → Get Started](https://waline.js.org/en/guide/get-started/)): el botón
   **Deploy** de la guía crea un repositorio nuevo en GitHub con el servidor de Waline
   (aquí se llamó `martin-comments`) y lo publica en Vercel.
3. Resultado: un servidor en `https://martin-comments.vercel.app`.

**b) Crear la base de datos en Neon**

1. En Vercel, dentro del proyecto → pestaña **Storage** → crear una base **Neon** (Postgres).
   Vercel crea la cuenta en [neon.tech](https://neon.tech) y conecta la base al proyecto,
   agregando solo las variables `POSTGRES_*`.
2. Entrar a la consola de Neon → **SQL Editor**, pegar el archivo
   [`waline.pgsql`](https://github.com/walinejs/waline/blob/main/assets/waline.pgsql) del
   repositorio oficial de Waline y apretar **Run**. Eso crea las tablas `wl_comment`,
   `wl_counter` y `wl_users`.

**c) Variables de entorno en Vercel** (proyecto → Settings → Environment Variables)

| Variable | Valor | Para qué |
|---|---|---|
| `PG_SSL` | `true` | Neon exige conexión cifrada. |
| `SECURE_DOMAINS` | `martin-2bits.github.io,martin-comments.vercel.app` | Solo esos dominios pueden usar el servidor. |
| `COMMENT_AUDIT` | `true` | Cada comentario debe aprobarse antes de publicarse. |
| `DISABLE_REGION`, `DISABLE_USERAGENT` | `true` | No mostrar ubicación ni navegador de quien comenta. |

Después de cambiar variables hay que hacer **Deployments → ⋯ → Redeploy**.

**d) Cuenta de administrador**

Entrar a `https://martin-comments.vercel.app/ui` y registrarse: **el primer usuario
registrado queda como administrador**. Desde ese panel se aprueban o borran comentarios.

**e) Agregar los comentarios a una página**

```html
<head>
  <!-- primero el estilo de Waline, después el propio, para que el propio gane -->
  <link rel="stylesheet" href="https://unpkg.com/@waline/client@v3/dist/waline.css">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  …
  <span class="waline-pageview-count"></span> visitas
  <div id="waline"></div>
  <script type="module" src="../js/comments.js"></script>
</body>
```

Y en `js/comments.js`:

```js
import { init } from 'https://unpkg.com/@waline/client@v3/dist/waline.js';

init({
  el: '#waline',
  serverURL: 'https://martin-comments.vercel.app',
  lang: 'es',
  login: 'enable',      // se puede comentar con o sin cuenta
  meta: ['nick'],       // solo se pide un nombre…
  requiredMeta: [],     // …y es opcional (anónimo permitido)
  pageview: true,       // contador de visitas
});
```

Los colores del widget se adaptan al tema con variables CSS sobre `#waline`
(`--waline-theme-color`, `--waline-bg-color`, etc.).

> **Importante:** Waline identifica cada página por su dirección. Si una página se renombra
> o se mueve, sus comentarios dejan de mostrarse (siguen en la base de datos).
> Además, en Live Server (`127.0.0.1`) los comentarios no se pueden enviar porque ese
> dominio no está en `SECURE_DOMAINS`: se prueban en el sitio publicado.

### 5.9 El chat del escritorio

El chat reutiliza **el mismo servidor de Waline**, sin configurar nada nuevo. El truco es
darle una dirección inventada con la opción `path`, para que sus mensajes no se mezclen con
los de ninguna página real:

```js
init({
  el: '#waline-chat',
  serverURL: 'https://martin-comments.vercel.app',
  path: '/libro-de-visitas',
  pageview: false,
  …
});
```

Los mensajes se moderan en el mismo panel `/ui`, donde aparecen bajo `/libro-de-visitas`.
La ventana `#v-chat` se abre automáticamente al entrar al escritorio.

### 5.10 La galería del Paint (servidor propio en Vercel + Neon)

Waline sirve para texto, pero no para guardar imágenes ni calificaciones con estrellas.
Para eso se escribió un **servidor propio muy pequeño** en la carpeta
[`servidor-galeria/`](servidor-galeria/) de este mismo repositorio, publicado en Vercel
como un proyecto aparte (`martin-galeria`).

**Cómo funciona**

```
Visitante dibuja → "Publicar"
     │  (fetch POST con el dibujo convertido en texto PNG)
     ▼
/api/dibujos  → revisa que sea un PNG de verdad, de menos de ~400 KB,
                y que esa persona no haya enviado más de 5 en una hora
     │
     ▼
Neon: tabla galeria_dibujos, estado = 'pendiente'
     │
     ▼
Martín entra a admin-galeria.html con su contraseña → ✔ Aprobar / ✖ Borrar
     │
     ▼
La pestaña "Galería" del Paint muestra los aprobados (/api/dibujos + /api/imagen?id=N)
     │
     ▼
Visitante abre un dibujo → clic en las estrellas → /api/votar (0.5 a 5)
     → Neon: tabla galeria_votos (un voto por persona por dibujo)
```

| Dirección | Método | Qué hace |
|---|---|---|
| `/api/dibujos` | GET | Lista de dibujos aprobados con promedio y nº de votos. |
| `/api/dibujos` | POST | Recibe un dibujo nuevo (`autor` opcional + `imagen`). Queda pendiente. |
| `/api/imagen?id=N` | GET | Devuelve la imagen PNG del dibujo N (solo si está aprobado). |
| `/api/votar` | POST | Guarda una nota de 0.5 a 5; si la persona ya votó, la reemplaza. |
| `/api/admin` | GET / POST | Lista todo y aprueba/borra. Exige la contraseña de administrador. |

Cada archivo dentro de `api/` se convierte automáticamente en una dirección: eso es una
**función serverless** (Vercel la ejecuta solo cuando alguien la visita). Se conectan a Neon
con la librería `@neondatabase/serverless`, que Vercel instala sola gracias a
`package.json`. Es la única dependencia del proyecto y solo la usa el servidor; el sitio
sigue sin compilación.

**Configuración (resumen)** — la guía detallada, con capturas de qué apretar, está en
[`servidor-galeria/LEEME.md`](servidor-galeria/LEEME.md):

1. **Neon → SQL Editor:** pegar `servidor-galeria/tablas.sql` y apretar **Run**. Crea
   `galeria_dibujos` y `galeria_votos` en la misma base de Waline (el prefijo `galeria_`
   evita mezclarlas con las tablas `wl_`). Borrar el texto viejo del editor **no** borra
   tablas: solo se ejecuta lo que está escrito al apretar Run.
2. **Push** del código a GitHub.
3. **Vercel → Create New → Project →** importar el repositorio `martin-2bits.github.io`:
   - Project Name: `martin-galeria`
   - Root Directory: `servidor-galeria` (así Vercel ignora el resto del sitio)
   - Application Preset: **Other**
   - **Deploy**
4. **Storage →** conectar la base Neon existente al nuevo proyecto (crea `DATABASE_URL` /
   `POSTGRES_URL`). Basta con el entorno **Production** (Preview es opcional;
   Development solo sirve para correr el servidor en el computador con `vercel dev`).
5. **Settings → Environment Variables**, tipo *Secret*:
   - `ADMIN_PASSWORD`: contraseña larga inventada para el panel de moderación.
   - `IP_SALT`: texto aleatorio largo (no cambiarlo después).
6. **Deployments → ⋯ → Redeploy.**
7. Probar `https://martin-galeria.vercel.app/api/dibujos`: si responde `[]`, funciona.

**Las estrellas de media en media.** El widget son dos filas de `★★★★★` superpuestas: una
gris abajo y una amarilla arriba con `overflow: hidden`. La amarilla se recorta con
`width`: una nota de 3.5 equivale a `width: 70%`. La nota se calcula según dónde está el
mouse: `Math.ceil(fracción × 10) / 2`, lo que da 0.5, 1, 1.5… hasta 5.

---

## 6. Mantenimiento del día a día

| Tarea | Cómo |
|---|---|
| **Nuevo ensayo** | Copiar `reflexiones/primer-ensayo.html`, cambiar título y texto, y agregar un `<li>` con el enlace en `reflexiones/index.html` **y** en la ventana `#v-reflexiones` de `escritorio.html`. |
| **Álbum de la semana** | Reemplazar `img/album-semana.jpg` y cambiar el `<h3>` y el `<p class="album-artista">` en la ventana Bienvenida. (Se hace a mano: la API de Last.fm hoy exige cuenta Pro.) |
| **Agregar una canción** | Subir `mp3/trackN.mp3` y su portada, y agregar un objeto a la lista `canciones` de `js/reproductor.js`. |
| **Nueva ventana** | Copiar una `<section class="ventana">`, darle un `id="v-…"` nuevo, agregar su regla `#v-… { --x; --y; --ancho }` en el CSS y un ícono con `data-ventana="v-…"`. Si se renombra una ventana, cambiar también todos los `data-ventana` que la abren. |
| **Moderar comentarios y chat** | https://martin-comments.vercel.app/ui |
| **Moderar dibujos** | https://martin-2bits.github.io/admin-galeria.html |
| **Ver errores del servidor** | Vercel → proyecto → **Logs**. |

---

## 7. Seguridad y privacidad

- **Ningún secreto vive en el repositorio** (es público). Las contraseñas y la conexión a la
  base de datos están solo en las variables de entorno de Vercel.
- **Todo se modera antes de publicarse:** comentarios, mensajes del chat y dibujos.
- **No se guardan IPs.** La galería guarda una *huella*: un hash SHA-256 de la IP mezclada
  con una "sal" secreta (`IP_SALT`). Sirve para limitar el spam y los votos repetidos, pero
  no permite recuperar la IP original.
- **CORS:** el servidor de la galería solo acepta peticiones desde
  `martin-2bits.github.io` y desde Live Server.
- **Contra inyección de código:** los nombres que escriben los visitantes se insertan con
  `textContent` (nunca con `innerHTML`), y las consultas a la base usan parámetros
  (*tagged templates*), nunca texto concatenado.
- La contraseña de administrador se compara con `timingSafeEqual`, que no da pistas por el
  tiempo que tarda la comparación.
- `admin-galeria.html` lleva `<meta name="robots" content="noindex">` para que los
  buscadores no la muestren. Aunque alguien la encuentre, sin la contraseña el servidor no
  entrega nada.

---

## 8. Problemas conocidos y soluciones

| Síntoma | Causa / solución |
|---|---|
| La música no suena al entrar | El navegador bloqueó el autoplay. Suena con el primer clic. |
| Los comentarios o el chat no permiten enviar en Live Server | Normal: `127.0.0.1` no está en `SECURE_DOMAINS`. Probar en el sitio publicado. |
| Una imagen se ve en el computador pero no en el sitio publicado | Mayúsculas distintas en el nombre (`Clouds.png` ≠ `clouds.png`) o espacios en el nombre. |
| `/api/dibujos` responde `{"error":"Error del servidor."}` | Falta conectar la base Neon al proyecto o no se corrió `tablas.sql`. Revisar Vercel → Logs. |
| `/api/dibujos` responde 404 | El Root Directory del proyecto en Vercel no es `servidor-galeria`. |
| El panel admin dice "Contraseña incorrecta." | Revisar espacios al copiar. Si se perdió, crear un `ADMIN_PASSWORD` nuevo en Vercel y hacer Redeploy. |
| Un cambio en Vercel no tiene efecto | Las variables de entorno solo se aplican tras un **Redeploy**. |

---

## 9. Créditos e inspiración

**Páginas que inspiraron el diseño** (se tomaron ideas, no código):

- [trickortreatsimulator.neocities.org](https://trickortreatsimulator.neocities.org) — pantalla de entrada.
- [whoishohokam.neocities.org](https://whoishohokam.neocities.org) — escritorio con íconos, ventanas y barra de tareas.
- [fungi-genesis.neocities.org](https://fungi-genesis.neocities.org/Main) — reproductor de música y paint.
- [midnightarcade.net](https://midnightarcade.net) — estructura de cajas dentro de las ventanas.

**Recursos:**

- Fondo animado del escritorio (`fondo.gif`): arte de **©DiZama**.
- Fuentes **Share Tech Mono** y **DotGothic16**, de Google Fonts, bajo la
  [SIL Open Font License](https://openfontlicense.org) (licencias incluidas en `fonts/`).
- [Waline](https://waline.js.org) — sistema de comentarios open source (licencia GPL-2.0).
- Los GIFs e imágenes decorativas son material encontrado en internet; pertenecen a sus
  respectivos autores.
