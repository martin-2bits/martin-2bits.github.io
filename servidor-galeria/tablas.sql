-- =====================================================================
-- tablas.sql — crea las tablas de la galería del Paint.
-- Se pega UNA vez en Neon → SQL Editor → Run.
-- Usan el prefijo "galeria_" para no mezclarse con las de Waline ("wl_").
-- =====================================================================

-- Cada dibujo enviado
CREATE TABLE IF NOT EXISTS galeria_dibujos (
  id      SERIAL PRIMARY KEY,                          -- número automático: 1, 2, 3...
  autor   VARCHAR(30),                                 -- nombre opcional (NULL = anónimo)
  imagen  TEXT NOT NULL,                               -- el PNG como texto (data URL)
  estado  VARCHAR(10) NOT NULL DEFAULT 'pendiente'     -- 'pendiente' o 'aprobado'
          CHECK (estado IN ('pendiente', 'aprobado')),
  ip_hash VARCHAR(64) NOT NULL,                        -- huella anónima (no es la IP real)
  creado  TIMESTAMPTZ NOT NULL DEFAULT now()           -- fecha y hora de envío
);

-- Cada calificación: una por persona por dibujo
CREATE TABLE IF NOT EXISTS galeria_votos (
  dibujo_id INTEGER NOT NULL REFERENCES galeria_dibujos(id) ON DELETE CASCADE,
  votante   VARCHAR(64) NOT NULL,                      -- huella anónima de quien votó
  valor     NUMERIC(2,1) NOT NULL CHECK (valor >= 0.5 AND valor <= 5),
  PRIMARY KEY (dibujo_id, votante)
);
