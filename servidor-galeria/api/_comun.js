// =====================================================================
// _comun.js — herramientas que usan todas las funciones del servidor.
// Como el nombre empieza con "_", Vercel NO lo publica como dirección:
// solo sirve para que los otros archivos lo importen.
// =====================================================================

import { neon } from '@neondatabase/serverless';
import { createHash, timingSafeEqual } from 'node:crypto';

// Conexión a la base de datos Neon. La dirección (con usuario y clave) la pone
// Vercel como variable de entorno al conectar la base: nunca va escrita aquí.
export const sql = neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);

// Páginas que tienen permiso para hablar con este servidor (CORS).
// 127.0.0.1:5500 es Live Server, para poder probar en tu computador.
const ORIGENES_PERMITIDOS = [
  'https://martin-2bits.github.io',
  'http://127.0.0.1:5500',
  'http://localhost:5500',
];

// Agrega los permisos CORS a la respuesta. Devuelve true si la petición era
// solo una "pregunta previa" del navegador (OPTIONS) y ya quedó respondida.
export function prepararCors(req, res) {
  const origen = req.headers.origin;
  if (ORIGENES_PERMITIDOS.includes(origen)) {
    res.setHeader('Access-Control-Allow-Origin', origen);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

// "Huella" anónima de quien hace la petición: un hash de su IP mezclada con una
// sal secreta. Sirve para limitar spam y votos repetidos SIN guardar la IP real.
export function huellaIP(req) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconocida';
  return createHash('sha256').update(ip + (process.env.IP_SALT || '')).digest('hex');
}

// ¿La petición trae la contraseña de administrador correcta?
// Se envía en el encabezado "Authorization: Bearer <contraseña>".
// timingSafeEqual compara sin dar pistas por el tiempo que tarda.
export function esAdmin(req) {
  const clave = process.env.ADMIN_PASSWORD;
  const enviada = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!clave || !enviada) return false;

  const a = Buffer.from(clave);
  const b = Buffer.from(enviada);
  return a.length === b.length && timingSafeEqual(a, b);
}
