-- Bajas definitivas: evidencias de un reporte y señales (siempre cifradas) para que no vuelva quien fue dado de baja
ALTER TABLE usuarios ADD COLUMN baja INTEGER;
CREATE TABLE evidencias (id TEXT PRIMARY KEY, incidente TEXT NOT NULL, mime TEXT NOT NULL, datos TEXT NOT NULL, creado INTEGER NOT NULL);
CREATE INDEX idx_evi ON evidencias(incidente);
CREATE TABLE senales (user_id TEXT NOT NULL, tipo TEXT NOT NULL, hash TEXT NOT NULL, visto INTEGER NOT NULL, PRIMARY KEY (user_id, tipo, hash));
CREATE INDEX idx_sen_v ON senales(visto);
CREATE TABLE vetos (tipo TEXT NOT NULL, hash TEXT NOT NULL, user_id TEXT NOT NULL, creado INTEGER NOT NULL, PRIMARY KEY (tipo, hash, user_id));
