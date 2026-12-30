// Lectómetro · recordatorios personalizados: a quién, a qué hora y qué decirle
const TZ0 = "America/Mexico_City", DIA = 864e5;
const TIPOS = ["meta", "libro", "resumen", "social"];
const PUSH_HOSTS = ["fcm.googleapis.com", "push.apple.com", "push.services.mozilla.com", "notify.windows.com"];

/* ---------- tiempo local de cada persona ---------- */
const fmts = new Map();
export function zonaValida(tz) { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return typeof tz === "string" && tz.length < 60; } catch { return false; } }
function preguntar(ms, tz) {
  let f = fmts.get(tz); if (!f) { f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }); fmts.set(tz, f); }
  const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute), dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}
/* Preguntarle a Intl por cada lectura es lo que más tarda. Una zona solo cambia de hora con el horario de verano: si al empezar y al acabar un tramo de diez días lleva la misma diferencia, vale para todo el tramo */
const TRAMO = 10 * DIA, difs = new Map(), dif = (n, tz) => { const k = tz + n; if (!difs.has(k)) { const l = preguntar(n * TRAMO, tz); difs.set(k, Date.parse(l.dia + "T00:00:00Z") + l.min * 60e3 - n * TRAMO); } return difs.get(k); };
export function local(ms, tz = TZ0) {
  const n = Math.floor(ms / TRAMO), d = dif(n, tz); if (d !== dif(n + 1, tz)) return preguntar(ms, tz);
  const x = new Date(ms + d); return { dia: x.toISOString().slice(0, 10), min: x.getUTCHours() * 60 + x.getUTCMinutes(), dow: x.getUTCDay() };
}
const aMin = (h) => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ""); return m ? Math.min(1439, Number(m[1]) * 60 + Number(m[2])) : null; };
const aHora = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const masDia = (k, n) => new Date(Date.parse(k + "T00:00:00Z") + n * DIA).toISOString().slice(0, 10);

/* La hora a la que esa persona suele abrir su libro, diez minutos antes */
export function horaHabitual(lecturas, tz, ahora = Date.now()) {
  const ms = lecturas.filter((x) => x.s > 60 && x.i > ahora - 60 * DIA).map((x) => local(x.i, tz).min);
  if (ms.length < 3) return "20:30";
  let mejor = [], ini = 0;
  for (const m of ms) { const g = ms.filter((x) => x >= m && x < m + 120); if (g.length > mejor.length) { mejor = g; ini = m; } }
  const prom = mejor.reduce((a, b) => a + b, 0) / mejor.length || ini;
  return aHora(Math.max(7 * 60, Math.min(22 * 60 + 30, Math.round((prom - 10) / 5) * 5)));
}

/* ---------- preferencias ---------- */
export function leerConf(t) {
  let c = {}; try { c = JSON.parse(t || "{}") || {}; } catch {}
  return { on: c.on ? 1 : 0, hora: aMin(c.hora) != null ? c.hora : "auto", h: aMin(c.h) != null ? c.h : "20:30", tz: zonaValida(c.tz) ? c.tz : TZ0, dias: Array.isArray(c.dias) ? c.dias.filter((d) => d >= 0 && d <= 6) : [0, 1, 2, 3, 4, 5, 6], tipos: Object.fromEntries(TIPOS.map((k) => [k, c.tipos?.[k] === 0 ? 0 : 1])) };
}
export function guardarConf(prev, b, habitual) {
  const c = { ...prev };
  if ("on" in b) c.on = b.on ? 1 : 0;
  if ("hora" in b) c.hora = b.hora !== "auto" && aMin(b.hora) != null ? aHora(aMin(b.hora)) : "auto";
  if (zonaValida(b.tz)) c.tz = b.tz;
  if (Array.isArray(b.dias)) c.dias = [...new Set(b.dias.map(Number))].filter((d) => d >= 0 && d <= 6).sort();
  if (b.tipos && typeof b.tipos === "object") c.tipos = Object.fromEntries(TIPOS.map((k) => [k, k in b.tipos ? (b.tipos[k] ? 1 : 0) : c.tipos[k]]));
  c.h = c.hora === "auto" ? habitual(c.tz) : c.hora;
  return c;
}

