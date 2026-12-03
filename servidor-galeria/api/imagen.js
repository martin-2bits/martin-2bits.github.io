// =====================================================================
// /api/imagen?id=5
//   GET → la imagen PNG del dibujo 5, solo si está APROBADO.
//   Así la galería puede usar <img src=".../api/imagen?id=5"> directamente.
// =====================================================================

import { sql } from './_comun.js';

export default async function handler(req, res) {
  try {
    const id = Number(req.query.id);
    if (!Number.isInteger(id)) return res.status(400).send('id inválido');

    const filas = await sql`
      SELECT imagen FROM galeria_dibujos
      WHERE id = ${id} AND estado = 'aprobado'`;
    if (filas.length === 0) return res.status(404).send('No encontrado');

    // Quitamos el "data:image/png;base64," y convertimos el texto a bytes
    const bytes = Buffer.from(filas[0].imagen.split(',')[1], 'base64');

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');   // el navegador la guarda 1 hora
    return res.status(200).send(bytes);
  } catch (error) {
    console.error(error);
    return res.status(500).send('Error del servidor');
  }
}
