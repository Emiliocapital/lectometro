// Lectómetro · API (Cloudflare Pages Functions + D1)
import { calcularGustos } from "../../public/js/gustos.js";
import { leerConf, guardarConf, horaHabitual, elegirAviso, datosDe, claves, claveCron, endpointValido, empujar, ronda } from "../../lib/avisos.js";
import { resumenWidget } from "../../lib/resumen.js";
import { anotar, contarVisita, dispositivo, marcarVisto, panel } from "../../lib/panel.js";
import { buscarLibros, todasLasEdiciones, buscarEnCatalogo } from "../../lib/busqueda.js";
const DIA = 864e5;
const SES_DIAS = 60;
const IMG_HOSTS = ["covers.openlibrary.org", "archive.org", "books.google.com", "books.googleusercontent.com", "ia800.us.archive.org"];
const UA = { "User-Agent": "Lectometro/1.0 (lectometro.pages.dev)" };
const LANG = { spa: "Español", eng: "Inglés", fre: "Francés", ger: "Alemán", ita: "Italiano", por: "Portugués", jpn: "Japonés", rus: "Ruso", chi: "Chino", kor: "Coreano", ara: "Árabe", hin: "Hindi", dut: "Neerlandés", pol: "Polaco", tur: "Turco", swe: "Sueco", cat: "Catalán", gre: "Griego", heb: "Hebreo", lat: "Latín", dan: "Danés", nor: "Noruego", fin: "Finés", cze: "Checo", hun: "Húngaro", rum: "Rumano", ukr: "Ucraniano", per: "Persa", vie: "Vietnamita", tha: "Tailandés", ind: "Indonesio", glg: "Gallego", baq: "Euskera" };
const LANG2 = { es: "Español", en: "Inglés", fr: "Francés", de: "Alemán", it: "Italiano", pt: "Portugués", ja: "Japonés", ru: "Ruso", zh: "Chino", ko: "Coreano", ar: "Árabe", hi: "Hindi", nl: "Neerlandés", pl: "Polaco", tr: "Turco", sv: "Sueco", ca: "Catalán", el: "Griego", he: "Hebreo" };
/* Open Library filtra con «spa» pero elige la edición con «es» */
const dosLetras = (c) => Object.keys(LANG2).find((k) => LANG2[k] === LANG[c]) || c;
const GEN = [["Ciencia ficción", ["science fiction", "dystopia", "ciencia ficción"]], ["Fantasía", ["fantasy", "magic", "fantasía"]], ["Misterio y suspenso", ["mystery", "detective", "thriller", "suspense", "crime"]], ["Infantil y juvenil", ["juvenile", "children", "young adult"]], ["Cómic y novela gráfica", ["comic", "graphic novel", "manga"]], ["Poesía", ["poetry", "poems", "poesía"]], ["Historia", ["history", "historia"]], ["Filosofía", ["philosophy", "filosofía"]], ["Biografía", ["biography", "autobiography", "memoir"]], ["Negocios y finanzas", ["finance", "business", "economics", "investing"]], ["Desarrollo personal", ["self-help", "success", "personal development", "habits"]], ["Ciencia", ["science"]], ["Cuento", ["short stories"]], ["Ensayo", ["essays"]], ["Novela", ["fiction", "novel", "literature", "novela"]]];
const SUBJ = { "Ciencia ficción": "science_fiction", "Fantasía": "fantasy", "Misterio y suspenso": "mystery", "Infantil y juvenil": "juvenile_fiction", "Cómic y novela gráfica": "comics", "Poesía": "poetry", "Historia": "history", "Filosofía": "philosophy", "Biografía": "biography", "Negocios y finanzas": "finance", "Desarrollo personal": "self-help", "Ciencia": "science", "Cuento": "short_stories", "Ensayo": "essays", "Novela": "fiction", "Romance": "romance" };
const REACCIONES = ["me_gusta", "me_encanta", "me_divierte", "me_asombra", "me_entristece", "lo_quiero_leer"];
const VIS = ["todos", "amistades", "elegidos", "yo"];

