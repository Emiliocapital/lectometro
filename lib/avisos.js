// Lectómetro · recordatorios personalizados: a quién, a qué hora y qué decirle
const TZ0 = "America/Mexico_City", DIA = 864e5;
const TIPOS = ["meta", "libro", "resumen", "social"];
const PUSH_HOSTS = ["fcm.googleapis.com", "push.apple.com", "push.services.mozilla.com", "notify.windows.com"];

/* ---------- tiempo local de cada persona ---------- */
const fmts = new Map();
export function zonaValida(tz) { try { new Intl.DateTimeFormat("en", { timeZone: tz }); return typeof tz === "string" && tz.length < 60; } catch { return false; } }
export function local(ms, tz = TZ0) {
  let f = fmts.get(tz); if (!f) { f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }); fmts.set(tz, f); }
  const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute), dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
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
const metaEn = (hist, dia, act) => { let v = hist.length ? hist[0][1] : act; for (const [d, m] of hist) if (d <= dia) v = m; return v || 20; };

/* d: { u, conf, lecturas, estante, sinLeer, solicitudes } → { tipo, titulo, cuerpo, url } o null si hoy no hace falta */
export function elegirAviso(d, ahora = Date.now()) {
  const { u, conf, lecturas, estante } = d, tz = conf.tz, hoy = local(ahora, tz), nombre = corto(String(u.nombre || "").split(" ")[0], 18);
  let hist = []; try { hist = JSON.parse(u.metas || "[]") || []; } catch {}
  const meta = u.meta_diaria || 20, porDia = {}, pagsDia = {}; let pal = 0, minP = 0;
  lecturas.forEach((x) => { const k = local(x.i, tz).dia, est = x.s > 0 ? x.s / 60 : (x.p * (x.ppp || 250)) / 230; porDia[k] = (porDia[k] || 0) + est; pagsDia[k] = (pagsDia[k] || 0) + x.p; if (x.p > 0 && x.s > 30 && (x.p * (x.ppp || 250)) / (x.s / 60) <= 1000) { pal += x.p * (x.ppp || 250); minP += x.s / 60; } });
  const ppm = minP ? pal / minP : 220, cumple = (k) => (porDia[k] || 0) >= metaEn(hist, k, meta);
  let racha = 0; for (let k = masDia(hoy.dia, -1); cumple(k); k = masDia(k, -1)) racha++;
  const llevo = Math.round(porDia[hoy.dia] || 0), falta = Math.max(1, Math.ceil(metaEn(hist, hoy.dia, meta) - (porDia[hoy.dia] || 0))), listo = cumple(hoy.dia);
  const ult = {}; lecturas.forEach((x) => (ult[x.book_id] = Math.max(ult[x.book_id] || 0, x.i)));
  const leyendo = estante.filter((e) => e.estado === "leyendo").sort((a, b) => (ult[b.book_id] || b.ini || 0) - (ult[a.book_id] || a.ini || 0)), L = leyendo[0], lista = estante.filter((e) => e.estado === "lista");
  const ultima = Math.max(0, ...lecturas.map((x) => x.i)), sinLeerDias = ultima ? Math.round((Date.parse(hoy.dia) - Date.parse(local(ultima, tz).dia)) / DIA) : null;
  const t = L ? `«${corto(L.titulo)}»` : "", quedan = L ? L.paginas - (L.pag || 0) : 0, minFin = L ? (quedan * (L.ppp || 250)) / ppm : 0;
  const v = (arr) => arr[hash(u.id + hoy.dia) % arr.length], av = (tipo, [titulo, cuerpo], url = "/leer") => ({ tipo, titulo, cuerpo, url });

  if (conf.tipos.resumen && hoy.dow === 0) {
    const ks = [...Array(7)].map((_, k) => masDia(hoy.dia, -k)), min = ks.reduce((a, k) => a + (porDia[k] || 0), 0), pags = ks.reduce((a, k) => a + (pagsDia[k] || 0), 0), dias = ks.filter((k) => porDia[k]).length, prev = [...Array(7)].reduce((a, _, k) => a + (porDia[masDia(hoy.dia, -7 - k)] || 0), 0);
    if (min >= 1 && (listo || !racha)) return av("resumen", [`Tu semana: ${dur(min)} de lectura`, `${pl(pags, "página", "páginas")} en ${pl(dias, "día", "días")}.${prev >= 5 && min > prev * 1.1 ? ` ${Math.round((min / prev - 1) * 100)}% más que la semana pasada, ${nombre}.` : L ? ` Vas en la ${L.pag} de ${t}.` : ` Buen trabajo, ${nombre}.`}`], "/perfil");
  }
  if (conf.tipos.meta && !listo && racha >= 2) return av("racha", v([
    [`🔥 ${racha} días seguidos, ${nombre}`, `Lee ${falta} min más hoy y sumas otro.${L ? ` ${t} se quedó en la página ${L.pag}.` : ""}`],
    [`No sueltes tu racha de ${racha}`, `${falta} min bastan.${L ? ` Sigue ${t} desde la página ${L.pag}.` : ""}`],
    [`${nombre}, te faltan ${falta} min`, `Con eso llegas a ${racha + 1} días seguidos cumpliendo tu meta.`],
  ]));
  if (conf.tipos.libro && L && !listo && quedan > 0 && (quedan <= 40 || quedan / L.paginas <= 0.15)) return av("casi", v([
    [`Te faltan ${pl(quedan, "página", "páginas")} de ${corto(L.titulo, 26)}`, `A tu ritmo son unos ${dur(minFin)}. ¿Lo terminas hoy?`],
    [`Ya casi, ${nombre}`, `${pl(quedan, "página", "páginas")} más y terminas ${t}.`],
  ]));
  if (conf.tipos.libro && L && sinLeerDias >= 3) { // cada vez más espaciado, para no insistir
    if (![3, 5, 8, 14, 30].includes(sinLeerDias)) return null;
    return av("regreso", v([
      [`${corto(L.titulo, 30)} te espera`, `Te quedaste en la página ${L.pag}. Cinco minutos bastan para retomarlo, ${nombre}.`],
      [`¿Retomamos, ${nombre}?`, `Hace ${sinLeerDias} días que no abres ${t}. Vas en la ${L.pag} de ${L.paginas}.`],
    ]));
  }
  if (conf.tipos.meta && !listo && L) return av("meta", v([
    [`Es tu rato de lectura, ${nombre}`, llevo >= 1 ? `Llevas ${llevo} min; con ${falta} más cumples tu meta.` : `${t}, página ${L.pag}. Tu meta de hoy: ${falta} min.`],
    [`${falta} min con ${corto(L.titulo, 28)}`, `Vas en el ${Math.round(((L.pag || 0) / L.paginas) * 100)}%. A tu ritmo hoy avanzarías unas ${pl(Math.max(1, Math.round((falta * ppm) / (L.ppp || 250))), "página", "páginas")}.`],
    [`¿Qué sigue en ${corto(L.titulo, 28)}?`, `Averígualo hoy: te quedaste en la página ${L.pag}.`],
  ]));
  if (conf.tipos.social && d.sinLeer) return av("social", [`Tienes ${pl(d.sinLeer, "mensaje", "mensajes")} sin leer`, "Tus amistades te escribieron en Lectómetro."], "/social/mensajes");
  if (conf.tipos.social && d.solicitudes) return av("social", [`${pl(d.solicitudes, "persona quiere", "personas quieren")} leer contigo`, "Revisa tus solicitudes de amistad."], "/social/amistades");
  if (conf.tipos.libro && !L && lista.length && [1, 4].includes(hoy.dow)) { const x = lista[hash(u.id + hoy.dia) % lista.length]; return av("lista", [`¿Empiezas ${corto(x.titulo, 30)}?`, `Lo guardaste para después, ${nombre}. Son ${x.paginas} páginas.`], "/libro/" + x.book_id); }
  return null;
}

