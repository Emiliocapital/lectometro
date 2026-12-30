// Lectómetro · qué se registra del uso de la app y qué ve quien la administra
const DIA = 864e5;
export const TIPOS = ["registro", "entrar", "recuperar", "activo", "descarga", "widget", "instalar"];
export function dispositivo(ua = "") {
  if (/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless/i.test(ua)) return "";
  if (/LectometroNativa/.test(ua)) return /iphone|ipad/i.test(ua) ? "App de iPhone" : "App de Mac";
  return /iphone|ipod/i.test(ua) ? "iPhone" : /ipad/i.test(ua) ? "iPad" : /android/i.test(ua) ? "Android" : /macintosh|mac os/i.test(ua) ? "Mac" : /windows/i.test(ua) ? "Windows" : /linux|cros/i.test(ua) ? "Linux" : "Otro";
}
export const paisDe = (req) => { const p = String(req.cf?.country || req.headers.get("cf-ipcountry") || "").toUpperCase(); return /^[A-Z]{2}$/.test(p) && p !== "XX" && p !== "T1" ? p : ""; };
/* Solo el sitio de donde llegó, nunca la dirección completa */
export const origenDe = (r) => { try { const h = new URL(r).hostname.replace(/^www\./, "").toLowerCase(); return /^[a-z0-9.-]{3,60}$/.test(h) && !/lectometro\.pages\.dev$|^127\.|^localhost/.test(h) ? h : ""; } catch { return ""; } };

export async function anotar(env, req, tipo, uid = null, ref = "") {
  try { await env.DB.prepare("INSERT INTO eventos (t,tipo,user_id,pais,disp,ref) VALUES (?,?,?,?,?,?)").bind(Date.now(), tipo, uid, paisDe(req), dispositivo(req.headers.get("user-agent") || ""), origenDe(ref)).run(); } catch (e) { console.error("evento", tipo, e?.message); }
}
export async function contarVisita(env, req, ref, dia) {
  const d = dispositivo(req.headers.get("user-agent") || ""); if (!d) return;
  const filas = [["visita", ""], ["disp", d], ["pais", paisDe(req) || "—"], ["ref", origenDe(ref) || "directo"]];
  await env.DB.batch(filas.map(([c, v]) => env.DB.prepare("INSERT INTO conteos VALUES (?,?,?,1) ON CONFLICT(dia,clave,valor) DO UPDATE SET n=n+1").bind(dia, c, v)));
}
/* Una vez por hora se guarda la última vez que entró; una vez al día, que estuvo activa */
export async function marcarVisto(env, req, u, dia, diaPrevio) {
  await env.DB.prepare("UPDATE usuarios SET visto=? WHERE id=?").bind(Date.now(), u.id).run(); if (dia !== diaPrevio) await anotar(env, req, "activo", u.id);
}

export async function panel(env, tz, fx, ahora = Date.now()) {
  const min = -tz * 60000, D = `date((t + ${min})/1000,'unixepoch')`, desde = ahora - 30 * DIA, hoy = new Date(ahora + min).toISOString().slice(0, 10), d30 = new Date(ahora + min - 29 * DIA).toISOString().slice(0, 10), d7 = new Date(ahora + min - 6 * DIA).toISOString().slice(0, 10), iniHoy = Date.parse(hoy + "T00:00:00Z") - min;
  const q = (s, ...b) => env.DB.prepare(s).bind(...b);
  const [tot, serie, vis, grupos, desc, personas, ult] = (await env.DB.batch([
    q("SELECT COUNT(*) cuentas, SUM(creado>?1) nuevas7, SUM(visto>=?2) hoy, SUM(visto>?1) act7, SUM(visto>?3) act30, (SELECT COUNT(DISTINCT user_id) FROM llaves) conWidget, (SELECT COUNT(DISTINCT user_id) FROM suscripciones) conAvisos FROM usuarios", ahora - 7 * DIA, iniHoy, desde),
    q(`SELECT ${D} dia, tipo, COUNT(*) n FROM eventos WHERE t>? GROUP BY dia, tipo`, desde),
    q("SELECT dia, n FROM conteos WHERE clave='visita' AND dia>=?", d30),
    q("SELECT clave, valor, SUM(n) n FROM conteos WHERE clave<>'visita' AND dia>=? GROUP BY clave, valor ORDER BY n DESC LIMIT 60", d30),
    q("SELECT COUNT(*) total, COUNT(user_id) conCuenta, SUM(t>?) semana FROM eventos WHERE tipo='descarga'", ahora - 7 * DIA),
    q(`SELECT u.nombre, u.usuario, u.email, u.edad, u.acepto_en, u.avatar, u.id, u.creado, u.visto, (SELECT MAX(t) FROM eventos e WHERE e.user_id=u.id AND e.tipo='entrar') entro, (SELECT COUNT(*) FROM eventos e WHERE e.user_id=u.id AND e.tipo='descarga') descargas, (SELECT COUNT(*) FROM llaves l WHERE l.user_id=u.id) widgets,
      (SELECT pais FROM eventos e WHERE e.user_id=u.id AND e.pais<>'' ORDER BY t DESC LIMIT 1) pais, (SELECT disp FROM eventos e WHERE e.user_id=u.id AND e.disp<>'' ORDER BY t DESC LIMIT 1) disp, (SELECT ref FROM eventos e WHERE e.user_id=u.id AND e.tipo='registro' LIMIT 1) ref FROM usuarios u ORDER BY COALESCE(u.visto,u.creado) DESC LIMIT 300`),
    q("SELECT e.t, e.tipo, e.pais, e.disp, e.ref, u.nombre, u.usuario FROM eventos e LEFT JOIN usuarios u ON u.id=e.user_id WHERE e.tipo<>'activo' ORDER BY e.t DESC LIMIT 40"),
  ])).map((r) => r.results);
  const dias = [...Array(30)].map((_, k) => new Date(Date.parse(d30) + k * DIA).toISOString().slice(0, 10)), de = (t) => dias.map((d) => serie.find((x) => x.dia === d && x.tipo === t)?.n || 0), v = dias.map((d) => vis.find((x) => x.dia === d)?.n || 0);
  let github = null; const repo = (await q("SELECT valor FROM ajustes WHERE clave='github'").first())?.valor;
  if (/^[\w.-]+\/[\w.-]+$/.test(repo || "")) { try { const [r, l] = await Promise.all([fx("https://api.github.com/repos/" + repo, {}, 3600), fx(`https://api.github.com/repos/${repo}/releases?per_page=30`, {}, 3600)]); github = { repo, estrellas: r.stargazers_count || 0, copias: r.forks_count || 0, descargas: (Array.isArray(l) ? l : []).flatMap((x) => x.assets || []).reduce((a, x) => a + (x.download_count || 0), 0) }; } catch { github = { repo }; } }
  return { totales: { ...tot[0], visitas30: v.reduce((a, b) => a + b, 0), visitas7: v.slice(-7).reduce((a, b) => a + b, 0), visitasHoy: v.at(-1), descargas: desc[0] }, dias, series: { visitas: v, activas: de("activo"), registros: de("registro"), descargas: de("descarga") }, grupos: { pais: grupos.filter((g) => g.clave === "pais").slice(0, 8), disp: grupos.filter((g) => g.clave === "disp").slice(0, 8), ref: grupos.filter((g) => g.clave === "ref").slice(0, 8) }, personas, ultimos: ult, github };
}