/* ---------- utilidades ---------- */
const now = () => Date.now();
const nid = () => crypto.randomUUID().replace(/-/g, "").slice(0, 20);
const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } });
const err = (m, s = 400) => json({ error: m }, s);
const SEGURA = { "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" };
/* D1 limita los patrones LIKE a 50 bytes: un título largo se busca por su comienzo */
const patron = (q) => { let t = String(q).replace(/[%_]/g, ""); while (new TextEncoder().encode(t).length > 46) t = t.slice(0, -1); return "%" + t + "%"; };
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
async function pbkdf2(pass, salt) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]);
  return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256));
}
function igualSeguro(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function aleatorio(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
function codigoRec() { const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; const a = aleatorio(12); let s = ""; a.forEach((x, i) => { s += abc[x % abc.length]; if (i === 3 || i === 7) s += "-"; }); return s; }
const limpia = (v, n) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
function isbn13(v) {
  let s = String(v || "").toUpperCase().replace(/[^0-9X]/g, "");
  if (s.length === 10) { const b = "978" + s.slice(0, 9); let t = 0; for (let i = 0; i < 12; i++) t += Number(b[i]) * (i % 2 ? 3 : 1); return b + ((10 - (t % 10)) % 10); }
  return s.length === 13 ? s : "";
}
function genero(subs) { const s = (subs || []).join(" | ").toLowerCase(); for (const [g, k] of GEN) if (k.some((x) => s.includes(x))) return g; return ""; }
function anio(s) { const m = String(s || "").match(/\b(1[5-9]\d\d|20\d\d)\b/); return m ? m[1] : ""; }
const cubierta = (id, t = "M") => (id && id > 0 ? `https://covers.openlibrary.org/b/id/${id}-${t}.jpg` : "");
async function fx(url, opt = {}, ttl = 86400) {
  const cache = caches.default, key = new Request(url);
  const hit = await cache.match(key); if (hit) return hit.json();
  const r = await fetch(url, { headers: UA, ...opt, cf: { cacheTtl: ttl } });
  if (!r.ok) throw new Error("fuente " + r.status);
  const d = await r.json();
  await cache.put(key, new Response(JSON.stringify(d), { headers: { "content-type": "application/json", "cache-control": `max-age=${ttl}` } }));
  return d;
}
function semanaIni(ms, tz) { const d = new Date(ms - tz * 60000); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.getTime() + tz * 60000; }
function diaKey(ms, tz) { return new Date(ms - tz * 60000).toISOString().slice(0, 10); }

/* ---------- sesión ---------- */
function cookie(req, n) { const c = req.headers.get("cookie") || ""; const m = c.match(new RegExp("(?:^|; )" + n + "=([^;]+)")); return m ? m[1] : null; }
async function sesion(env, req) {
  const t = cookie(req, "lm_s"); if (!t) return null;
  const r = await env.DB.prepare("SELECT u.* FROM sesiones_login s JOIN usuarios u ON u.id=s.user_id WHERE s.token_hash=? AND s.expira>?").bind(await sha(t), now()).first();
  return r || null;
}
async function abrirSesion(env, uid) {
  const t = hex(aleatorio(32));
  await env.DB.prepare("INSERT INTO sesiones_login VALUES (?,?,?,?)").bind(await sha(t), uid, now(), now() + SES_DIAS * DIA).run();
  return `lm_s=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SES_DIAS * 86400}`;
}
async function limite(env, clave, max, ventanaMs) {
  const r = await env.DB.prepare("SELECT n, desde FROM intentos WHERE clave=?").bind(clave).first();
  if (r && now() - r.desde < ventanaMs) { if (r.n >= max) return false; await env.DB.prepare("UPDATE intentos SET n=n+1 WHERE clave=?").bind(clave).run(); }
  else await env.DB.prepare("INSERT OR REPLACE INTO intentos VALUES (?,1,?)").bind(clave, now()).run();
  return true;
}
/* Huella que cambia cada día: sirve para frenar abusos y no permite saber la IP */
const huella = async (env, req) => (await sha((await claveCron(env)) + diaKey(now(), 0) + (req.headers.get("cf-connecting-ip") || ""))).slice(0, 24);
const publico = (u) => u && ({ id: u.id, nombre: u.nombre, usuario: u.usuario, titular: u.titular || "", bio: u.bio || "", ciudad: u.ciudad || "", avatar: u.avatar || "", creado: u.creado });

/* ---------- privacidad ---------- */
async function relacion(env, yo, otro) {
  if (!yo) return { amigos: false, elegido: false };
  if (yo === otro) return { amigos: true, elegido: true, yo: true };
  const a = await env.DB.prepare("SELECT a, estado FROM amistades WHERE (a=? AND b=?) OR (a=? AND b=?)").bind(yo, otro, otro, yo).first();
  const e = await env.DB.prepare("SELECT 1 FROM elegidos WHERE user_id=? AND contacto_id=?").bind(otro, yo).first();
  return { amigos: a?.estado === "aceptada", pendiente: a?.estado === "pendiente" ? (a.a === yo ? "enviada" : "recibida") : null, elegido: !!e };
}
function puedeVer(priv, rel) { if (rel.yo) return true; if (priv === "todos") return true; if (priv === "amistades") return rel.amigos; if (priv === "elegidos") return rel.elegido; return false; }
const SQL_VIS = (alias, yo) => `(${alias}.user_id='${yo}' OR ${alias}.visibilidad='todos' OR (${alias}.visibilidad='amistades' AND EXISTS (SELECT 1 FROM amistades am WHERE am.estado='aceptada' AND ((am.a='${yo}' AND am.b=${alias}.user_id) OR (am.b='${yo}' AND am.a=${alias}.user_id)))) OR (${alias}.visibilidad='elegidos' AND EXISTS (SELECT 1 FROM elegidos el WHERE el.user_id=${alias}.user_id AND el.contacto_id='${yo}')))`;
const SQL_USER_VIS = (alias, yo) => `(${alias}.id='${yo}' OR ${alias}.privacidad='todos' OR (${alias}.privacidad='amistades' AND EXISTS (SELECT 1 FROM amistades am WHERE am.estado='aceptada' AND ((am.a='${yo}' AND am.b=${alias}.id) OR (am.b='${yo}' AND am.a=${alias}.id)))) OR (${alias}.privacidad='elegidos' AND EXISTS (SELECT 1 FROM elegidos el WHERE el.user_id=${alias}.id AND el.contacto_id='${yo}')))`;
const idSeguro = (s) => /^[a-zA-Z0-9_-]{1,64}$/.test(String(s || ""));

/* ---------- estadísticas ---------- */
const leerMetas = (t) => { try { const h = JSON.parse(t || "[]"); return Array.isArray(h) ? h : []; } catch { return []; } };
/* Meta vigente en un día: subirla o bajarla hoy no cambia los días pasados */
function metaEn(hist, dia, actual) { let v = hist.length ? hist[0][1] : actual; for (const [d, m] of hist) if (d <= dia) v = m; return v || 20; }
function rachas(dias) {
  const ds = [...new Set(dias)].sort(); let best = 0, run = 0, prev = null;
  const mas1 = (k) => new Date(Date.parse(k + "T00:00:00Z") + DIA).toISOString().slice(0, 10);
  ds.forEach((d) => { run = prev && mas1(prev) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return { ds, best, mas1 };
}
function rachaActual(dias, tz) {
  const { ds, best, mas1 } = rachas(dias); const hoy = diaKey(now(), tz), ayer = diaKey(now() - DIA, tz);
  let act = 0; if (ds.length && (ds.at(-1) === hoy || ds.at(-1) === ayer)) { act = 1; for (let k = ds.length - 1; k > 0; k--) { if (mas1(ds[k - 1]) === ds[k]) act++; else break; } }
  return { actual: act, mejor: best };
}
async function resumenes(env, ids, tz) {
  if (!ids.length) return {};
  if (ids.length > 90) { const out = {}; for (let k = 0; k < ids.length; k += 90) Object.assign(out, await resumenes(env, ids.slice(k, k + 90), tz)); return out; } // D1 admite 100 parámetros por consulta
  const ph = ids.map(() => "?").join(",");
  const ini = semanaIni(now(), tz);
  const [tot, sem, term, ls] = await env.DB.batch([
    env.DB.prepare(`SELECT user_id, SUM(s) s, SUM(MAX(p1-p0,0)) p FROM lecturas WHERE user_id IN (${ph}) GROUP BY user_id`).bind(...ids),
    env.DB.prepare(`SELECT user_id, SUM(s) s, SUM(MAX(p1-p0,0)) p FROM lecturas WHERE user_id IN (${ph}) AND i>=? GROUP BY user_id`).bind(...ids, ini),
    env.DB.prepare(`SELECT user_id, COUNT(*) n FROM estantes WHERE user_id IN (${ph}) AND estado='terminado' GROUP BY user_id`).bind(...ids),
    env.DB.prepare(`SELECT x.user_id, x.i, x.s, MAX(x.p1-x.p0,0) p, l.ppp FROM lecturas x JOIN libros l ON l.id=x.book_id WHERE x.user_id IN (${ph}) AND x.i>=?`).bind(...ids, now() - 400 * DIA),
  ]);
  const metas = Object.fromEntries((await env.DB.prepare(`SELECT id, meta_diaria, metas FROM usuarios WHERE id IN (${ph})`).bind(...ids).all()).results.map((r) => [r.id, { hoy: r.meta_diaria || 20, hist: leerMetas(r.metas) }]));
  const out = {}; ids.forEach((id) => (out[id] = { min: 0, pags: 0, semMin: 0, semPags: 0, semDias: 0, terminados: 0, racha: 0, mejorRacha: 0, xp: 0 }));
  tot.results.forEach((r) => { out[r.user_id].min = r.s / 60; out[r.user_id].pags = r.p; });
  sem.results.forEach((r) => { out[r.user_id].semMin = r.s / 60; out[r.user_id].semPags = r.p; });
  term.results.forEach((r) => (out[r.user_id].terminados = r.n));
  const dias = {}; ls.results.forEach((r) => (dias[r.user_id] = dias[r.user_id] || []).push(r));
  ids.forEach((id) => {
    const l = dias[id] || [], o = out[id];
    const porDia = {}; l.forEach((x) => { const k = diaKey(x.i, tz); porDia[k] = (porDia[k] || 0) + (x.s > 0 ? x.s / 60 : (x.p * (x.ppp || 250)) / 230); });
    const rr = rachaActual(Object.keys(porDia).filter((k) => porDia[k] >= metaEn(metas[id].hist, k, metas[id].hoy)), tz); o.racha = rr.actual; o.mejorRacha = rr.mejor;
    o.semDias = new Set(l.filter((x) => x.i >= ini).map((x) => diaKey(x.i, tz))).size;
    o.xp = Math.round(o.min + o.pags + o.terminados * 100);
  });
  return out;
}

/* ---------- meta diaria: reglas ---------- */
const ESPERA_NIVEL = [7, 10, 14, 21, 30];
const nivelXP = (xp) => (xp >= 10000 ? 4 : xp >= 5000 ? 3 : xp >= 2000 ? 2 : xp >= 600 ? 1 : 0);
function metaEstado(u, xp) {
  const nivel = nivelXP(xp), espera = ESPERA_NIVEL[nivel], desde = u.meta_desde || u.creado;
  const d = Math.floor((now() - desde) / DIA);
  const ajuste = d < 3;
  const ciclo = espera + 3, k = d - 3;
  const periodica = !ajuste && k >= espera && (k - espera) % ciclo < 3;
  const abierta = ajuste || periodica;
  let cierraEn = 0, abreEn = 0;
  if (ajuste) cierraEn = 3 - d;
  else if (periodica) cierraEn = 3 - ((k - espera) % ciclo);
  else abreEn = k < espera ? espera - k : ciclo - ((k - espera) % ciclo);
  return { abierta, ajuste, cierraEn, abreEn, espera, nivel, piso: ajuste ? u.meta_piso || 5 : 5 };
}

/* ---------- libros externos ---------- */
function mapEdicion(e, w = {}) {
  const isbn = isbn13((e.isbn_13 || [])[0] || (e.isbn_10 || [])[0] || (e.isbn || []).find((x) => isbn13(x)) || "");
  const lang = (e.languages || []).map((l) => LANG[String(l.key || l).split("/").pop()] || "").filter(Boolean)[0] || (e.language || []).map((c) => LANG[c]).filter(Boolean)[0] || "";
  const cov = (e.covers || []).find((x) => x > 0) || e.cover_i || 0;
  return {
    ol_edition: String(e.key || "").split("/").pop(), ol_work: String((e.works || [])[0]?.key || w.key || "").split("/").pop(),
    titulo: e.title || w.title || "", subtitulo: e.subtitle || "", autor: w.autor || "", editorial: (e.publishers || e.publisher || [])[0] || "",
    anio: anio(e.publish_date || (e.publish_date || [])[0]), edicion: [e.edition_name, e.physical_format].filter(Boolean).join(" · "),
    paginas: e.number_of_pages || 0, isbn, idioma: lang, portada: cubierta(cov, "M"), portadaG: cubierta(cov, "L"),
  };
}
async function buscarOL(q, lang, page = 1, sort = "") {
  const p = new URLSearchParams({ q, limit: "24", page: String(page), fields: "key,title,author_name,first_publish_year,edition_count,cover_i,number_of_pages_median,subject,language,editions,editions.key,editions.title,editions.publisher,editions.isbn,editions.language,editions.publish_date,editions.cover_i" });
  if (lang) p.set("lang", dosLetras(lang)); if (sort) p.set("sort", sort);
  const d = await fx("https://openlibrary.org/search.json?" + p, {}, 43200);
  return (d.docs || []).map((w) => {
    const e = (w.editions?.docs || [])[0] || {};
    const ed = mapEdicion({ ...e, key: e.key }, { key: w.key, title: w.title });
    return { tipo: "obra", ol_work: String(w.key).split("/").pop(), titulo: e.title || w.title, tituloOriginal: e.title && e.title !== w.title ? w.title : "", autor: (w.author_name || []).slice(0, 2).join(", "), anioOriginal: w.first_publish_year || "", ediciones: w.edition_count || 0, paginas: ed.paginas || w.number_of_pages_median || 0, genero: genero(w.subject), portada: ed.portada || cubierta(w.cover_i), edicion: { ...ed, paginas: ed.paginas || w.number_of_pages_median || 0 }, idiomas: (w.language || []).length };
  });
}
async function buscarGoogle(q, env) {
  try {
    const key = env.GOOGLE_BOOKS_KEY ? "&key=" + env.GOOGLE_BOOKS_KEY : "";
    const d = await fx("https://www.googleapis.com/books/v1/volumes?maxResults=12&printType=books&q=" + encodeURIComponent(q) + key, {}, 43200);
    return (d.items || []).map((it) => {
      const v = it.volumeInfo || {}; const ids = v.industryIdentifiers || [];
      const isbn = isbn13((ids.find((x) => x.type === "ISBN_13") || ids.find((x) => x.type === "ISBN_10") || {}).identifier);
      const img = (v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || "").replace("http://", "https://").replace("&edge=curl", "");
      return { tipo: "google", gid: it.id, titulo: v.title || "", subtitulo: v.subtitle || "", autor: (v.authors || []).slice(0, 2).join(", "), editorial: v.publisher || "", anio: anio(v.publishedDate), paginas: v.pageCount || 0, isbn, idioma: LANG2[v.language] || "", portada: img, genero: genero(v.categories) };
    }).filter((x) => x.titulo);
  } catch { return []; }
}
async function portadaPara(isbn, titulo, autor) {
  if (isbn) {
    const r = await fetch(`https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`, { method: "HEAD", headers: UA });
    if (r.ok) return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
  }
  try {
    const q = isbn ? "isbn:" + isbn : `intitle:${titulo} inauthor:${autor}`;
    const d = await fx("https://www.googleapis.com/books/v1/volumes?maxResults=1&q=" + encodeURIComponent(q), {}, 86400);
    const img = d.items?.[0]?.volumeInfo?.imageLinks?.thumbnail; if (img) return img.replace("http://", "https://").replace("&edge=curl", "");
  } catch {}
  try {
    const d = await fx("https://openlibrary.org/search.json?" + new URLSearchParams({ title: titulo, author: autor || "", limit: "1", fields: "cover_i" }), {}, 86400);
    if (d.docs?.[0]?.cover_i) return cubierta(d.docs[0].cover_i);
  } catch {}
  return "";
}
const limpiaHtml = (s) => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\(\[source\]\[\d+\]\)|\[\d+\]:\s*https?:\S+/g, "").replace(/-{5,}[\s\S]*$/, "").trim().slice(0, 4000);
async function sinopsisPara(b, env) {
  const key = env.GOOGLE_BOOKS_KEY ? "&key=" + env.GOOGLE_BOOKS_KEY : "";
  const LR = { "Español": "es", "Inglés": "en", "Francés": "fr", "Portugués": "pt", "Italiano": "it", "Alemán": "de" }[b.idioma] || "";
  const g = async (q, extra = "") => { try { const d = await fx("https://www.googleapis.com/books/v1/volumes?maxResults=5&q=" + encodeURIComponent(q) + extra + key, {}, 604800); return (d.items || []).map((x) => x.volumeInfo).find((x) => x?.description)?.description || ""; } catch { return ""; } };
  let t = b.isbn ? await g("isbn:" + b.isbn) : "";
  if (t) return limpiaHtml(t);
  let work = b.ol_work;
  try {
    const ed = b.ol_edition ? await fx(`https://openlibrary.org/books/${b.ol_edition}.json`) : b.isbn ? await fx(`https://openlibrary.org/isbn/${b.isbn}.json`) : null;
    if (ed?.description) return limpiaHtml(ed.description.value || ed.description);
    if (!work && ed) work = String(ed.works?.[0]?.key || "").split("/").pop();
  } catch {}
  if (LR) { t = await g(`intitle:${b.titulo} inauthor:${(b.autor || "").split(",")[0]}`, "&langRestrict=" + LR); if (t) return limpiaHtml(t); }
  try { if (work) { const w = await fx(`https://openlibrary.org/works/${work}.json`); const d = w.description?.value || w.description; if (d) return limpiaHtml(d); } } catch {}
  return "";
}
async function autoresDe(keys) { const out = []; for (const k of (keys || []).slice(0, 2)) { try { const a = await fx("https://openlibrary.org" + (k.key || k.author?.key) + ".json"); if (a.name) out.push(a.name); } catch {} } return out.join(", "); }

/* ---------- libro desde la base ---------- */
const LIB_COLS = "id,titulo,autor,editorial,edicion,paginas,isbn,idioma,genero,ppp,portada,titulo_original,ol_work,ol_edition,fuente";
async function crearLibro(env, u, d) {
  const isbn = isbn13(d.isbn);
  if (isbn) { const ya = await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE isbn=?`).bind(isbn).first(); if (ya) return ya; }
  if (d.ol_edition) { const ya = await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE ol_edition=?`).bind(d.ol_edition).first(); if (ya) return ya; }
  const titulo = limpia(d.titulo, 160), autor = limpia(d.autor, 140) || "Anónimo", paginas = Math.round(Number(d.paginas));
  if (!titulo || !(paginas > 0 && paginas < 30000)) throw new Error("Faltan el título o el número de páginas.");
  let portada = limpia(d.portada, 400);
  if (portada && !/^(https:\/\/(covers\.openlibrary\.org|books\.google\.com|books\.googleusercontent\.com)\/|\/covers\/|\/api\/portadas\/)/.test(portada)) portada = "";
  if (!portada) portada = await portadaPara(isbn, titulo, autor);
  const row = { id: nid(), titulo, autor, editorial: limpia(d.editorial, 100), edicion: limpia(d.edicion, 100), paginas, isbn, idioma: limpia(d.idioma, 30), genero: limpia(d.genero, 40), ppp: Math.min(900, Math.max(50, Math.round(Number(d.ppp) || 250))), portada, titulo_original: limpia(d.tituloOriginal || d.titulo_original, 160), ol_work: limpia(d.ol_work, 30), ol_edition: limpia(d.ol_edition, 30), fuente: limpia(d.fuente, 20) };
  await env.DB.prepare(`INSERT INTO libros (${LIB_COLS},creado_por,creado) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(...Object.values(row), u.id, now()).run();
  return row;
}

/* ---------- sesión de lectura: la usan la app y los botones del widget ---------- */
async function empezarLectura(env, Y, id) {
  if (await env.DB.prepare("SELECT 1 FROM activas WHERE user_id=?").bind(Y).first()) throw new Aviso("Ya tienes una sesión en curso.");
  const e = await env.DB.prepare("SELECT pag FROM estantes WHERE user_id=? AND book_id=?").bind(Y, id).first(); if (!e) throw new Aviso("Primero agrega el libro a tu estante.");
  const t = now();
  await env.DB.batch([env.DB.prepare("INSERT INTO activas VALUES (?,?,?,?,?,?,?)").bind(Y, id, t, t, 0, 1, e.pag), env.DB.prepare("UPDATE estantes SET estado='leyendo' WHERE user_id=? AND book_id=? AND estado<>'terminado'").bind(Y, id)]);
  return { l: id, i: t, desde: t, acum: 0, corriendo: true, p0: e.pag };
}
async function pausarLectura(env, Y) {
  const act = await env.DB.prepare("SELECT * FROM activas WHERE user_id=?").bind(Y).first(); if (!act) throw new Aviso("No hay sesión en curso.");
  const a = act.corriendo ? { acum: act.acum + (now() - act.desde) / 1000, corriendo: 0, desde: null } : { acum: act.acum, corriendo: 1, desde: now() };
  await env.DB.prepare("UPDATE activas SET acum=?, corriendo=?, desde=? WHERE user_id=?").bind(a.acum, a.corriendo, a.desde, Y).run();
  return { l: act.book_id, i: act.i, p0: act.p0, ...a, corriendo: !!a.corriendo };
}
class Aviso extends Error {}

/* ---------- router ---------- */
export async function onRequest(ctx) {
  const { request: req, env } = ctx;
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const M = req.method;
  const tz = Math.max(-840, Math.min(840, Number(url.searchParams.get("tz") || req.headers.get("x-tz") || 360) || 0));
  try {
    if (M !== "GET" && M !== "HEAD" && req.headers.get("x-lm") !== "1") return err("Solicitud no válida.", 403);
    const body = M === "POST" || M === "PATCH" || M === "PUT" ? await req.json().catch(() => ({})) : {};
    const [r0, r1, r2] = parts;

    /* --- cuentas --- */
    if (r0 === "registro" && M === "POST") {
      const email = limpia(body.email, 120).toLowerCase(), pass = String(body.pass || ""), nombre = limpia(body.nombre, 60), edad = Math.round(Number(body.edad)), usuario = limpia(body.usuario, 24).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err("Escribe un correo válido.");
      if (pass.length < 8) return err("La contraseña debe tener al menos 8 caracteres.");
      if (!nombre) return err("Escribe tu nombre.");
      if (!(edad >= 13 && edad <= 120)) return err("Debes tener al menos 13 años para registrarte.");
      if (!/^[a-z0-9_.]{3,20}$/.test(usuario)) return err("Tu usuario debe tener de 3 a 20 letras, números, punto o guion bajo.");
      if (!(await limite(env, "reg:" + (await huella(env, req)), 10, 3600e3))) return err("Demasiados registros desde esta conexión. Intenta en una hora.", 429);
      if (await env.DB.prepare("SELECT 1 FROM usuarios WHERE email=?").bind(email).first()) return err("Ya existe una cuenta con ese correo. Inicia sesión.");
      if (await env.DB.prepare("SELECT 1 FROM usuarios WHERE usuario=?").bind(usuario).first()) return err("Ese usuario ya está tomado. Prueba otro.");
      const salt = hex(aleatorio(16)), id = nid(), rec = codigoRec();
      await env.DB.prepare("INSERT INTO usuarios (id,email,pass_hash,salt,rec_hash,nombre,usuario,edad,privacidad,creado) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(id, email, await pbkdf2(pass, salt), salt, await sha(rec.replace(/-/g, "")), nombre, usuario, edad, "amistades", now()).run();
      ctx.waitUntil(anotar(env, req, "registro", id, body.ref));
      return json({ ok: true, codigo: rec }, 200, { "set-cookie": await abrirSesion(env, id) });
    }
    if (r0 === "entrar" && M === "POST") {
      const email = limpia(body.email, 120).toLowerCase(), pass = String(body.pass || "");
      if (!(await limite(env, "login:" + email, 8, 900e3))) return err("Demasiados intentos. Espera 15 minutos.", 429);
      const u = await env.DB.prepare("SELECT * FROM usuarios WHERE email=?").bind(email).first();
      if (!u || !igualSeguro(await pbkdf2(pass, u.salt), u.pass_hash)) return err("Correo o contraseña incorrectos.", 401);
      await env.DB.prepare("DELETE FROM intentos WHERE clave=?").bind("login:" + email).run();
      ctx.waitUntil(anotar(env, req, "entrar", u.id));
      return json({ ok: true }, 200, { "set-cookie": await abrirSesion(env, u.id) });
    }
    if (r0 === "recuperar" && M === "POST") {
      const email = limpia(body.email, 120).toLowerCase(), cod = String(body.codigo || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), pass = String(body.pass || "");
      if (!(await limite(env, "rec:" + email, 6, 3600e3))) return err("Demasiados intentos. Espera una hora.", 429);
      if (pass.length < 8) return err("La contraseña nueva debe tener al menos 8 caracteres.");
      const u = await env.DB.prepare("SELECT * FROM usuarios WHERE email=?").bind(email).first();
      if (!u || !u.rec_hash || !igualSeguro(await sha(cod), u.rec_hash)) return err("El correo o el código de recuperación no coinciden.", 401);
      const salt = hex(aleatorio(16)), rec = codigoRec();
      await env.DB.batch([env.DB.prepare("UPDATE usuarios SET pass_hash=?, salt=?, rec_hash=? WHERE id=?").bind(await pbkdf2(pass, salt), salt, await sha(rec.replace(/-/g, "")), u.id), env.DB.prepare("DELETE FROM sesiones_login WHERE user_id=?").bind(u.id), env.DB.prepare("DELETE FROM llaves WHERE user_id=?").bind(u.id)]);
      ctx.waitUntil(anotar(env, req, "recuperar", u.id));
      return json({ ok: true, codigo: rec }, 200, { "set-cookie": await abrirSesion(env, u.id) });
    }
    if (r0 === "salir" && M === "POST") {
      const t = cookie(req, "lm_s"); if (t) await env.DB.prepare("DELETE FROM sesiones_login WHERE token_hash=?").bind(await sha(t)).run();
      return json({ ok: true }, 200, { "set-cookie": "lm_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0" });
    }

    /* --- uso de la app: ver lib/panel.js --- */
    if (r0 === "visita" && M === "POST") { if (await limite(env, "vis:" + (await huella(env, req)), 20, 3600e3)) ctx.waitUntil(contarVisita(env, req, body.ref, diaKey(now(), tz)).catch(() => {})); return json({ ok: true }); }
    if (r0 === "instalada" && M === "POST") { if (await limite(env, "ins:" + (await huella(env, req)), 5, 86400e3)) ctx.waitUntil(anotar(env, req, "instalar", (await sesion(env, req))?.id || null)); return json({ ok: true }); }
    if (r0 === "descargar" && r1 === "mac" && (M === "GET" || M === "HEAD")) { if (M === "GET" && dispositivo(req.headers.get("user-agent") || "") && await limite(env, "des:" + (await huella(env, req)), 10, 3600e3)) ctx.waitUntil(anotar(env, req, "descarga", (await sesion(env, req))?.id || null, req.headers.get("referer") || "")); return new Response(null, { status: 302, headers: { location: "/descargas/Lectometro-Mac.zip", "cache-control": "no-store" } }); }

    /* --- imágenes (sin sesión) --- */
    if (r0 === "img" && M === "GET") {
      let u; try { u = new URL(url.searchParams.get("u") || ""); } catch { return err("Origen no permitido.", 400); }
      if (u.protocol !== "https:" || u.hostname === "web.archive.org" || !IMG_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h))) return err("Origen no permitido.", 400);
      const r = await fetch(u.toString(), { headers: UA, cf: { cacheTtl: 604800, cacheEverything: true } }).catch(() => null);
      if (!r?.ok) return err("Sin imagen.", 404);
      const tipo = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      if (!/^image\/(jpeg|jpg|png|webp|gif|avif)$/.test(tipo)) return err("Sin imagen.", 404); // nunca HTML ni SVG: se servirían desde nuestro dominio
      return new Response(r.body, { headers: { "content-type": tipo, "cache-control": "public, max-age=604800", ...SEGURA } });
    }
    if (r0 === "portadas" && r1 && M === "GET") {
      if (!idSeguro(r1)) return err("No encontrada.", 404);
      const p = await env.DB.prepare("SELECT datos FROM portadas WHERE id=?").bind(r1).first(); if (!p) return err("No encontrada.", 404);
      const [, tipo, data] = p.datos.match(/^data:(image\/[a-z]+);base64,(.+)$/) || [];
      if (!data) return err("No encontrada.", 404);
      return new Response(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), { headers: { "content-type": tipo, "cache-control": "public, max-age=31536000, immutable", ...SEGURA } });
    }
    if (r0 === "perfil-publico" && r1 && M === "GET") {
      const u = await env.DB.prepare("SELECT * FROM usuarios WHERE usuario=?").bind(String(r1).toLowerCase()).first();
      if (!u) return err("No existe.", 404);
      return json({ usuario: { nombre: u.nombre, usuario: u.usuario, titular: u.titular } });
    }

    /* --- reloj de recordatorios (Worker lectometro-recordatorios) --- */
    if (r0 === "tareas" && r1 === "recordatorios" && M === "POST") return igualSeguro(String(req.headers.get("x-cron") || ""), await claveCron(env)) ? json(await ronda(env)) : err("Solicitud no válida.", 403);

    /* --- widgets: llave propia que solo sirve para este resumen y para empezar o pausar la lectura --- */
    if (r0 === "widget" && ((!r1 && M === "GET") || (r1 === "accion" && M === "POST"))) {
      const k = /^Bearer (lmw_[0-9a-f]{48})$/.exec(req.headers.get("authorization") || "")?.[1]; if (!k) return err("Abre Lectómetro e inicia sesión.", 401);
      const h = await sha(k), u = await env.DB.prepare("SELECT u.*, l.usado FROM llaves l JOIN usuarios u ON u.id=l.user_id WHERE l.hash=?").bind(h).first(); if (!u) return err("Abre Lectómetro e inicia sesión.", 401);
      if (!u.usado || now() - u.usado > 6 * 3600e3) await env.DB.prepare("UPDATE llaves SET usado=? WHERE hash=?").bind(now(), h).run();
      if (r1 === "accion") {
        if (!(await limite(env, "wid:" + u.id, 120, 3600e3))) return err("Demasiados toques. Espera un momento.", 429);
        try { if (body.accion === "pausa") await pausarLectura(env, u.id); else if (body.accion === "iniciar") { const r = await resumenWidget(env, u, url.searchParams.get("zona")); if (r.libros[0]) await empezarLectura(env, u.id, r.libros[0].id); } } catch (e) { if (!(e instanceof Aviso)) throw e; } // si ya cambió desde la app, el widget solo se pone al día
      }
      return json(await resumenWidget(env, u, url.searchParams.get("zona")));
    }

    /* --- todo lo demás requiere sesión --- */
    const yo = await sesion(env, req);
    if (!yo) return err("Inicia sesión para continuar.", 401);
    const Y = yo.id;

    if (r0 === "admin" && M === "GET" && yo.admin) return json(await panel(env, tz, fx));
    if (r0 === "yo" && !r1 && M === "GET") {
      if (!yo.visto || now() - yo.visto > 3600e3) ctx.waitUntil(marcarVisto(env, req, yo, diaKey(now(), tz), yo.visto ? diaKey(yo.visto, tz) : "").catch(() => {}));
      const [est, lec, act, ami, nol, apl] = await env.DB.batch([
        env.DB.prepare(`SELECT e.*, ${LIB_COLS.split(",").map((c) => "l." + c + " AS b_" + c).join(",")} FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id=?`).bind(Y),
        env.DB.prepare("SELECT id,book_id l,i,s,p0,p1 FROM lecturas WHERE user_id=? ORDER BY i").bind(Y),
        env.DB.prepare("SELECT * FROM activas WHERE user_id=?").bind(Y),
        env.DB.prepare("SELECT a,b,estado FROM amistades WHERE a=? OR b=?").bind(Y, Y),
        env.DB.prepare("SELECT COUNT(*) n FROM mensajes WHERE para=? AND leido=0").bind(Y),
        env.DB.prepare("SELECT para FROM aplausos WHERE de=? AND semana=?").bind(Y, diaKey(semanaIni(now(), tz), tz)),
      ]);
      const libros = {}, estante = {};
      est.results.forEach((r) => { const b = {}; LIB_COLS.split(",").forEach((c) => (b[c] = r["b_" + c])); libros[b.id] = b; estante[b.id] = { estado: r.estado, pag: r.pag, ini: r.ini, fin: r.fin }; });
      const a = act.results[0] || null;
      if (a && !libros[a.book_id]) { const b = await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE id=?`).bind(a.book_id).first(); if (b) libros[b.id] = b; }
      const amigos = [], recibidas = [], enviadas = [];
      ami.results.forEach((r) => { const otro = r.a === Y ? r.b : r.a; if (r.estado === "aceptada") amigos.push(otro); else (r.a === Y ? enviadas : recibidas).push(otro); });
      const eleg = (await env.DB.prepare("SELECT contacto_id FROM elegidos WHERE user_id=?").bind(Y).all()).results.map((r) => r.contacto_id);
      const compras = (await env.DB.prepare("SELECT book_id FROM compras WHERE user_id=? AND comprado=0").bind(Y).all()).results.map((r) => r.book_id);
      const { pass_hash, salt, rec_hash, ...yo2 } = yo;
      try { yo2.widgets = yo.widgets ? JSON.parse(yo.widgets) : null; } catch { yo2.widgets = null; }
      yo2.metas = leerMetas(yo.metas);
      yo2.meta = metaEstado(yo, (await resumenes(env, [Y], tz))[Y].xp);
      return json({ yo: yo2, libros, estante, lecturas: lec.results, activa: a && { l: a.book_id, i: a.i, desde: a.desde, acum: a.acum, corriendo: !!a.corriendo, p0: a.p0 }, amigos, recibidas, enviadas, elegidos: eleg, compras, noLeidos: nol.results[0].n, aplaudidos: apl.results.map((r) => r.para) });
    }
    if (r0 === "yo" && !r1 && M === "PATCH") {
      const set = [], val = [];
      const campo = (k, v) => { set.push(k + "=?"); val.push(v); };
      if ("nombre" in body) { const n = limpia(body.nombre, 60); if (!n) return err("Escribe tu nombre."); campo("nombre", n); }
      if ("titular" in body) campo("titular", limpia(body.titular, 90));
      if ("bio" in body) campo("bio", limpia(body.bio, 400));
      if ("ciudad" in body) campo("ciudad", limpia(body.ciudad, 60));
      if ("avatar" in body) campo("avatar", limpia(body.avatar, 300));
      if ("privacidad" in body) { if (!VIS.includes(body.privacidad)) return err("Privacidad no válida."); campo("privacidad", body.privacidad); }
      if ("en_liga" in body) campo("en_liga", body.en_liga ? 1 : 0);
      if ("meta_diaria" in body) {
        const v = Math.max(5, Math.min(240, Math.round(Number(body.meta_diaria) || 20))), act = yo.meta_diaria || 20;
        const est = metaEstado(yo, (await resumenes(env, [Y], tz))[Y].xp);
        if (v < act) {
          if (!est.abierta) return err(`Tu meta está fija. Podrás bajarla en ${est.abreEn} ${est.abreEn === 1 ? "día" : "días"}; subirla puedes cuando quieras.`, 409);
          if (v < est.piso) return err(`En estos días de ajuste no puedes bajar de ${est.piso} min, tu meta anterior.`, 409);
          campo("meta_diaria", v); campo("meta_desde", now() - 3 * DIA); campo("meta_piso", 5);
        } else if (v > act) {
          campo("meta_diaria", v);
          if (!est.abierta) { campo("meta_desde", now()); campo("meta_piso", act); }
        }
      }
      if (set.includes("meta_diaria=?")) {
        const hoy = diaKey(now(), tz), h = leerMetas(yo.metas); if (!h.length) h.push(["0000-00-00", yo.meta_diaria || 20]);
        const v = val[set.indexOf("meta_diaria=?")]; if (h.at(-1)[0] === hoy) h.at(-1)[1] = v; else h.push([hoy, v]);
        campo("metas", JSON.stringify(h.slice(-200)));
      }
      if ("widgets" in body) {
        const W = ["avance", "revelar", "cronometro", "temporizador", "reto", "semana", "racha", "nivel", "mes", "torre", "llegada", "gustos", "nota"];
        if (body.widgets !== null && !Array.isArray(body.widgets)) return err("Widgets no válidos.");
        const l = (body.widgets || []).slice(0, 24).filter((w) => w && W.includes(w.t)).map((w) => ({ t: w.t, ...(w.l ? { l: limpia(w.l, 40) } : {}), ...(w.n > 0 && w.n <= 500 ? { n: Math.round(w.n) } : {}) }));
        campo("widgets", body.widgets === null ? null : JSON.stringify(l));
      }
      if ("edad" in body) { const e = Math.round(Number(body.edad)); if (!(e >= 13 && e <= 120)) return err("Edad no válida."); campo("edad", e); }
      if (!set.length) return json({ ok: true });
      await env.DB.prepare(`UPDATE usuarios SET ${set.join(",")} WHERE id=?`).bind(...val, Y).run();
      return json({ ok: true });
    }
    if (r0 === "yo" && r1 === "elegidos" && M === "PUT") {
      const ids = (Array.isArray(body.ids) ? body.ids : []).filter(idSeguro).slice(0, 500);
      await env.DB.batch([env.DB.prepare("DELETE FROM elegidos WHERE user_id=?").bind(Y), ...ids.map((c) => env.DB.prepare("INSERT OR IGNORE INTO elegidos VALUES (?,?)").bind(Y, c))]);
      return json({ ok: true });
    }
    if (r0 === "yo" && r1 === "cuenta" && M === "DELETE") {
      const t = ["sesiones_login:user_id", "estantes:user_id", "lecturas:user_id", "activas:user_id", "notas:user_id", "posts:user_id", "comentarios:user_id", "reacciones:user_id", "elegidos:user_id", "elegidos:contacto_id", "amistades:a", "amistades:b", "mensajes:de", "mensajes:para", "aplausos:de", "aplausos:para", "compras:user_id", "suscripciones:user_id", "avisos:user_id", "llaves:user_id", "usuarios:id"];
      await env.DB.batch([env.DB.prepare("UPDATE eventos SET user_id=NULL WHERE user_id=?").bind(Y), env.DB.prepare("DELETE FROM comentarios WHERE post_id IN (SELECT id FROM posts WHERE user_id=?)").bind(Y), env.DB.prepare("DELETE FROM reacciones WHERE post_id IN (SELECT id FROM posts WHERE user_id=?)").bind(Y), env.DB.prepare("DELETE FROM portadas WHERE id=? AND creado_por=?").bind(String(yo.avatar || "").split("/").pop(), Y)]);
      await env.DB.batch(t.map((x) => { const [tab, col] = x.split(":"); return env.DB.prepare(`DELETE FROM ${tab} WHERE ${col}=?`).bind(Y); }));
      return json({ ok: true }, 200, { "set-cookie": "lm_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0" });
    }
    if (r0 === "yo" && r1 === "datos" && M === "GET") {
      const tabs = { lecturas: "user_id", estantes: "user_id", notas: "user_id", posts: "user_id", comentarios: "user_id", mensajes: "de", eventos: "user_id" };
      const out = {}; for (const [t, c] of Object.entries(tabs)) out[t] = (await env.DB.prepare(`SELECT * FROM ${t} WHERE ${c}=?`).bind(Y).all()).results;
      const { pass_hash, salt, rec_hash, ...p } = yo; out.perfil = p;
      return json(out);
    }

    if (r0 === "llaves" && !r1) {
      if (M === "POST") {
        const k = "lmw_" + hex(aleatorio(24)); ctx.waitUntil(anotar(env, req, "widget", Y));
        await env.DB.batch([env.DB.prepare("INSERT INTO llaves VALUES (?,?,?,?,NULL)").bind(await sha(k), Y, limpia(body.nombre, 40) || "Dispositivo", now()), env.DB.prepare("DELETE FROM llaves WHERE user_id=?1 AND hash NOT IN (SELECT hash FROM llaves WHERE user_id=?1 ORDER BY COALESCE(usado, creado) DESC LIMIT 10)").bind(Y)]);
        return json({ llave: k });
      }
      if (M === "GET") return json({ llaves: (await env.DB.prepare("SELECT nombre, creado, usado FROM llaves WHERE user_id=? ORDER BY COALESCE(usado, creado) DESC").bind(Y).all()).results });
      if (M === "DELETE") { await env.DB.prepare("DELETE FROM llaves WHERE user_id=?").bind(Y).run(); return json({ ok: true }); }
    }

    /* --- recordatorios personalizados --- */
    if (r0 === "recordatorios") {
      const conf = leerConf(yo.recordatorios), lects = async () => (await env.DB.prepare("SELECT i, s FROM lecturas WHERE user_id=? AND s>60 AND i>?").bind(Y, now() - 60 * DIA).all()).results;
      const mios = async () => (await env.DB.prepare("SELECT endpoint FROM suscripciones WHERE user_id=? ORDER BY creado DESC LIMIT 10").bind(Y).all()).results.map((x) => x.endpoint);
      const texto = async () => elegirAviso((await datosDe(env, [yo]))[0]) || { tipo: "listo", titulo: "Hoy ya cumpliste tu meta", cuerpo: "Cuando ya leíste no te molestamos. Mañana te avisamos con algo a tu medida.", url: "/" };
      if (!r1 && M === "GET") { const l = await lects(); return json({ conf, habitual: horaHabitual(l, conf.tz), conHabito: l.length >= 3, clave: (await claves(env)).pub, dispositivos: (await mios()).length, ejemplo: await texto() }); }
      if (!r1 && M === "PUT") { const l = await lects(), c = guardarConf(conf, body, (tz2) => horaHabitual(l, tz2)); await env.DB.prepare("UPDATE usuarios SET recordatorios=? WHERE id=?").bind(JSON.stringify(c), Y).run(); return json({ conf: c, habitual: horaHabitual(l, c.tz) }); }
      if (r1 === "ultimo" && M === "GET") return json({ aviso: await env.DB.prepare("SELECT tipo, titulo, cuerpo, url FROM avisos WHERE user_id=? AND creado>? ORDER BY creado DESC LIMIT 1").bind(Y, now() - 20 * 3600e3).first() });
      if (r1 === "suscribir" && M === "POST") {
        const e = String(body.endpoint || ""); if (!endpointValido(e)) return err("Este navegador no permite recordatorios.");
        await env.DB.prepare("INSERT OR REPLACE INTO suscripciones VALUES (?,?,?)").bind(e, Y, now()).run(); return json({ ok: true });
      }
      if (r1 === "suscribir" && M === "PUT") { await env.DB.prepare("DELETE FROM suscripciones WHERE endpoint=? AND user_id=?").bind(String(body.endpoint || ""), Y).run(); return json({ ok: true }); }
      if (r1 === "probar" && M === "POST") {
        if (!(await limite(env, "push:" + Y, 6, 3600e3))) return err("Ya probaste varias veces. Espera un rato.", 429);
        const e = await mios(); if (!e.length) return err("Primero activa los recordatorios en este dispositivo.");
        const a = await texto(); await env.DB.prepare("INSERT OR REPLACE INTO avisos VALUES (?,?,?,?,?,?,?)").bind(Y, "prueba", a.tipo, a.titulo, a.cuerpo, a.url, now()).run();
        const x = await empujar(env, e); return x.ok ? json({ ok: true }) : err("No pudimos enviarlo. Desactiva y vuelve a activar los recordatorios en este dispositivo.");
      }
    }

    /* --- búsqueda y libros --- */
    if (r0 === "buscar" && M === "GET") {
      const q = limpia(url.searchParams.get("q"), 120), gen = limpia(url.searchParams.get("genero"), 40);
      if (q.length < 2 && !SUBJ[gen]) return json({ club: [], mundo: [] });
      const lang = limpia(url.searchParams.get("lang"), 3);
      const qi = isbn13(q), pagina = Math.max(1, Math.min(40, Number(url.searchParams.get("page")) || 1)), tema = SUBJ[gen] || "", info = {};
      const soloClub = url.searchParams.get("parte") === "club"; // lo propio sale al instante; Open Library puede tardar
      const mundo = soloClub ? [] : buscarLibros({ q, lang, page: pagina, subject: tema }, { fx, info }).catch(() => { info.fallos = 1; return []; });
      if (pagina > 1) return json({ club: [], mundo: await mundo, google: [] });
      const catalogo = (await env.DB.prepare("SELECT id, titulo, autor, titulo_original, isbn, genero FROM libros WHERE (?='' OR genero=?) ORDER BY creado DESC LIMIT 5000").bind(gen, gen).all()).results;
      const ids = (q ? buscarEnCatalogo(q, catalogo) : catalogo.map((x) => x.id)).slice(0, 12), filas = ids.length ? (await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(ids)).all()).results : [];
      const club = ids.map((id) => filas.find((f) => f.id === id)).filter(Boolean);
      if (soloClub) return json({ club });
      const [ol, g] = await Promise.all([mundo, buscarGoogle(qi ? "isbn:" + qi : [q, tema ? "subject:" + tema.replace("_", " ") : ""].filter(Boolean).join(" "), env)]);
      if (gen) { ol.forEach((x) => { if (!x.genero) x.genero = gen; }); g.forEach((x) => { if (!x.genero) x.genero = gen; }); }
      return json({ club, mundo: ol, google: g, sinFuente: !ol.length && info.fallos > 0 });
    }
    if (r0 === "ediciones" && r1 && M === "GET") {
      if (!/^OL\d+W$/.test(r1)) return err("Obra no válida.");
      // Open Library a veces reparte un mismo libro en varias obras: se juntan todas sus ediciones
      const otras = String(url.searchParams.get("otras") || "").split(",").filter((x) => /^OL\d+W$/.test(x) && x !== r1).slice(0, 5);
      const [w, ...eds] = await Promise.all([fx(`https://openlibrary.org/works/${r1}.json`), ...[r1, ...otras].map((x) => todasLasEdiciones(x, { fx }))]);
      const autor = await autoresDe(w.authors), vistas = new Set(), total = eds.reduce((a, x) => a + x.total, 0);
      let lista = eds.flatMap((x) => x.entries).filter((e) => e.key && !vistas.has(e.key) && vistas.add(e.key)).map((e) => ({ ...mapEdicion(e, { key: w.key, title: w.title }), autor, tituloOriginal: w.title, genero: genero(w.subjects) }));
      lista.sort((a, b) => (b.portada ? 1 : 0) - (a.portada ? 1 : 0) || (b.paginas ? 1 : 0) - (a.paginas ? 1 : 0) || String(b.anio).localeCompare(String(a.anio)));
      const enClub = (await env.DB.prepare(`SELECT id, ol_edition, isbn FROM libros WHERE ol_work=?`).bind(r1).all()).results;
      return json({ obra: { ol_work: r1, titulo: w.title, autor, descripcion: typeof w.description === "string" ? w.description : w.description?.value || "", total: Math.max(total, lista.length), parcial: eds.some((x) => x.parcial) }, ediciones: lista, enClub });
    }
    if (r0 === "explorar" && M === "GET") {
      const gen = limpia(url.searchParams.get("genero"), 40), page = Math.max(1, Math.min(50, Number(url.searchParams.get("page")) || 1)), lang = limpia(url.searchParams.get("lang"), 3);
      if (!gen && !lang) {
        const t = await fx(`https://openlibrary.org/trending/weekly.json?limit=24&offset=${(page - 1) * 24}`, {}, 21600).catch(() => ({ works: [] }));
        const obras = (t.works || []).filter((w) => w.cover_i).map((w) => ({ tipo: "obra", ol_work: String(w.key).split("/").pop(), titulo: w.title, tituloOriginal: "", autor: (w.author_name || []).slice(0, 2).join(", "), anioOriginal: w.first_publish_year || "", ediciones: w.edition_count || 0, paginas: 0, genero: "", portada: cubierta(w.cover_i), edicion: {} }));
        return json({ obras, hayMas: (t.works || []).length === 24 && page < 20, total: 0 });
      }
      const q = gen && SUBJ[gen] ? `subject:${SUBJ[gen]}` + (lang ? ` language:${lang}` : "") : `language:${lang}`;
      const p = new URLSearchParams({ q, sort: gen || lang ? "readinglog" : "trending", limit: "24", page: String(page), fields: "key,title,author_name,first_publish_year,edition_count,cover_i,number_of_pages_median,subject,editions,editions.key,editions.title,editions.publisher,editions.isbn,editions.language,editions.publish_date,editions.cover_i" });
      p.set("lang", dosLetras(lang || "spa"));
      const d = await fx("https://openlibrary.org/search.json?" + p, {}, 21600).catch(() => ({ docs: [] }));
      const obras = (d.docs || []).map((w) => { const e = (w.editions?.docs || [])[0] || {}; const ed = mapEdicion({ ...e }, { key: w.key, title: w.title }); return { tipo: "obra", ol_work: String(w.key).split("/").pop(), titulo: e.title || w.title, tituloOriginal: e.title && e.title !== w.title ? w.title : "", autor: (w.author_name || []).slice(0, 2).join(", "), anioOriginal: w.first_publish_year || "", ediciones: w.edition_count || 0, paginas: ed.paginas || w.number_of_pages_median || 0, genero: gen || genero(w.subject), portada: ed.portada || cubierta(w.cover_i), edicion: { ...ed, paginas: ed.paginas || w.number_of_pages_median || 0 } }; }).filter((x) => x.portada);
      return json({ obras, hayMas: (d.docs || []).length === 24, total: d.numFound || 0 });
    }
    if (r0 === "relacionados" && M === "GET") {
      const work = String(url.searchParams.get("work") || ""), autor = limpia(url.searchParams.get("autor"), 120), gen = limpia(url.searchParams.get("genero"), 40), lang = limpia(url.searchParams.get("lang"), 3);
      const out = [], vistos = new Set([work]);
      const add = (lista, porque) => lista.forEach((x) => { if (!x.ol_work || vistos.has(x.ol_work) || out.length >= 24) return; vistos.add(x.ol_work); out.push({ ...x, porque }); });
      let temas = [];
      if (/^OL\d+W$/.test(work)) {
        const w = await fx(`https://openlibrary.org/works/${work}.json`).catch(() => ({}));
        const malos = /fiction|novel|literature|general|accessible|protected|in library|nyt|reviewed|open library|staff picks|long now|large type|english|spanish|translations|juvenile|award/i;
        temas = (w.subjects || []).filter((s) => !malos.test(s) && s.length < 40).slice(0, 4);
      }
      const tareas = [];
      if (autor) tareas.push(buscarOL(`author:"${autor.split(",")[0]}"`, lang).then((r) => ["autor", r]).catch(() => ["autor", []]));
      temas.slice(0, 3).forEach((t) => tareas.push(buscarOL(`subject:"${t}"`, lang).then((r) => ["tema:" + t, r]).catch(() => ["tema", []])));
      const res = await Promise.all(tareas);
      const porAutor = res.find((r) => r[0] === "autor"); if (porAutor) add(porAutor[1].slice(0, 6), `Del mismo autor: ${autor.split(",")[0]}`);
      const porTema = res.filter((r) => r[0].startsWith("tema:"));
      for (let i = 0; i < 8; i++) porTema.forEach(([k, l]) => { if (l[i]) add([l[i]], `Misma trama o tema: ${k.slice(5).toLowerCase()}`); });
      if (gen) { const club = (await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE genero=? ORDER BY creado DESC LIMIT 8`).bind(gen).all()).results; club.forEach((b) => { if (out.length < 30 && !vistos.has(b.ol_work || b.id)) { vistos.add(b.ol_work || b.id); out.push({ tipo: "club", ...b, porque: `Mismo género: ${gen.toLowerCase()}` }); } }); }
      return json({ temas, libros: out });
    }
    if (r0 === "isbn" && r1 && M === "GET") {
      const i = isbn13(r1); if (!i) return err("ISBN no válido.");
      const ya = await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE isbn=?`).bind(i).first(); if (ya) return json({ club: ya });
      try {
        const e = await fx(`https://openlibrary.org/isbn/${i}.json`);
        let w = {}; if (e.works?.[0]?.key) w = await fx("https://openlibrary.org" + e.works[0].key + ".json").catch(() => ({}));
        const autor = await autoresDe(e.authors?.length ? e.authors : w.authors);
        const ed = { ...mapEdicion(e, w), autor, tituloOriginal: w.title && w.title !== e.title ? w.title : "", genero: genero(w.subjects) };
        if (!ed.portada) ed.portada = await portadaPara(i, ed.titulo, autor);
        return json({ edicion: ed });
      } catch {}
      const g = await buscarGoogle("isbn:" + i, env);
      if (g[0]) return json({ edicion: { ...g[0], isbn: g[0].isbn || i } });
      return json({ nada: true });
    }
    if (r0 === "portada" && M === "GET") return json({ portada: await portadaPara(isbn13(url.searchParams.get("isbn")), limpia(url.searchParams.get("t"), 160), limpia(url.searchParams.get("a"), 140)) });
    if (r0 === "portadas" && M === "POST") {
      const d = String(body.datos || "");
      if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d) || d.length > 400000) return err("La imagen debe ser JPG, PNG o WebP de menos de 300 KB.");
      if (!(await limite(env, "img:" + Y, 40, 86400e3))) return err("Subiste muchas portadas hoy. Intenta mañana.", 429);
      const id = nid(); await env.DB.prepare("INSERT INTO portadas VALUES (?,?,?,?)").bind(id, d, Y, now()).run();
      return json({ url: "/api/portadas/" + id });
    }
    if (r0 === "libros" && !r1 && M === "GET") {
      const q = limpia(url.searchParams.get("q"), 100), id = limpia(url.searchParams.get("idioma"), 30), gen = limpia(url.searchParams.get("genero"), 40);
      const where = [], val = [];
      if (q) { where.push("(titulo LIKE ? OR autor LIKE ? OR editorial LIKE ? OR isbn LIKE ? OR genero LIKE ? OR titulo_original LIKE ?)"); const l = patron(q); val.push(l, l, l, l, l, l); }
      if (id) { where.push("idioma=?"); val.push(id); }
      if (gen) { where.push("genero=?"); val.push(gen); }
      const rows = (await env.DB.prepare(`SELECT ${LIB_COLS}, (SELECT ROUND(AVG(estrellas),1) FROM posts p WHERE p.book_id=libros.id AND estrellas>0 AND ${SQL_VIS("p", Y)}) estrellas, (SELECT COUNT(*) FROM estantes e WHERE e.book_id=libros.id) lectores FROM libros ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY lectores DESC, creado DESC LIMIT 400`).bind(...val).all()).results;
      const idiomas = (await env.DB.prepare("SELECT idioma, COUNT(*) n FROM libros GROUP BY idioma ORDER BY n DESC").all()).results;
      const generos = (await env.DB.prepare("SELECT genero, COUNT(*) n FROM libros WHERE genero<>'' GROUP BY genero ORDER BY n DESC").all()).results;
      return json({ libros: rows, idiomas, generos });
    }
    if (r0 === "libros" && !r1 && M === "POST") {
      try { return json({ libro: await crearLibro(env, yo, body) }); } catch (e) { return err(e.message); }
    }
    if (r0 === "libros" && r1 && !r2 && M === "GET") {
      if (!idSeguro(r1)) return err("No existe.", 404);
      const b = await env.DB.prepare(`SELECT ${LIB_COLS}, sinopsis, sinopsis_buscada FROM libros WHERE id=?`).bind(r1).first(); if (!b) return err("No existe.", 404);
      if (!b.sinopsis && !b.sinopsis_buscada) {
        b.sinopsis = await sinopsisPara(b, env);
        await env.DB.prepare("UPDATE libros SET sinopsis=?, sinopsis_buscada=1 WHERE id=?").bind(b.sinopsis, r1).run();
      }
      const [st, posts, notas, lect] = await env.DB.batch([
        env.DB.prepare(`SELECT ROUND(AVG(p.estrellas),1) p, COUNT(p.estrellas) n FROM posts p WHERE p.book_id=? AND p.estrellas>0 AND ${SQL_VIS("p", Y)}`).bind(r1),
        env.DB.prepare(`SELECT p.*, u.nombre, u.usuario, u.avatar FROM posts p JOIN usuarios u ON u.id=p.user_id WHERE p.book_id=? AND ${SQL_VIS("p", Y)} ORDER BY p.creado DESC LIMIT 30`).bind(r1),
        env.DB.prepare("SELECT * FROM notas WHERE user_id=? AND book_id=? ORDER BY f DESC").bind(Y, r1),
        env.DB.prepare(`SELECT COUNT(*) n FROM estantes WHERE book_id=?`).bind(r1),
      ]);
      return json({ libro: b, estrellas: st.results[0], posts: await enriquecerPosts(env, posts.results, Y), notas: notas.results, lectores: lect.results[0].n });
    }
    if (r0 === "libros" && r1 && !r2 && M === "PATCH") {
      if (!idSeguro(r1)) return err("No existe.", 404);
      const b = await env.DB.prepare("SELECT * FROM libros WHERE id=?").bind(r1).first(); if (!b) return err("No existe.", 404);
      if (b.creado_por !== Y && Object.keys(body).some((k) => k !== "portada")) return err("Solo quien agregó este libro puede cambiar sus datos.", 403);
      const campos = { titulo: 160, autor: 140, editorial: 100, edicion: 100, idioma: 30, genero: 40, titulo_original: 160 };
      const set = [], val = [];
      for (const [k, n] of Object.entries(campos)) if (k in body) { set.push(k + "=?"); val.push(limpia(body[k], n)); }
      if ("paginas" in body) { const p = Math.round(Number(body.paginas)); if (!(p > 0 && p < 30000)) return err("Páginas no válidas."); set.push("paginas=?"); val.push(p); }
      if ("ppp" in body) { set.push("ppp=?"); val.push(Math.min(900, Math.max(50, Math.round(Number(body.ppp) || 250)))); }
      if ("isbn" in body) { set.push("isbn=?"); val.push(isbn13(body.isbn)); }
      if ("portada" in body && /^(https:\/\/(covers\.openlibrary\.org|books\.google\.com|books\.googleusercontent\.com)\/|\/covers\/|\/api\/portadas\/)/.test(String(body.portada))) {
        if (b.portada && b.creado_por !== Y && !(await env.DB.prepare("SELECT 1 FROM estantes WHERE user_id=? AND book_id=?").bind(Y, r1).first())) return err("Agrega el libro a tu estante para cambiar su portada.", 403);
        set.push("portada=?"); val.push(limpia(body.portada, 400)); }
      if (set.length) await env.DB.prepare(`UPDATE libros SET ${set.join(",")} WHERE id=?`).bind(...val, r1).run();
      return json({ libro: await env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE id=?`).bind(r1).first() });
    }

    /* --- estante y lectura --- */
    if (r0 === "estante" && !r1 && M === "POST") {
      const id = String(body.book_id || ""), est = body.estado;
      if (!idSeguro(id) || !["leyendo", "lista", "terminado", "quitar"].includes(est)) return err("Datos no válidos.");
      const b = await env.DB.prepare("SELECT paginas FROM libros WHERE id=?").bind(id).first(); if (!b) return err("Ese libro no existe.", 404);
      if (est === "quitar") { await env.DB.prepare("DELETE FROM estantes WHERE user_id=? AND book_id=?").bind(Y, id).run(); return json({ ok: true }); }
      if (est !== "leyendo" && (await env.DB.prepare("SELECT 1 FROM activas WHERE user_id=? AND book_id=?").bind(Y, id).first())) return err("Termina primero la sesión de lectura en curso de este libro.");
      const prev = await env.DB.prepare("SELECT * FROM estantes WHERE user_id=? AND book_id=?").bind(Y, id).first();
      const pag = est === "terminado" ? b.paginas : prev?.pag || 0;
      await env.DB.prepare("INSERT OR REPLACE INTO estantes VALUES (?,?,?,?,?,?)").bind(Y, id, est, pag, prev?.ini || (est !== "lista" ? now() : null), est === "terminado" ? now() : null).run();
      if (est === "terminado" && prev?.estado !== "terminado") await env.DB.prepare("INSERT INTO posts VALUES (?,?,?,?,?,?,?,?,?)").bind(nid(), Y, id, "terminado", "", null, null, yo.privacidad, now()).run();
      return json({ ok: true });
    }
    if (r0 === "estante" && r1 === "pagina" && M === "POST") {
      const id = String(body.book_id || ""), pag = Math.round(Number(body.pag));
      const b = await env.DB.prepare("SELECT paginas FROM libros WHERE id=?").bind(id).first(); if (!b) return err("Ese libro no existe.", 404);
      if (!(pag >= 0 && pag <= b.paginas)) return err(`La página debe estar entre 0 y ${b.paginas}.`);
      if (await env.DB.prepare("SELECT 1 FROM activas WHERE user_id=? AND book_id=?").bind(Y, id).first()) return err("Termina primero la sesión en curso de este libro.");
      const prev = await env.DB.prepare("SELECT * FROM estantes WHERE user_id=? AND book_id=?").bind(Y, id).first();
      await env.DB.prepare("INSERT OR REPLACE INTO estantes VALUES (?,?,?,?,?,?)").bind(Y, id, prev?.estado === "lista" || !prev ? "leyendo" : prev.estado, pag, prev?.ini || now(), prev?.fin || null).run();
      return json({ ok: true });
    }
    if (r0 === "estante" && r1 && r1 !== "pagina" && M === "DELETE") {
      if (!idSeguro(r1)) return err("No válido.");
      const q = [env.DB.prepare("DELETE FROM estantes WHERE user_id=? AND book_id=?").bind(Y, r1), env.DB.prepare("DELETE FROM activas WHERE user_id=? AND book_id=?").bind(Y, r1)];
      if (url.searchParams.get("borrar") === "1") q.push(env.DB.prepare("DELETE FROM lecturas WHERE user_id=? AND book_id=?").bind(Y, r1), env.DB.prepare("DELETE FROM posts WHERE user_id=? AND book_id=? AND tipo='terminado'").bind(Y, r1));
      await env.DB.batch(q); return json({ ok: true });
    }
    if (r0 === "lecturas" && !r1 && M === "POST") {
      const id = String(body.book_id || ""); const b = await env.DB.prepare("SELECT paginas FROM libros WHERE id=?").bind(id).first(); if (!b) return err("Ese libro no existe.", 404);
      if (await env.DB.prepare("SELECT 1 FROM activas WHERE user_id=? AND book_id=?").bind(Y, id).first()) return err("Termina primero la sesión de lectura en curso de este libro.");
      const e = await env.DB.prepare("SELECT * FROM estantes WHERE user_id=? AND book_id=?").bind(Y, id).first();
      const desde = body.desde != null ? Math.round(Number(body.desde)) : e?.pag || 0;
      let hasta = body.hasta != null ? Math.round(Number(body.hasta)) : desde + Math.round(Number(body.paginas) || 0);
      if (!(desde >= 0 && hasta > desde)) return err("Escribe cuántas páginas leíste o hasta qué página llegaste.");
      hasta = Math.min(hasta, b.paginas);
      const min = Math.max(0, Math.min(1440, Number(body.minutos) || 0));
      let f = Math.round(Number(body.fecha)) || now(); if (f > now() + 60e3 || f < now() - 400 * DIA) return err("La fecha debe estar dentro del último año.");
      const fin = hasta >= b.paginas, pagNueva = Math.max(e?.pag || 0, hasta);
      const q = [env.DB.prepare("INSERT INTO lecturas VALUES (?,?,?,?,?,?,?)").bind(nid(), Y, id, f, Math.round(min * 60), desde, hasta), env.DB.prepare("INSERT OR REPLACE INTO estantes VALUES (?,?,?,?,?,?)").bind(Y, id, fin ? "terminado" : "leyendo", pagNueva, e?.ini || f, fin ? now() : e?.fin || null)];
      if (fin && e?.estado !== "terminado") q.push(env.DB.prepare("INSERT INTO posts VALUES (?,?,?,?,?,?,?,?,?)").bind(nid(), Y, id, "terminado", "", null, null, yo.privacidad, now()));
      await env.DB.batch(q); return json({ ok: true, fin, pag: pagNueva });
    }
    if (r0 === "compras") {
      if (M === "GET") return json({ compras: (await env.DB.prepare(`SELECT c.creado, c.comprado, ${LIB_COLS.split(",").map((x) => "l." + x).join(",")} FROM compras c JOIN libros l ON l.id=c.book_id WHERE c.user_id=? ORDER BY c.comprado, c.creado DESC`).bind(Y).all()).results });
      if (M === "POST") { const id = String(body.book_id || ""); if (!idSeguro(id) || !(await env.DB.prepare("SELECT 1 FROM libros WHERE id=?").bind(id).first())) return err("Ese libro no existe.", 404); await env.DB.prepare("INSERT INTO compras VALUES (?,?,?,0) ON CONFLICT(user_id,book_id) DO UPDATE SET comprado=?").bind(Y, id, now(), body.comprado ? 1 : 0).run(); return json({ ok: true }); }
      if (M === "DELETE" && r1) { await env.DB.prepare("DELETE FROM compras WHERE user_id=? AND book_id=?").bind(Y, r1).run(); return json({ ok: true }); }
    }
    if (r0 === "lecturas" && r1 && M === "DELETE") { await env.DB.prepare("DELETE FROM lecturas WHERE id=? AND user_id=?").bind(r1, Y).run(); return json({ ok: true }); }
    if (r0 === "activa") {
      const act = await env.DB.prepare("SELECT * FROM activas WHERE user_id=?").bind(Y).first();
      const trans = (a) => (a ? a.acum + (a.corriendo ? (now() - a.desde) / 1000 : 0) : 0);
      if (r1 === "iniciar" && M === "POST") return json({ ok: true, activa: await empezarLectura(env, Y, String(body.book_id || "")) });
      if (r1 === "pausa" && M === "POST") return json({ ok: true, activa: await pausarLectura(env, Y) });
      if (!act) return err("No hay sesión en curso.");
      if (r1 === "descartar" && M === "POST") { await env.DB.prepare("DELETE FROM activas WHERE user_id=?").bind(Y).run(); return json({ ok: true }); }
      if (r1 === "terminar" && M === "POST") {
        const b = await env.DB.prepare("SELECT paginas FROM libros WHERE id=?").bind(act.book_id).first();
        let p1 = Math.round(Number(body.pag)); if (!(p1 >= act.p0)) p1 = act.p0; p1 = Math.min(p1, b.paginas);
        const medido = Math.max(1, Math.round(trans(act))), pedido = body.min != null ? Math.round(Number(body.min) * 60) : NaN;
        const s = pedido >= 60 && pedido < medido ? pedido : medido, fin = p1 >= b.paginas; // si el cronómetro se quedó encendido se puede bajar, nunca subir
        const q = [env.DB.prepare("INSERT INTO lecturas VALUES (?,?,?,?,?,?,?)").bind(nid(), Y, act.book_id, act.i, s, act.p0, p1), env.DB.prepare("DELETE FROM activas WHERE user_id=?").bind(Y), env.DB.prepare("UPDATE estantes SET pag=?, estado=?, fin=? WHERE user_id=? AND book_id=?").bind(p1, fin ? "terminado" : "leyendo", fin ? now() : null, Y, act.book_id)];
        if (fin) q.push(env.DB.prepare("INSERT INTO posts VALUES (?,?,?,?,?,?,?,?,?)").bind(nid(), Y, act.book_id, "terminado", "", null, null, yo.privacidad, now()));
        await env.DB.batch(q);
        return json({ ok: true, s, p1, fin });
      }
    }
    if (r0 === "notas") {
      if (M === "POST") {
        const t = limpia(body.t, 2000), id = String(body.book_id || ""); if (!t || !idSeguro(id)) return err("Escribe la nota.");
        const n = { id: nid(), book_id: id, t, pag: Math.round(Number(body.pag)) || null, imp: body.imp ? 1 : 0, f: now() };
        await env.DB.prepare("INSERT INTO notas VALUES (?,?,?,?,?,?,?)").bind(n.id, Y, n.book_id, n.t, n.pag, n.imp, n.f).run();
        return json({ nota: n });
      }
      if (M === "GET") return json({ notas: (await env.DB.prepare("SELECT * FROM notas WHERE user_id=? AND (?='' OR book_id=?) ORDER BY f DESC LIMIT 500").bind(Y, url.searchParams.get("book") || "", url.searchParams.get("book") || "").all()).results });
      if (M === "DELETE" && r1) { await env.DB.prepare("DELETE FROM notas WHERE id=? AND user_id=?").bind(r1, Y).run(); return json({ ok: true }); }
    }

    /* --- red social --- */
    if (r0 === "muro" && M === "GET") {
      const antes = Number(url.searchParams.get("antes")) || now() + 1, quien = url.searchParams.get("u");
      const extra = quien && idSeguro(quien) ? ` AND p.user_id='${quien}'` : url.searchParams.get("solo") === "amigos" ? ` AND (p.user_id='${Y}' OR EXISTS (SELECT 1 FROM amistades a2 WHERE a2.estado='aceptada' AND ((a2.a='${Y}' AND a2.b=p.user_id) OR (a2.b='${Y}' AND a2.a=p.user_id))))` : "";
      const rows = (await env.DB.prepare(`SELECT p.*, u.nombre, u.usuario, u.avatar, u.titular FROM posts p JOIN usuarios u ON u.id=p.user_id WHERE p.creado<? AND ${SQL_VIS("p", Y)}${extra} ORDER BY p.creado DESC LIMIT 20`).bind(antes).all()).results;
      return json({ posts: await enriquecerPosts(env, rows, Y) });
    }
    if (r0 === "posts" && !r1 && M === "POST") {
      const tipo = ["opinion", "resena", "progreso", "frase"].includes(body.tipo) ? body.tipo : "opinion";
      const vis = VIS.includes(body.visibilidad) ? body.visibilidad : yo.privacidad;
      const texto = limpia(body.texto, 3000), est = Math.round(Number(body.estrellas)) || null;
      const book = body.book_id && idSeguro(body.book_id) ? body.book_id : null;
      if (!texto && !est && tipo !== "progreso") return err("Escribe algo o califica el libro.");
      if (est && !(est >= 1 && est <= 5)) return err("Calificación no válida.");
      if (!(await limite(env, "post:" + Y, 60, 3600e3))) return err("Publicaste mucho en poco tiempo. Espera un rato.", 429);
      const pg = Math.round(Number(body.datos?.pag)), datos = pg > 0 && pg < 30000 ? JSON.stringify({ pag: pg }) : null;
      const id = nid(); await env.DB.prepare("INSERT INTO posts VALUES (?,?,?,?,?,?,?,?,?)").bind(id, Y, book, tipo, texto, est, datos, vis, now()).run();
      return json({ id });
    }
    if (r0 === "posts" && r1) {
      if (!idSeguro(r1)) return err("No existe.", 404);
      const p = await env.DB.prepare(`SELECT p.* FROM posts p WHERE p.id=? AND ${SQL_VIS("p", Y)}`).bind(r1).first();
      if (!p) return err("Esa publicación no existe o no puedes verla.", 404);
      if (!r2 && M === "DELETE") { if (p.user_id !== Y) return err("Solo puedes borrar lo tuyo.", 403); await env.DB.batch([env.DB.prepare("DELETE FROM posts WHERE id=?").bind(r1), env.DB.prepare("DELETE FROM comentarios WHERE post_id=?").bind(r1), env.DB.prepare("DELETE FROM reacciones WHERE post_id=?").bind(r1)]); return json({ ok: true }); }
      if (!r2 && M === "PATCH") { if (p.user_id !== Y) return err("Solo puedes cambiar lo tuyo.", 403); const vis = VIS.includes(body.visibilidad) ? body.visibilidad : p.visibilidad; await env.DB.prepare("UPDATE posts SET visibilidad=?, texto=COALESCE(?,texto) WHERE id=?").bind(vis, body.texto != null ? limpia(body.texto, 3000) : null, r1).run(); return json({ ok: true }); }
      if (r2 === "reaccion" && M === "POST") {
        if (body.tipo && !REACCIONES.includes(body.tipo)) return err("Reacción no válida.");
        if (!body.tipo) await env.DB.prepare("DELETE FROM reacciones WHERE post_id=? AND user_id=?").bind(r1, Y).run();
        else await env.DB.prepare("INSERT OR REPLACE INTO reacciones VALUES (?,?,?,?)").bind(r1, Y, body.tipo, now()).run();
        return json({ post: (await enriquecerPosts(env, [p], Y))[0] });
      }
      if (r2 === "comentarios" && M === "GET") { const cs = (await env.DB.prepare("SELECT c.*, u.nombre, u.usuario, u.avatar FROM comentarios c JOIN usuarios u ON u.id=c.user_id WHERE c.post_id=? ORDER BY c.creado").bind(r1).all()).results; const X = await xpMap(env, cs.map((c) => c.user_id)); return json({ comentarios: cs.map((c) => ({ ...c, xp: X[c.user_id] || 0 })) }); }
      if (r2 === "comentarios" && M === "POST") {
        const t = limpia(body.texto, 1500), e = Math.round(Number(body.estrellas)) || null; if (!t && !e) return err("Escribe tu comentario.");
        if (!(await limite(env, "com:" + Y, 120, 3600e3))) return err("Comentaste mucho en poco tiempo. Espera un rato.", 429);
        await env.DB.prepare("INSERT INTO comentarios VALUES (?,?,?,?,?,?)").bind(nid(), r1, Y, t, e && e >= 1 && e <= 5 ? e : null, now()).run();
        { const cs = (await env.DB.prepare("SELECT c.*, u.nombre, u.usuario, u.avatar FROM comentarios c JOIN usuarios u ON u.id=c.user_id WHERE c.post_id=? ORDER BY c.creado").bind(r1).all()).results; const X = await xpMap(env, cs.map((c) => c.user_id)); return json({ comentarios: cs.map((c) => ({ ...c, xp: X[c.user_id] || 0 })) }); }
      }
    }
    if (r0 === "comentarios" && r1 && M === "DELETE") { await env.DB.prepare("DELETE FROM comentarios WHERE id=? AND (user_id=? OR post_id IN (SELECT id FROM posts WHERE user_id=?))").bind(r1, Y, Y).run(); return json({ ok: true }); }

    if (r0 === "personas" && M === "GET") {
      const q = limpia(url.searchParams.get("q"), 60); const l = patron(q.replace(/@/g, ""));
      const rows = (await env.DB.prepare(`SELECT u.id,u.nombre,u.usuario,u.titular,u.avatar,u.ciudad, ${SQL_USER_VIS("u", Y)} ve FROM usuarios u WHERE u.id<>? AND (?='' OR u.nombre LIKE ? OR u.usuario LIKE ?) ORDER BY u.creado DESC LIMIT 30`).bind(Y, q, l, l).all()).results;
      const X = await xpMap(env, rows.filter((r) => r.ve).map((r) => r.id));
      return json({ personas: rows.map(({ ve, ...r }) => ({ ...r, xp: ve ? X[r.id] || 0 : null })) });
    }
    if (r0 === "u" && r1 && M === "GET") {
      const u = await env.DB.prepare("SELECT * FROM usuarios WHERE usuario=? OR id=?").bind(String(r1).toLowerCase(), r1).first();
      if (!u) return err("Ese lector no existe.", 404);
      const rel = await relacion(env, Y, u.id), ve = puedeVer(u.privacidad, rel);
      const amigosN = (await env.DB.prepare("SELECT COUNT(*) n FROM amistades WHERE estado='aceptada' AND (a=? OR b=?)").bind(u.id, u.id).first()).n;
      const out = { perfil: { ...publico(u), privacidad: u.privacidad }, relacion: rel, puedeVer: ve, amigos: amigosN };
      if (ve) {
        out.resumen = (await resumenes(env, [u.id], tz))[u.id];
        out.estante = (await env.DB.prepare(`SELECT e.estado, e.pag, e.fin, ${LIB_COLS.split(",").map((c) => "l." + c).join(",")} FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id=? ORDER BY COALESCE(e.fin, e.ini) DESC LIMIT 60`).bind(u.id).all()).results;
      }
      return json(out);
    }
    if (r0 === "amistades" && !r1 && M === "GET") {
      const rows = (await env.DB.prepare("SELECT a,b,estado,creado FROM amistades WHERE a=? OR b=?").bind(Y, Y).all()).results;
      const ids = [...new Set(rows.map((r) => (r.a === Y ? r.b : r.a)))];
      const us = ids.length ? (await env.DB.prepare(`SELECT u.id,u.nombre,u.usuario,u.titular,u.avatar, ${SQL_USER_VIS("u", Y)} ve FROM usuarios u WHERE u.id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(ids)).all()).results : [];
      const res = await resumenes(env, us.filter((u) => u.ve).map((u) => u.id), tz); us.forEach((u) => delete u.ve);
      return json({ relaciones: rows.map((r) => ({ otro: r.a === Y ? r.b : r.a, estado: r.estado, direccion: r.a === Y ? "enviada" : "recibida", creado: r.creado })), personas: us, resumen: res });
    }
    if (r0 === "amistades" && r1) {
      if (!idSeguro(r1) || r1 === Y) return err("Persona no válida.");
      const otro = await env.DB.prepare("SELECT id FROM usuarios WHERE id=?").bind(r1).first(); if (!otro) return err("Esa persona no existe.", 404);
      const ex = await env.DB.prepare("SELECT * FROM amistades WHERE (a=? AND b=?) OR (a=? AND b=?)").bind(Y, r1, r1, Y).first();
      if (M === "POST") {
        if (!ex) { await env.DB.prepare("INSERT INTO amistades VALUES (?,?,?,?)").bind(Y, r1, "pendiente", now()).run(); return json({ estado: "enviada" }); }
        if (ex.estado === "pendiente" && ex.b === Y) { await env.DB.prepare("UPDATE amistades SET estado='aceptada' WHERE a=? AND b=?").bind(r1, Y).run(); return json({ estado: "aceptada" }); }
        return json({ estado: ex.estado === "aceptada" ? "aceptada" : "enviada" });
      }
      if (M === "DELETE") { await env.DB.batch([env.DB.prepare("DELETE FROM amistades WHERE (a=? AND b=?) OR (a=? AND b=?)").bind(Y, r1, r1, Y), env.DB.prepare("DELETE FROM elegidos WHERE (user_id=? AND contacto_id=?) OR (user_id=? AND contacto_id=?)").bind(Y, r1, r1, Y)]); return json({ ok: true }); }
    }

    if (r0 === "chats" && M === "GET") {
      const rows = (await env.DB.prepare(`SELECT CASE WHEN de=? THEN para ELSE de END otro, MAX(creado) ult, SUM(CASE WHEN para=? AND leido=0 THEN 1 ELSE 0 END) nl FROM mensajes WHERE de=? OR para=? GROUP BY otro ORDER BY ult DESC LIMIT 50`).bind(Y, Y, Y, Y).all()).results;
      const ids = rows.map((r) => r.otro);
      const us = ids.length ? (await env.DB.prepare(`SELECT id,nombre,usuario,avatar FROM usuarios WHERE id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all()).results : [];
      const ultimos = ids.length ? (await env.DB.batch(ids.map((o) => env.DB.prepare("SELECT de, texto, book_id, creado FROM mensajes WHERE (de=? AND para=?) OR (de=? AND para=?) ORDER BY creado DESC LIMIT 1").bind(Y, o, o, Y)))).map((r) => r.results[0]) : [];
      const X = await xpMap(env, ids);
      return json({ chats: rows.map((r, k) => ({ ...r, ultimo: ultimos[k] })), personas: us.map((u) => ({ ...u, xp: X[u.id] || 0 })) });
    }
    if (r0 === "mensajes" && r1) {
      if (!idSeguro(r1)) return err("Persona no válida.");
      const rel = await relacion(env, Y, r1);
      if (M === "GET") {
        const desde = Number(url.searchParams.get("desde")) || 0;
        const rows = (await env.DB.prepare("SELECT m.*, l.titulo b_titulo, l.autor b_autor, l.portada b_portada FROM mensajes m LEFT JOIN libros l ON l.id=m.book_id WHERE ((de=? AND para=?) OR (de=? AND para=?)) AND m.creado>? ORDER BY m.creado DESC LIMIT 200").bind(Y, r1, r1, Y, desde).all()).results.reverse();
        if (rows.some((m) => m.para === Y && !m.leido)) await env.DB.prepare("UPDATE mensajes SET leido=1 WHERE de=? AND para=? AND leido=0").bind(r1, Y).run();
        return json({ mensajes: rows, amigos: rel.amigos });
      }
      if (M === "POST") {
        if (!rel.amigos) return err("Solo puedes escribirle a tus amistades. Envía una solicitud primero.", 403);
        const t = limpia(body.texto, 2000), b = body.book_id && idSeguro(body.book_id) ? body.book_id : null;
        if (!t && !b) return err("Escribe un mensaje.");
        if (!(await limite(env, "msg:" + Y, 300, 3600e3))) return err("Enviaste muchos mensajes. Espera un rato.", 429);
        const m = { id: nid(), de: Y, para: r1, texto: t, book_id: b, creado: now(), leido: 0 };
        await env.DB.prepare("INSERT INTO mensajes VALUES (?,?,?,?,?,?,?)").bind(...Object.values(m)).run();
        return json({ mensaje: m });
      }
    }
    if (r0 === "novedades" && M === "GET") {
      const [nl, sol] = await env.DB.batch([env.DB.prepare("SELECT COUNT(*) n FROM mensajes WHERE para=? AND leido=0").bind(Y), env.DB.prepare("SELECT COUNT(*) n FROM amistades WHERE b=? AND estado='pendiente'").bind(Y)]);
      return json({ mensajes: nl.results[0].n, solicitudes: sol.results[0].n });
    }

    /* --- liga --- */
    if (r0 === "liga" && M === "GET") {
      const alcance = url.searchParams.get("alcance") === "amigos" ? "amigos" : "global";
      const filtro = alcance === "amigos"
        ? `(u.id='${Y}' OR EXISTS (SELECT 1 FROM amistades am WHERE am.estado='aceptada' AND ((am.a='${Y}' AND am.b=u.id) OR (am.b='${Y}' AND am.a=u.id)))) AND ${SQL_USER_VIS("u", Y)}`
        : SQL_USER_VIS("u", Y);
      const us = (await env.DB.prepare(`SELECT u.id,u.nombre,u.usuario,u.avatar,u.titular FROM usuarios u WHERE (u.en_liga=1 OR u.id=?) AND ${filtro} AND EXISTS (SELECT 1 FROM lecturas x WHERE x.user_id=u.id) LIMIT 300`).bind(Y).all()).results;
      if (!us.some((u) => u.id === Y)) us.push(publico(yo));
      const res = await resumenes(env, us.map((u) => u.id), tz);
      const sem = diaKey(semanaIni(now(), tz), tz);
      const ap = (await env.DB.prepare("SELECT para, COUNT(*) n FROM aplausos WHERE semana=? GROUP BY para").bind(sem).all()).results;
      const apm = Object.fromEntries(ap.map((r) => [r.para, r.n]));
      return json({ lectores: us.map((u) => ({ ...u, ...res[u.id], aplausos: apm[u.id] || 0 })) });
    }
    if (r0 === "aplausos" && r1 && M === "POST") {
      if (!idSeguro(r1) || r1 === Y) return err("No válido.");
      const sem = diaKey(semanaIni(now(), tz), tz);
      const ex = await env.DB.prepare("SELECT 1 FROM aplausos WHERE de=? AND para=? AND semana=?").bind(Y, r1, sem).first();
      if (ex) await env.DB.prepare("DELETE FROM aplausos WHERE de=? AND para=? AND semana=?").bind(Y, r1, sem).run();
      else await env.DB.prepare("INSERT INTO aplausos VALUES (?,?,?)").bind(Y, r1, sem).run();
      return json({ aplaudido: !ex });
    }
    if (r0 === "recomendaciones" && M === "GET") {
      const mios = (await env.DB.prepare(`SELECT l.id, l.titulo, l.titulo_original, l.autor, l.genero, l.idioma, l.ol_work, e.estado, (SELECT MAX(p.estrellas) FROM posts p WHERE p.user_id=e.user_id AND p.book_id=e.book_id) est,
        (SELECT SUM(MAX(x.p1-x.p0,0)) FROM lecturas x WHERE x.user_id=e.user_id AND x.book_id=e.book_id) pags, (SELECT SUM(x.s) FROM lecturas x WHERE x.user_id=e.user_id AND x.book_id=e.book_id) seg, COALESCE((SELECT MAX(x.i) FROM lecturas x WHERE x.user_id=e.user_id AND x.book_id=e.book_id), e.fin, e.ini) ult
        FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id=?`).bind(Y).all()).results;
      const leidos = mios.filter((m) => m.estado !== "lista"), g = calcularGustos(leidos.map((m) => ({ autor: m.autor, genero: m.genero, pags: m.pags || 0, min: (m.seg || 0) / 60, terminado: m.estado === "terminado", estrellas: m.est, ultimo: m.ult })));
      const llano = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
      const tengo = new Set(mios.flatMap((m) => [m.id, m.ol_work, llano(m.titulo), llano(m.titulo_original)]).filter(Boolean)), libre = (x) => !tengo.has(x.id) && !tengo.has(x.ol_work) && !tengo.has(llano(x.titulo)) && !tengo.has(llano(x.tituloOriginal || x.titulo_original));
      const pA = Object.fromEntries(g.autores.map((x) => [x.n, x])), pG = Object.fromEntries(g.generos.map((x) => [x.n, x]));
      const porqueA = (a) => { const x = pA[a]; return x.pags ? `Llevas ${x.pags.toLocaleString("es-MX")} págs. de ${a}` : `Porque leíste a ${a}`; }, porqueG = (n) => (n === g.generos[0]?.n ? `${n}: lo que más lees` : `Te gusta ${n.toLowerCase()}`);
      // de la comunidad
      const cand = (await env.DB.prepare(`SELECT ${LIB_COLS}, (SELECT ROUND(AVG(estrellas),1) FROM posts p WHERE p.book_id=l.id AND estrellas>0 AND ${SQL_VIS("p", Y)}) est, (SELECT COUNT(*) FROM estantes x WHERE x.book_id=l.id) lectores FROM libros l WHERE NOT EXISTS (SELECT 1 FROM estantes e WHERE e.user_id=? AND e.book_id=l.id) LIMIT 1500`).bind(Y).all()).results;
      const idiomas = new Set(["", "Español", ...leidos.map((m) => m.idioma)]);
      const club = cand.filter((L) => libre(L) && idiomas.has(L.idioma || "")).map((L) => {
        const a = String(L.autor).split(/,| y | & /).map((x) => x.trim()).find((x) => pA[x]), wa = a ? pA[a].pct * 12 : 0, wg = pG[L.genero] ? pG[L.genero].pct * 8 : 0, we = L.est ? (L.est - 3) * 0.8 : 0, wl = Math.min(2, (L.lectores || 0) * 0.3);
        return { tipo: "club", ...L, score: wa + wg + we + wl + (L.portada ? 0.2 : 0), porque: wa && wa >= wg * 0.5 ? porqueA(a) : wg ? porqueG(L.genero) : L.est >= 4 ? `★ ${L.est} en Lectómetro` : L.lectores ? `Lo ${L.lectores === 1 ? "lee 1 persona" : `leen ${L.lectores} personas`}` : "Nuevo en el catálogo" };
      }).sort((x, y) => y.score - x.score);
      // del mundo: más de tus autores y lo más leído de tus géneros
      const idi = {}; leidos.forEach((m) => (idi[m.idioma] = (idi[m.idioma] || 0) + 1)); const idioma = Object.entries(idi).filter(([k]) => k).sort((a, b) => b[1] - a[1])[0]?.[0], lang = Object.keys(LANG).find((k) => LANG[k] === idioma) || "spa";
      const fuentes = [...g.autores.slice(0, 2).map((a) => ({ q: `author:"${a.n.replace(/"/g, "")}" language:${lang}`, porque: porqueA(a.n) })), ...g.generos.slice(0, 2).filter((x) => SUBJ[x.n]).map((x) => ({ q: `subject:${SUBJ[x.n]} language:${lang}`, porque: porqueG(x.n), genero: x.n }))];
      const mundo = await Promise.all(fuentes.map((f) => buscarOL(f.q, lang, 1, "readinglog").then((l) => l.filter((x) => x.portada && libre(x)).slice(0, 8).map((x) => ({ ...x, genero: x.genero || f.genero || "", porque: f.porque }))).catch(() => [])));
      const out = [], vistos = new Set(), pilas = [mundo[0], club.filter((x) => x.score >= 1).slice(0, 8), mundo[2] || [], mundo[1], mundo[3] || []].filter((x) => x?.length).map((x) => [...x]);
      while (out.length < 20 && pilas.some((x) => x.length)) for (const l of pilas) { let x; while ((x = l.shift()) && vistos.has(llano(x.titulo))) ; if (x) { vistos.add(llano(x.titulo)); out.push(x); } }
      if (out.length < 12) club.forEach((x) => { if (out.length < 16 && !vistos.has(llano(x.titulo))) { vistos.add(llano(x.titulo)); out.push(x); } });
      return json({ libros: out.slice(0, 20), personalizadas: leidos.length > 0, gustos: { generos: g.generos.slice(0, 3).map((x) => x.n), autores: g.autores.slice(0, 3).map((x) => x.n) } });
    }

    return err("Ruta no encontrada.", 404);
  } catch (e) {
    if (e instanceof Aviso) return err(e.message);
    console.error(req.method, url.pathname, e?.stack || e);
    return err("Algo falló de nuestro lado. Intenta de nuevo en un momento.", 500);
  }
}