/* ---------- qué decir ---------- */
const corto = (s, n = 42) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; };
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const dur = (min) => { min = Math.max(1, Math.round(min)); const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`; };
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const historial = (t) => { try { const l = JSON.parse(t || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
/* Lo que valía un día según su historial [["AAAA-MM-DD", valor], ...] */
const vigente = (hist, dia) => { let v = hist[0]?.[1]; for (const [d, x] of hist) if (d <= dia) v = x; return v; };

/* ---------- las mismas cuentas que hace la app (public/js/base.js): el aviso y los widgets no pueden decir otra cosa ---------- */
export const metaEn = (metas, dia, actual) => vigente(metas, dia) || actual || 20;
/* Una sesión cuenta para el día en que empezó, aunque cruce la medianoche o siga abierta o en pausa; sin cronómetro se estima a 230 palabras/min */
export function minutosPorDia(lecturas, activa, tz, ahora = Date.now()) {
  const m = {}, suma = (i, min) => { const k = local(i, tz).dia; m[k] = (m[k] || 0) + min; };
  lecturas.forEach((x) => suma(x.i, x.s > 0 ? x.s / 60 : (x.p * (x.ppp || 250)) / 230));
  if (activa) suma(activa.i, Math.max(0, activa.acum + (activa.corriendo ? (ahora - activa.desde) / 1000 : 0)) / 60);
  return m;
}
/* Palabras por minuto con ese libro; si aún no hay con qué medirlo, las de todos */
export function ritmoDe(lecturas, id) {
  const ppm = (l) => { let pal = 0, min = 0; l.forEach((x) => { const n = x.p * (x.ppp || 250); if (n > 0 && x.s > 30 && n / (x.s / 60) <= 1000) { pal += n; min += x.s / 60; } }); return min ? pal / min : 0; };
  return ppm(lecturas.filter((x) => x.book_id === id)) || ppm(lecturas);
}
/* El libro que la app pone primero: el de la sesión en curso y luego el último que abrió o empezó */
export function leyendoDe(estante, lecturas, activa) {
  const ult = {}; lecturas.forEach((x) => (ult[x.book_id] = Math.max(ult[x.book_id] || 0, x.i))); const orden = (e) => (e.book_id === activa?.book_id ? Infinity : Math.max(ult[e.book_id] || 0, e.ini || 0));
  return estante.filter((e) => e.estado === "leyendo").sort((a, b) => (orden(b) > orden(a)) - (orden(b) < orden(a)));
}

/* ---------- la figura de su meta, con palabras ---------- */
const NOMBRES = { bebida: { "": "bebida", cafe: "café", matcha: "matcha", jamaica: "agua de jamaica", limonada: "limonada" }, flor: { "": "flor", dalia: "dalia", girasol: "girasol", margarita: "margarita", violeta: "violeta" }, luciernagas: { "": "frasco" }, constelacion: { "": "constelación" } };
/* Sin leer hoy · menos de 40 % · hasta 60 % · menos de 80 % · casi. Cada frase es cierta con lo que se ve en el dibujo de public/js/figuras.js */
const VA = {
  bebida: ["aún no se sirve", "ya se está sirviendo", "va a la mitad", "ya pasó de la mitad", "ya casi llega al borde"],
  flor: ["sigue en botón", "ya está creciendo", "va a la mitad", "ya pasó de la mitad", "ya casi abre por completo"],
  luna: ["aún es nueva", "va creciendo", "va a la mitad", "ya pasó de la mitad", "ya casi está llena"],
  gato: ["sigue despierto", "ya tiene sueño", "entrecierra los ojos", "se cae de sueño", "ya casi se duerme"],
  luciernagas: ["sigue a oscuras", "ya empezó a brillar", "va a la mitad", "ya pasó de la mitad", "ya casi está lleno de luz"],
  globo: ["espera en tierra", "ya despegó", "va a media altura", "ya va entre nubes", "ya casi llega arriba"],
  constelacion: ["espera su primera línea", "ya empezó a encenderse", "va a la mitad", "ya pasó de la mitad", "ya casi está completa"],
  anillo: ["aún está vacío", "ya empezó a llenarse", "va a la mitad", "ya pasó de la mitad", "ya casi se cierra"],
};
/* «Tu café va a la mitad». Vacío si no ha elegido figura o si es una que aquí no se conoce */
export function figuraVa(meta_fig, dia, av) {
  const [k, tono] = String(vigente(historial(meta_fig), dia) || "").split(":"); if (!Object.hasOwn(VA, k)) return "";
  return `Tu ${NOMBRES[k]?.[tono] || NOMBRES[k]?.[""] || k} ${VA[k][av <= 0 ? 0 : av < 0.4 ? 1 : av <= 0.6 ? 2 : av < 0.8 ? 3 : 4]}`;
}

/* d: { u, conf, lecturas, activa, estante, sinLeer, solicitudes } → { tipo, titulo, cuerpo, url } o null si hoy no hace falta */
export function elegirAviso(d, ahora = Date.now()) {
  const { u, conf, lecturas, activa, estante } = d, tz = conf.tz, hoy = local(ahora, tz), nombre = corto(String(u.nombre || "").split(" ")[0], 18);
  const metas = historial(u.metas), porDia = minutosPorDia(lecturas, activa, tz, ahora), cumple = (k) => (porDia[k] || 0) >= metaEn(metas, k, u.meta_diaria);
  let racha = 0; for (let k = masDia(hoy.dia, -1); cumple(k); k = masDia(k, -1)) racha++;
  const min = porDia[hoy.dia] || 0, meta = metaEn(metas, hoy.dia, u.meta_diaria), llevo = Math.floor(min), falta = Math.max(1, Math.ceil(meta - min)), listo = cumple(hoy.dia); // minutos completos: lo que llevas y lo que falta siempre suman la meta
  const L = leyendoDe(estante, lecturas, activa)[0], porLeer = estante.filter((e) => e.estado === "lista"), ppm = ritmoDe(lecturas, L?.book_id) || 220;
  const ultima = [...lecturas, ...(activa ? [activa] : [])].reduce((a, x) => (x.i > (a?.i || 0) ? x : a), null), sinLeerDias = ultima ? Math.round((Date.parse(hoy.dia) - Date.parse(local(ultima.i, tz).dia)) / DIA) : null;
  const t = L ? `«${corto(L.titulo)}»` : "", quedan = L ? L.paginas - (L.pag || 0) : 0, minFin = L ? (quedan * (L.ppp || 250)) / ppm : 0;
  const faltan = `te ${falta === 1 ? "falta" : "faltan"} ${falta} min`, fig = figuraVa(u.meta_fig, hoy.dia, min / meta), espera = `${t} te espera desde la primera página.`; // página 0: recién empezado o para releer
  const avanzo = Math.max(1, Math.min(quedan || 1, Math.round((falta * ppm) / (L?.ppp || 250)))), v = (arr) => arr[hash(u.id + hoy.dia) % arr.length], av = (tipo, [titulo, cuerpo], url = "/leer") => ({ tipo, titulo, cuerpo, url });

  if (conf.tipos.resumen && hoy.dow === 0) {
    const ks = [...Array(7)].map((_, k) => masDia(hoy.dia, -k)), min = ks.reduce((a, k) => a + (porDia[k] || 0), 0), pags = lecturas.filter((x) => x.i > ahora - 8 * DIA && ks.includes(local(x.i, tz).dia)).reduce((a, x) => a + x.p, 0), dias = ks.filter((k) => porDia[k]).length, prev = [...Array(7)].reduce((a, _, k) => a + (porDia[masDia(hoy.dia, -7 - k)] || 0), 0);
    if (min >= 1 && (listo || !racha)) return av("resumen", [`Tu semana: ${dur(Math.floor(min))} de lectura`, `${pl(pags, "página", "páginas")} en ${pl(dias, "día", "días")}.${prev >= 5 && min > prev * 1.1 ? ` ${Math.round((min / prev - 1) * 100)}% más que la semana pasada, ${nombre}.` : L?.pag ? ` Vas en la ${L.pag} de ${t}.` : ` Buen trabajo, ${nombre}.`}`], "/perfil");
  }
  if (conf.tipos.meta && !listo && racha >= 2) return av("racha", v([
    [`🔥 ${racha} días seguidos, ${nombre}`, `${fig ? `${fig}: ${faltan}.` : `Lee ${falta} min ${min ? "más " : ""}hoy y sumas otro.`}${!L ? "" : L.pag ? ` ${t} se quedó en la página ${L.pag}.` : ` ${espera}`}`],
    [`No sueltes tu racha de ${racha}`, `${fig ? `${fig}: ${faltan}.` : `${falta} min ${falta === 1 ? "basta" : "bastan"}.`}${!L ? "" : L.pag ? ` Sigue ${t} desde la página ${L.pag}.` : ` Empieza ${t}.`}`],
    [`${nombre}, ${faltan}`, `Con eso llegas a ${racha + 1} días seguidos cumpliendo tu meta.`],
  ]));
  if (conf.tipos.libro && L && !listo && quedan > 0 && (quedan <= 40 || quedan / L.paginas <= 0.15)) return av("casi", v([
    [`Te ${quedan === 1 ? "falta" : "faltan"} ${pl(quedan, "página", "páginas")} de ${corto(L.titulo, 26)}`, `A tu ritmo, cerca de ${dur(minFin)}. ¿Lo terminas hoy?`],
    [`Ya casi, ${nombre}`, `${pl(quedan, "página", "páginas")} más y terminas ${t}.`],
  ]));
  if (conf.tipos.libro && L && sinLeerDias >= 3) { // cada vez más espaciado, para no insistir
    if (![3, 5, 8, 14, 30].includes(sinLeerDias)) return null;
    return av("regreso", v([
      [`${corto(L.titulo, 30)} te espera`, L.pag ? `Te quedaste en la página ${L.pag}. Cinco minutos bastan para retomarlo, ${nombre}.` : `Cinco minutos bastan para empezarlo, ${nombre}.`],
      [`¿Retomamos, ${nombre}?`, L.pag && ultima.book_id === L.book_id ? `Hace ${sinLeerDias} días que no abres ${t}. Vas en la ${L.pag} de ${L.paginas}.` : `Hace ${sinLeerDias} días que no lees. ${L.pag ? `Vas en la ${L.pag} de ${t}.` : espera}`],
    ]));
  }
  if (conf.tipos.meta && !listo && L) return av("meta", v([
    [`Es tu rato de lectura, ${nombre}`, fig ? `${fig}: ${faltan} para tu meta.` : llevo >= 1 ? `Llevas ${llevo} min; con ${falta} más cumples tu meta.` : `${t}, ${L.pag ? `página ${L.pag}` : "desde la primera página"}. Tu meta de hoy: ${falta} min.`],
    [`${falta} min con ${corto(L.titulo, 28)}`, `${L.pag ? `Vas en el ${Math.round((L.pag / L.paginas) * 100)}%. ` : ""}A tu ritmo hoy avanzarías ${avanzo === 1 ? "una página" : `unas ${avanzo} páginas`}.`],
    L.pag ? [`¿Qué sigue en ${corto(L.titulo, 28)}?`, `Averígualo hoy: te quedaste en la página ${L.pag}.`] : [`${corto(L.titulo, 30)} te espera`, `Empiézalo hoy: con ${falta} min cumples tu meta.`],
  ]));
  if (conf.tipos.social && d.sinLeer) return av("social", [`Tienes ${pl(d.sinLeer, "mensaje", "mensajes")} sin leer`, "Tus amistades te escribieron en Lectómetro."], "/social/mensajes");
  if (conf.tipos.social && d.solicitudes) return av("social", [`${pl(d.solicitudes, "persona quiere", "personas quieren")} leer contigo`, "Revisa tus solicitudes de amistad."], "/social/amistades");
  if (conf.tipos.libro && !L && porLeer.length && [1, 4].includes(hoy.dow)) { const x = porLeer[hash(u.id + hoy.dia) % porLeer.length]; return av("lista", [`¿Empiezas ${corto(x.titulo, 30)}?`, `Lo guardaste para después, ${nombre}. Son ${x.paginas} páginas.`], "/libro/" + x.book_id); }
  return null;
}
/* El ejemplo de Perfil y el aviso de prueba: si hoy no toca avisar, solo dice que cumplió a quien sí cumplió */
export function ejemploAviso(d, ahora = Date.now()) {
  const a = elegirAviso(d, ahora), tz = d.conf.tz, dia = local(ahora, tz).dia; if (a) return a;
  if ((minutosPorDia(d.lecturas, d.activa, tz, ahora)[dia] || 0) >= metaEn(historial(d.u.metas), dia, d.u.meta_diaria)) return { tipo: "listo", titulo: "Hoy ya cumpliste tu meta", cuerpo: "Por hoy no te la recordamos. Mañana te escribimos con algo a tu medida.", url: "/" };
  return { tipo: "calma", titulo: "Hoy no toca aviso", cuerpo: "Solo te escribimos cuando hay algo que recordarte.", url: "/" };
}

/* ---------- datos de varias personas en pocas consultas ---------- */
export async function datosDe(env, us, ahora = Date.now()) {
  const ids = JSON.stringify(us.map((u) => u.id)), EN = "IN (SELECT value FROM json_each(?))";
  const [lec, est, msg, sol, act] = await env.DB.batch([
    env.DB.prepare(`SELECT x.user_id, x.book_id, x.i, x.s, MAX(x.p1-x.p0,0) p, l.ppp FROM lecturas x JOIN libros l ON l.id=x.book_id WHERE x.user_id ${EN} AND x.i>?`).bind(ids, ahora - 400 * DIA),
    env.DB.prepare(`SELECT e.user_id, e.book_id, e.estado, e.pag, e.ini, l.titulo, l.paginas, l.ppp FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id ${EN} AND e.estado IN ('leyendo','lista')`).bind(ids),
    env.DB.prepare(`SELECT para k, COUNT(*) n FROM mensajes WHERE para ${EN} AND leido=0 GROUP BY para`).bind(ids),
    env.DB.prepare(`SELECT b k, COUNT(*) n FROM amistades WHERE b ${EN} AND estado='pendiente' GROUP BY b`).bind(ids),
    env.DB.prepare(`SELECT * FROM activas WHERE user_id ${EN}`).bind(ids),
  ]);
  const de = (r, id) => r.results.filter((x) => x.user_id === id), n = (r, id) => r.results.find((x) => x.k === id)?.n || 0;
  return us.map((u) => { const activa = de(act, u.id)[0] || null; return { u, conf: leerConf(u.recordatorios), lecturas: de(lec, u.id), activa, estante: de(est, u.id), sinLeer: n(msg, u.id), solicitudes: n(sol, u.id), leyendoAhora: !!activa?.corriendo }; });
}

/* ---------- envío push (VAPID, sin contenido: el teléfono pide su texto al servidor) ---------- */
const b64u = (x) => btoa(typeof x === "string" ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export async function ajuste(env, clave, crear) {
  const lee = () => env.DB.prepare("SELECT valor FROM ajustes WHERE clave=?").bind(clave).first();
  let r = await lee(); if (r) return r.valor;
  await env.DB.prepare("INSERT OR IGNORE INTO ajustes VALUES (?,?)").bind(clave, await crear()).run();
  r = await lee(); return r.valor;
}
export const claveCron = (env) => ajuste(env, "cron", () => b64u(crypto.getRandomValues(new Uint8Array(32))));
export async function claves(env) {
  return JSON.parse(await ajuste(env, "vapid", async () => { const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]); return JSON.stringify({ pub: b64u(await crypto.subtle.exportKey("raw", k.publicKey)), priv: await crypto.subtle.exportKey("jwk", k.privateKey) }); }));
}
export function endpointValido(e) { try { const u = new URL(e); return u.protocol === "https:" && !u.port && e.length < 1000 && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h)); } catch { return false; } }
export async function firmar(k, aud, ahora = Date.now()) {
  const llave = await crypto.subtle.importKey("jwk", k.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const t = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + b64u(JSON.stringify({ aud, exp: Math.floor(ahora / 1000) + 12 * 3600, sub: "https://lectometro.pages.dev" }));
  return t + "." + b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, llave, new TextEncoder().encode(t)));
}
export async function empujar(env, endpoints, { tema = "lectura", vive = 14400 } = {}) {
  if (!endpoints.length) return { ok: 0, fallos: 0 };
  const k = await claves(env), firmas = {}, muertos = []; let ok = 0, fallos = 0;
  await Promise.all(endpoints.map(async (e) => {
    try {
      if (!endpointValido(e)) { muertos.push(e); return; }
      const aud = new URL(e).origin; const jwt = await (firmas[aud] ||= firmar(k, aud));
      const r = await fetch(e, { method: "POST", headers: { TTL: String(vive), Urgency: tema === "lectura" ? "normal" : "high", Topic: tema, Authorization: `vapid t=${jwt}, k=${k.pub}` } });
      if (r.status === 404 || r.status === 410) muertos.push(e); else if (r.ok) ok++; else { fallos++; console.error("push", r.status, aud); }
    } catch (x) { fallos++; console.error("push", x?.message); }
  }));
  if (muertos.length) await env.DB.prepare("DELETE FROM suscripciones WHERE endpoint IN (SELECT value FROM json_each(?))").bind(JSON.stringify(muertos)).run();
  return { ok, fallos };
}

/* ---------- ronda: la llama el reloj cada 15 minutos ---------- */
export async function ronda(env, ahora = Date.now()) {
  if (local(ahora).min < 15) await env.DB.batch([env.DB.prepare("DELETE FROM intentos WHERE desde<?").bind(ahora - 2 * DIA), env.DB.prepare("DELETE FROM eventos WHERE t<?").bind(ahora - 400 * DIA), // limpieza de medianoche
    // reportes cerrados hace un año, con sus evidencias; los de protección de menores se conservan por si los pide una autoridad
    env.DB.prepare("DELETE FROM incidentes WHERE estado='cerrado' AND motivo<>'menores' AND cerrado<?").bind(ahora - 365 * DIA), env.DB.prepare("DELETE FROM evidencias WHERE incidente NOT IN (SELECT id FROM incidentes)"),
    env.DB.prepare("DELETE FROM adjuntos WHERE estado='retenido' AND NOT EXISTS (SELECT 1 FROM mensajes m JOIN incidentes i ON i.ref=m.id WHERE m.adj=adjuntos.id)"), env.DB.prepare("DELETE FROM mensajes WHERE de NOT IN (SELECT id FROM usuarios) AND id NOT IN (SELECT ref FROM incidentes WHERE ref IS NOT NULL)"), env.DB.prepare("DELETE FROM adjuntos WHERE id IN (SELECT a.id FROM adjuntos a WHERE NOT EXISTS (SELECT 1 FROM mensajes m WHERE m.adj=a.id))"),
    env.DB.prepare("DELETE FROM senales WHERE tipo<>'correo' AND visto<?").bind(ahora - 90 * DIA)]);
  const us = (await env.DB.prepare(`SELECT u.id, u.nombre, u.meta_diaria, u.metas, u.meta_fig, u.recordatorios FROM usuarios u WHERE u.recordatorios LIKE '%"on":1%' AND EXISTS (SELECT 1 FROM suscripciones s WHERE s.user_id=u.id)`).all()).results;
  const ya = new Set((await env.DB.prepare("SELECT user_id, dia FROM avisos WHERE creado>?").bind(ahora - 2 * DIA).all()).results.map((r) => r.user_id + r.dia));
  const toca = us.filter((u) => { const c = leerConf(u.recordatorios), l = local(ahora, c.tz), h = aMin(c.h); return c.dias.includes(l.dow) && l.min >= h && l.min < h + 120 && !ya.has(u.id + l.dia); }).slice(0, 30);
  if (!toca.length) return { personas: us.length, avisos: 0 };
  const datos = await datosDe(env, toca, ahora), filas = [], horas = [];
  datos.forEach((d) => {
    if (d.leyendoAhora) return; // no se interrumpe a quien está leyendo
    const a = elegirAviso(d, ahora); if (!a) return;
    filas.push([d.u.id, local(ahora, d.conf.tz).dia, a.tipo, a.titulo, a.cuerpo, a.url, ahora]);
    if (d.conf.hora === "auto") { const h = horaHabitual(d.lecturas, d.conf.tz, ahora); if (h !== d.conf.h) horas.push([d.u.id, JSON.stringify({ ...d.conf, h })]); }
  });
  if (!filas.length) return { personas: us.length, avisos: 0 };
  const col = (k) => `json_extract(value,'$[${k}]')`;
  await env.DB.batch([
    env.DB.prepare(`INSERT OR IGNORE INTO avisos SELECT ${[0, 1, 2, 3, 4, 5, 6].map(col).join(",")} FROM json_each(?)`).bind(JSON.stringify(filas)),
    env.DB.prepare("DELETE FROM avisos WHERE creado<?").bind(ahora - 60 * DIA),
    ...(horas.length ? [env.DB.prepare(`UPDATE usuarios SET recordatorios=(SELECT ${col(1)} FROM json_each(?1) WHERE ${col(0)}=usuarios.id) WHERE id IN (SELECT ${col(0)} FROM json_each(?1))`).bind(JSON.stringify(horas))] : []),
  ]);
  const subs = (await env.DB.prepare("SELECT endpoint FROM suscripciones WHERE user_id IN (SELECT value FROM json_each(?)) LIMIT 45").bind(JSON.stringify(filas.map((f) => f[0]))).all()).results.map((r) => r.endpoint);
  return { personas: us.length, avisos: filas.length, ...(await empujar(env, subs)) };
}
