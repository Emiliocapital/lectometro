-- Lectómetro: esquema inicial
CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  rec_hash TEXT,
  nombre TEXT NOT NULL,
  usuario TEXT NOT NULL UNIQUE,
  edad INTEGER NOT NULL,
  titular TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  ciudad TEXT DEFAULT '',
  privacidad TEXT NOT NULL DEFAULT 'amistades',
  en_liga INTEGER NOT NULL DEFAULT 1,
  meta_diaria INTEGER NOT NULL DEFAULT 20,
  avatar TEXT,
  creado INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sesiones_login (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  creado INTEGER NOT NULL,
  expira INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_user ON sesiones_login(user_id);
CREATE TABLE IF NOT EXISTS intentos (
  clave TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  desde INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS libros (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  autor TEXT NOT NULL,
  editorial TEXT DEFAULT '',
  edicion TEXT DEFAULT '',
  paginas INTEGER NOT NULL,
  isbn TEXT DEFAULT '',
  idioma TEXT DEFAULT '',
  genero TEXT DEFAULT '',
  ppp INTEGER NOT NULL DEFAULT 250,
  portada TEXT DEFAULT '',
  titulo_original TEXT DEFAULT '',
  ol_work TEXT DEFAULT '',
  ol_edition TEXT DEFAULT '',
  fuente TEXT DEFAULT '',
  creado_por TEXT,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_libros_isbn ON libros(isbn);
CREATE INDEX IF NOT EXISTS idx_libros_ed ON libros(ol_edition);
CREATE TABLE IF NOT EXISTS portadas (
  id TEXT PRIMARY KEY,
  datos TEXT NOT NULL,
  creado_por TEXT,
  creado INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS estantes (
  user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  estado TEXT NOT NULL,
  pag INTEGER NOT NULL DEFAULT 0,
  ini INTEGER,
  fin INTEGER,
  PRIMARY KEY (user_id, book_id)
);
CREATE TABLE IF NOT EXISTS lecturas (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  i INTEGER NOT NULL,
  s INTEGER NOT NULL,
  p0 INTEGER NOT NULL,
  p1 INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lect_user ON lecturas(user_id, i);
CREATE TABLE IF NOT EXISTS activas (
  user_id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  i INTEGER NOT NULL,
  desde INTEGER,
  acum REAL NOT NULL DEFAULT 0,
  corriendo INTEGER NOT NULL DEFAULT 1,
  p0 INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS notas (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  t TEXT NOT NULL,
  pag INTEGER,
  imp INTEGER NOT NULL DEFAULT 0,
  f INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notas ON notas(user_id, book_id);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  book_id TEXT,
  tipo TEXT NOT NULL,
  texto TEXT DEFAULT '',
  estrellas INTEGER,
  datos TEXT,
  visibilidad TEXT NOT NULL,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_t ON posts(creado);
CREATE INDEX IF NOT EXISTS idx_posts_u ON posts(user_id, creado);
CREATE INDEX IF NOT EXISTS idx_posts_b ON posts(book_id);
CREATE TABLE IF NOT EXISTS comentarios (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  texto TEXT NOT NULL,
  estrellas INTEGER,
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_com_post ON comentarios(post_id, creado);
CREATE TABLE IF NOT EXISTS reacciones (
  post_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  tipo TEXT NOT NULL,
  creado INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE TABLE IF NOT EXISTS amistades (
  a TEXT NOT NULL,
  b TEXT NOT NULL,
  estado TEXT NOT NULL,
  creado INTEGER NOT NULL,
  PRIMARY KEY (a, b)
);
CREATE INDEX IF NOT EXISTS idx_amis_b ON amistades(b);
CREATE TABLE IF NOT EXISTS elegidos (
  user_id TEXT NOT NULL,
  contacto_id TEXT NOT NULL,
  PRIMARY KEY (user_id, contacto_id)
);
CREATE TABLE IF NOT EXISTS mensajes (
  id TEXT PRIMARY KEY,
  de TEXT NOT NULL,
  para TEXT NOT NULL,
  texto TEXT DEFAULT '',
  book_id TEXT,
  creado INTEGER NOT NULL,
  leido INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_msg_para ON mensajes(para, creado);
CREATE INDEX IF NOT EXISTS idx_msg_de ON mensajes(de, creado);
CREATE TABLE IF NOT EXISTS aplausos (
  de TEXT NOT NULL,
  para TEXT NOT NULL,
  semana TEXT NOT NULL,
  PRIMARY KEY (de, para, semana)
);