async function xpMap(env, ids) {
  ids = [...new Set(ids.filter(Boolean))]; if (!ids.length) return {};
  if (ids.length > 90) { const out = {}; for (let k = 0; k < ids.length; k += 90) Object.assign(out, await xpMap(env, ids.slice(k, k + 90))); return out; }
  const ph = ids.map(() => "?").join(",");
  const [a, b] = await env.DB.batch([env.DB.prepare(`SELECT user_id, SUM(s)/60.0 + SUM(MAX(p1-p0,0)) x FROM lecturas WHERE user_id IN (${ph}) GROUP BY user_id`).bind(...ids), env.DB.prepare(`SELECT user_id, COUNT(*)*100 x FROM estantes WHERE estado='terminado' AND user_id IN (${ph}) GROUP BY user_id`).bind(...ids)]);
  const m = {}; ids.forEach((i) => (m[i] = 0)); a.results.forEach((r) => (m[r.user_id] += r.x)); b.results.forEach((r) => (m[r.user_id] += r.x));
  Object.keys(m).forEach((k) => (m[k] = Math.round(m[k]))); return m;
}
function leerDatos(t) { try { return t ? JSON.parse(t) : null; } catch { return null; } }
async function enriquecerPosts(env, posts, Y) {
  if (!posts.length) return [];
  const ids = posts.map((p) => p.id), ph = ids.map(() => "?").join(",");
  const books = [...new Set(posts.map((p) => p.book_id).filter(Boolean))];
  const [re, mi, co, bk] = await env.DB.batch([
    env.DB.prepare(`SELECT post_id, tipo, COUNT(*) n FROM reacciones WHERE post_id IN (${ph}) GROUP BY post_id, tipo`).bind(...ids),
    env.DB.prepare(`SELECT post_id, tipo FROM reacciones WHERE user_id=? AND post_id IN (${ph})`).bind(Y, ...ids),
    env.DB.prepare(`SELECT post_id, COUNT(*) n FROM comentarios WHERE post_id IN (${ph}) GROUP BY post_id`).bind(...ids),
    env.DB.prepare(`SELECT ${LIB_COLS} FROM libros WHERE id IN (${books.length ? books.map(() => "?").join(",") : "''"})`).bind(...books),
  ]);
  const B = Object.fromEntries(bk.results.map((b) => [b.id, b]));
  const X = await xpMap(env, posts.map((p) => p.user_id));
  return posts.map((p) => ({
    ...p, xp: X[p.user_id] || 0, datos: leerDatos(p.datos), libro: B[p.book_id] || null,
    reacciones: Object.fromEntries(re.results.filter((r) => r.post_id === p.id).map((r) => [r.tipo, r.n])),
    miReaccion: mi.results.find((r) => r.post_id === p.id)?.tipo || null,
    comentarios: co.results.find((r) => r.post_id === p.id)?.n || 0,
    mio: p.user_id === Y,
  }));
}
