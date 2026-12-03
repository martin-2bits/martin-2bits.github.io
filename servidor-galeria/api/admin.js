// =====================================================================
// /api/admin  (solo con tu contraseña: encabezado "Authorization: Bearer ...")
//   GET  → TODOS los dibujos (pendientes primero), con su imagen
//   POST { accion: 'aprobar' | 'borrar', id }
// =====================================================================

import { sql, prepararCors, esAdmin } from './_comun.js';

export default async function handler(req, res) {
  if (prepararCors(req, res)) return;
  if (!esAdmin(req)) return res.status(401).json({ error: 'Contraseña incorrecta.' });

  try {
    if (req.method === 'GET') {
      const filas = await sql`
        SELECT d.id, d.autor, d.imagen, d.estado, d.creado,
               COALESCE(ROUND(AVG(v.valor), 1), 0) AS promedio,
               COUNT(v.valor)::int AS votos
        FROM galeria_dibujos d
        LEFT JOIN galeria_votos v ON v.dibujo_id = d.id
        GROUP BY d.id
        ORDER BY (d.estado = 'pendiente') DESC, d.creado DESC
        LIMIT 200`;
      return res.status(200).json(filas);
    }

    if (req.method === 'POST') {
      const id = Number(req.body?.id);
      const accion = req.body?.accion;
      if (!Number.isInteger(id)) return res.status(400).json({ error: 'id inválido.' });

      if (accion === 'aprobar') {
        await sql`UPDATE galeria_dibujos SET estado = 'aprobado' WHERE id = ${id}`;
      } else if (accion === 'borrar') {
        // Sus votos se borran solos (ON DELETE CASCADE en tablas.sql)
        await sql`DELETE FROM galeria_dibujos WHERE id = ${id}`;
      } else {
        return res.status(400).json({ error: 'Acción desconocida.' });
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Método no permitido.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error del servidor.' });
  }
}
