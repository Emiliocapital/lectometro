-- Historial de metas diarias (JSON [["AAAA-MM-DD", minutos], ...]): cada día se juzga con la meta que tenía ese día
ALTER TABLE usuarios ADD COLUMN metas TEXT;
