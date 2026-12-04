# Servidor de la galería del Paint — guía de configuración

Esta carpeta es un **mini servidor** que guarda los dibujos del Paint y las
calificaciones con estrellas. Vive en el mismo repositorio que la página, pero
se publica **aparte** en Vercel (como proyecto `martin-galeria`), usando la
**misma base de datos Neon** de los comentarios (`martin-comments-db`), en
tablas nuevas que empiezan con `galeria_`.

```
servidor-galeria/
├── package.json     ← le dice a Vercel qué librería instalar (@neondatabase/serverless)
├── tablas.sql       ← crea las tablas (se pega UNA vez en Neon)
├── LEEME.md         ← esta guía
└── api/             ← cada archivo = una dirección https://martin-galeria.vercel.app/api/...
    ├── _comun.js    ← herramientas compartidas (no es dirección: empieza con "_")
    ├── dibujos.js   ← GET lista aprobados · POST envía un dibujo nuevo
    ├── imagen.js    ← GET ?id=N devuelve el PNG de un dibujo aprobado
    ├── votar.js     ← POST calificación de 0.5 a 5
    └── admin.js     ← aprobar / borrar (pide contraseña)
```

En la página:
- `js/galeria.js` → pestañas, publicar y galería con estrellas (ventana Paint).
- `admin-galeria.html` + `js/admin-galeria.js` → tu panel para moderar.
- `js/chat.js` → el chat del escritorio. **No usa este servidor**: usa Waline
  (el mismo de las reflexiones), así que no necesita configuración nueva.

---

## Paso 1 — Crear las tablas en Neon (5 min)

1. Entra a https://console.neon.tech e inicia sesión.
2. Abre el proyecto donde está **`martin-comments-db`**.
3. En el menú de la izquierda, entra a **SQL Editor**.
4. Arriba, revisa que la base de datos elegida sea la misma de Waline
   (normalmente se llama `neondb`; es donde ya están las tablas `wl_comment`, `wl_users`…).
   Si tienes dudas: en **Tables** deberías ver las tablas `wl_...`.
5. Abre el archivo `servidor-galeria/tablas.sql` en VS Code, copia **todo** y
   pégalo en el SQL Editor.
6. Aprieta **Run**. Debe decir algo como *"Statement executed successfully"*.
7. Comprueba: en **Tables** ahora aparecen `galeria_dibujos` y `galeria_votos`.

> Si lo corres dos veces no pasa nada: `CREATE TABLE IF NOT EXISTS` no las duplica.

## Paso 2 — Subir los archivos a GitHub (lo haces tú)

Haz commit y push de todo como siempre. Vercel lee el código desde GitHub,
así que este paso tiene que ir **antes** del paso 3.

## Paso 3 — Crear el proyecto en Vercel (10 min)

1. Entra a https://vercel.com (cuenta **martin-2bits**).
2. Arriba a la derecha: **Add New… → Project**.
3. En *Import Git Repository*, busca **`martin-2bits.github.io`** y aprieta **Import**.
   - Si no aparece: **Adjust GitHub App Permissions** y dale acceso a ese repositorio.
4. En la pantalla de configuración:
   - **Project Name**: `martin-galeria` ← importante, de aquí sale la dirección.
   - **Framework Preset**: **Other**.
   - **Root Directory**: aprieta **Edit**, elige la carpeta **`servidor-galeria`** y
     **Continue**. (Así Vercel solo mira esta carpeta y no el resto de la página).
   - *Build and Output Settings* y *Environment Variables*: **no toques nada** por ahora.
5. Aprieta **Deploy**. Espera ~1 minuto.
   - El primer deploy puede funcionar o fallar al usar la base: es normal, aún
     no le hemos dado la dirección de la base (paso 4).
6. Anota la dirección que te da Vercel. Debería ser **`https://martin-galeria.vercel.app`**.
   - Si es otra (ej. `martin-galeria-abc123.vercel.app`) dímelo, o cámbiala tú en la
     constante `API` al inicio de `js/galeria.js` **y** de `js/admin-galeria.js`.

## Paso 4 — Conectar la base de datos Neon al proyecto (5 min)

1. Dentro del proyecto `martin-galeria` en Vercel, ve a la pestaña **Storage**.
2. Deberías ver `martin-comments-db` en la lista (la creaste para Waline).
   Aprieta **Connect** (o **Connect Project**) a su lado.
3. En la ventanita:
   - Elige el proyecto **`martin-galeria`**.
   - Deja marcados los entornos (*Development, Preview, Production*).
   - Si pide un **prefijo** para las variables, déjalo **vacío** (o `POSTGRES`, que es el
     de por defecto). El código busca `DATABASE_URL` o `POSTGRES_URL`.
4. **Connect**.
5. Comprueba: **Settings → Environment Variables** debe mostrar `DATABASE_URL` y/o
   `POSTGRES_URL` (y otras `PG...`).

