# martin-2bits.github.io

My personal website, built for fun and as a way to learn. 
It imitates the look of the old web (GeoCities / Neocities): GIFs, neon borders,
classic Windows-style windows, pixel fonts and plenty of visual chaos.

🌐 **Live site:** https://martin-2bits.github.io

This README explains **how the site is built and how to recreate it step by step**,
including the external services it relies on (GitHub Pages, Vercel, Neon and Waline).

> The code itself (file names, ids, CSS classes and comments) is written in Spanish.

---

## Table of contents

1. [What the site includes](#1-what-the-site-includes)
2. [How it works (big picture)](#2-how-it-works-big-picture)
3. [Tools used](#3-tools-used)
4. [File structure](#4-file-structure)
5. [Step-by-step tutorial](#5-step-by-step-tutorial)
   - [5.1 Setting up the environment](#51-setting-up-the-environment)
   - [5.2 The entry screen](#52-the-entry-screen)
   - [5.3 The virtual desktop and its windows](#53-the-virtual-desktop-and-its-windows)
   - [5.4 Styles: variables, boxes and self-hosted fonts](#54-styles-variables-boxes-and-self-hosted-fonts)
   - [5.5 The music player](#55-the-music-player)
   - [5.6 The Paint app](#56-the-paint-app)
   - [5.7 Publishing the site on GitHub Pages](#57-publishing-the-site-on-github-pages)
   - [5.8 Comments on the essays with Waline (Vercel + Neon)](#58-comments-on-the-essays-with-waline-vercel--neon)
   - [5.9 The desktop chat](#59-the-desktop-chat)
   - [5.10 The Paint gallery (custom server on Vercel + Neon)](#510-the-paint-gallery-custom-server-on-vercel--neon)
6. [Day-to-day maintenance](#6-day-to-day-maintenance)
7. [Security and privacy](#7-security-and-privacy)
8. [Known issues and fixes](#8-known-issues-and-fixes)
9. [Credits and inspiration](#9-credits-and-inspiration)

---

## 1. What the site includes

| Part | File | What it does |
|---|---|---|
| **Entry screen** | `index.html` | Animated "WELCOME", a giant skull, GIFs in the corners and the `[ click here to enter ]` button. |
| **Virtual desktop** | `escritorio.html` | Animated wallpaper, pixel-art icons, windows that open, drag, minimize and close; a taskbar with a Start button and a clock. |
| **Welcome** | window `#v-bienvenida` | "Sticker"-style title, a greeting in Japanese, navigation, latest essays and the *album of the week*. |
| **About me / My socials** | windows `#v-sobre-mi`, `#v-redes` | Interests, status and links to Letterboxd, AOTY, Last.fm, Goodreads, MyAnimeList, Instagram and GitHub. |
| **Music player** | window `#v-reproductor` | Music that starts playing when entering the desktop. Tracks are anonymous ("SEÑAL_01", "SEÑAL_02"…). |
| **Paint** | window `#v-paint` | Drawing with pencil, eraser, colors and undo; drawings can be published to a **public gallery** and rated from **0.5 to 5 stars**. |
| **Chat** | window `#v-chat` | Guestbook: visitors leave messages (anonymous or with a name), published instantly. |
| **Friends ("Amigos")** | window `#v-amigos` | Classic 88x31 "website buttons" linking to friends' sites, plus a "Link me!" box with the code for others to link back to Martín. |
| **Essays ("reflexiones")** | folder `reflexiones/` | Martín's essays, each with comments and a view counter. |
| **Moderation panel** | `admin-galeria.html` | Password-protected page to approve or delete drawings. |

---

## 2. How it works (big picture)

The site itself is **static**: just HTML, CSS and JavaScript files that GitHub Pages serves
as they are. The parts that need to *store* things (comments, messages, drawings, votes)
talk to two small servers on Vercel, which in turn keep everything in a single Postgres
database on Neon.

```
           Visitor's browser
                  │
                  ▼
  ┌───────────────────────────────────┐
  │  GitHub Pages                     │   HTML + CSS + JS (no build step)
  │  martin-2bits.github.io           │
  └───────────────────────────────────┘
          │                      │
  comments and chat       drawings and votes
          ▼                      ▼
  ┌──────────────────┐   ┌──────────────────┐
  │ Vercel           │   │ Vercel           │
  │ martin-comments  │   │ martin-galeria   │
  │ (Waline server)  │   │ (servidor-galeria│
  └──────────────────┘   │  in this repo)   │
          │              └──────────────────┘
          │                      │
          ▼                      ▼
  ┌───────────────────────────────────┐
  │  Neon (Postgres)                  │
  │  wl_* tables      galeria_* tables│
  └───────────────────────────────────┘
```

---

## 3. Tools used

| Tool | Purpose | Cost |
|---|---|---|
| **Plain HTML + CSS + JavaScript** | The whole site. No frameworks, no libraries, no build step. | — |
| **VS Code** + **Live Server** extension | Editing and seeing changes instantly at `http://127.0.0.1:5500`. | Free |
| **Git + GitHub** | Version control and code hosting. | Free |
| **GitHub Pages** | Publishing the site at `https://<username>.github.io`. | Free |
| **Vercel** (Hobby plan) | Running the two small servers (Waline and the gallery) as *serverless functions*. | Free |
| **Neon** | Cloud Postgres database where everything is stored. | Free (0.5 GB) |
| **Waline** | Open-source comment system (client + server). | Free |
| **unpkg** | CDN that serves the Waline client (`@waline/client@v3`). | Free |
| **Google Fonts** | Source from which Share Tech Mono and DotGothic16 were *downloaded* (they are served from this repo). | Free (OFL license) |
| **Node.js** (optional) | Only used to syntax-check the `.js` files with `node --check`. | Free |

---

## 4. File structure

```
martin-2bits.github.io/
├── .nojekyll              ← empty file: tells GitHub Pages not to run Jekyll
├── index.html             ← entry screen
├── escritorio.html        ← virtual desktop: icons + every window
├── admin-galeria.html     ← drawing moderation panel
├── css/
│   └── style.css          ← ALL styles, in numbered sections
├── js/
│   ├── main.js            ← windows: open, close, minimize, drag; taskbar; clock
│   ├── reproductor.js     ← music player (track list at the top)
│   ├── paint.js           ← drawing on a <canvas>
│   ├── galeria.js         ← Paint tabs, publishing drawings, gallery and stars
│   ├── admin-galeria.js   ← moderation panel logic
│   ├── comments.js        ← comments (Waline) on the essays
│   ├── chat.js            ← chat / guestbook (Waline) on the desktop
│   ├── avatares-magos.js  ← swaps comment avatars for pixel-art wizards
│   ├── escoger-mago.js    ← "choose avatar" picker in the comment form
│   └── contador.js        ← retro hit counter (Waline page views)
├── servidor-galeria/      ← gallery server (deployed SEPARATELY, on Vercel)
│   ├── package.json
│   ├── tablas.sql
│   ├── LEEME.md           ← detailed server setup guide (in Spanish)
│   └── api/               ← each file = one /api/... endpoint
├── reflexiones/
│   ├── index.html         ← list of essays
│   └── primer-ensayo.html ← one essay (template for the next ones)
├── fonts/                 ← .ttf fonts + their OFL licenses
├── img/                   ← images, one subfolder per part of the site:
│   ├── entrada/           ←   entry screen GIFs
│   ├── escritorio/        ←   desktop background and decorations
│   ├── iconos/            ←   desktop / Start menu icons
│   ├── reproductor/       ←   player buttons
│   ├── portadas/          ←   track covers
│   ├── paint/             ←   Paint icons
│   ├── cursores/          ←   custom cursors
│   ├── bienvenida/        ←   album of the week cover
│   ├── reflexiones/       ←   essay background
│   ├── sitio/             ←   favicon and link preview image
│   ├── botones/           ←   88x31 "website buttons" of friends (Friends window) + Martín's own button
│   └── sin-usar/          ←   spare images, not used right now
├── mp3/                   ← player audio (track1.mp3, track2.mp3…)
└── referencias/           ← (local only, ignored by git) screenshots of the sites that inspired the design
```

---

## 5. Step-by-step tutorial

### 5.1 Setting up the environment

1. **Install VS Code** and, inside it, the **Live Server** extension (Extensions tab → search "Live Server" → Install).
2. **Create a GitHub account** and a public repository named exactly
   `<username>.github.io` (here, `martin-2bits.github.io`). That special name is what makes
   GitHub Pages publish it at the user's main address.
3. **Clone the repository** to the computer (with GitHub Desktop or `git clone`) and open
   the folder in VS Code.
4. Create an empty file called **`.nojekyll`** at the root. Without it, GitHub Pages tries
   to process the site with Jekyll and may ignore folders or files starting with `_`.
5. To preview: right-click an `.html` file → **Open with Live Server**. Every time a file is
   saved, the page reloads on its own.

> **File naming rule:** only letters, numbers, `-` and `_`. Spaces and apostrophes break
> URLs. Also, GitHub Pages is case-sensitive: `Clouds.png` and `clouds.png` are different
> files.

### 5.2 The entry screen

`index.html` is a centered page with:

- The `welcome.gif` title, a big skull (`skull.gif`) with an onomatopoeia GIF next to it,
  and a dripping blood GIF under the button.
- Two GIFs **fixed** to the bottom corners with `position: fixed` (they stay in place even
  when the page scrolls).
- The `[ click here to enter ]` button, which is actually a link to
  `escritorio.html?autoplay=1`. That `?autoplay=1` is a **URL parameter** the music player
  reads later to know it should start playing (see 5.5).

Trick used to "stick" one GIF to the right of another: the container gets
`position: relative` and the secondary GIF `position: absolute; left: 100%`, so it sits
exactly where the first one ends.

### 5.3 The virtual desktop and its windows

**HTML.** Every window follows the same structure:

```html
<section class="ventana" id="v-redes" hidden>
  <header class="ventana-barra">
    <span class="ventana-titulo">redes.exe</span>
    <span class="ventana-botones">
      <button class="btn-min">_</button>
      <button class="btn-cerrar">X</button>
    </span>
  </header>
  <div class="ventana-cuerpo"> …content… </div>
</section>
```

- The `hidden` attribute makes it start closed.
- Any element with `data-ventana="v-redes"` (an icon, a Start menu entry, a link inside
  another window) opens it.

**CSS.** Each window's initial position and width are set with **CSS variables**:

```css
.ventana   { position: absolute; left: var(--x); top: var(--y); width: var(--ancho); }
#v-redes   { --x: 320px; --y: 100px; --ancho: 420px; }
```

So moving a window only takes changing three numbers on one line.

**JavaScript (`js/main.js`).**

- **Event delegation:** instead of attaching a listener to every button, a single listener
  on the whole document checks whether the click landed on something with `data-ventana`.
  New windows can be added without touching the JavaScript.
- **Bring to front:** touching a window raises its `z-index`.
- **Dragging:** done with *pointer events* (`pointerdown`, `pointermove`, `pointerup`), which
  work the same with a mouse or a finger. Disabled on phones.
- **Taskbar:** a button is created for each open window; minimizing hides the window but
  keeps its button.
- **Clock:** `setInterval` updates the time every 10 seconds.
- **On load:** if the URL ends in `#v-something` (e.g. `escritorio.html#v-redes`) that
  window opens; otherwise the chat and the welcome window open.

**Wallpaper and decorations.** The background is an animated GIF; on top of it sit images
with the `.decoracion` class, placed with `position: absolute` and measured from the right
(`right`) so they don't cover the icons. On small screens (`@media (max-width: 700px)`) most
of them are hidden, windows take the full width and icons are laid out in rows.

### 5.4 Styles: variables, boxes and self-hosted fonts

`css/style.css` is split into numbered sections (variables, base, entry screen, desktop,
boxes, player, paint, essays, mobile).

- **Colors as variables** inside `:root` (`--acento` red, `--acento-2` light blue,
  `--acento-3` green, etc.). Changing a color in one place changes the whole site.
- **Classic Windows "chrome":** two-tone borders (light on top-left, dark on bottom-right)
  that create a raised 3D effect.
- **Reusable boxes** inspired by midnightarcade.net: `.marco`, `.caja`, `.tarjeta`,
  `.cita`, `.ticker`, `.divisor`, `.terminal`…
- **"Sticker" title:** white border, `box-shadow: 8px 8px 0 red` (solid offset shadow) and
  a black `text-shadow`.

**Self-hosted fonts with `@font-face`.** Instead of linking to Google Fonts (an external
service), the fonts were downloaded and stored in `fonts/`:

```css
@font-face {
  font-family: "Share Tech Mono";
  src: url("../fonts/ShareTechMono-Regular.ttf");
}
@font-face {
  font-family: "DotGothic16";
  src: url("../fonts/DotGothic16-subset.woff2") format("woff2");
  unicode-range: U+3000-30FF, U+4E00-9FFF, U+FF00-FFEF;   /* Japanese characters only */
}
```

The full DotGothic16 file weighs about 2 MB, but the site only shows a handful of Japanese
characters. So it was **subset** with [fontTools](https://github.com/fonttools/fonttools)
(a free Python tool, used only on the author's computer, not by the site), keeping just
those characters and saving them as compressed WOFF2 (about 2 KB):

```powershell
python -m pip install --user fonttools brotli
python -m fontTools.subset fonts\original\DotGothic16-Regular.ttf --text="うこそよアニメ！" --flavor=woff2 --layout-features="*" --output-file=fonts\DotGothic16-subset.woff2
```

When new Japanese text is added to the site, the command is run again with the new
characters included in `--text`.

`unicode-range` makes DotGothic16 apply **only** to Japanese characters (like `ようこそ！`)
while the rest of the text keeps the normal font. Both fonts are licensed under the
**SIL Open Font License**, which requires shipping the license text alongside the font
(the `OFL-*.txt` files).

### 5.5 The music player

`js/reproductor.js` starts with an editable list:

```js
const canciones = [
  { titulo: 'SEÑAL_01', archivo: 'mp3/track1.mp3', portada: 'img/portadas/portada1.jpg' },
  { titulo: 'SEÑAL_02', archivo: 'mp3/track2.mp3', portada: 'img/portadas/portada2.png' },
];
```

It uses an `<audio>` element and its events (`timeupdate` for the progress bar, `ended` to
move to the next track).

**Autoplay on entry.** At the end of the file the URL parameter is read:

```js
if (new URLSearchParams(location.search).get('autoplay') === '1') { … audio.play() … }
```

Browsers **block automatic sound** if the visitor hasn't interacted with the page yet.
That's why `audio.play()` returns a *promise*: if it fails, a notice is shown and the music
starts on the first click anywhere.

> **Copyright:** the site doesn't show song titles or artists, and the files have generic
> names. Even so, uploading copyrighted music to a public site carries some risk; the
> safest options are short clips or freely licensed music.

### 5.6 The Paint app

`js/paint.js` draws on a 560×340 `<canvas>` using its **2D context**:

- On `pointerdown` a stroke begins (`beginPath` + `moveTo`); on `pointermove` it continues
  (`lineTo` + `stroke`).
- Since the canvas may look smaller on screen than its internal size, the mouse position is
  scaled with a simple proportion using `getBoundingClientRect()`.
- The **eraser** is just a white pencil.
- **Undo:** before each stroke a "snapshot" of the canvas (`getImageData`) is saved in an
  array of up to 20 steps; undo restores it with `putImageData`.
- **Download PNG:** `canvas.toDataURL('image/png')` turns the drawing into text, which is
  downloaded through an invisible link.

**Publishing** drawings to a gallery is covered in section 5.10.

### 5.7 Publishing the site on GitHub Pages

1. *Commit* and *push* the files to the `main` branch.
2. On GitHub: repository → **Settings → Pages**.
3. Under **Source** choose **Deploy from a branch**, branch **`main`**, folder **`/ (root)`** → Save.
4. Wait 1–2 minutes and open `https://<username>.github.io`.

From then on, **every push updates the site** automatically.

### 5.8 Comments on the essays with Waline (Vercel + Neon)

[Waline](https://waline.js.org) is a comment system with two parts: a **client** (the
comment box shown on the page) and a **server** (which receives, stores and serves the
comments). GitHub Pages can't run servers, so the server lives on Vercel and the data on
Neon.

**a) Create the server on Vercel**

1. Create an account at [vercel.com](https://vercel.com) by signing in with GitHub.
2. Follow Waline's official Vercel guide
   ([waline.js.org → Get Started](https://waline.js.org/en/guide/get-started/)): the
   guide's **Deploy** button creates a new GitHub repository containing the Waline server
   (here it was named `martin-comments`) and deploys it to Vercel.
3. Result: a server at `https://martin-comments.vercel.app`.

**b) Create the database on Neon**

1. In Vercel, inside the project → **Storage** tab → create a **Neon** (Postgres) database.
   Vercel creates the [neon.tech](https://neon.tech) account and connects the database to
   the project, adding the `POSTGRES_*` variables automatically.
2. Open the Neon console → **SQL Editor**, paste the
   [`waline.pgsql`](https://github.com/walinejs/waline/blob/main/assets/waline.pgsql) file
   from Waline's official repository and press **Run**. This creates the `wl_comment`,
   `wl_counter` and `wl_users` tables.

**c) Environment variables on Vercel** (project → Settings → Environment Variables)

| Variable | Value | Purpose |
|---|---|---|
| `PG_SSL` | `true` | Neon requires an encrypted connection. |
| `SECURE_DOMAINS` | `martin-2bits.github.io,martin-comments.vercel.app` | Only these domains may use the server. |
| `COMMENT_AUDIT` | `false` (or not set) | `true` would hold every comment until approved; this site publishes them instantly and deletes unwanted ones afterwards. |
| `DISABLE_REGION`, `DISABLE_USERAGENT` | `true` | Don't show the commenter's location or browser. |

After changing variables, a **Deployments → ⋯ → Redeploy** is required.

**d) Admin account**

Go to `https://martin-comments.vercel.app/ui` and sign up: **the first registered user
becomes the administrator**. Comments are approved or deleted from that panel.

**e) Adding comments to a page**

```html
<head>
  <!-- Waline's stylesheet first, then our own, so ours wins -->
  <link rel="stylesheet" href="https://unpkg.com/@waline/client@v3/dist/waline.css">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  …
  <span class="waline-pageview-count"></span> views
  <div id="waline"></div>
  <script type="module" src="../js/comments.js"></script>
</body>
```

And in `js/comments.js`:

```js
import { init } from 'https://unpkg.com/@waline/client@v3/dist/waline.js';

init({
  el: '#waline',
  serverURL: 'https://martin-comments.vercel.app',
  lang: 'es',
  login: 'enable',      // comment with or without an account
  meta: ['nick'],       // only ask for a name…
  requiredMeta: [],     // …and make it optional (anonymous allowed)
  pageview: true,       // view counter
});
```

The widget's colors are adapted to the theme with CSS variables on `#waline`
(`--waline-theme-color`, `--waline-bg-color`, etc.).

> **Important:** Waline identifies each page by its URL. If a page is renamed or moved, its
> comments stop showing (they remain in the database).
> Also, on Live Server (`127.0.0.1`) comments can't be posted because that domain isn't in
> `SECURE_DOMAINS`: test them on the published site.

### 5.9 The desktop chat

The chat reuses **the same Waline server**, with no new setup. The trick is giving it a
made-up address through the `path` option, so its messages don't mix with those of any real
page:

```js
init({
  el: '#waline-chat',
  serverURL: 'https://martin-comments.vercel.app',
  path: '/libro-de-visitas',
  pageview: false,
  …
});
```

Messages are moderated in the same `/ui` panel, where they appear under `/libro-de-visitas`.
The `#v-chat` window opens automatically when entering the desktop.

**Wizard avatars.** Instead of Waline's default profile picture, every commenter (in the chat
and on the essays) gets one of twenty-four original pixel-art wizards (`img/comentarios/mago1.png` …
`mago24.png`, 24×24, shown at 48px with `image-rendering: pixelated`). The small module
`js/avatares-magos.js` uses a `MutationObserver` to notice when Waline draws comments and
swaps each avatar's `src`. Wizards are handed out in order of arrival, counting the chat and
the essays together: each new name takes the next wizard from 1 to 24 (and keeps it), while each
anonymous comment takes the next one from 24 down to 1; both loop. The order is worked out in
the browser from the full comment list of the pages in `PAGINAS`, so deleting a comment shifts
the turns after it. The first six comments, older than this rule, have their wizards fixed by hand.
Visitors can also pick a wizard themselves: `js/escoger-mago.js` adds a picker to the form and,
on submit, stores the choice in Waline's unused `link` field (a URL ending in `#magoN`). A picked
wizard takes no turn, and a named commenter keeps it from then on. The picker is hidden for
logged-in users, because Waline replaces their `link` with the one from their account.
The site owner has an exclusive animated wizard (`mago-admin.gif`): it is shown only on comments
that Waline's server marks as `type: 'administrator'`, so typing the owner's name is not enough.
On the server side, the `GRAVATAR_STR` environment variable of the Waline project points to
one of the wizards, so no avatar is requested from an external service.

**Retro hit counter.** Waline also counts page views. `js/contador.js` calls Waline's
`pageviewCount()` with a fixed path (`/escritorio`) and draws the number with ten pixel-art
digit images (`img/contador/0.png` … `9.png`), padded to seven "odometer" rollers. It only adds
a visit on the published domain (`update: location.hostname === 'martin-2bits.github.io'`),
so local testing doesn't inflate the count.

**Changelog window.** `#v-novedades` ("novedades.log") is a hand-written list of dated
updates, newest first: each change gets a new `<li><time>…</time> …</li>` at the top.

### 5.10 The Paint gallery (custom server on Vercel + Neon)

Waline is meant for text, not for storing images or star ratings. For that, a **very small
custom server** was written in the [`servidor-galeria/`](servidor-galeria/) folder of this
same repository, deployed on Vercel as a separate project (`martin-galeria`).

**How it works**

```
Visitor draws → "Publish"
     │  (fetch POST with the drawing encoded as PNG text)
     ▼
/api/dibujos  → checks it's a real PNG, under ~400 KB,
                and that this person hasn't sent more than 5 in the last hour
     │
     ▼
Neon: galeria_dibujos table, estado = 'aprobado' (published right away)
     │
     ▼
The Paint's "Gallery" tab shows it (/api/dibujos + /api/imagen?id=N)
     │
     ▼
Martín can delete any drawing later from admin-galeria.html (password-protected)
     │
     ▼
Visitor opens a drawing → clicks the stars → /api/votar (0.5 to 5)
     → Neon: galeria_votos table (one vote per person per drawing)
```

| Endpoint | Method | What it does |
|---|---|---|
| `/api/dibujos` | GET | List of approved drawings with average rating and vote count. |
| `/api/dibujos` | POST | Receives a new drawing (optional `autor` + `imagen`) and publishes it immediately. |
| `/api/imagen?id=N` | GET | Returns the PNG image of drawing N (only if approved). |
| `/api/votar` | POST | Stores a rating from 0.5 to 5; if the person already voted, it's replaced. |
| `/api/admin` | GET / POST | Lists everything and approves/deletes. Requires the admin password. |

Each file inside `api/` automatically becomes an endpoint: that's a **serverless
function** (Vercel runs it only when someone requests it). They connect to Neon with the
`@neondatabase/serverless` library, which Vercel installs on its own thanks to
`package.json`. It's the project's only dependency and only the server uses it; the site
still has no build step.

**Setup (summary)** — the detailed guide, explaining exactly what to click, is in
[`servidor-galeria/LEEME.md`](servidor-galeria/LEEME.md) (in Spanish):

1. **Neon → SQL Editor:** paste `servidor-galeria/tablas.sql` and press **Run**. It creates
   `galeria_dibujos` and `galeria_votos` in the same database as Waline (the `galeria_`
   prefix keeps them apart from the `wl_` tables). Clearing old text from the editor does
   **not** delete any tables: only what's written when pressing Run gets executed.
2. **Push** the code to GitHub.
3. **Vercel → Create New → Project →** import the `martin-2bits.github.io` repository:
   - Project Name: `martin-galeria`
   - Root Directory: `servidor-galeria` (so Vercel ignores the rest of the site)
   - Application Preset: **Other**
   - **Deploy**
4. **Storage →** connect the existing Neon database to the new project (this creates
   `DATABASE_URL` / `POSTGRES_URL`). The **Production** environment is enough (Preview is
   optional; Development is only for running the server locally with `vercel dev`).
5. **Settings → Environment Variables**, type *Secret*:
   - `ADMIN_PASSWORD`: a long, made-up password for the moderation panel.
   - `IP_SALT`: a long random string (never change it afterwards).
6. **Deployments → ⋯ → Redeploy.**
7. Test `https://martin-galeria.vercel.app/api/dibujos`: if it returns `[]`, it works.

**Half-star ratings.** The widget is two rows of `★★★★★` stacked on top of each other: a
gray one underneath and a yellow one on top with `overflow: hidden`. The yellow row is
clipped with `width`: a rating of 3.5 equals `width: 70%`. The rating is computed from the
mouse position: `Math.ceil(fraction × 10) / 2`, which yields 0.5, 1, 1.5… up to 5.

---

## 6. Day-to-day maintenance

| Task | How |
|---|---|
| **New essay** | Copy `reflexiones/primer-ensayo.html`, change the title and text, and add an `<li>` with the link in `reflexiones/index.html` **and** in the `#v-reflexiones` window of `escritorio.html`. Also add its path to `PAGINAS` in `js/avatares-magos.js`. |
| **Album of the week** | Replace `img/bienvenida/album-semana.webp` and update the `<h3>` and `<p class="album-artista">` in the Welcome window. (Done by hand: Last.fm's API now requires a Pro account.) |
| **Add a song** | Upload `mp3/trackN.mp3` and its cover, and add an object to the `canciones` list in `js/reproductor.js`. |
| **New window** | Copy a `<section class="ventana">`, give it a new `id="v-…"`, add its `#v-… { --x; --y; --ancho }` rule to the CSS and an icon with `data-ventana="v-…"`. If a window is renamed, also update every `data-ventana` that opens it. |
| **Add a friend's button** | Save the 88x31 image in `img/botones/`, then copy the template comment inside the `#v-amigos` window of `escritorio.html` into the `<ul class="botones-amigos">` list, changing the link, image and name. |
| **Moderate comments and chat** | https://martin-comments.vercel.app/ui |
| **Moderate drawings** | https://martin-2bits.github.io/admin-galeria.html |
| **See server errors** | Vercel → project → **Logs**. |

---

## 7. Security and privacy

- **No secrets live in the repository** (it's public). Passwords and the database
  connection string exist only in Vercel's environment variables.
- **Publish first, moderate after:** comments, chat messages and drawings appear instantly;
  the admin panels (`/ui` for Waline, `admin-galeria.html` for drawings) can delete any of
  them at any time. Waline's built-in spam filter and the gallery's 5-per-hour limit stay on.
- **IP addresses are not stored.** The gallery stores a *fingerprint*: a SHA-256 hash of the
  IP mixed with a secret salt (`IP_SALT`). It's used to limit spam and repeated votes, but
  the original IP can't be recovered from it.
- **CORS:** the gallery server only accepts requests from `martin-2bits.github.io` and from
  Live Server.
- **Against code injection:** visitor-provided names are inserted with `textContent`
  (never `innerHTML`), and database queries use parameters (*tagged templates*), never
  concatenated strings.
- The admin password is compared with `timingSafeEqual`, which leaks no hints through how
  long the comparison takes.
- `admin-galeria.html` includes `<meta name="robots" content="noindex">` so search engines
  don't list it. Even if someone finds it, the server returns nothing without the password.

---

## 8. Known issues and fixes

| Symptom | Cause / fix |
|---|---|
| Music doesn't play on entry | The browser blocked autoplay. It starts on the first click. |
| Comments or chat can't be posted on Live Server | Expected: `127.0.0.1` isn't in `SECURE_DOMAINS`. Test on the published site. |
| An image shows locally but not on the published site | Different capitalization in the file name (`Clouds.png` ≠ `clouds.png`) or spaces in the name. |
| `/api/dibujos` returns `{"error":"Error del servidor."}` | The Neon database isn't connected to the project or `tablas.sql` wasn't run. Check Vercel → Logs. |
| `/api/dibujos` returns 404 | The project's Root Directory on Vercel isn't `servidor-galeria`. |
| The admin panel says "Contraseña incorrecta." (wrong password) | Check for stray spaces when pasting. If it was lost, set a new `ADMIN_PASSWORD` on Vercel and Redeploy. |
| A change on Vercel has no effect | Environment variables only apply after a **Redeploy**. |
| Your own star rating shows empty although your vote counted | Each address (`127.0.0.1`, `localhost`, the published site) keeps its own `localStorage`; the vote itself is stored on the server. |

---

## 9. Credits and inspiration

**Sites that inspired the design** (ideas were taken, not code):

- [trickortreatsimulator.neocities.org](https://trickortreatsimulator.neocities.org) — entry screen.
- [whoishohokam.neocities.org](https://whoishohokam.neocities.org) — desktop with icons, windows and taskbar.
- [fungi-genesis.neocities.org](https://fungi-genesis.neocities.org/Main) — music player and paint.
- [midnightarcade.net](https://midnightarcade.net) — box layout inside the windows.

**Resources:**

- Animated desktop wallpaper (`fondo.webp`): artwork by **©DiZama**.
- **Share Tech Mono** and **DotGothic16** fonts, from Google Fonts, under the
  [SIL Open Font License](https://openfontlicense.org) (licenses included in `fonts/`).
- [Waline](https://waline.js.org) — open-source comment system (GPL-2.0 license).
- Decorative GIFs and images are material found online and belong to their respective
  authors.
