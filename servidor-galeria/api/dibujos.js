// =====================================================================
// /api/dibujos
//   GET  → lista de dibujos APROBADOS, con promedio de estrellas y nº de votos
//   POST → recibe un dibujo nuevo { autor, imagen }; se publica al tiro ("aprobado").
//          Martín puede borrarlo después desde admin-galeria.html.
// =====================================================================

import { sql, prepararCors, huellaIP } from './_comun.js';

const MAX_LARGO_IMAGEN = 400000;   // ~400 KB de texto: de sobra para un dibujo de 560x340
const MAX_POR_HORA = 5;            // dibujos por persona por hora (anti-spam)
const FIRMA_PNG = '89504e470d0a1a0a';  // los primeros 8 bytes de todo archivo PNG

export default async function handler(req, res) {
  if (prepararCors(req, res)) return;

  try {
    // ---------- Listar ----------
    if (req.method === 'GET') {
      const filas = await sql`
        SELECT d.id, d.autor, d.creado,
               COALESCE(ROUND(AVG(v.valor), 1), 0) AS promedio,
               COUNT(v.valor)::int AS votos
        FROM galeria_dibujos d
        LEFT JOIN galeria_votos v ON v.dibujo_id = d.id
        WHERE d.estado = 'aprobado'
        GROUP BY d.id
        ORDER BY d.creado DESC
        LIMIT 100`;
      return res.status(200).json(filas);
    }

    // ---------- Publicar ----------
    if (req.method === 'POST') {
      const { autor, imagen } = req.body || {};

      // La imagen llega como texto "data:image/png;base64,....."
      if (typeof imagen !== 'string' || !imagen.startsWith('data:image/png;base64,')) {
        return res.status(400).json({ error: 'El dibujo no llegó bien.' });
      }
      if (imagen.length > MAX_LARGO_IMAGEN) {
        return res.status(413).json({ error: 'El dibujo es demasiado pesado.' });
      }
      const bytes = Buffer.from(imagen.split(',')[1], 'base64');
      if (bytes.subarray(0, 8).toString('hex') !== FIRMA_PNG) {
        return res.status(400).json({ error: 'El dibujo no es una imagen PNG.' });
      }

      // Nombre opcional: máximo 30 letras; vacío = anónimo (null)
      const nombre = typeof autor === 'string' ? autor.trim().slice(0, 30) : '';
      const huella = huellaIP(req);

      const [{ recientes }] = await sql`
        SELECT COUNT(*)::int AS recientes FROM galeria_dibujos
        WHERE ip_hash = ${huella} AND creado > now() - interval '1 hour'`;
      if (recientes >= MAX_POR_HORA) {
        return res.status(429).json({ error: 'Muchos dibujos seguidos. Intenta en una hora.' });
      }

      // estado 'aprobado' = se ve en la galería de inmediato, sin moderación previa.
      // (Para volver a moderar antes de publicar, cambiar a 'pendiente'.)
      await sql`
        INSERT INTO galeria_dibujos (autor, imagen, ip_hash, estado)
        VALUES (${nombre || null}, ${imagen}, ${huella}, 'aprobado')`;
      return res.status(201).json({ ok: true });
    }

    return res.status(405).json({ error: 'Método no permitido.' });
  } catch (error) {
    console.error(error);   // se ve en Vercel → tu proyecto → Logs
    return res.status(500).json({ error: 'Error del servidor.' });
  }
}
