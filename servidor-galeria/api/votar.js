// =====================================================================
// /api/votar
//   POST { id, valor } → guarda la calificación (0.5 a 5, de 0.5 en 0.5).
//   Cada persona tiene UN voto por dibujo: si vuelve a votar, se reemplaza.
//   Responde el nuevo promedio y la cantidad de votos.
// =====================================================================

import { sql, prepararCors, huellaIP } from './_comun.js';

export default async function handler(req, res) {
  if (prepararCors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' });

  try {
    const id = Number(req.body?.id);
    const valor = Number(req.body?.valor);

    // valor * 2 debe ser entero (0.5, 1, 1.5 ...) y estar entre 1 y 10
    if (!Number.isInteger(id) || !Number.isInteger(valor * 2) || valor < 0.5 || valor > 5) {
      return res.status(400).json({ error: 'Calificación inválida.' });
    }

    const existe = await sql`
      SELECT 1 FROM galeria_dibujos WHERE id = ${id} AND estado = 'aprobado'`;
    if (existe.length === 0) return res.status(404).json({ error: 'Ese dibujo no existe.' });

    // ON CONFLICT: si esta persona ya había votado este dibujo, se actualiza su voto
    await sql`
      INSERT INTO galeria_votos (dibujo_id, votante, valor)
      VALUES (${id}, ${huellaIP(req)}, ${valor})
      ON CONFLICT (dibujo_id, votante) DO UPDATE SET valor = EXCLUDED.valor`;

    const [resumen] = await sql`
      SELECT COALESCE(ROUND(AVG(valor), 1), 0) AS promedio, COUNT(*)::int AS votos
      FROM galeria_votos WHERE dibujo_id = ${id}`;
    return res.status(200).json(resumen);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error del servidor.' });
  }
}
