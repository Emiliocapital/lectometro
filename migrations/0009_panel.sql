-- Panel de quien administra: uso de la app, nunca lecturas, notas ni mensajes. No se guarda la dirección IP.
ALTER TABLE usuarios ADD COLUMN admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE usuarios ADD COLUMN visto INTEGER;
CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  t INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  user_id TEXT,
  pais TEXT,
  disp TEXT,
  ref TEXT
);
CREATE INDEX IF NOT EXISTS idx_eventos_t ON eventos(t);
CREATE INDEX IF NOT EXISTS idx_eventos_u ON eventos(user_id, t);
-- Visitas sin cuenta: solo sumas por día
CREATE TABLE IF NOT EXISTS conteos (
  dia TEXT NOT NULL,
  clave TEXT NOT NULL,
  valor TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (dia, clave, valor)
);
