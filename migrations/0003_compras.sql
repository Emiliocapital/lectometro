CREATE TABLE IF NOT EXISTS compras (
  user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  creado INTEGER NOT NULL,
  comprado INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, book_id)
);
