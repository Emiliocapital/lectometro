// Lectómetro · bingo lector, buzón de sugerencias y tema del mes
import { pasaTexto } from "./revision.js";
export const PALETAS = ["vino", "trueno", "peonia", "olivo", "bambu", "mora", "ylang"];
/* Si nadie propuso tema para el mes, sale uno de aquí */
const DE_CASA = [["Empezar de nuevo", "Primeros libros, primeras páginas, primeras veces.", "trueno"], ["Historias de amor", "De las que terminan bien y de las que no.", "peonia"], ["Escritas por mujeres", "Autoras de ayer y de hoy.", "mora"], ["Mes del libro", "Ese pendiente que llevas años posponiendo.", "olivo"], ["Viajes sin maleta", "Libros que ocurren muy lejos de tu casa.", "bambu"], ["Voces diversas", "Historias contadas desde otro lugar.", "ylang"], ["Lecturas de verano", "Ligeras, frescas y para leer afuera.", "ylang"], ["Misterio en casa", "Pistas, sospechas y finales inesperados.", "trueno"], ["Letras mexicanas", "Autoras y autores de México.", "olivo"], ["Noches de terror", "Para leer con la luz prendida.", "vino"], ["Vidas reales", "Biografías, memorias y diarios.", "mora"], ["Releer un favorito", "Vuelve al libro que más te gustó.", "vino"]];
export const mesSig = (m) => { const [a, x] = m.split("-").map(Number); return x === 12 ? `${a + 1}-01` : `${a}-${String(x + 1).padStart(2, "0")}`; };
const LISTA = "SELECT t.id, t.titulo, t.descr, t.paleta, t.user_id, u.nombre por, u.usuario, (SELECT COUNT(*) FROM votos v WHERE v.mes=t.mes AND v.tema_id=t.id) votos FROM temas t JOIN usuarios u ON u.id=t.user_id AND u.baja IS NULL WHERE t.mes=? ORDER BY votos DESC, t.creado";
/* Gana el más votado; si hay empate, el que se propuso primero */
export async function temaDe(env, mes) {
  const t = await env.DB.prepare(LISTA + " LIMIT 1").bind(mes).first(); if (t) return { titulo: t.titulo, descr: t.descr, paleta: t.paleta, por: t.por || "", mes };
  const [titulo, descr, paleta] = DE_CASA[Number(mes.slice(5)) - 1]; return { titulo, descr, paleta, por: "", mes };
}
const nid = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => b.toString(16).padStart(2, "0")).join("");
const limpio = (t, n) => String(t ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").trim().slice(0, n);
export const ESTADOS = ["nueva", "revisando", "planeada", "hecha", "no"];

export async function club(c) {
  const { env, ctx, yo, M, r0, r1, body, hoy, mesTema, json, err, nivel, limite } = c, Y = yo.id, mes = hoy.slice(0, 7), q = (s, ...b) => env.DB.prepare(s).bind(...b);

  /* --- bingo: las casillas se calculan en la app con tus lecturas; aquí solo se guardan las que marcas a mano --- */
  if (r0 === "bingo" && M === "GET") { const r = await q("SELECT datos FROM bingos WHERE user_id=? AND mes=?", Y, mes).first(); let d = {}; try { d = JSON.parse(r?.datos || "{}"); } catch {} return json({ mes, datos: d }); }
  if (r0 === "bingo" && M === "PUT") {
    if (body.mes && body.mes !== mes) return err("Ya empezó un tablero nuevo. Vuelve a abrir el bingo.", 409);
    const lista = (x, n) => (Array.isArray(x) ? [...new Set(x.filter((k) => typeof k === "string" && /^[a-z0-9]{2,12}$/.test(k)))].slice(0, n) : []), lin = Math.max(0, Math.min(12, Math.round(Number(body.lineas)) || 0));
    let marcas = lista(body.marcas, 30); if (typeof body.k === "string") { let v = {}; try { v = JSON.parse((await q("SELECT datos FROM bingos WHERE user_id=? AND mes=?", Y, mes).first())?.datos || "{}"); } catch {} marcas = lista([...(v.marcas || []).filter((x) => x !== body.k), ...(body.on ? [body.k] : [])], 30); } // se junta con lo marcado en otro aparato
    const d = { marcas, quita: (await nivel()) >= 3 ? lista(body.quita, 1) : [], lineas: lin };
    await q("INSERT OR REPLACE INTO bingos VALUES (?,?,?)", Y, mes, JSON.stringify(d)).run(); return json({ ok: true, datos: d });
  }

  /* --- buzón --- */
  if (r0 === "sugerencias" && !r1 && M === "GET") {
    const [mias, hechas] = (await env.DB.batch([q("SELECT id, texto, mencion, estado, respuesta, creado, cambio FROM sugerencias WHERE user_id=? ORDER BY creado DESC LIMIT 50", Y), q("SELECT s.id, s.texto, s.respuesta, s.cambio, CASE WHEN s.mencion=1 AND u.baja IS NULL THEN u.nombre END nombre FROM sugerencias s JOIN usuarios u ON u.id=s.user_id WHERE s.estado='hecha' ORDER BY s.cambio DESC LIMIT 50")])).map((r) => r.results);
    return json({ mias, hechas: hechas.map((h) => ({ ...h, texto: h.respuesta || "Una mejora que alguien pidió en el buzón." })).map(({ respuesta, ...h }) => h) }); // en público va lo que escribió quien administra, no el mensaje original
  }
  if (r0 === "sugerencias" && !r1 && M === "POST") {
    const t = limpio(body.texto, 1000); if (t.length < 5) return err("Cuéntanos tu idea con un poco más de detalle.");
    if (typeof body.mencion !== "boolean") return err("Elige si podemos mencionar tu nombre.");
    if (!(await limite(env, "sug:" + Y, 10, 864e5))) return err("Recibimos varias ideas tuyas hoy. Mañana puedes mandar más.", 429);
    const no = await pasaTexto(env, ctx, yo, t, "sugerencia"); if (no) return err(no, 422);
    await q("INSERT INTO sugerencias (id,user_id,texto,mencion,creado) VALUES (?,?,?,?,?)", nid(), Y, t, body.mencion ? 1 : 0, Date.now()).run(); return json({ ok: true });
  }
  if (r0 === "sugerencias" && r1 && M === "PATCH") { if (typeof body.mencion !== "boolean") return err("Elige si podemos mencionar tu nombre."); await q("UPDATE sugerencias SET mencion=? WHERE id=? AND user_id=?", body.mencion ? 1 : 0, r1, Y).run(); return json({ ok: true }); }
  if (r0 === "sugerencias" && r1 && M === "DELETE") { await q("DELETE FROM sugerencias WHERE id=? AND user_id=?", r1, Y).run(); return json({ ok: true }); }

  /* --- tema del mes: proponen las cuentas de nivel Legendario (y quien administra); vota todo el mundo --- */
  if (r0 === "temas") {
    const prox = mesSig(mesTema), puede = async () => !!yo.admin || (await nivel()) >= 4;
    if (M === "GET") { const [ops, v] = (await env.DB.batch([q(LISTA, prox), q("SELECT tema_id FROM votos WHERE mes=? AND user_id=?", prox, Y)])).map((r) => r.results); return json({ actual: await temaDe(env, mesTema), mes: prox, opciones: ops.map(({ user_id, ...o }) => ({ ...o, mio: user_id === Y })), voto: v[0]?.tema_id || null, puedo: await puede() }); }
    if (r1 === "voto" && M === "POST") { const t = await q("SELECT id FROM temas WHERE id=? AND mes=?", String(body.id || ""), prox).first(); if (!t) return err("Ese tema ya no está en la votación.", 404); await q("INSERT OR REPLACE INTO votos VALUES (?,?,?,?)", prox, Y, t.id, Date.now()).run(); return json({ ok: true }); }
    if (!r1 && M === "POST") {
      if (!(await puede())) return err("Proponer el tema del mes se desbloquea en el nivel Legendario.", 403);
      const ti = limpio(body.titulo, 50).replace(/\n/g, " "), de = limpio(body.descr, 140).replace(/\n/g, " "); if (ti.length < 3) return err("Ponle nombre al tema."); if (!PALETAS.includes(body.paleta)) return err("Elige sus colores.");
      const no = await pasaTexto(env, ctx, yo, ti + ". " + de, "tema"); if (no) return err(no, 422);
      const ya = await q("SELECT id FROM temas WHERE mes=? AND user_id=?", prox, Y).first(), id = nid();
      if (ya) { if ((await q("SELECT COUNT(*) n FROM votos WHERE tema_id=? AND user_id<>?", ya.id, Y).first()).n) return err("Tu tema ya tiene votos: no se puede cambiar.", 409); await q("UPDATE temas SET titulo=?, descr=?, paleta=? WHERE id=?", ti, de, body.paleta, ya.id).run(); }
      else await q("INSERT INTO temas VALUES (?,?,?,?,?,?,?)", id, prox, Y, ti, de, body.paleta, Date.now()).run();
      return json({ ok: true });
    }
  }
  return null;
}
