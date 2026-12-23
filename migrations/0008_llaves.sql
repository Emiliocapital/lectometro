-- Llaves de solo lectura para los widgets de la app nativa (se guarda la huella, no la llave)
CREATE TABLE IF NOT EXISTS llaves (
  hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  nombre TEXT NOT NULL,
  creado INTEGER NOT NULL,
  usado INTEGER
);
CREATE INDEX IF NOT EXISTS idx_llaves_user ON llaves(user_id);