**Plan B** (si no aparece la base en Storage):
1. En Neon: **Dashboard → Connect** (botón arriba), copia la *connection string*
   (empieza con `postgresql://...`). **Es secreta: no la pegues en ningún archivo.**
2. En Vercel: **Settings → Environment Variables → Add**:
   Key `DATABASE_URL`, Value = la cadena copiada, todos los entornos → **Save**.

## Paso 5 — Variables secretas propias (3 min)

En **Settings → Environment Variables → Add new**, agrega estas dos
(marca los tres entornos en cada una):

| Key              | Value                                                         | Para qué |
|------------------|---------------------------------------------------------------|----------|
| `ADMIN_PASSWORD` | una contraseña larga inventada (20+ letras/números), distinta a todas las tuyas | entrar al panel de moderación |
| `IP_SALT`        | un texto random largo (aprieta teclas al azar, 30+ caracteres) | "sal" para que la huella de IP no se pueda revertir |

- Guarda `ADMIN_PASSWORD` en tu gestor de contraseñas: la necesitarás para moderar.
- Estas variables viven **solo en Vercel**. Nunca van en el código (el repo es público).
- No cambies `IP_SALT` después: si cambia, todos "se vuelven personas nuevas" y
  podrían votar otra vez.

## Paso 6 — Redeploy (1 min)

Las variables nuevas solo se aplican en un deploy nuevo:
1. Pestaña **Deployments**.
2. En el deploy de más arriba, los tres puntos **⋯ → Redeploy → Redeploy**.

## Paso 7 — Probar que el servidor funciona

Abre en el navegador: **https://martin-galeria.vercel.app/api/dibujos**

- Si ves `[]` → ✅ todo bien (lista vacía: aún no hay dibujos aprobados).
- Si ves `{"error":"Error del servidor."}` → revisa la conexión a la base (paso 4)
  y que corriste `tablas.sql` (paso 1). El detalle del error está en Vercel →
  proyecto → **Logs**.
- Si ves `404` → revisa que el Root Directory sea `servidor-galeria` (Settings → General).
- La dirección principal `https://martin-galeria.vercel.app/` sin `/api/...` da 404:
  es normal, este proyecto no tiene página.

## Paso 8 — Probar en tu computador (Live Server)

1. Abre `escritorio.html` con Live Server (`127.0.0.1:5500`).
2. Paint → dibuja algo → nombre opcional → **Publicar en la galería**.
   Debe decir *"¡Publicado! Míralo en la pestaña Galería"*.
3. Pestaña **Galería** → aparece al tiro. Ábrelo y califícalo.
4. Abre `http://127.0.0.1:5500/admin-galeria.html`, escribe tu `ADMIN_PASSWORD` →
   **Entrar**. Ahí ves todos los dibujos y puedes **✖ Borrar** el que quieras.

> El **chat** NO carga en Live Server (igual que los comentarios de las reflexiones:
> `127.0.0.1` no está en `SECURE_DOMAINS`). Se prueba en la página publicada.

## Paso 9 — Moderar (el día a día)

- **Dibujos**: https://martin-2bits.github.io/admin-galeria.html → contraseña →
  Borrar. Borrar es definitivo (también borra sus votos). Desde dic. 2026 los dibujos se
  publican sin esperar aprobación; los que quedaron "pendientes" de antes siguen
  teniendo el botón Aprobar.
- **Mensajes del chat**: https://martin-comments.vercel.app/ui (el mismo panel de
  los comentarios). Aparecen con la dirección `/libro-de-visitas`.

---

## Límites y seguridad (ya incluidos)

- Cada dibujo se publica **al tiro** (estado `aprobado`). Para volver a moderar antes de
  publicar, cambiar `'aprobado'` por `'pendiente'` en el INSERT de `api/dibujos.js`.
- Máximo **5 dibujos por hora** por persona y ~400 KB por dibujo.
- El servidor revisa que lo enviado sea de verdad un PNG.
- **Un voto por persona por dibujo** (si vuelve a votar, se cambia su nota). Se
  reconoce a la persona por una *huella* (hash de su IP + `IP_SALT`); la IP real no se
  guarda. Alguien con VPN podría votar más de una vez: para una página de ocio basta.
- Solo `martin-2bits.github.io` y Live Server pueden usar el servidor desde el navegador (CORS).
- Plan gratis de Neon: 0.5 GB. Un dibujo pesa ~10–50 KB → caben miles.

## Si algún día cambias algo

- **Otra dirección de Vercel** → cambiar `API` en `js/galeria.js` y `js/admin-galeria.js`.
- **Dominio propio** → agregarlo a `ORIGENES_PERMITIDOS` en `api/_comun.js` (y en
  `SECURE_DOMAINS` de Waline para el chat).
- **Cada push** a GitHub vuelve a publicar este servidor en Vercel automáticamente
  (además de la página en GitHub Pages). No hace falta hacer nada.
