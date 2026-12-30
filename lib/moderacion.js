// Lectómetro · reportes, bloqueos y lo que atiende quien administra
import { anotarIncidente, hayEspacio, leerArchivo, revisarFoto } from "./revision.js";
import { vetar } from "./bajas.js";
import { ESTADOS } from "./club.js";
const DIA = 864e5, MOTIVOS = ["menores", "sexual", "intima", "suplanta", "acoso", "violencia", "spam", "otro"];
export async function moderacion(c) {
  const { env, borrarCuenta, yo, M, r0, r1, r2, body, json, err, limite, idSeguro, visible } = c, Y = yo.id, q = (s, ...b) => env.DB.prepare(s).bind(...b);
  if (r0 === "reportes" && M === "POST") {
    const { tipo, motivo } = body, id = String(body.id || ""); if (!idSeguro(id) || !MOTIVOS.includes(motivo)) return err("Elige un motivo.");
    if (!(await limite(env, "rep:" + Y, 30, DIA))) return err("Recibimos muchos reportes tuyos hoy. Gracias: ya los estamos revisando.", 429);
    const pruebas = [], caps = (Array.isArray(body.evidencias) ? body.evidencias : []).slice(0, 3); if (caps.length && (!(await hayEspacio(env)) || !(await limite(env, "evi:" + Y, 6, DIA)))) return err("Hoy ya no podemos recibir más capturas. Quítalas y manda el reporte: también lo revisamos.", 429);
    for (const x of caps) { const f = String(x).length < 1200000 && leerArchivo(x, "image"); if (!f) return err("Una de las capturas no se puede leer. Usa JPG, PNG o WebP."); const v = await revisarFoto(env, f); if (!v.ok) return err(["sinrevision", "cupo"].includes(v.motivo) ? "No pudimos revisar tus capturas ahora. Manda el reporte sin ellas." : "No subas la foto íntima ni contenido sexual. Basta una captura del mensaje o del perfil; la foto que te mandaron ya queda retenida.", 422); pruebas.push(f); }
    let de, extracto = "";
    if (tipo === "mensaje") { const m = await q("SELECT * FROM mensajes WHERE id=? AND para=?", id, Y).first(); if (m) { de = m.de; extracto = [m.texto, m.trans && "Audio: " + m.trans, m.liga, m.adj && (m.adj_tipo === "foto" ? "[foto]" : "[audio]")].filter(Boolean).join(" · "); if (m.adj) await q("UPDATE adjuntos SET estado='retenido' WHERE id=?", m.adj).run(); } } // deja de verse mientras se revisa
    else if (tipo === "post") { const p = await visible(id); if (p && p.user_id !== Y) { de = p.user_id; extracto = p.texto; } }
    else if (tipo === "comentario") { const x = await q("SELECT * FROM comentarios WHERE id=? AND user_id<>?", id, Y).first(); if (x && (await visible(x.post_id))) { de = x.user_id; extracto = x.texto; } }
    else if (tipo === "persona" && id !== Y) { de = id; extracto = "Perfil"; }
    const u = de && (await q("SELECT id, nombre, usuario, email FROM usuarios WHERE id=?", de).first()); if (!u) return err("Eso ya no existe.", 404);
    const detalle = String(body.detalle || "").trim().slice(0, 300); const inc = await anotarIncidente(env, u, { motivo, origen: tipo, ref: id, extracto: extracto + (detalle ? "\nQuien reporta dice: " + detalle : ""), reporta: Y }); for (const f of pruebas) await q("INSERT INTO evidencias VALUES (?,?,?,?,?)", crypto.randomUUID(), inc, f.mime, f.b64, Date.now()).run(); return json({ ok: true });
  }
  if (r0 === "bloqueos") {
    if (M === "GET") return json({ personas: (await q("SELECT u.id, u.nombre, u.usuario, u.avatar FROM bloqueos b JOIN usuarios u ON u.id=b.para WHERE b.de=? ORDER BY b.creado DESC", Y).all()).results });
    if (!idSeguro(r1) || r1 === Y) return err("Persona no válida.");
    if (M === "POST") { await env.DB.batch([q("INSERT OR IGNORE INTO bloqueos VALUES (?,?,?)", Y, r1, Date.now()), q("DELETE FROM amistades WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)", Y, r1), q("DELETE FROM elegidos WHERE (user_id=?1 AND contacto_id=?2) OR (user_id=?2 AND contacto_id=?1)", Y, r1)]); return json({ ok: true }); }
    if (M === "DELETE") { await q("DELETE FROM bloqueos WHERE de=? AND para=?", Y, r1).run(); return json({ ok: true }); }
  }
  if (r0 !== "admin" || !yo.admin) return null;
  if (r1 === "revision" && M === "GET") {
    const [inc, sug, pau] = (await env.DB.batch([q("SELECT i.*, u.pausado, u.baja, (SELECT COUNT(*) FROM evidencias e WHERE e.incidente=i.id) pruebas, (SELECT m.adj_tipo FROM mensajes m WHERE m.id=i.ref AND i.origen='mensaje') adj FROM incidentes i LEFT JOIN usuarios u ON u.id=i.user_id WHERE i.estado='abierto' ORDER BY i.motivo='menores' DESC, pruebas>0 DESC, i.t DESC LIMIT 100"), q("SELECT s.*, u.nombre, u.usuario FROM sugerencias s JOIN usuarios u ON u.id=s.user_id ORDER BY s.estado='nueva' DESC, s.creado DESC LIMIT 100"), q("SELECT id, nombre, usuario, baja FROM usuarios WHERE pausado=1 OR baja IS NOT NULL")])).map((r) => r.results);
    return json({ incidentes: inc.map(({ reporta, ...i }) => ({ ...i, reportado: !!reporta })), sugerencias: sug, pausadas: pau });
  }
  if (r1 === "foto" && r2 && M === "GET") { // solo lo que alguien reportó, y nunca si el motivo es protección de menores
    const a = await q("SELECT a.mime, a.datos FROM incidentes i JOIN mensajes m ON m.id=i.ref JOIN adjuntos a ON a.id=m.adj WHERE i.id=? AND i.origen='mensaje' AND i.reporta IS NOT NULL AND NOT EXISTS (SELECT 1 FROM incidentes o WHERE o.ref=i.ref AND o.motivo='menores') AND i.estado='abierto'", r2).first(); if (!a) return err("No se puede mostrar.", 404);
    return json({ datos: `data:${a.mime};base64,${a.datos}` });
  }
  if (r1 === "evidencias" && r2 && M === "GET") return json({ fotos: (await q("SELECT e.mime, e.datos FROM evidencias e JOIN incidentes i ON i.id=e.incidente WHERE i.id=? AND i.motivo<>'menores' AND NOT EXISTS (SELECT 1 FROM incidentes o WHERE o.ref=i.ref AND o.motivo='menores') ORDER BY e.creado", r2).all()).results.map((e) => `data:${e.mime};base64,${e.datos}`) });
  /* Ficha de una persona: solo se lee. Sin contraseñas, notas privadas ni conversaciones */
  if (r1 === "persona" && r2 && M === "GET") {
    const [u, est, lec, dias, pos, com, cu, inc, con] = (await env.DB.batch([
      q("SELECT id, nombre, usuario, email, edad, titular, bio, ciudad, avatar, privacidad, meta_diaria, creado, visto, acepto_ver, acepto_en, pausado, baja FROM usuarios WHERE id=?", r2),
      q("SELECT l.titulo, l.autor, l.paginas, e.estado, e.pag, e.ini, e.fin FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id=? ORDER BY COALESCE(NULLIF(e.fin,0), e.ini) DESC LIMIT 100", r2),
      q("SELECT COUNT(*) n, COALESCE(SUM(s),0) s, COALESCE(SUM(MAX(p1-p0,0)),0) p FROM lecturas WHERE user_id=?", r2),
      q("SELECT x.i, x.s, x.p0, x.p1, l.titulo FROM lecturas x JOIN libros l ON l.id=x.book_id WHERE x.user_id=? ORDER BY x.i DESC LIMIT 30", r2),
      q("SELECT p.tipo, p.texto, p.estrellas, p.creado, l.titulo FROM posts p LEFT JOIN libros l ON l.id=p.book_id WHERE p.user_id=? AND p.visibilidad<>'yo' ORDER BY p.creado DESC LIMIT 30", r2),
      q("SELECT texto, creado FROM comentarios c WHERE user_id=? AND NOT EXISTS (SELECT 1 FROM posts p WHERE p.id=c.post_id AND p.visibilidad='yo') ORDER BY creado DESC LIMIT 30", r2),
      q("SELECT (SELECT COUNT(*) FROM amistades WHERE estado='aceptada' AND (a=?1 OR b=?1)) amistades, (SELECT COUNT(*) FROM mensajes WHERE de=?1) mensajes, (SELECT COUNT(*) FROM notas WHERE user_id=?1) notas", r2),
      q("SELECT t, motivo, origen, bloqueado, estado FROM incidentes WHERE user_id=? ORDER BY t DESC LIMIT 30", r2),
      q("SELECT que, version, t FROM consentimientos WHERE user_id=? ORDER BY t DESC", r2),
    ])).map((r) => r.results); if (!u[0]) return err("Esa persona no existe.", 404);
    return json({ persona: u[0], estante: est, lectura: lec[0], ultimas: dias, posts: pos, comentarios: com, cuentas: cu[0], incidentes: inc, consentimientos: con });
  }
  if (r1 === "incidentes" && r2 && M === "POST") {
    const i = await q("SELECT * FROM incidentes WHERE id=?", r2).first(); if (!i) return err("Ya no existe.", 404); const a = body.accion, grave = !!(i.ref && (await q("SELECT 1 FROM incidentes WHERE ref=? AND motivo='menores'", i.ref).first()));
    if (a === "pausar" || a === "reactivar") { if ((await q("SELECT baja FROM usuarios WHERE id=?", i.user_id).first())?.baja) return err("Esta cuenta está dada de baja."); if (i.user_id === Y) return err("No puedes pausar tu propia cuenta."); await q("UPDATE usuarios SET pausado=? WHERE id=?", a === "pausar" ? 1 : 0, i.user_id).run(); return json({ ok: true }); }
    if (a === "baja") { // cierra sus sesiones, impide entrar y veta su correo, aparato y red; los datos se quedan como prueba
      if (i.user_id === Y) return err("No puedes dar de baja tu propia cuenta.");
      await env.DB.batch([q("UPDATE usuarios SET baja=?, pausado=1 WHERE id=?", Date.now(), i.user_id), vetar(env, i.user_id), ...["sesiones_login", "llaves", "suscripciones"].map((t) => q(`DELETE FROM ${t} WHERE user_id=?`, i.user_id))]);
      if (!(await q("SELECT 1 FROM vetos WHERE user_id=?", i.user_id).first())) { await q("UPDATE incidentes SET estado='cerrado', cerrado=? WHERE id=?", Date.now(), r2).run(); return json({ ok: true, aviso: "La cuenta quedó de baja, pero no había señales guardadas para impedir que abra otra." }); }
    } else if (a === "borrar") {
      if (grave || i.motivo === "menores") return err("Esto no se borra: es evidencia. Primero denúncialo.");
      if (!i.ref) return err("No hay nada que borrar."); if (["mensaje", "audio"].includes(i.origen)) await env.DB.batch([q("DELETE FROM adjuntos WHERE id=(SELECT adj FROM mensajes WHERE id=?)", i.ref), q("DELETE FROM mensajes WHERE id=?", i.ref)]);
      else if (i.origen === "post") await env.DB.batch(["posts WHERE id", "comentarios WHERE post_id", "reacciones WHERE post_id"].map((t) => q(`DELETE FROM ${t}=?`, i.ref)));
      else if (i.origen === "comentario") await q("DELETE FROM comentarios WHERE id=?", i.ref).run(); else return err("No hay nada que borrar.");
    } else if (a === "cerrar") { if (i.origen === "mensaje" && !grave && !(await q("SELECT 1 FROM incidentes WHERE ref=? AND id<>? AND estado='abierto' AND reporta IS NOT NULL", i.ref, i.id).first())) await q("UPDATE adjuntos SET estado='ok' WHERE id=(SELECT adj FROM mensajes WHERE id=?)", i.ref).run(); } else return err("Acción no válida.");
    await q("UPDATE incidentes SET estado='cerrado', cerrado=? WHERE id=?", Date.now(), r2).run(); if (a === "cerrar") await q("DELETE FROM vetos WHERE user_id=?1 AND NOT EXISTS (SELECT 1 FROM usuarios WHERE id=?1) AND NOT EXISTS (SELECT 1 FROM incidentes WHERE user_id=?1 AND (estado='abierto' OR motivo='menores'))", i.user_id).run(); // borró su cuenta y el reporte no procedió: puede volver
    return json({ ok: true });
  }
  /* Para cuando alguien lo pide por escrito o su tutor lo solicita. Hay que escribir el usuario, para no borrar a otra persona */
  if (r1 === "cuenta" && r2 && M === "DELETE") {
    const u = await q("SELECT * FROM usuarios WHERE id=?", r2).first(); if (!u) return err("Esa cuenta ya no existe.", 404); if (u.id === Y || u.admin) return err("Una cuenta que administra no se borra desde aquí.");
    if (String(c.url.searchParams.get("usuario") || "").toLowerCase() !== u.usuario) return err("El usuario no coincide. No se borró nada."); await borrarCuenta(env, u, []); return json({ ok: true });
  }
  if (r1 === "pausa" && r2 && M === "DELETE") { await env.DB.batch([q("UPDATE usuarios SET pausado=0, baja=NULL WHERE id=?", r2), q("DELETE FROM vetos WHERE user_id=?", r2)]); return json({ ok: true }); }
  if (r1 === "sugerencias" && r2 && M === "PATCH") { if (!ESTADOS.includes(body.estado)) return err("Estado no válido."); await q("UPDATE sugerencias SET estado=?, respuesta=?, cambio=? WHERE id=?", body.estado, String(body.respuesta || "").trim().slice(0, 300), Date.now(), r2).run(); return json({ ok: true }); }
  return null;
}