/* ---------- datos de varias personas en pocas consultas ---------- */
export async function datosDe(env, us, ahora = Date.now()) {
  const ids = JSON.stringify(us.map((u) => u.id)), EN = "IN (SELECT value FROM json_each(?))";
  const [lec, est, msg, sol, act] = await env.DB.batch([
    env.DB.prepare(`SELECT x.user_id, x.book_id, x.i, x.s, MAX(x.p1-x.p0,0) p, l.ppp FROM lecturas x JOIN libros l ON l.id=x.book_id WHERE x.user_id ${EN} AND x.i>?`).bind(ids, ahora - 400 * DIA),
    env.DB.prepare(`SELECT e.user_id, e.book_id, e.estado, e.pag, e.ini, l.titulo, l.paginas, l.ppp FROM estantes e JOIN libros l ON l.id=e.book_id WHERE e.user_id ${EN} AND e.estado IN ('leyendo','lista')`).bind(ids),
    env.DB.prepare(`SELECT para k, COUNT(*) n FROM mensajes WHERE para ${EN} AND leido=0 GROUP BY para`).bind(ids),
    env.DB.prepare(`SELECT b k, COUNT(*) n FROM amistades WHERE b ${EN} AND estado='pendiente' GROUP BY b`).bind(ids),
    env.DB.prepare(`SELECT user_id FROM activas WHERE user_id ${EN} AND corriendo=1`).bind(ids),
  ]);
  const de = (r, id) => r.results.filter((x) => x.user_id === id), n = (r, id) => r.results.find((x) => x.k === id)?.n || 0;
  return us.map((u) => ({ u, conf: leerConf(u.recordatorios), lecturas: de(lec, u.id), estante: de(est, u.id), sinLeer: n(msg, u.id), solicitudes: n(sol, u.id), leyendoAhora: de(act, u.id).length > 0 }));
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
export async function empujar(env, endpoints) {
  if (!endpoints.length) return { ok: 0, fallos: 0 };
  const k = await claves(env), firmas = {}, muertos = []; let ok = 0, fallos = 0;
  await Promise.all(endpoints.map(async (e) => {
    try {
      if (!endpointValido(e)) { muertos.push(e); return; }
      const aud = new URL(e).origin; const jwt = await (firmas[aud] ||= firmar(k, aud));
      const r = await fetch(e, { method: "POST", headers: { TTL: "14400", Urgency: "normal", Topic: "lectura", Authorization: `vapid t=${jwt}, k=${k.pub}` } });
      if (r.status === 404 || r.status === 410) muertos.push(e); else if (r.ok) ok++; else { fallos++; console.error("push", r.status, aud); }
    } catch (x) { fallos++; console.error("push", x?.message); }
  }));
  if (muertos.length) await env.DB.prepare("DELETE FROM suscripciones WHERE endpoint IN (SELECT value FROM json_each(?))").bind(JSON.stringify(muertos)).run();
  return { ok, fallos };
}

/* ---------- ronda: la llama el reloj cada 15 minutos ---------- */
export async function ronda(env, ahora = Date.now()) {
  if (local(ahora).min < 15) await env.DB.batch([env.DB.prepare("DELETE FROM intentos WHERE desde<?").bind(ahora - 2 * DIA), env.DB.prepare("DELETE FROM eventos WHERE t<?").bind(ahora - 400 * DIA)]); // limpieza de medianoche
  const us = (await env.DB.prepare(`SELECT u.id, u.nombre, u.meta_diaria, u.metas, u.recordatorios FROM usuarios u WHERE u.recordatorios LIKE '%"on":1%' AND EXISTS (SELECT 1 FROM suscripciones s WHERE s.user_id=u.id)`).all()).results;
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
