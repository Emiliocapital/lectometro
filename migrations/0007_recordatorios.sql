-- Recordatorios personalizados (notificaciones push)
ALTER TABLE usuarios ADD COLUMN recordatorios TEXT;
CREATE TABLE IF NOT EXISTS suscripciones (
  endpoint TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sus_user ON suscripciones(user_id);
CREATE TABLE IF NOT EXISTS avisos (
  user_id TEXT NOT NULL,
  dia TEXT NOT NULL,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  cuerpo TEXT NOT NULL,
  url TEXT NOT NULL,
  creado INTEGER NOT NULL,
  PRIMARY KEY (user_id, dia)
);
CREATE INDEX IF NOT EXISTS idx_avisos_t ON avisos(creado);
-- Claves propias de la app (se generan solas la primera vez)
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
