// Lectómetro · utilidades, estado, API y cálculos
import { calcularGustos } from "./gustos.js";
/* iOS 15.0 a 15.3 no trae estas dos funciones y la app se quedaba en blanco */
if (![].at) Object.defineProperty(Array.prototype, "at", { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
Object.hasOwn ??= (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const fmtN = (n) => Math.round(Number(n) || 0).toLocaleString("es-MX");
export const pl = (n, uno, varios) => `${fmtN(n)} ${Math.round(n) === 1 ? uno : varios}`;
const pad = (n) => String(n).padStart(2, "0");
export function fmtClock(s) { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + pad(m) : pad(m)) + ":" + pad(x); }
export function fmtDur(s) { s = Math.round(s); if (s < 60) return s + " s"; const m = Math.floor(s / 60); if (m < 60) return m + " min"; const h = Math.floor(m / 60), r = m % 60; return h + " h" + (r ? " " + r + " min" : ""); }
export function dayKey(ms) { const d = new Date(ms); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
export function addDays(key, n) { const [y, m, d] = key.split("-").map(Number); return dayKey(new Date(y, m - 1, d + n).getTime()); }
export function weekStart(ms) { const d = new Date(ms); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
export function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
export const PAST = ["--p1", "--p2", "--p3", "--p4", "--p5", "--p6"];
export const pastel = (s) => `var(${PAST[hash(s) % 6]})`;
export function ago(ms) { const m = Math.round((Date.now() - ms) / 60000); if (m < 1) return "ahora"; if (m < 60) return "hace " + m + " min"; const h = Math.round(m / 60); if (h < 24) return "hace " + h + " h"; const d = Math.round(h / 24); if (d === 1) return "ayer"; if (d < 7) return "hace " + d + " días"; return new Date(ms).toLocaleDateString("es-MX", { day: "numeric", month: "short" }); }
export const fecha = (ms) => new Date(ms).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
export function isbn13(v) { let s = String(v || "").toUpperCase().replace(/[^0-9X]/g, ""); if (s.length === 10) { const b = "978" + s.slice(0, 9); let t = 0; for (let i = 0; i < 12; i++) t += Number(b[i]) * (i % 2 ? 3 : 1); return b + ((10 - (t % 10)) % 10); } return s; }
export function isbnValido(s) { if (!/^\d{13}$/.test(s)) return false; let t = 0; for (let i = 0; i < 12; i++) t += Number(s[i]) * (i % 2 ? 3 : 1); return (10 - (t % 10)) % 10 === Number(s[12]); }
export const fmtIsbn = (s) => { s = isbn13(s); return s.length === 13 ? s.slice(0, 3) + "-" + s.slice(3) : s; };
export const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
export const ls = { get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

export const GENEROS = ["Novela", "Cuento", "Poesía", "Ensayo", "Historia", "Ciencia", "Filosofía", "Biografía", "Negocios y finanzas", "Desarrollo personal", "Fantasía", "Ciencia ficción", "Misterio y suspenso", "Infantil y juvenil", "Cómic y novela gráfica", "Otro"];
export const SINONIMOS = { poesia: "Poesía", poemas: "Poesía", poema: "Poesía", poetas: "Poesía", cuentos: "Cuento", cuento: "Cuento", relatos: "Cuento", ensayos: "Ensayo", ensayo: "Ensayo", historia: "Historia", ciencia: "Ciencia", filosofia: "Filosofía", biografia: "Biografía", biografias: "Biografía", memorias: "Biografía", finanzas: "Negocios y finanzas", negocios: "Negocios y finanzas", dinero: "Negocios y finanzas", inversion: "Negocios y finanzas", "desarrollo personal": "Desarrollo personal", autoayuda: "Desarrollo personal", habitos: "Desarrollo personal", fantasia: "Fantasía", "ciencia ficcion": "Ciencia ficción", distopia: "Ciencia ficción", misterio: "Misterio y suspenso", suspenso: "Misterio y suspenso", thriller: "Misterio y suspenso", policiaca: "Misterio y suspenso", infantil: "Infantil y juvenil", juvenil: "Infantil y juvenil", comic: "Cómic y novela gráfica", comics: "Cómic y novela gráfica", manga: "Cómic y novela gráfica", novela: "Novela", novelas: "Novela" };
export const IDIOMAS = [["", "Todos"], ["spa", "Español"], ["eng", "Inglés"], ["fre", "Francés"], ["por", "Portugués"], ["ita", "Italiano"], ["ger", "Alemán"], ["jpn", "Japonés"], ["kor", "Coreano"], ["chi", "Chino"], ["rus", "Ruso"], ["ara", "Árabe"], ["hin", "Hindi"], ["dut", "Neerlandés"], ["pol", "Polaco"], ["tur", "Turco"], ["swe", "Sueco"], ["cat", "Catalán"], ["gre", "Griego"], ["heb", "Hebreo"]];
export const NIVELES = [{ n: "Principiante", min: 0, l: "I", d: "Tus primeras páginas" }, { n: "Intermedio", min: 600, l: "II", d: "Ya tienes el hábito" }, { n: "Avanzado", min: 2000, l: "III", d: "Lees con constancia" }, { n: "Maestro", min: 5000, l: "IV", d: "Referente de tu círculo" }, { n: "Legendario", min: 10000, l: "V", d: "Una leyenda lectora" }];
export function nivelDe(xp) { let i = 0; NIVELES.forEach((n, k) => { if (xp >= n.min) i = k; }); const cur = NIVELES[i], next = NIVELES[i + 1]; return { i, cur, next, pct: next ? Math.min(1, (xp - cur.min) / (next.min - cur.min)) : 1, falta: next ? next.min - xp : 0 }; }
export const REACCIONES = [["me_gusta", "👍", "Me gusta"], ["me_encanta", "❤️", "Me encanta"], ["me_divierte", "😂", "Me divierte"], ["me_asombra", "😮", "Me asombra"], ["me_entristece", "😢", "Me entristece"], ["lo_quiero_leer", "📚", "Lo quiero leer"]];
export const VIS = { todos: ["Todos", "Cualquier persona con cuenta en Lectómetro"], amistades: ["Amistades", "Solo las personas que aceptaste como amistad"], elegidos: ["Contactos elegidos", "Solo las amistades que tú elijas, una por una"], yo: ["Solo yo", "Ninguna otra persona que use la app"] };

/* ---------- estado ---------- */
export const S = { yo: null, libros: {}, estante: {}, lecturas: [], activa: null, amigos: [], recibidas: [], enviadas: [], elegidos: [], compras: [], noLeidos: 0, aplaudidos: [], notas: [], cache: {}, ruta: "/", focoAbierto: false, cargado: 0 };

/* ---------- API ---------- */
let cambios = 0; // sube al enviar algo y al recibir respuesta: si se mueve mientras cargan tus datos, lo que llega ya es viejo
export class ErrorApi extends Error { constructor(m, s, d) { super(m); this.status = s; this.datos = d; } }
export async function api(path, { method = "GET", body } = {}) {
  let r; const envia = method !== "GET"; if (envia) cambios++;
  try { r = await fetch("/api/" + path, { method, credentials: "same-origin", headers: { "content-type": "application/json", "x-lm": "1", "x-tz": String(new Date().getTimezoneOffset()), "x-zona": Intl.DateTimeFormat().resolvedOptions().timeZone || "" }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new ErrorApi("Sin conexión. Revisa tu internet e intenta de nuevo.", 0); }
  let d = {}; try { d = await r.json(); } catch {}
  if (envia) cambios++;
  if (!r.ok) { if (r.status === 401 && !/^(entrar|registro|recuperar)/.test(path)) window.dispatchEvent(new Event("lm:salir")); if (r.status === 428 && S.yo) location.reload(); throw new ErrorApi(d.error || "No se pudo completar. Revisa tu conexión.", r.status, d); }
  return d;
}
/* Dentro de la app de Mac o iPhone: que sus widgets se actualicen ya */
export const nativa = () => !!window.webkit?.messageHandlers?.lectometro;
export function avisarNativa() { try { window.webkit?.messageHandlers?.lectometro?.postMessage("cambio"); } catch {} }
let pedida = 0, puesta = 0; // número de la última carga pedida y de la última que se puso en pantalla
/* Trae todos tus datos. Si mientras llegaban empezaste a leer, pausaste o guardaste algo, se piden otra vez: lo viejo no borra lo nuevo */
export async function cargarYo() {
  let d, n, antes;
  for (let k = 0; k < 5; k++) { antes = cambios; n = ++pedida; d = await api("yo"); if (antes === cambios) break; }
  if (n < puesta) return d; puesta = n; S.cargado = Date.now(); // ya había llegado una carga más nueva
  Object.assign(S, { yo: d.yo, libros: d.libros, estante: d.estante, lecturas: d.lecturas, activa: d.activa, amigos: d.amigos, recibidas: d.recibidas, enviadas: d.enviadas, elegidos: d.elegidos, compras: d.compras || [], noLeidos: d.noLeidos, aplaudidos: d.aplaudidos, tema: d.tema || null });
  avisarNativa();
  return d;
}

/* ---------- cálculos ---------- */
export const pagsDe = (s) => Math.max(0, (s.p1 || 0) - (s.p0 || 0));
export const ppag = (id) => Number(S.libros[id]?.ppp) || 250;
export const dias = (ses) => [...new Set(ses.map((s) => dayKey(s.i)))].sort();
export function rachas(ses) {
  const ds = dias(ses); let best = 0, run = 0, prev = null;
  ds.forEach((d) => { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  const hoy = dayKey(Date.now()), ayer = addDays(hoy, -1); let actual = 0;
  if (ds.length && (ds.at(-1) === hoy || ds.at(-1) === ayer)) { actual = 1; for (let k = ds.length - 1; k > 0; k--) { if (addDays(ds[k - 1], 1) === ds[k]) actual++; else break; } }
  return { actual, mejor: best };
}
/* Racha: solo cuentan los días en que se cumplió la meta diaria (minutos; los registros sin cronómetro se estiman a 230 palabras/min) */
export const minEstimados = (s) => (s.s > 0 ? s.s / 60 : (pagsDe(s) * ppag(s.l)) / 230);
const memoDias = new WeakMap(); // S.lecturas llega completa en cada carga: con la misma lista, los mismos minutos
const guardadosPorDia = (ses) => { let m = memoDias.get(ses); if (!m) { m = {}; ses.forEach((s) => { const k = dayKey(s.i); m[k] = (m[k] || 0) + minEstimados(s); }); memoDias.set(ses, m); } return m; };
export const minutosPorDia = (ses = S.lecturas) => ({ ...guardadosPorDia(ses) });
/* Minutos de un día. Una sesión cuenta para el día en que empezó, aunque cruce la medianoche: así se guarda. conActiva=false: solo lo ya guardado */
export function minutosDe(dia, conActiva = true) { return (guardadosPorDia(S.lecturas)[dia] || 0) + (conActiva && S.activa && dayKey(S.activa.i) === dia ? Math.max(0, transcurrido(S.activa)) / 60 : 0); }
export const minutosHoy = (conActiva = true) => minutosDe(dayKey(Date.now()), conActiva);
/* Lo guardado más la sesión en curso, en su día */
export function minutosConActiva() { const m = minutosPorDia(); if (S.activa) { const d = dayKey(S.activa.i); m[d] = minutosDe(d); } return m; }
/* Cada día se juzga con la meta que tenía ese día: cambiarla hoy no borra tu racha */
export function metaEn(dia) { const h = S.yo?.metas || [], act = S.yo?.meta_diaria || 20; if (!h.length) return act; let v = h[0][1]; for (const [d, m] of h) if (d <= dia) v = m; return v || act; }
export function diasCumplidos(conActiva = true) { const m = conActiva ? minutosConActiva() : minutosPorDia(); return Object.keys(m).filter((k) => m[k] >= metaEn(k)); }
export function rachaMeta(conActiva = true) {
  const ds = diasCumplidos(conActiva).sort(); let best = 0, run = 0, prev = null;
  ds.forEach((d) => { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  const hoy = dayKey(Date.now()), ayer = addDays(hoy, -1); let actual = 0;
  if (ds.length && (ds.at(-1) === hoy || ds.at(-1) === ayer)) { actual = 1; for (let k = ds.length - 1; k > 0; k--) { if (addDays(ds[k - 1], 1) === ds[k]) actual++; else break; } }
  return { actual, mejor: best, hoyCumplido: ds.at(-1) === hoy, enRiesgo: actual > 0 && ds.at(-1) !== hoy };
}
/* Más de 1,000 palabras por minuto no es una lectura medida (cronómetro olvidado o páginas de antes): no entra al promedio */
export const medible = (s) => { const p = pagsDe(s); return p > 0 && s.s > 30 && (p * ppag(s.l)) / (s.s / 60) <= 1000; };
export function ppmDe(ses) { let pal = 0, min = 0; ses.filter(medible).forEach((s) => { pal += pagsDe(s) * ppag(s.l); min += s.s / 60; }); return min > 0 ? pal / min : 0; }
/* Tiempo estimado para terminar, en segundos; 0 si aún no hay con qué calcularlo */
export function faltaLeer(id) { const L = S.libros[id], e = S.estante[id]; if (!L || !e || e.estado === "terminado") return 0; const ppm = ppmDe(S.lecturas.filter((s) => s.l === id)) || ppmDe(S.lecturas), f = L.paginas - (e.pag || 0); return ppm && f > 0 ? ((f * ppag(id)) / ppm) * 60 : 0; }
/* Un libro que ya terminaste cuenta como leído aunque lo estés releyendo: volver a él no quita XP, nivel ni insignias. fin en 0: leído, sin fecha */
export const leido = (b) => b?.estado === "terminado" || b?.fin != null;
export function xpDe() { let min = 0, p = 0; S.lecturas.forEach((s) => { min += (s.s || 0) / 60; p += pagsDe(s); }); const t = Object.values(S.estante).filter(leido).length; return Math.round(min + p + t * 100); }
/* Los mismos minutos que la figura y la tira de la semana: con registros sin cronómetro y la sesión en curso */
export function semana() { const ini = weekStart(Date.now()), m = minutosConActiva(), ds = [...Array(7)].map((_, k) => dayKey(ini + k * 864e5 + 3 * 3600e3)), leidos = ds.filter((d) => d in m); return { min: leidos.reduce((a, d) => a + m[d], 0), dias: leidos.length, pags: S.lecturas.reduce((a, s) => a + (s.i >= ini ? pagsDe(s) : 0), 0) }; }
export function statsLibro(id) {
  const ses = S.lecturas.filter((s) => s.l === id), seg = ses.reduce((a, s) => a + (s.s || 0), 0), pags = ses.reduce((a, s) => a + pagsDe(s), 0), cron = ses.filter(medible);
  return { ses, seg, pags, sesiones: ses.length, mejorRacha: rachas(ses).mejor, ppm: ppmDe(ses), larga: ses.reduce((a, s) => Math.max(a, s.s || 0), 0), diasLeidos: dias(ses).length, pph: cron.length ? cron.reduce((a, s) => a + pagsDe(s), 0) / (cron.reduce((a, s) => a + s.s, 0) / 3600) : 0, primero: ses.length ? Math.min(...ses.map((s) => s.i)) : null, ultimo: ses.length ? Math.max(...ses.map((s) => s.i + s.s * 1000)) : null };
}
/* Lo que más lee esta persona, según lo que ha registrado */
export function gustos() {
  const porLibro = {}; S.lecturas.forEach((s) => { const x = (porLibro[s.l] = porLibro[s.l] || { pags: 0, min: 0, ultimo: 0 }); x.pags += pagsDe(s); x.min += (s.s || 0) / 60; x.ultimo = Math.max(x.ultimo, s.i); });
  return calcularGustos(Object.entries(S.estante).filter(([id, b]) => b.estado !== "lista" && S.libros[id]).map(([id, b]) => ({ autor: S.libros[id].autor, genero: S.libros[id].genero, terminado: b.estado === "terminado", pags: 0, min: 0, ultimo: b.fin || b.ini, ...(porLibro[id] || {}) })));
}
export const transcurrido = (a) => (a ? (a.acum || 0) + (a.corriendo ? (Date.now() - a.desde) / 1000 : 0) : 0);
export function paginasHoy() { const k = dayKey(Date.now()); return S.lecturas.filter((s) => dayKey(s.i) === k).reduce((a, s) => a + pagsDe(s), 0); }
export function insignias() {
  const ses = S.lecturas, r = rachaMeta(false), pags = ses.reduce((a, s) => a + pagsDe(s), 0), term = Object.values(S.estante).filter(leido).length;
  const hora = (s) => new Date(s.i).getHours();
  const m = {}; ses.forEach((s) => { const w = dayKey(weekStart(s.i)); (m[w] = m[w] || new Set()).add(dayKey(s.i)); }); const maxSem = Math.max(0, ...Object.values(m).map((x) => x.size));
  return [
    { ic: "01", n: "Primera sesión", d: "Registra tu primera lectura", on: ses.length > 0 },
    { ic: "✓", n: "Primer libro", d: "Termina un libro", on: term >= 1 },
    { ic: "×5", n: "Estante de cinco", d: "Termina 5 libros", on: term >= 5 },
    { ic: "×12", n: "Un libro al mes", d: "Termina 12 libros", on: term >= 12 },
    { ic: "3d", n: "Racha de 3", d: "Cumple tu meta 3 días seguidos", on: r.mejor >= 3 },
    { ic: "7d", n: "Semana redonda", d: "Cumple tu meta 7 días seguidos", on: r.mejor >= 7 },
    { ic: "30d", n: "Mes de hierro", d: "Cumple tu meta 30 días seguidos", on: r.mejor >= 30 },
    { ic: "1k", n: "Mil páginas", d: "Suma 1,000 páginas", on: pags >= 1000 },
    { ic: "60′", n: "Maratón", d: "Una sesión de 60 min", on: ses.some((s) => s.s >= 3600) },
    { ic: "am", n: "Madrugador", d: "Lee antes de las 7 am", on: ses.some((s) => s.s > 0 && hora(s) >= 4 && hora(s) < 7) },
    { ic: "pm", n: "Noctámbulo", d: "Lee después de las 11 pm", on: ses.some((s) => s.s > 0 && (hora(s) >= 23 || hora(s) < 4)) },
    { ic: "5/7", n: "Constante", d: "Lee 5 días en una semana", on: maxSem >= 5 },
    { ic: "♥", n: "Sociable", d: "Ten 3 amistades", on: S.amigos.length >= 3 },
  ];
}

/* ---------- portadas e iconos ---------- */
export function portada(b, cls = "") {
  if (!b) return "";
  const src = b.portada && /^(https:\/\/|\/covers\/|\/api\/portadas\/)/.test(b.portada) ? (b.portada.startsWith("https://") ? "/api/img?u=" + encodeURIComponent(b.portada) : b.portada) : "";
  const fb = `<span class="t">${esc(b.titulo)}</span><span class="a">${esc(b.autor || "")}</span>`;
  if (src) return `<div class="cover img ${cls}" style="--h:${pastel(b.titulo + b.autor)}" data-fb="${esc(b.titulo)}|${esc(b.autor || "")}"><img src="${esc(src)}" alt="Portada de ${esc(b.titulo)}" loading="lazy" referrerpolicy="no-referrer"></div>`;
  return `<div class="cover ${cls}" style="--h:${pastel(b.titulo + b.autor)}" aria-hidden="true">${fb}</div>`;
}
document.addEventListener("error", (e) => {
  const img = e.target; if (!(img instanceof HTMLImageElement)) return;
  const c = img.closest(".cover.img"); if (!c) return;
  const [t, a] = (c.dataset.fb || "|").split("|");
  c.classList.remove("img"); c.innerHTML = `<span class="t">${esc(t)}</span><span class="a">${esc(a)}</span>`;
}, true);
export function avatar(u, cls = "") { if (!u) return ""; const n = u.nombre || u.usuario || "L"; const ini = n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); return `<span class="avatar ${cls}" style="--h:${pastel(u.id || u.usuario || n)}">${u.avatar && u.avatar.startsWith("/api/portadas/") ? `<img src="${esc(u.avatar)}" alt="">` : esc(ini)}</span>`; }
const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  inicio: sv('<path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M10 20v-5h4v5"/>'),
  buscar: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  biblioteca: sv('<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 2.2 15.5-3.8 1z"/>'),
  leer: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2h5"/>'),
  social: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>'),
  perfil: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  carrito: sv('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>'),
  camara: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  enviar: sv('<path d="M4 12 20 4l-6 16-3-7z"/>'),
  candado: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  compartir: sv('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>'),
  mas: sv('<path d="M12 5v14M5 12h14"/>'),
  campana: sv('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10z"/><path d="M10 19.500a2 2 0 0 0 4 0"/>'),
  borrar: sv('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5.5M13.5 11v5.5"/>'),
  tiempo: sv('<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg>',
  cerrar: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  globo: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  personas: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/>'),
  ojo: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
};
export const LOGO = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="9" fill="var(--p4)" stroke="var(--ink)" stroke-width="1"/><path d="M8 10.5c2.6-1.6 5.3-1.6 8 .4 2.7-2 5.4-2 8-.4v12c-2.6-1.6-5.3-1.6-8 .4-2.7-2-5.4-2-8-.4z" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 10.9v12" stroke="var(--ink)" stroke-width="1.2"/><circle cx="24" cy="8" r="3.2" fill="var(--warm)"/></svg>`;
export const FLAMA = `<svg class="flama" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 2.2c.5 3.2-1 5-2.7 6.900C8 11.200 6 13.200 6 16.100 6 19.500 8.700 22 12 22s6-2.500 6-5.900c0-2.300-1-4.100-2.100-5.600-.3 1.300-.9 2.200-1.900 2.800.4-4-.2-8.100-1.400-11.100z"/><path fill="var(--bg)" fill-opacity=".75" d="M12.200 13.600c.1 1.700-2 2.300-2 4.300 0 1.300.8 2.200 1.900 2.200s2-.9 2-2.200c0-1.600-1-2.700-1.900-4.300z"/></svg>`;

/* ---------- librerías ---------- */
export const TIENDAS = [
  ["MX", "México", [["Gandhi", "https://www.gandhi.com.mx/busca?q={i}"], ["Amazon México", "https://www.amazon.com.mx/s?k={i}"], ["Mercado Libre", "https://listado.mercadolibre.com.mx/{q}"], ["Buscalibre", "https://www.buscalibre.com.mx/libros/search?q={i}"], ["El Sótano", "https://www.elsotano.com/busqueda/listaLibros.php?keyword={i}"], ["Porrúa", "https://www.porrua.mx/catalogsearch/result/?q={i}"], ["Fondo de Cultura Económica", "https://www.fondodeculturaeconomica.com/Busqueda?q={i}"]]],
  ["LA", "Latinoamérica", [["Buscalibre (región)", "https://www.buscalibre.com/libros/search?q={i}"], ["Mercado Libre Argentina", "https://listado.mercadolibre.com.ar/{q}"], ["Mercado Libre Colombia", "https://listado.mercadolibre.com.co/{q}"], ["Amazon Brasil", "https://www.amazon.com.br/s?k={i}"]]],
  ["ES", "España", [["Casa del Libro", "https://www.casadellibro.com/?query={i}"], ["Amazon España", "https://www.amazon.es/s?k={i}"], ["La Central", "https://www.lacentral.com/web/search?search={i}"]]],
  ["US", "Estados Unidos y Reino Unido", [["Amazon", "https://www.amazon.com/s?k={i}"], ["Bookshop.org", "https://bookshop.org/search?keywords={i}"], ["Waterstones", "https://www.waterstones.com/books/search/term/{i}"], ["Amazon Reino Unido", "https://www.amazon.co.uk/s?k={i}"]]],
  ["EU", "Europa y Asia", [["Fnac (Francia)", "https://www.fnac.com/SearchResult/ResultList.aspx?Search={i}"], ["Thalia (Alemania)", "https://www.thalia.de/suche?sq={i}"], ["Feltrinelli (Italia)", "https://www.lafeltrinelli.it/search/?query={i}"], ["Bertrand (Portugal)", "https://www.bertrand.pt/pesquisa/{i}"], ["Amazon Japón", "https://www.amazon.co.jp/s?k={i}"]]],
  ["WW", "Usados y bibliotecas", [["AbeBooks (usados)", "https://www.abebooks.com/servlet/SearchResults?isbn={i}"], ["Google Libros", "https://books.google.com/books?vid=ISBN{i}"], ["Open Library", "https://openlibrary.org/isbn/{i}"], ["WorldCat (bibliotecas)", "https://search.worldcat.org/search?q=bn%3A{i}"]]],
];
export function tiendasHTML(b) {
  const i = isbn13(b.isbn), q = encodeURIComponent(`${b.titulo} ${b.autor || ""}`.trim());
  const pais = ls.get("lm-pais", "MX"); const orden = [...TIENDAS].sort((a, c) => (c[0] === pais) - (a[0] === pais));
  const link = (u) => u.replace("{i}", i || q).replace("{q}", i ? i : q).replace("vid=ISBN" + q, "q=" + q).replace("openlibrary.org/isbn/" + q, "openlibrary.org/search?q=" + q).replace("isbn=" + q, "kn=" + q).replace("bn%3A" + q, q);
  return `<div class="tiendas">${orden.map(([k, g, l]) => `<div class="stack" style="gap:6px"><span class="eyebrow">${g}${k === pais ? " · tu país" : ""}</span><div class="links">${l.map(([n, u]) => `<a href="${esc(link(u))}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join("")}</div></div>`).join("")}</div><span class="muted small">${i ? "Buscamos por ISBN para que encuentres esta misma edición." : "Este libro no tiene ISBN; buscamos por título y autor."}</span>`;
}

/* ---------- IA de cada persona ---------- */
export const IAS = {
  claude: { n: "Claude", c: "#D97757", logo: "/ia/claude.svg", modelo: "claude-haiku-5-5", ayuda: "Crea tu clave en console.anthropic.com → API Keys." },
  openai: { n: "ChatGPT", c: "#10A37F", logo: "/ia/openai.svg", modelo: "gpt-4o-mini", ayuda: "Crea tu clave en platform.openai.com → API keys." },
  gemini: { n: "Gemini", c: "#8E75B2", logo: "/ia/googlegemini.svg", modelo: "gemini-2.0-flash", ayuda: "Crea tu clave en aistudio.google.com → Get API key." },
};
export const iaConf = () => ls.get("lm-ia", {});
export const iaActivas = () => Object.entries(iaConf()).filter(([k, v]) => IAS[k] && v?.key).map(([k]) => k);
export const iaLogo = (k, cls = "ia-btn") => `<span class="${cls}"><i style="--c:${IAS[k].c};--m:url(${IAS[k].logo})"></i>${cls === "ia-btn" ? esc(IAS[k].n) : ""}</span>`;
export async function preguntarIA(k, prompt, { web = false } = {}) {
  const c = iaConf()[k]; if (!c?.key) throw new Error("Conecta primero tu cuenta de " + IAS[k].n + " en tu perfil.");
  const modelo = c.modelo || IAS[k].modelo;
  let texto = "";
  if (k === "claude") {
    const body = { model: modelo, max_tokens: 2000, messages: [{ role: "user", content: prompt }] };
    if (web) body.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 4 }];
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": c.key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify(body) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "Claude no respondió.");
    texto = (d.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n");
  } else if (k === "openai") {
    if (web) {
      const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + c.key }, body: JSON.stringify({ model: modelo, input: prompt, tools: [{ type: "web_search_preview" }] }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "ChatGPT no respondió.");
      texto = d.output_text || (d.output || []).flatMap((o) => o.content || []).filter((x) => x.type === "output_text").map((x) => x.text).join("\n");
    } else {
      const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + c.key }, body: JSON.stringify({ model: modelo, messages: [{ role: "user", content: prompt }] }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "ChatGPT no respondió.");
      texto = d.choices?.[0]?.message?.content || "";
    }
  } else if (k === "gemini") {
    const body = { contents: [{ parts: [{ text: prompt }] }] }; if (web) body.tools = [{ google_search: {} }];
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent?key=${encodeURIComponent(c.key)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "Gemini no respondió.");
    texto = (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n");
  }
  return texto;
}
export async function verConIA(k, prompt, dataUrl) {
  const c = iaConf()[k]; if (!c?.key) throw new Error("Conecta tu IA en tu perfil.");
  const modelo = c.modelo || IAS[k].modelo, [, mime, b64] = dataUrl.match(/^data:([^;]+);base64,(.+)$/) || [];
  if (k === "claude") { const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": c.key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }, body: JSON.stringify({ model: modelo, max_tokens: 600, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: mime, data: b64 } }, { type: "text", text: prompt }] }] }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "Claude no respondió."); return (d.content || []).filter((x) => x.type === "text").map((x) => x.text).join("\n"); }
  if (k === "openai") { const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + c.key }, body: JSON.stringify({ model: modelo, messages: [{ role: "user", content: [{ type: "image_url", image_url: { url: dataUrl } }, { type: "text", text: prompt }] }] }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "ChatGPT no respondió."); return d.choices?.[0]?.message?.content || ""; }
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent?key=${encodeURIComponent(c.key)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: prompt }] }] }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || "Gemini no respondió."); return (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("\n");
}
export function sacarJSON(t) { const m = String(t).match(/\{[\s\S]*\}|\[[\s\S]*\]/); if (!m) return null; try { return JSON.parse(m[0]); } catch { return null; } }
